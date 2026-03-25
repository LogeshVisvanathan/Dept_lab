from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import check_password_hash
from models import User

auth_bp = Blueprint('auth', __name__)

@auth_bp.post('/login')
def login():
    d    = request.get_json()
    user = User.query.filter_by(username=d.get('username','')).first()
    if not user or not check_password_hash(user.password_hash, d.get('password','')):
        return jsonify({'error': 'Invalid credentials'}), 401
    token = create_access_token(identity=str(user.id))
    return jsonify({'token': token, 'user': user.to_dict()})

@auth_bp.post('/logout')
@jwt_required()
def logout():
    return jsonify({'message': 'Logged out'})

@auth_bp.get('/me')
@jwt_required()
def me():
    return jsonify(User.query.get_or_404(int(get_jwt_identity())).to_dict())
