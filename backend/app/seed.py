from datetime import date, timedelta

from app.core.security import get_password_hash
from app.db.base import Base
from app.db.session import SessionLocal, engine
from app import models  # noqa: F401
from app.models.asset import Asset, AssetType
from app.models.subscription import PlanCode, Subscription, SubscriptionStatus
from app.models.target_allocation import TargetAllocation
from app.models.transaction import Transaction, TransactionType
from app.models.user import RiskTolerance, User
from app.models.user_setting import UserSetting


def seed() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    existing_user = db.query(User).filter(User.email == "demo@portfolio.ai").first()
    if existing_user:
        db.close()
        return

    user = User(
        email="demo@portfolio.ai",
        full_name="Demo Investor",
        hashed_password=get_password_hash("Demo@12345"),
        age=32,
        income_level="high",
        risk_tolerance=RiskTolerance.moderate,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    assets = [
        Asset(
            user_id=user.id,
            name="Apple Inc.",
            symbol="AAPL",
            asset_type=AssetType.stock,
            category="stocks",
            quantity=10,
            buy_price=178.5,
            purchase_date=date.today() - timedelta(days=500),
            notes="Core tech holding",
        ),
        Asset(
            user_id=user.id,
            name="Bitcoin",
            symbol="BTC-USD",
            asset_type=AssetType.crypto,
            category="crypto",
            quantity=0.15,
            buy_price=52000,
            purchase_date=date.today() - timedelta(days=220),
            notes="High-risk growth position",
        ),
        Asset(
            user_id=user.id,
            name="Vanguard Balanced Index",
            symbol="VBINX",
            asset_type=AssetType.mutual_fund,
            category="mutual_fund",
            quantity=25,
            buy_price=42,
            purchase_date=date.today() - timedelta(days=740),
            notes="Long-term core fund",
        ),
    ]
    db.add_all(assets)
    db.commit()

    for asset in assets:
        db.refresh(asset)
        db.add(
            Transaction(
                asset_id=asset.id,
                transaction_type=TransactionType.buy,
                quantity=asset.quantity,
                price=asset.buy_price,
                transaction_date=asset.purchase_date,
                notes="Seed transaction",
            )
        )

    db.add_all(
        [
            TargetAllocation(user_id=user.id, category="stocks", percentage=50),
            TargetAllocation(user_id=user.id, category="crypto", percentage=20),
            TargetAllocation(user_id=user.id, category="mutual_fund", percentage=20),
            TargetAllocation(user_id=user.id, category="gold", percentage=10),
        ]
    )
    db.add(
        Subscription(
            user_id=user.id,
            plan_code=PlanCode.free,
            status=SubscriptionStatus.active,
            billing_provider="demo",
        )
    )
    db.add(
        UserSetting(
            user_id=user.id,
            theme="dark",
            preferred_broker="groww",
            notifications_enabled=True,
            ai_insights_enabled=True,
        )
    )

    db.commit()
    db.close()


if __name__ == "__main__":
    seed()
