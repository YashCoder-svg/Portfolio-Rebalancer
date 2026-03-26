from __future__ import annotations

from math import sqrt

from sqlalchemy.orm import Session

from app.models.asset import Asset
from app.models.user import User
from app.services.market_service import get_market_snapshot

RANGE_CONFIG = {
    "1w": {"points": 7, "annualization": 252, "label": "Day"},
    "1m": {"points": 30, "annualization": 252, "label": "Day"},
    "1y": {"points": 12, "annualization": 12, "label": "Month"},
}

CATEGORY_VOL_MULTIPLIER = {
    "stocks": 1.0,
    "crypto": 2.4,
    "mutual_fund": 0.8,
    "gold": 0.6,
    "cash": 0.15,
}


def _empty_response(range_key: str) -> dict:
    return {
        "range_key": range_key,
        "cagr": 0.0,
        "volatility": 0.0,
        "sharpe_ratio": 0.0,
        "max_drawdown": 0.0,
        "risk_level": "Low",
        "metrics": [],
        "history": [],
    }


def get_analytics_overview(db: Session, user: User, range_key: str) -> dict:
    config = RANGE_CONFIG.get(range_key, RANGE_CONFIG["1m"])
    assets = db.query(Asset).filter(Asset.user_id == user.id).all()
    if not assets:
        return _empty_response(range_key)

    total_value = 0.0
    weighted_change = 0.0
    weighted_volatility = 0.0

    for asset in assets:
        snapshot = get_market_snapshot(asset.symbol)
        current_value = asset.quantity * snapshot.current_price
        total_value += current_value
        category_vol = CATEGORY_VOL_MULTIPLIER.get(asset.category, 1.0)
        weighted_change += current_value * snapshot.recent_change_pct
        weighted_volatility += current_value * abs(snapshot.recent_change_pct) * category_vol

    if total_value <= 0:
        return _empty_response(range_key)

    mean_change = weighted_change / total_value
    volatility = max(weighted_volatility / total_value, 0.01)
    periods = config["points"]
    label = config["label"]
    annualization = config["annualization"]

    starting_value = total_value * (1 - mean_change * min(periods / 6, 1.2))
    history = []
    returns = []
    running_value = starting_value
    benchmark_value = starting_value * 0.98

    for index in range(periods):
        trend_component = mean_change / max(periods / 3, 1)
        wave = ((index % 4) - 1.5) * (volatility / max(periods * 2, 1))
        step_return = trend_component + wave
        running_value *= 1 + step_return
        benchmark_value *= 1 + 0.0025
        returns.append(step_return)
        history.append(
            {
                "period": f"{label} {index + 1}",
                "portfolio_value": round(running_value, 2),
                "benchmark_value": round(benchmark_value, 2),
            }
        )

    total_return = (running_value / starting_value) - 1 if starting_value else 0.0
    years = max(periods / annualization, 1 / annualization)
    cagr = (1 + total_return) ** (1 / years) - 1 if total_return > -1 else 0.0
    realized_volatility = (
        (sum((value - (sum(returns) / len(returns))) ** 2 for value in returns) / max(len(returns), 1)) ** 0.5
    ) * sqrt(annualization)
    sharpe_ratio = (((sum(returns) / len(returns)) * annualization) - 0.06) / realized_volatility if realized_volatility else 0.0

    peak = history[0]["portfolio_value"]
    max_drawdown = 0.0
    for point in history:
        peak = max(peak, point["portfolio_value"])
        drawdown = (point["portfolio_value"] / peak) - 1 if peak else 0.0
        max_drawdown = min(max_drawdown, drawdown)

    risk_level = "Low"
    if realized_volatility >= 0.18:
        risk_level = "High"
    elif realized_volatility >= 0.1:
        risk_level = "Medium"

    return {
        "range_key": range_key,
        "cagr": round(cagr, 4),
        "volatility": round(realized_volatility, 4),
        "sharpe_ratio": round(sharpe_ratio, 4),
        "max_drawdown": round(max_drawdown, 4),
        "risk_level": risk_level,
        "metrics": [
            {"label": "CAGR", "value": round(cagr * 100, 2), "description": "Annualized growth rate"},
            {"label": "Volatility", "value": round(realized_volatility * 100, 2), "description": "Annualized return volatility"},
            {"label": "Sharpe Ratio", "value": round(sharpe_ratio, 2), "description": "Risk-adjusted return"},
            {"label": "Max Drawdown", "value": round(abs(max_drawdown) * 100, 2), "description": "Largest peak-to-trough fall"},
        ],
        "history": history,
    }
