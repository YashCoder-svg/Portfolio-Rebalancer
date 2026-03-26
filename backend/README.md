# Smart Portfolio Rebalancer Backend

FastAPI backend for portfolio tracking, market-aware rebalancing, alerts, and simulation.

## Features

- JWT authentication with bcrypt password hashing
- Portfolio CRUD for stocks, crypto, mutual funds, gold, and cash
- Target allocation management
- Intelligent rebalancing suggestions
- Risk profile based allocation recommendations
- Moving-average based market trend checks
- Tax-aware selling guidance for holdings under 1 year
- Allocation drift alerts and crash watch alerts
- Simulation endpoint for monthly vs yearly rebalancing

## Quick Start

1. Create a virtual environment and install dependencies:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

2. Copy the environment template:

```bash
copy .env.example .env
```

3. Start the API:

```bash
uvicorn app.main:app --reload
```

4. Optional: seed demo data:

```bash
python -m app.seed
```

5. Open docs:

```text
http://127.0.0.1:8000/docs
```

## Core Routes

- `POST /api/register`
- `POST /api/login`
- `GET /api/me`
- `GET /api/portfolio/dashboard`
- `GET /api/portfolio`
- `POST /api/portfolio`
- `PUT /api/portfolio/{asset_id}`
- `DELETE /api/portfolio/{asset_id}`
- `PUT /api/portfolio/targets`
- `GET /api/rebalance`
- `POST /api/rebalance/risk-profile`
- `GET /api/rebalance/simulation`
- `GET /api/alerts`

## Database Schema

- `users`
- `assets`
- `transactions`
- `target_allocations`
- `alerts`

## Production Notes

- Replace `SECRET_KEY` in `.env`
- Set `DATABASE_URL` to PostgreSQL or MySQL in production
- Add Alembic migrations before deploying to shared environments
- Use a background scheduler for periodic alert refresh jobs
