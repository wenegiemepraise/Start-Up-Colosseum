# Frontend — Tailwind setup (minimal)

These are the minimal steps to enable Tailwind in the frontend folder.

Open PowerShell and run:

```powershell
cd "c:\Users\prais\OneDrive\Desktop\Start-Up-Colosseum\frontend"
# Install project dependencies (if you haven't yet)
npm install

# Install Tailwind and PostCSS tools as dev dependencies
npm install -D tailwindcss postcss autoprefixer

# (Optional) Create Tailwind config and PostCSS config automatically
# npx tailwindcss init -p

# Start dev server (assuming create-react-app / react-scripts)
npm start
```

Notes:
- I added `src/index.css` with Tailwind directives and imported it in `src/index.js`.
- I added `tailwind.config.cjs` and `postcss.config.cjs` in the `frontend` folder.
- If your project uses a different build tool (Vite, Next.js), adapt the install and start commands accordingly.
