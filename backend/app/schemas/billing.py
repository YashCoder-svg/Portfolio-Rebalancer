from datetime import datetime

from pydantic import BaseModel


class BillingPlanResponse(BaseModel):
    code: str
    name: str
    monthly_price_inr: int
    description: str
    features: list[str]
    cta_label: str


class SubscriptionFeatureAccess(BaseModel):
    ai_insights: bool
    simulation: bool
    advanced_analytics: bool
    premium_reports: bool


class SubscriptionResponse(BaseModel):
    plan_code: str
    plan_name: str
    status: str
    billing_provider: str
    renewal_date: datetime | None
    is_pro: bool
    feature_access: SubscriptionFeatureAccess


class CheckoutRequest(BaseModel):
    plan_code: str
    provider: str = "demo"


class CheckoutResponse(BaseModel):
    provider: str
    checkout_url: str
    message: str
