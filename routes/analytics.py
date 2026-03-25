from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from sqlalchemy import func, extract
from datetime import datetime, timedelta
from app import db
from models import Session

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.get('/hourly')
@jwt_required()
def hourly():
    today = datetime.utcnow().date()
    q = db.session.query(
        extract('hour', Session.login_time).label('h'),
        func.count(Session.id).label('c'),
    ).filter(func.date(Session.login_time) == today)
    if (lab := request.args.get('lab')) and lab != 'all':
        q = q.filter(Session.lab_id == lab.lower())
    rows = q.group_by('h').order_by('h').all()
    return jsonify({str(int(r.h)): r.c for r in rows})

@analytics_bp.get('/weekly')
@jwt_required()
def weekly():
    cutoff = datetime.utcnow() - timedelta(weeks=4)
    rows = db.session.query(
        Session.lab_id,
        extract('dow', Session.login_time).label('dow'),
        func.count(Session.id).label('c'),
    ).filter(Session.login_time >= cutoff).group_by(Session.lab_id, 'dow').all()
    out = {}
    for r in rows:
        out.setdefault(r.lab_id, {})[int(r.dow)] = r.c
    return jsonify(out)

@analytics_bp.get('/heatmap')
@jwt_required()
def heatmap():
    cutoff = datetime.utcnow() - timedelta(weeks=8)
    rows = db.session.query(
        extract('hour', Session.login_time).label('h'),
        extract('dow',  Session.login_time).label('dow'),
        func.count(Session.id).label('c'),
    ).filter(Session.login_time >= cutoff).group_by('h','dow').all()
    data = {}
    for r in rows:
        data.setdefault(int(r.h), {})[int(r.dow)] = r.c
    return jsonify(data)

@analytics_bp.get('/summary')
@jwt_required()
def summary():
    today = datetime.utcnow().date()
    week  = datetime.utcnow() - timedelta(days=7)
    return jsonify({
        'sessions_today': Session.query.filter(func.date(Session.login_time)==today).count(),
        'sessions_week':  Session.query.filter(Session.login_time>=week).count(),
        'active_now':     Session.query.filter_by(logout_time=None).count(),
    })
