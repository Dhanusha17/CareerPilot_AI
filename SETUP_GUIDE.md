# CareerPilot AI — setup

This is the original source merged with the repair package and deployment configuration. Use a new folder; keep your old project and database backup. No source-code pasting is needed. Never commit real credentials.

## Windows local setup

1. Extract the ZIP. Open the CareerPilot_AI folder in VS Code. Copy `.env.example` to `.env` and `frontend/.env.example` to `frontend/.env.local`. Fill in your existing PostgreSQL credentials and a newly generated JWT secret (`python -c "import secrets; print(secrets.token_hex(64))"`). Revoke the previously exposed Gemini key and put its replacement in `.env`. Leave Adzuna blank.
2. In a terminal in `backend`, run `python -m venv .venv`, then `.\.venv\Scripts\Activate.ps1`, then `python -m pip install -r requirements.txt`. Back up any existing database before running `python -m alembic upgrade head`. For a fresh database, create the database and user in PostgreSQL first. Run `python -m scripts.create_admin` only if you need a new admin. Run `python -m uvicorn app.main:app --reload --port 8000`.
3. In another terminal in `frontend`, run `npm ci` and `npm run dev`. Open http://localhost:5173 and http://localhost:8000/docs.
4. Test profile save, job creation/publishing, eligibility, application tracking, resume upload/save/print, interview practice, settings, and two separate student accounts. Verify pending/revoked accounts and cross-account access are denied. Run `npm run build` before pushing.

## Deployment

Create a private GitHub repository and verify staged files contain no credentials before committing. Create a Neon PostgreSQL database. On Render, use the included render.yaml or configure a Python web service with root `backend`, build `pip install -r requirements.txt`, start `sh start.sh`. Set DATABASE_URL to the private Neon connection string (with sslmode=require), JWT_SECRET_KEY, GEMINI_API_KEY, FRONTEND_URL and APP_ENV=production. Create the production admin using a secure backend shell with `python -m scripts.create_admin`. On Vercel import the repository with root `frontend`, Vite framework, and VITE_API_URL=https://YOUR-BACKEND/api. Set Render FRONTEND_URL to the actual Vercel origin and redeploy. Verify both services use HTTPS. Do not publish to students until security tests pass.

## Limitations

Adzuna discovery is deliberately not registered until provider access and terms are confirmed. AI remains admin-only. PDF export is browser print / Save as PDF; scanned PDF OCR is not included. Password change exists; email-based password recovery is not included. AI quota persists in PostgreSQL and counts attempted requests per UTC day. No live database, external AI, frontend dependency installation or end-to-end deployment was tested in the packaging environment. Hosting pricing and package availability are not verified. Python syntax validation passed.
