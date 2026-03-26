# Smart Portfolio Rebalancer SaaS

Production-style fintech SaaS starter built with:

- `frontend/`: React + Vite + Tailwind CSS
- `backend/`: FastAPI + SQLAlchemy
- Live portfolio dashboard, rebalancing engine, alerts, analytics, pricing, settings, and feature locking

## Pages

- `/dashboard`
- `/portfolio`
- `/rebalance`
- `/simulation`
- `/alerts`
- `/settings`
- `/pricing`

## SaaS Features Added

- Multi-page premium dark workspace with top navbar and sidebar
- Subscription system with `Free` and `Pro` plans
- Feature locks for AI insights, simulation, advanced analytics, and premium reports
- Demo checkout flow for local development
- Affiliate click tracking for broker CTA buttons
- Settings workspace for theme, broker, and investor preferences
- Analytics API with CAGR, volatility, Sharpe ratio, drawdown, and growth timeline
- Transaction history endpoint and portfolio operations page

## Run Locally

### Backend

```powershell
cd backend
copy .env.example .env
pip install -r requirements.txt
python -m app.seed
python -m uvicorn app.main:app --reload
```

Backend runs on `http://127.0.0.1:8000`.

### Frontend

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

Frontend runs on `http://127.0.0.1:5173`.

## Demo Login

- Email: `demo@portfolio.ai`
- Password: `Demo@12345`

## Demo Billing Mode

Billing currently runs in local demo mode:

- Pricing plans load from the backend
- Upgrade buttons call backend subscription endpoints
- The backend is ready for a real Stripe or Razorpay adapter inside `backend/app/services/billing_service.py`

## Verification

Frontend build:

```powershell
cd frontend
npm run build
```

Backend syntax check:

```powershell
python -m compileall backend/app
```
