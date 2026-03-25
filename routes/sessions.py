from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from datetime import datetime
from app import db, socketio
from models import Session, Machine, AgentEvent

sessions_bp = Blueprint('sessions', __name__)

@sessions_bp.post('/start')
@jwt_required()
def start():
    d = request.get_json()
    machine = Machine.query.filter_by(label=d.get('machine_label')).first()
    if not machine:
        return jsonify({'error': 'Machine not found'}), 404

    # Close any lingering open session on this machine
    old = Session.query.filter_by(machine_id=machine.id, logout_time=None).first()
    if old:
        old.logout_time  = datetime.utcnow()
        old.duration_min = int((old.logout_time - old.login_time).total_seconds() / 60)

    session = Session(lab_id=d['lab_id'], machine_id=machine.id, username=d['username'])
    machine.status = 'occupied'

    ev = AgentEvent(lab_id=d['lab_id'], machine_id=machine.id, event_type='LOGIN',
                    username=d['username'], agent_ver=d.get('agent_version'), ip_address=d.get('ip_address'))
    db.session.add_all([session, ev])
    db.session.commit()

    socketio.emit('session_event', {
        'type':'LOGIN', 'lab':d['lab_id'], 'machine':d['machine_label'],
        'user':d['username'], 'time':datetime.utcnow().strftime('%H:%M:%S'),
    })
    return jsonify({'message': 'Session started', 'session_id': session.id}), 201


@sessions_bp.post('/end')
@jwt_required()
def end():
    d = request.get_json()
    machine = Machine.query.filter_by(label=d.get('machine_label')).first()
    if not machine:
        return jsonify({'error': 'Machine not found'}), 404

    session = Session.query.filter_by(machine_id=machine.id, username=d.get('username'), logout_time=None).first()
    if session:
        session.logout_time  = datetime.utcnow()
        session.duration_min = int((session.logout_time - session.login_time).total_seconds() / 60)

    machine.status = 'free'
    ev = AgentEvent(lab_id=machine.lab_id, machine_id=machine.id, event_type='LOGOUT',
                    username=d.get('username'), agent_ver=d.get('agent_version'), ip_address=d.get('ip_address'))
    db.session.add(ev)
    db.session.commit()

    socketio.emit('session_event', {
        'type':'LOGOUT', 'lab':machine.lab_id, 'machine':d['machine_label'],
        'user':d.get('username'), 'time':datetime.utcnow().strftime('%H:%M:%S'),
    })
    return jsonify({'message': 'Session ended'})


@sessions_bp.get('/')
@jwt_required()
def list_sessions():
    q = Session.query
    if (lab := request.args.get('lab')) and lab != 'all':
        q = q.filter_by(lab_id=lab.lower())
    if (st := request.args.get('status')) == 'active':
        q = q.filter(Session.logout_time == None)
    elif st == 'ended':
        q = q.filter(Session.logout_time != None)
    return jsonify([s.to_dict() for s in q.order_by(Session.login_time.desc()).limit(300)])


@sessions_bp.get('/active')
@jwt_required()
def active():
    return jsonify([s.to_dict() for s in Session.query.filter_by(logout_time=None).all()])
