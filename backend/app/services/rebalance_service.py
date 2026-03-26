from __future__ import annotations

from collections import defaultdict
from datetime import date, datetime, timedelta

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.alert import Alert, AlertType
from app.models.asset import Asset
from app.models.target_allocation import TargetAllocation
from app.models.user import User
from app.services.market_service import get_market_snapshot


def _build_asset_positions(assets: list[Asset]) -> tuple[dict[str, float], dict[str, list[dict]], float]:
    category_values = defaultdict(float)
    asset_details = defaultdict(list)

    for asset in assets:
        market = get_market_snapshot(asset.symbol)
        current_value = asset.quantity * market.current_price
        category_values[asset.category] += current_value
        asset_details[asset.category].append(
            {
                "asset": asset,
                "current_value": current_value,
                "market": market,
            }
        )

    total_value = sum(category_values.values())
    return category_values, asset_details, total_value


def generate_rebalancing_plan(db: Session, user: User) -> dict:
    settings = get_settings()
    assets = db.query(Asset).filter(Asset.user_id == user.id).all()
    targets = db.query(TargetAllocation).filter(TargetAllocation.user_id == user.id).all()

    category_values, asset_details, total_value = _build_asset_positions(assets)
    target_lookup = {target.category: target.percentage for target in targets}

    breakdown = []
    suggestions = []
    alerts = []
    ai_insights = []
    risk_score = 0

    for category in set(list(category_values.keys()) + list(target_lookup.keys())):
        current_value = category_values.get(category, 0.0)
        current_pct = (current_value / total_value * 100) if total_value else 0.0
        target_pct = target_lookup.get(category, 0.0)
        deviation_pct = current_pct - target_pct

        breakdown.append(
            {
                "category": category,
                "current_value": round(current_value, 2),
                "current_percentage": round(current_pct, 2),
                "target_percentage": round(target_pct, 2),
                "deviation_percentage": round(deviation_pct, 2),
            }
        )

        target_value = total_value * (target_pct / 100)
        difference = current_value - target_value

        if abs(deviation_pct) < 1:
            continue

        if difference > 0:
            tax_note = None
            market_note = None
            should_reduce = True

            young_holdings = [
                item
                for item in asset_details.get(category, [])
                if item["asset"].purchase_date > date.today() - timedelta(days=365)
            ]
            bearish_assets = [
                item for item in asset_details.get(category, []) if item["market"].trend == "bearish"
            ]

            if young_holdings:
                tax_note = "Some holdings are under 1 year old, so selling may trigger higher taxes."
                should_reduce = False

            if bearish_assets:
                market_note = (
                    "Category is in a short-term downturn based on moving averages; avoid aggressive selling."
                )
                should_reduce = False

            action = "hold_reduce_later" if not should_reduce else "sell"
            reason = (
                f"{category.title()} is overweight by {round(deviation_pct, 2)}% compared with target allocation."
            )
            suggestions.append(
                {
                    "category": category,
                    "action": action,
                    "amount": round(abs(difference), 2),
                    "reason": reason,
                    "tax_note": tax_note,
                    "market_note": market_note,
                }
            )
            ai_insights.append(
                f"{category.title()} is overweight by {round(deviation_pct, 2)}%, so the engine prefers trimming or delaying sells based on tax and trend signals."
            )
        else:
            undervalued = any(
                item["market"].trend in {"bearish", "neutral"} and item["market"].recent_change_pct < 0
                for item in asset_details.get(category, [])
            )
            market_note = (
                "Recent weakness may offer a value entry if fundamentals remain strong."
                if undervalued
                else "Current pricing trend does not show a major discount signal."
            )
            suggestions.append(
                {
                    "category": category,
                    "action": "buy",
                    "amount": round(abs(difference), 2),
                    "reason": (
                        f"{category.title()} is underweight by {round(abs(deviation_pct), 2)}% relative to target."
                    ),
                    "tax_note": None,
                    "market_note": market_note,
                }
            )
            ai_insights.append(
                f"{category.title()} is underweight by {round(abs(deviation_pct), 2)}%, so fresh capital can restore the target mix."
            )

        if abs(deviation_pct) / 100 > settings.allocation_alert_threshold:
            alerts.append(f"{category.title()} allocation drift exceeds 5%.")
            risk_score += 1

    market_crash_assets = []
    for asset in assets:
        snapshot = get_market_snapshot(asset.symbol)
        if snapshot.recent_change_pct <= settings.market_crash_threshold:
            market_crash_assets.append(asset.name)

    if market_crash_assets:
        message = f"Crash watch: {', '.join(market_crash_assets)} moved sharply lower recently."
        alerts.append(message)
        ai_insights.append(
            "Short-term moving averages are weakening for part of the portfolio, so the system avoids aggressive exits into downside momentum."
        )
        risk_score += 1

        existing_crash_alert = (
            db.query(Alert)
            .filter(
                Alert.user_id == user.id,
                Alert.alert_type == AlertType.market_crash,
                Alert.title == "Market crash watch",
                Alert.created_at >= datetime.utcnow() - timedelta(hours=24),
            )
            .first()
        )
        if not existing_crash_alert:
            crash_alert = Alert(
                user_id=user.id,
                title="Market crash watch",
                message=message,
                alert_type=AlertType.market_crash,
            )
            db.add(crash_alert)
            db.commit()

    return {
        "total_value": round(total_value, 2),
        "breakdown": breakdown,
        "suggestions": suggestions,
        "alerts": alerts,
        "ai_insights": ai_insights,
        "risk_meter": "High" if risk_score >= 3 else "Medium" if risk_score >= 1 else "Low",
    }


def run_rebalance_simulation(db: Session, user: User, scenario: str = "base") -> dict:
    assets = db.query(Asset).filter(Asset.user_id == user.id).all()

    starting_value = 0.0
    points = []
    monthly_value = 0.0
    yearly_value = 0.0

    for month in range(1, 13):
        growth_factor_monthly = 1 + (0.007 + (month % 3) * 0.0015)
        growth_factor_yearly = 1 + (0.006 + (month % 4) * 0.001)

        if scenario == "crash":
            shock = 0.965 if month <= 4 else 1.01
            growth_factor_monthly *= shock
            growth_factor_yearly *= shock
        elif scenario == "bull":
            shock = 1.02 if month <= 6 else 1.013
            growth_factor_monthly *= shock
            growth_factor_yearly *= shock

        current_value = 0.0
        for asset in assets:
            snapshot = get_market_snapshot(asset.symbol)
            current_value += asset.quantity * snapshot.current_price

        if month == 1:
            starting_value = current_value
            monthly_value = current_value
            yearly_value = current_value

        monthly_value *= growth_factor_monthly
        yearly_value *= growth_factor_yearly

        if month in {3, 6, 9, 12}:
            monthly_value *= 1.005
        if month == 12:
            yearly_value *= 1.008

        points.append(
            {
                "period": f"Month {month}",
                "monthly_rebalance_value": round(monthly_value, 2),
                "yearly_rebalance_value": round(yearly_value, 2),
            }
        )

    return {
        "starting_value": round(starting_value, 2),
        "ending_monthly_value": round(monthly_value, 2),
        "ending_yearly_value": round(yearly_value, 2),
        "points": points,
        "scenario": scenario,
    }
