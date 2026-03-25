from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from datetime import datetime, timedelta
from app import db
from models import Machine, AgentEvent

agents_bp = Blueprint('agents', __name__)

@agents_bp.post('/heartbeat')
@jwt_required()
def heartbeat():
    d = request.get_json()
    m = Machine.query.filter_by(label=d.get('machine_label')).first()
    if m:
        m.last_heartbeat = datetime.utcnow()
        m.agent_version  = d.get('agent_version', m.agent_version)
        m.ip_address     = d.get('ip_address', m.ip_address)
        db.session.commit()
    return jsonify({'ok': True})

@agents_bp.get('/')
@jwt_required()
def list_agents():
    return jsonify([m.to_dict() for m in Machine.query.order_by(Machine.lab_id, Machine.machine_number)])

@agents_bp.get('/events')
@jwt_required()
def events():
    evs = AgentEvent.query.order_by(AgentEvent.timestamp.desc()).limit(100).all()
    return jsonify([e.to_dict() for e in evs])

@agents_bp.get('/status')
@jwt_required()
def status():
    threshold = datetime.utcnow() - timedelta(minutes=2)
    labs = {}
    for m in Machine.query.all():
        alive = m.last_heartbeat and m.last_heartbeat > threshold
        labs.setdefault(m.lab_id, {'online':0,'offline':0,'total':0})
        labs[m.lab_id]['total'] += 1
        labs[m.lab_id]['online' if alive else 'offline'] += 1
    return jsonify(labs)
