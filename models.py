from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Lab(db.Model):
    __tablename__ = 'labs'
    id          = db.Column(db.String(10),  primary_key=True)
    name        = db.Column(db.String(20),  nullable=False)
    full_name   = db.Column(db.String(100), nullable=False)
    floor       = db.Column(db.String(50))
    total_seats = db.Column(db.Integer,     nullable=False)

    def to_dict(self):
        active = Session.query.filter_by(lab_id=self.id, logout_time=None).count()
        return {
            'id': self.id, 'name': self.name, 'full_name': self.full_name,
            'floor': self.floor, 'total_seats': self.total_seats,
            'occupied': active,
            'utilization_pct': round(active / self.total_seats * 100, 1) if self.total_seats else 0,
        }


class Machine(db.Model):
    __tablename__ = 'machines'
    id             = db.Column(db.Integer,    primary_key=True)
    lab_id         = db.Column(db.String(10), db.ForeignKey('labs.id'), nullable=False)
    machine_number = db.Column(db.Integer,    nullable=False)
    label          = db.Column(db.String(20), nullable=False, unique=True)
    status         = db.Column(db.String(20), default='free')   # free|occupied|maintenance
    hostname       = db.Column(db.String(100))
    ip_address     = db.Column(db.String(50))
    agent_version  = db.Column(db.String(20))
    last_heartbeat = db.Column(db.DateTime)
    username       = db.Column(db.String(100))   # current user
    assigned_user  = db.Column(db.String(100))   # reserved for specific user (e.g. roll number)

    def to_dict(self):
        return {
            'id': self.id, 'lab_id': self.lab_id,
            'machine_number': self.machine_number, 'label': self.label,
            'status': self.status, 'hostname': self.hostname,
            'ip_address': self.ip_address, 'agent_version': self.agent_version,
            'username': self.username,
            'assigned_user': self.assigned_user,
            'last_heartbeat': self.last_heartbeat.isoformat() if self.last_heartbeat else None,
        }


class Session(db.Model):
    __tablename__ = 'sessions'
    id           = db.Column(db.Integer,     primary_key=True)
    lab_id       = db.Column(db.String(10),  db.ForeignKey('labs.id'),     nullable=False)
    machine_id   = db.Column(db.Integer,     db.ForeignKey('machines.id'), nullable=False)
    username     = db.Column(db.String(100), nullable=False)
    email        = db.Column(db.String(120))
    role         = db.Column(db.String(20))   # Student | Faculty
    login_time   = db.Column(db.DateTime,    default=datetime.utcnow)
    logout_time  = db.Column(db.DateTime)
    duration_min = db.Column(db.Integer)
    machine      = db.relationship('Machine', backref='sessions')

    def to_dict(self):
        if self.duration_min is not None:
            dur = f"{self.duration_min // 60}h {self.duration_min % 60}m"
        elif self.login_time:
            mins = int((datetime.utcnow() - self.login_time).total_seconds() / 60)
            dur  = f"{mins // 60}h {mins % 60}m"
        else:
            dur = "0m"
        return {
            'id': self.id, 'lab_id': self.lab_id,
            'machine_label': self.machine.label if self.machine else '',
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'login_time':  self.login_time.strftime('%I:%M %p')  if self.login_time  else None,
            'logout_time': self.logout_time.strftime('%I:%M %p') if self.logout_time else None,
            'duration': dur,
            'status': 'ended' if self.logout_time else 'active',
        }


class AgentEvent(db.Model):
    __tablename__ = 'agent_events'
    id         = db.Column(db.Integer,    primary_key=True)
    lab_id     = db.Column(db.String(10), db.ForeignKey('labs.id'))
    machine_id = db.Column(db.Integer,    db.ForeignKey('machines.id'))
    event_type = db.Column(db.String(20))   # LOGIN | LOGOUT | HEARTBEAT
    username   = db.Column(db.String(100))
    timestamp  = db.Column(db.DateTime, default=datetime.utcnow)
    agent_ver  = db.Column(db.String(20))
    ip_address = db.Column(db.String(50))

    def to_dict(self):
        return {
            'id': self.id, 'lab_id': self.lab_id, 'machine_id': self.machine_id,
            'event_type': self.event_type, 'username': self.username,
            'timestamp': self.timestamp.strftime('%H:%M:%S') if self.timestamp else None,
            'agent_ver': self.agent_ver, 'ip_address': self.ip_address,
        }


class User(db.Model):
    __tablename__ = 'users'
    id            = db.Column(db.Integer,     primary_key=True)
    username      = db.Column(db.String(80),  unique=True, nullable=False)
    email         = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role          = db.Column(db.String(20),  default='Student') # Student | Faculty | Admin
    created_at    = db.Column(db.DateTime,    default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
