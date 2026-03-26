from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.db.session import get_db
from app.schemas.billing import BillingPlanResponse, CheckoutRequest, CheckoutResponse, SubscriptionResponse
from app.services.billing_service import activate_subscription, create_checkout_session, ensure_subscription, list_plans, serialize_subscription

router = APIRouter(prefix="/billing", tags=["billing"])


@router.get("/plans", response_model=list[BillingPlanResponse])
def plans():
    return list_plans()


@router.get("/subscription", response_model=SubscriptionResponse)
def subscription(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return serialize_subscription(ensure_subscription(db, current_user))


@router.post("/checkout", response_model=CheckoutResponse)
def checkout(payload: CheckoutRequest):
    settings = get_settings()
    return create_checkout_session(payload.plan_code, payload.provider, settings.app_base_url)


@router.post("/activate/{plan_code}", response_model=SubscriptionResponse)
def activate(
    plan_code: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return activate_subscription(db, current_user, plan_code)
