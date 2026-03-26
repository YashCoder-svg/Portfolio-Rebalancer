from collections import defaultdict

from sqlalchemy.orm import Session

from app.models.alert import Alert, AlertType
from app.models.asset import Asset
from app.models.target_allocation import TargetAllocation
from app.models.transaction import Transaction, TransactionType
from app.models.user import User
from app.schemas.portfolio import AssetCreate, AssetUpdate, TransactionCreate
from app.services.market_service import get_market_snapshot


def create_asset(db: Session, user: User, payload: AssetCreate) -> Asset:
    asset = Asset(user_id=user.id, **payload.model_dump())
    db.add(asset)
    db.commit()
    db.refresh(asset)

    transaction = Transaction(
        asset_id=asset.id,
        transaction_type=TransactionType.buy,
        quantity=asset.quantity,
        price=asset.buy_price,
        transaction_date=asset.purchase_date,
        notes="Initial asset creation",
    )
    db.add(transaction)
    db.commit()
    return asset


def update_asset(db: Session, asset: Asset, payload: AssetUpdate) -> Asset:
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(asset, field, value)
    db.commit()
    db.refresh(asset)
    return asset


def delete_asset(db: Session, asset: Asset) -> None:
    db.delete(asset)
    db.commit()


def add_transaction(db: Session, asset: Asset, payload: TransactionCreate) -> Transaction:
    transaction = Transaction(asset_id=asset.id, **payload.model_dump())
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    return transaction


def replace_target_allocations(db: Session, user: User, items: list[dict]) -> list[TargetAllocation]:
    db.query(TargetAllocation).filter(TargetAllocation.user_id == user.id).delete()
    records = [TargetAllocation(user_id=user.id, **item) for item in items]
    db.add_all(records)
    db.commit()
    for record in records:
        db.refresh(record)
    return records


def serialize_asset_with_market(asset: Asset) -> dict:
    snapshot = get_market_snapshot(asset.symbol)
    current_value = asset.quantity * snapshot.current_price
    invested_value = asset.quantity * asset.buy_price
    gain_loss = current_value - invested_value
    gain_loss_pct = (gain_loss / invested_value * 100) if invested_value else 0.0

    return {
        "id": asset.id,
        "name": asset.name,
        "symbol": asset.symbol,
        "asset_type": asset.asset_type,
        "category": asset.category,
        "quantity": asset.quantity,
        "buy_price": asset.buy_price,
        "purchase_date": asset.purchase_date,
        "notes": asset.notes,
        "created_at": asset.created_at,
        "updated_at": asset.updated_at,
        "current_price": round(snapshot.current_price, 2),
        "current_value": round(current_value, 2),
        "gain_loss": round(gain_loss, 2),
        "gain_loss_pct": round(gain_loss_pct, 2),
    }


def get_dashboard_data(db: Session, user: User) -> dict:
    assets = db.query(Asset).filter(Asset.user_id == user.id).all()
    enriched_assets = [serialize_asset_with_market(asset) for asset in assets]

    total_value = sum(asset["current_value"] for asset in enriched_assets)
    total_cost = sum(asset["quantity"] * asset["buy_price"] for asset in enriched_assets)
    profit_loss = total_value - total_cost
    profit_loss_pct = (profit_loss / total_cost * 100) if total_cost else 0.0

    allocation_map = defaultdict(float)
    for asset in enriched_assets:
        allocation_map[asset["category"]] += asset["current_value"]

    allocation = [
        {
            "category": category,
            "value": round(value, 2),
            "percentage": round((value / total_value * 100), 2) if total_value else 0.0,
        }
        for category, value in allocation_map.items()
    ]

    return {
        "total_value": round(total_value, 2),
        "profit_loss": round(profit_loss, 2),
        "profit_loss_pct": round(profit_loss_pct, 2),
        "assets": enriched_assets,
        "allocation": allocation,
    }


def refresh_alerts(db: Session, user: User, dashboard_data: dict, alert_threshold: float) -> list[Alert]:
    targets = {
        item.category: item.percentage / 100
        for item in db.query(TargetAllocation).filter(TargetAllocation.user_id == user.id).all()
    }

    db.query(Alert).filter(Alert.user_id == user.id, Alert.alert_type == AlertType.allocation).delete()

    generated_alerts = []
    for item in dashboard_data["allocation"]:
        target = targets.get(item["category"])
        if target is None:
            continue
        deviation = abs((item["percentage"] / 100) - target)
        if deviation > alert_threshold:
            generated_alerts.append(
                Alert(
                    user_id=user.id,
                    title=f"{item['category'].title()} allocation drift",
                    message=(
                        f"{item['category'].title()} is off target by {round(deviation * 100, 2)}%. "
                        "Consider rebalancing soon."
                    ),
                    alert_type=AlertType.allocation,
                )
            )

    if generated_alerts:
        db.add_all(generated_alerts)
    db.commit()
    return db.query(Alert).filter(Alert.user_id == user.id).order_by(Alert.created_at.desc()).all()
