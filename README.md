# Start-Up-Colosseum
Start-Up Gladiator is an AI-powered debate simulator where entrepreneurs “enter the arena” to pitch their startup idea against an AI “Gladiator” that challenges assumptions, identifies weaknesses, and provides actionable feedback. If the user successfully defends their idea through logical reasoning, the AI concedes symbolizing a “validated” idea.

## Features

- Landing experience with Monocraft brand typography
- Authentication flow that saves user ideas and persists them to the database
- Difficulty & gamemode selection that configures the debate session
- Multiplayer-like debate conversation powered by the OpenRouter (Llama 3.1) API
- Verdict generation that stores results/feedback, then renders on the Result page

## Architecture overview

- **Frontend:** React + Tailwind CSS served via `npm start`. Axios interacts with the Flask backend, and React Router drives navigation (`Welcome`, `LogInSignUp`, `Form`, `Arena`, `Result`, etc.).
- **Backend:** Flask with Flask-CORS, Flask-SQLAlchemy, Flask-Migrate, and OpenRouter/OpenAI SDK. REST routes cover signup/login, idea management, difficulty/mode selection, arena exchanges, and verdict persistence.
- **Database:** SQLite (`instance/app.db`) with `User`, `Debate`, `DebateSession`, and `DebateMessage` models. Sessions store lightweight metadata while large conversations persist in the database to avoid cookie-size limits.

## Local setup

### Backend

1. Make sure Python 3.12 is installed and the `.venv` of your choice is active.
2. `cd backend`
3. Install dependencies:
	```powershell
	pip install -r requirements.txt
	```
4. Create a `.env` file (not committed) with the following values:
	```ini
	FLASK_SECRET=<any-strong-secret>
	OPENROUTER_API_KEY=<your OpenRouter key>
	DATABASE_URL=sqlite:///instance/app.db  # optional override
	```
5. Ensure the `instance/` directory exists (Flask already creates it) and that `fonts/Monocraft` is copied in the frontend when building.
6. Run the app:
	```powershell
	python app.py
	```
	The backend listens on `http://localhost:5000` and uses filesystem sessions so only a tiny session cookie is sent to the browser.

### Frontend

1. `cd frontend`
2. Install dependencies:
	```powershell
	npm install
	```
3. Make sure the custom font file `public/fonts/Monocraft-Black.otf` exists (it is already committed). The CSS references `/fonts/Monocraft-Black.otf` so the font loads relative to the app root.
4. Start the dev server:
	```powershell
	npm start
	```
	This opens `http://localhost:3000` with the React SPA and communicates with the Flask backend via Axios.

## Workflow notes

- Authenticate via the `/Form` route to create or log in users; ideas are saved to the `User` model and `session`.
- After selecting difficulty/mode, the session data is used to seed the Bot dialogue. Each turn writes to `DebateMessage` so the Flask session stays small.
- Calling `/result` triggers the Bot verdict, persists the `Debate` record, and stores feedback/result. `/result/latest` simply reads the latest persisted verdict for rendering on the Result page.

## Maintenance tips

- If you change the data models, use `flask db init/migrate/upgrade` (Flask-Migrate) inside `backend`.
- Keep the `.env` secret values out of version control.
- Use the `session` helper to store only user IDs, idea metadata, difficulty, and the current `debate_session_id`. Conversation text should go into `DebateMessage` so cookies remain small.

## Testing & debugging

- Use your browser dev tools to inspect the network calls (`/signup`, `/login`, `/arena`, `/result`, `/result/latest`).
- Logs from Flask already print useful debugging info (login attempts, errors during verdict, etc.).
- Tailwind styles live in `frontend/src/index.css` and `tailwind.config.js` in case you need to customize themes.

## Deployment checklist

1. Set `FLASK_SECRET` and `OPENROUTER_API_KEY` in your production environment.
2. Configure CORS origins to the deployed domain instead of `localhost:3000`.
3. Build the frontend: `npm run build` and serve the static assets from your preferred host (e.g., Vercel, Netlify, or via Flask static middleware).
4. Use a production-ready session backend (Redis or database) once cookie size becomes a concern in production.
