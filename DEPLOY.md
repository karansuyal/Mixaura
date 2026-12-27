# Deploy: Vercel (frontend) + Render (backend)

Browser -> https://mixaura-drab.vercel.app -> /api/* proxy -> https://mixaura-p5ro.onrender.com

## 1. Code push karein
Is folder ka code apne GitHub repo me daal dein.

## 2. Render (backend)
| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT` |

Environment variables:

    APP_ENV=production
    APP_ORIGIN=https://mixaura-drab.vercel.app
    COOKIE_SECURE=true
    DATABASE_URL=<Render PostgreSQL ka Internal Database URL>
    TRIAL_CREDITS=20

PostgreSQL ke bina production mode start nahi hoga.

## 3. Vercel (frontend)
Root Directory `frontend`, Framework `Vite`. Redeploy karein.
`VITE_API_URL` ki zaroorat nahi hai (production build use ignore karta hai).

## 4. Check
1. https://mixaura-drab.vercel.app/health par `{"status":"ok"}` dikhna chahiye.
2. Sign up karein, page refresh karein (login bana rehna chahiye).
3. Image Studio me ek project save karein.

## Dhyan dein
- APP_ORIGIN bilkul wahi URL ho jo browser me khulta hai. Preview URLs par signup/login "Origin not allowed" dega.
- Password reset email ke liye SMTP_* variables chahiye (backend/.env.example dekhein).
- Login rate limit abhi IP par hai; proxy ke peeche kai users ek hi limit share kar sakte hain.

## Admin
Pehle apna account banayein, phir Render par ADMIN_EMAILS=apka@email.com set karein. /admin aur /credits pages milenge.
