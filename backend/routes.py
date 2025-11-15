from flask import Blueprint, request, jsonify, session
from flask_cors import CORS, cross_origin #To allow cross-origin requests from React frontend
from models import db, User
from Bot import Bot

routes = Blueprint('routes', __name__)

@routes.route('/signup', methods=['POST', 'OPTIONS'])
@cross_origin(supports_credentials=True)
def signup():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({"message": "Username and password are required."})

    try:
        # Validate input
        if not username or len(username.strip()) == 0:
            print("Username is empty")
            return jsonify({"message": "Username cannot be empty"}), 400
        if not password or len(password.strip()) == 0:
            print("Password is empty")
            return jsonify({"message": "Password cannot be empty"}), 400

        # Check if user already exists
        existing_user = User.query.filter_by(username=username).first()
        if existing_user:
            print(f"User {username} already exists")
            return jsonify({"message": "Username already taken"}), 400

        new_user = User(username=username.strip())
        new_user.set_password(password)
        db.session.add(new_user)
        db.session.commit()
        
        #Add session info
        session["user_id"] = new_user.id
        session["user_name"] = username
        session["idea_name"] = "" # No idea has been given yet
       
        # Verify the user was actually saved
        saved_user = User.query.filter_by(username=username).first()
        if saved_user:
            print(f"Successfully created user: {username}")
            return jsonify({"message": "User registered successfully!"})
        else:
            print("User was not saved to database")
            return jsonify({"message": "Failed to create user"}), 500
    except Exception as e:
        print(f"Error creating user: {str(e)}")
        db.session.rollback()
        return jsonify({"message": f"Error creating user: {str(e)}"}), 500

@routes.route('/login', methods=["POST", "OPTIONS"])
@cross_origin(supports_credentials=True)
def login():
    try:
        data = request.get_json()
        username = data.get("username")
        password = data.get("password")

        print(f"Login attempt for user: {username}")  # Debug log

        if not username or not password:
            return jsonify({"message": "Username and password are required."}), 400

        user = User.query.filter_by(username=username).first()
        if not user:
            print(f"User not found: {username}")  # Debug log
            return jsonify({"message": "Invalid username or password."}), 401

        if not user.check_password(password):
            print(f"Invalid password for user: {username}")  # Debug log
            return jsonify({"message": "Invalid username or password."}), 401

        # Store user info in session
        session["user_id"] = user.id
        session["username"] = user.username
        session["idea_name"] = user.idea_name if user.idea_name else "" # Check if the user has an idea
        print(f"Successful login for user: {username}")  # Debug log

        return jsonify({
            "message": f"Welcome back, {user.username}!",
            "userId": user.id,
            "username": user.username
        }), 200

    except Exception as e:
        print(f"Login error: {str(e)}")  # Debug log
        return jsonify({"message": "An error occurred during login."}), 500


@routes.route('/difficulty', methods=["POST", "OPTIONS"])
@cross_origin(supports_credentials=True)
def difficulty():
    try:
        data = request.get_json()
        difficulty = data.get("difficulty")
        session["difficulty"] = difficulty
        return jsonify({"message": "Difficulty set successfully."}), 200
    except Exception as e:
        print(f"Error setting difficulty: {str(e)}")
        return jsonify({"message": "An error occurred while setting difficulty."}), 500

@routes.route('/mode', methods=["POST", "OPTIONS"])
@cross_origin(supports_credentials=True)
def mode():
    try:
        data = request.get_json()
        mode = data.get("mode")
        session["mode"] = mode
        return jsonify({"message": "Mode set successfully."}), 200
    except Exception as e:
        print(f"Error setting mode: {str(e)}")
        return jsonify({"message": "An error occurred while setting mode."}), 500

@routes.route('/idea', methods=["GET", "POST", "OPTIONS"])
@cross_origin(supports_credentials=True)
def idea():
    if request.method == "GET":
        idea_name = session.get("idea_name")
        if not idea_name:
            return jsonify({"message": "No idea set yet."}), 200
        else:
            return jsonify({
                "message": "User has idea set.",
                "idea_name": session.get("idea_name"),
                "idea": session.get("idea")
            }), 200

    elif request.method == "POST":
        try:
            data = request.get_json()
            idea_name = (data.get("idea_name") or "").strip()
            idea = (data.get("idea") or "").strip()

            if not idea_name or not idea:
                return jsonify({"message": "Idea name and idea content cannot be empty."}), 400

            # Save to session for quick access
            session["idea_name"] = idea_name
            session["idea"] = idea

            # Save idea to the database for the logged-in user
            user_id = session.get("user_id")  
            if not user_id:
                return jsonify({"message": "User not logged in."}), 401

            user = User.query.get(user_id)
            if not user:
                return jsonify({"message": "User not found."}), 404

            user.idea_name = idea_name
            user.idea = idea
            db.session.commit()

            return jsonify({"message": "Idea set successfully."}), 200

        except Exception as e:
            print(f"Error setting idea: {str(e)}")
            db.session.rollback()
            return jsonify({"message": "An error occurred while setting idea."}), 500

@routes.route('/arena', methods=["GET", "POST", "OPTIONS"])
@cross_origin(supports_credentials=True)
def arena():
    try:
        idea_name = session.get("idea_name")
        idea = session.get("idea")
        mode = session.get("mode")
        difficulty = session.get("difficulty")

        if not idea_name or not idea:
            return jsonify({"message": "No idea found for user."}), 400

        gladiator = Bot(
            gamemode=mode,
            difficulty=difficulty,
        )
        if request.method == "GET":
            opening_statement = gladiator.openingstatement(
                idea_name=idea_name,
                idea=idea
            )

            return jsonify({"message": opening_statement}), 200

        if request.method == "POST":
            data = request.get_json()
            user_refute = data.get("refute")

            if not user_refute:
                return jsonify({"message": "Refute cannot be empty."}), 400

            # Generate AI's counter-argument
            ai_response = gladiator.interact_with_user(user_input=user_refute)

            return jsonify({
                "message": "Response generated.",
                "ai_response": ai_response
            }), 200

        return jsonify({"message": "OK"}), 200

    except Exception as e:
        print(f"/arena error: {e}")
        return jsonify({"message": "Server error occurred in arena."}), 500

    
@routes.route('/result', methods=["POST", "OPTIONS"])
@cross_origin(supports_credentials=True)
def result():
    try:
        data = request.get_json()
        refutes = data.get("refutes")
        responses = data.get("responses")
        mode = session.get("mode")
        difficulty = session.get("difficulty")

        if not refutes or not responses:
            return jsonify({"message": "Refutes and responses are required."}), 400

        gladiator = Bot(
            gamemode=mode,
            difficulty=difficulty,
        )

        verdict = gladiator.verdict(refutes=refutes, responses=responses)

        return jsonify(verdict), 200

    except Exception as e:
        print(f"/result error: {e}")
        return jsonify({"message": "Server error occurred in result."}), 500


def init_app(app):
    app.register_blueprint(routes) 

