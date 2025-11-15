from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    idea_name = db.Column(db.String(200), nullable=True)
    idea = db.Column(db.Text, nullable=True)

    # Relationship to debates
    debates = db.relationship("Debate", backref="user", lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)


class Debate(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    gamemode = db.Column(db.String(80), nullable=False)
    difficulty = db.Column(db.String(80), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    # Store the entire debate as a single text block
    full_conversation = db.Column(db.Text, nullable=False)
    result = db.Column(db.String(20), nullable=True)  
    feedback = db.Column(db.Text, nullable=True)


class DebateSession(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    mode = db.Column(db.String(80), nullable=True)
    difficulty = db.Column(db.String(80), nullable=True)
    active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    messages = db.relationship("DebateMessage", backref="session", lazy=True)


class DebateMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    debate_session_id = db.Column(db.Integer, db.ForeignKey("debate_session.id"), nullable=False)
    sender = db.Column(db.String(32), nullable=False)
    text = db.Column(db.Text, nullable=False)
    round_number = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)