from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from models import Lab, Machine

labs_bp = Blueprint('labs', __name__)

@labs_bp.get('/')
@jwt_required()
def get_all():
    return jsonify([l.to_dict() for l in Lab.query.all()])

@labs_bp.get('/status')
@jwt_required()
def status():
    return jsonify([l.to_dict() for l in Lab.query.all()])

@labs_bp.get('/<lab_id>')
@jwt_required()
def get_one(lab_id):
    return jsonify(Lab.query.get_or_404(lab_id).to_dict())

@labs_bp.get('/<lab_id>/machines')
@jwt_required()
def get_machines(lab_id):
    machines = Machine.query.filter_by(lab_id=lab_id).order_by(Machine.machine_number).all()
    return jsonify([m.to_dict() for m in machines])
