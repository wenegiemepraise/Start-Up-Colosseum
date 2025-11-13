from flask import Flask
from models import db
from routes import init_app
from dotenv import load_dotenv
from flask_cors import CORS
import os
from flask_migrate import Migrate

load_dotenv()

def create_app():
    app = Flask(__name__, static_folder=None)
    
    # Ensure instance folder exists
    instance_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'instance')
    os.makedirs(instance_path, exist_ok=True)
    
    # Configure database
    db_path = os.path.join(instance_path, 'app.db')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', f'sqlite:///{db_path}')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SECRET_KEY'] = os.getenv('FLASK_SECRET', 'dev-secret')
    
    # Configure CORS
    app.config['CORS_HEADERS'] = 'Content-Type'
    app.config['CORS_SUPPORTS_CREDENTIALS'] = True
    app.config['CORS_ORIGINS'] = ['http://localhost:3000']
    
    # Configure session
    app.config['SESSION_TYPE'] = 'filesystem'
    app.config['SESSION_COOKIE_HTTPONLY'] = True
    app.config['SESSION_COOKIE_SECURE'] = False  
    app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'

    db.init_app(app)
    
    # Initialize CORS before registering routes
    CORS(app, 
         resources={r"/*": {"origins": "http://localhost:3000"}},
         supports_credentials=True,
         allow_headers=["Content-Type"],
         methods=["GET", "POST", "OPTIONS"])
    
    init_app(app)  # registers routes
    migrate = Migrate(app, db) # Allow for the database to be updated wihtout terminating the database and building a new one.

    # create DB if missing (for sqlite)
    with app.app_context():
        db.create_all()

    return app

if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5000)), debug=True)