import json
from types import SimpleNamespace
from flask import Blueprint, request, jsonify, session
from flask_cors import CORS, cross_origin #To allow cross-origin requests from React frontend
from models import db, User, Debate, DebateSession, DebateMessage
from Bot import Bot

routes = Blueprint('routes', __name__)


def _start_new_session(user_id, mode, difficulty):
    prev_id = session.get("debate_session_id")
    if prev_id:
        prev = DebateSession.query.get(prev_id)
        if prev:
            prev.active = False
    debate_session = DebateSession(user_id=user_id, mode=mode, difficulty=difficulty)
    db.session.add(debate_session)
    db.session.commit()
    session["debate_session_id"] = debate_session.id
    return debate_session


def _current_session():
    session_id = session.get("debate_session_id")
    if not session_id:
        return None
    return DebateSession.query.get(session_id)


def _get_conversation_text(debate_session):
    lines = []
    messages = (
        DebateMessage.query
        .filter_by(debate_session_id=debate_session.id)
        .order_by(DebateMessage.created_at)
        .all()
    )
    for msg in messages:
        lines.append(f"{msg.sender}: {msg.text}")
    return lines


def _append_message(debate_session, sender, text, round_number=None):
    if not debate_session or not text:
        return
    message = DebateMessage(
        debate_session_id=debate_session.id,
        sender=sender,
        text=text,
        round_number=round_number
    )
    db.session.add(message)
    db.session.commit()

@routes.route('/welcome', methods=['POST'])
@cross_origin(supports_credentials=True)
def welcome():
    session.clear()
    return jsonify({"message": "A new session has started"})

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

        print(user.id, user.username, user.idea_name, user.idea)  # Debug log
        # Store user info in session
        session["user_id"] = user.id
        session["username"] = user.username
        session["idea_name"] = user.idea_name if user.idea_name else "" # Check if the user has an idea
        session["idea"] = user.idea if user.idea else ""
        print(f"Successful login for user: {username}")  # Debug log

        return jsonify({
            "message": f"Welcome back, {user.username}!",
            "userId": user.id,
            "username": user.username,
            "idea_name": session.get("idea_name"),
            "idea": session.get("idea")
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
            print(idea_name, idea, mode, difficulty)
            return jsonify({"message": "No idea found for user."}), 400
            

        # Initialize session storage for conversation if not already
        if "ai_refutes" not in session:
            session["ai_refutes"] = []
        if "user_responses" not in session:
            session["user_responses"] = []

        gladiator = Bot(
            gamemode=mode,
            difficulty=difficulty,
        )

        if request.method == "GET":
            opening_statement = gladiator.openingstatement(
                idea_name=idea_name,
                idea=idea
            )
            # Store opening statement as first AI response
            session["ai_refutes"].append(opening_statement)
            session.modified = True

            return jsonify({"message": opening_statement}), 200

        if request.method == "POST":
            data = request.get_json()
            user_refute = data.get("refute")
            round_number = data.get("round")

            if not user_refute:
                return jsonify({"message": "Refute cannot be empty."}), 400

            # Store user response
            user_responses = session.get("user_responses")
            user_responses.append(user_refute)
            session["user_responses"] = user_responses

            # Generate AI's counter-argument
            ai_response = gladiator.interact_with_user(
                user_input=user_refute,
                round_number=round_number,
                idea_name=idea_name,
                idea=idea
            )

            # Store AI response
            ai_refutes = session.get("ai_refutes")
            ai_refutes.append(ai_response)
            session["ai_refutes"] = ai_refutes
            session.modified = True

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
        ai_refutes = session.get("ai_refutes", [])
        user_responses = session.get("user_responses", [])

        verdict = gladiator.verdict(refutes=ai_refutes, responses=user_responses)
        result_value = verdict.get("result", "draw")
        feedback_value = verdict.get("feedback", "")

        user_id = session.get("user_id")
        if user_id:
            conversation_lines = []
            max_entries = max(len(ai_refutes), len(user_responses))
            for idx in range(max_entries):
                if idx < len(ai_refutes):
                    conversation_lines.append(f"Gladiator: {ai_refutes[idx]}")
                if idx < len(user_responses):
                    conversation_lines.append(f"User: {user_responses[idx]}")

            debate = Debate(
                user_id=user_id,
                gamemode=mode or "General Mode",
                difficulty=difficulty or "Medium",
                full_conversation="\n".join(conversation_lines),
                result=result_value,
                feedback=feedback_value
            )
            db.session.add(debate)
            db.session.commit()

        return jsonify({
            "result": result_value,
            "feedback": feedback_value
        }), 200

    except Exception as e:
        print(f"/result error: {e}")
        return jsonify({"message": "Server error occurred in result."}), 500


@routes.route('/result/latest', methods=["GET", "OPTIONS"])
@cross_origin(supports_credentials=True)
def latest_result():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"message": "User not logged in."}), 401

    debate = (
        Debate.query
        .filter_by(user_id=user_id)
        .order_by(Debate.created_at.desc())
        .first()
    )

    if not debate:
        return jsonify({"message": "No debates recorded yet."}), 404

    return jsonify({
        "result": debate.result or "draw",
        "feedback": debate.feedback or "",
        "raw": debate.full_conversation or ""
    }), 200


@routes.route('/debates', methods=["GET", "OPTIONS"])
@cross_origin(supports_credentials=True)
def list_debates():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"message": "User not logged in."}), 401

    user_debates = (
        Debate.query
        .filter_by(user_id=user_id)
        .order_by(Debate.created_at.desc())
        .all()
    )

    return jsonify({
        "debates": [
            {
                "id": debate.id,
                "created_at": debate.created_at.isoformat(),
                "gamemode": debate.gamemode,
                "difficulty": debate.difficulty,
                "result": debate.result,
                "feedback": debate.feedback,
                "snippet": (debate.full_conversation or "")[:400]
            }
            for debate in user_debates
        ]
    }), 200


@routes.route('/debates/<int:debate_id>', methods=["GET", "OPTIONS"])
@cross_origin(supports_credentials=True)
def get_debate(debate_id):
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"message": "User not logged in."}), 401

    debate = Debate.query.filter_by(id=debate_id, user_id=user_id).first()
    if not debate:
        return jsonify({"message": "Debate not found."}), 404

    return jsonify({
        "id": debate.id,
        "created_at": debate.created_at.isoformat(),
        "gamemode": debate.gamemode,
        "difficulty": debate.difficulty,
        "result": debate.result,
        "feedback": debate.feedback,
        "full_conversation": debate.full_conversation or "",
    }), 200

@routes.route('/logout', methods=["POST", "OPTIONS"])
@cross_origin(supports_credentials=True)
def logout():
    session.clear()
    return jsonify({"message": "Logged out successfully."}), 200

@routes.route('/profile', methods=["GET", "OPTIONS"])
@cross_origin(supports_credentials=True)
def profile():
    try:
        username = session.get("username")
        idea_name = session.get("idea_name")
        idea = session.get("idea")

        return jsonify({
            "username": username,
            "idea_name": idea_name,
            "idea": idea
        }), 200
    except Exception as e:
        print(f"An error has occured: {e}")
        return jsonify({"message": f"An error has occured: {e}"}), 500



def init_app(app):
    app.register_blueprint(routes)

