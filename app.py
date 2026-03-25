"""
MCA Lab Tracker — Flask Backend v4.0
Professional Lab Tracking System with WebSockets and PostgreSQL
"""
import os
from datetime import datetime

try:
    import eventlet
    eventlet.monkey_patch()
    ASYNC_MODE = 'eventlet'
except ImportError:
    ASYNC_MODE = 'threading'

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_socketio import SocketIO, emit
from dotenv import load_dotenv
from werkzeug.security import generate_password_hash, check_password_hash

# Import db and models
from models import db, Lab, Machine, Session, AgentEvent, User

# Load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))
load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

app = Flask(__name__)

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv(
    'DATABASE_URL',
    'postgresql://postgres:postgres123@localhost:5432/mca_lab_tracker'
)
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'mca-lab-secret-2026')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = 86400

# Initialize Extensions
db.init_app(app)
jwt = JWTManager(app)
socketio = SocketIO(app, cors_allowed_origins='*', async_mode=ASYNC_MODE)
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

# ── API ROUTES ─────────────────────────────────────────────────────────────

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    if not data or not data.get('username') or not data.get('password') or not data.get('email'):
        return jsonify({'error': 'Missing fields'}), 400
    
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'Username already exists'}), 400
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists'}), 400

    new_user = User(
        username=data['username'],
        email=data['email'],
        password_hash=generate_password_hash(data['password']),
        role=data.get('role', 'Student')
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({'message': 'User created successfully'}), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(username=data.get('username')).first()
    
    if user and check_password_hash(user.password_hash, data.get('password')):
        access_token = create_access_token(identity={'username': user.username, 'role': user.role})
        return jsonify({
            'token': access_token,
            'user': user.to_dict()
        }), 200
    
    return jsonify({'error': 'Invalid credentials'}), 401

# --- Lab Routes ---
@app.route('/api/labs', methods=['GET'])
def get_labs():
    labs = Lab.query.all()
    return jsonify([l.to_dict() for l in labs])

@app.route('/api/labs/<lab_id>/machines', methods=['GET'])
def get_machines(lab_id):
    machines = Machine.query.filter_by(lab_id=lab_id).order_by(Machine.machine_number).all()
    return jsonify([m.to_dict() for m in machines])

# --- Agent Session Routes ---
@app.route('/api/sessions/start', methods=['POST'])
def start_session():
    data = request.get_json()
    lab_id = data.get('lab_id')
    machine_label = data.get('machine_label')
    username = data.get('username')
    email = data.get('email')
    role = data.get('role', 'Student')

    machine = Machine.query.filter_by(lab_id=lab_id, label=machine_label).first()
    
    if not machine:
        # Auto-register new machine if it doesn't exist (e.g. for testing or new PC)
        try:
            # Extract number if possible, else use 999 for external/new devices
            import re
            match = re.search(r'\d+', machine_label)
            m_num = int(match.group()) if match else 999
            
            machine = Machine(
                lab_id=lab_id,
                label=machine_label,
                machine_number=m_num,
                status='free'
            )
            db.session.add(machine)
            db.session.flush() # Get the machine ID
        except Exception as e:
            return jsonify({'error': f'Machine not found and auto-registration failed: {str(e)}'}), 404
            
    # Check assignment
    if machine.assigned_user and machine.assigned_user != username:
        return jsonify({'error': f'This system is reserved for {machine.assigned_user}'}), 403

    # End any existing sessions for this user on other machines
    other_active_sessions = Session.query.filter_by(username=username, logout_time=None).all()
    for s in other_active_sessions:
        s.logout_time = datetime.utcnow()
        s.duration_min = int((s.logout_time - s.login_time).total_seconds() / 60)
        # Update machine status for the other machine
        other_machine = Machine.query.get(s.machine_id)
        if other_machine:
            other_machine.status = 'free'
            other_machine.username = None
            socketio.emit('machine_update', other_machine.to_dict(), namespace='/')

    # End any existing session for this machine
    active_session = Session.query.filter_by(machine_id=machine.id, logout_time=None).first()
    if active_session:
        active_session.logout_time = datetime.utcnow()
        duration = (active_session.logout_time - active_session.login_time).total_seconds() / 60
        active_session.duration_min = int(duration)

    # Create new session
    new_session = Session(
        lab_id=lab_id,
        machine_id=machine.id,
        username=username,
        email=email,
        role=role
    )
    
    machine.status = 'occupied'
    machine.username = username
    machine.ip_address = data.get('ip_address') # Capture IP on login
    machine.last_heartbeat = datetime.utcnow()
    
    db.session.add(new_session)
    
    # Log event
    event = AgentEvent(
        lab_id=lab_id,
        machine_id=machine.id,
        event_type='LOGIN',
        username=username,
        ip_address=data.get('ip_address')
    )
    db.session.add(event)
    db.session.commit()

    # Notify dashboard via WebSocket
    socketio.emit('machine_update', machine.to_dict(), namespace='/')
    socketio.emit('new_event', event.to_dict(), namespace='/')
    
    return jsonify({'message': 'Session started', 'session_id': new_session.id})

@app.route('/api/sessions/end', methods=['POST'])
def end_session():
    data = request.get_json()
    machine_label = data.get('machine_label')
    lab_id = data.get('lab_id')

    machine = Machine.query.filter_by(lab_id=lab_id, label=machine_label).first()
    if not machine:
        return jsonify({'error': 'Machine not found'}), 404

    session = Session.query.filter_by(machine_id=machine.id, logout_time=None).first()
    if session:
        session.logout_time = datetime.utcnow()
        duration = (session.logout_time - session.login_time).total_seconds() / 60
        session.duration_min = int(duration)
        
    machine.status = 'free'
    machine.username = None
    
    # Log event
    event = AgentEvent(
        lab_id=lab_id,
        machine_id=machine.id,
        event_type='LOGOUT',
        username=data.get('username'),
        ip_address=data.get('ip_address')
    )
    db.session.add(event)
    db.session.commit()

    socketio.emit('machine_update', machine.to_dict(), namespace='/')
    socketio.emit('new_event', event.to_dict(), namespace='/')

    return jsonify({'message': 'Session ended'})

@app.route('/api/agents/heartbeat', methods=['POST'])
def heartbeat():
    data = request.get_json()
    lab_id = data.get('lab_id')
    machine_label = data.get('machine_label')
    
    machine = Machine.query.filter_by(lab_id=lab_id, label=machine_label).first()
    if not machine:
        # Auto-register new machine if it doesn't exist
        try:
            import re
            match = re.search(r'\d+', machine_label)
            m_num = int(match.group()) if match else 999
            machine = Machine(lab_id=lab_id, label=machine_label, machine_number=m_num, status='free')
            db.session.add(machine)
            db.session.commit()
        except: pass

    if machine:
        machine.last_heartbeat = datetime.utcnow()
        machine.ip_address = data.get('ip_address')
        machine.agent_version = data.get('agent_version')
        db.session.commit()
        socketio.emit('machine_update', machine.to_dict(), namespace='/')
    return jsonify({'status': 'ok'})

# --- Analytics Routes ---
@app.route('/api/analytics/overview', methods=['GET'])
def get_analytics_overview():
    total_labs = Lab.query.count()
    total_machines = Machine.query.count()
    active_sessions = Session.query.filter_by(logout_time=None).count()
    
    # Recent activity
    recent_events = AgentEvent.query.order_by(AgentEvent.timestamp.desc()).limit(10).all()
    
    return jsonify({
        'total_labs': total_labs,
        'total_machines': total_machines,
        'active_sessions': active_sessions,
        'recent_events': [e.to_dict() for e in recent_events]
    })

@app.route('/api/machines/<int:machine_id>/assign', methods=['POST'])
@jwt_required()
def assign_machine(machine_id):
    data = request.get_json()
    username = data.get('username') # e.g. Student ID
    
    machine = Machine.query.get(machine_id)
    if not machine:
        return jsonify({'error': 'Machine not found'}), 404
        
    machine.assigned_user = username
    db.session.commit()
    
    socketio.emit('machine_update', machine.to_dict(), namespace='/')
    return jsonify({'message': f'Machine {machine.label} assigned to {username or "no one"}'})

# --- Main ──
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    socketio.run(app, host='0.0.0.0', port=5000, debug=True)
