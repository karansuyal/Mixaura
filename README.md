# Mixaura

Needs Python 3.11 or newer and Node.js 20 or newer. SQLite is used unless you set `DATABASE_URL`.

## Windows (PowerShell)
Terminal 1, the API:

    cd backend
    py -m venv .venv
    .\.venv\Scripts\python -m pip install -r requirements.txt
    if (-not (Test-Path .env)) { Copy-Item .env.example .env }
    .\.venv\Scripts\python -m alembic upgrade head
    .\.venv\Scripts\python -m uvicorn app.main:app --reload --host localhost --port 8000

Terminal 2, the web app:

    cd frontend
    npm.cmd ci
    npm.cmd run dev

Open http://localhost:5173. You should see the login page.

There is no need to activate the virtual environment, and `npm.cmd` avoids script execution policy errors.

## macOS and Linux
The same steps, using `python3 -m venv .venv`, `.venv/bin/python`, `cp` and `npm`.

## Tests
    cd backend
    .\.venv\Scripts\python -m pytest
    cd ..\frontend
    npm.cmd run build

## Notes
- Use `localhost` for both apps, not `127.0.0.1`, or the session cookie and origin check fail.
- "Try it out" at http://localhost:8000/docs is refused for POST requests, because only `APP_ORIGIN` is allowed.
- Backend settings are in `backend/.env`. Shell variables take priority.

## Browser test
With both servers running, from the project folder in PowerShell:

    .\backend\.venv\Scripts\python -m pip install playwright
    .\backend\.venv\Scripts\python -m playwright install chromium
    .\backend\.venv\Scripts\python e2e\run.py

Image Studio test (needs `pip install pillow playwright`): `python e2e/image.py`
