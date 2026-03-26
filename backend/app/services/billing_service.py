from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.models.subscription import PlanCode, Subscription, SubscriptionStatus
from app.models.user import User

PLAN_CATALOG = {
    PlanCode.free: {
        "name": "Free",
        "monthly_price_inr": 0,
        "description": "For investors getting started with portfolio tracking.",
        "features": [
            "Basic portfolio tracking",
            "Allocation dashboard",
            "Limited rebalance suggestions",
        ],
        "cta_label": "Start Free",
    },
    PlanCode.pro_monthly: {
        "name": "Pro",
        "monthly_price_inr": 199,
        "description": "For serious investors who want analytics, AI context, and scenario planning.",
        "features": [
            "AI insights",
            "Tax-aware rebalancing",
            "Advanced analytics",
            "Simulation mode",
            "Premium reports",
        ],
        "cta_label": "Upgrade to Pro",
    },
}


def ensure_subscription(db: Session, user: User) -> Subscription:
    subscription = db.query(Subscription).filter(Subscription.user_id == user.id).first()
    if subscription:
        return subscription

    subscription = Subscription(
        user_id=user.id,
        plan_code=PlanCode.free,
        status=SubscriptionStatus.active,
    )
    db.add(subscription)
    db.commit()
    db.refresh(subscription)
    return subscription


def get_feature_access(subscription: Subscription) -> dict[str, bool]:
    is_pro = subscription.plan_code == PlanCode.pro_monthly and subscription.status in {
        SubscriptionStatus.active,
        SubscriptionStatus.trialing,
    }
    return {
        "ai_insights": is_pro,
        "simulation": is_pro,
        "advanced_analytics": is_pro,
        "premium_reports": is_pro,
    }


def serialize_subscription(subscription: Subscription) -> dict:
    plan = PLAN_CATALOG[subscription.plan_code]
    return {
        "plan_code": subscription.plan_code.value,
        "plan_name": plan["name"],
        "status": subscription.status.value,
        "billing_provider": subscription.billing_provider,
        "renewal_date": subscription.renewal_date,
        "is_pro": subscription.plan_code == PlanCode.pro_monthly,
        "feature_access": get_feature_access(subscription),
    }


def list_plans() -> list[dict]:
    return [
        {"code": code.value, **details}
        for code, details in PLAN_CATALOG.items()
    ]


def create_checkout_session(plan_code: str, provider: str, base_url: str) -> dict:
    normalized_plan = (
        PlanCode(plan_code).value if plan_code in {item.value for item in PlanCode} else PlanCode.free.value
    )
    target = "free" if normalized_plan == PlanCode.free.value else "pro"
    return {
        "provider": provider,
        "checkout_url": f"{base_url}/pricing?checkout=demo&plan={target}",
        "message": (
            "Demo billing mode is active. Clicking upgrade will provision the plan instantly. "
            "Replace billing_service.py with Stripe or Razorpay session creation in production."
        ),
    }


def activate_subscription(db: Session, user: User, plan_code: str, provider: str = "demo") -> dict:
    subscription = ensure_subscription(db, user)
    subscription.plan_code = PlanCode(plan_code)
    subscription.status = SubscriptionStatus.active
    subscription.billing_provider = provider
    subscription.renewal_date = (
        None if subscription.plan_code == PlanCode.free else datetime.utcnow() + timedelta(days=30)
    )
    db.commit()
    db.refresh(subscription)
    return serialize_subscription(subscription)
