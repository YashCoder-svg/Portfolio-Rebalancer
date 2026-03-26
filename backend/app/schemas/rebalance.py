from pydantic import BaseModel


class AllocationBreakdown(BaseModel):
    category: str
    current_value: float
    current_percentage: float
    target_percentage: float
    deviation_percentage: float


class RebalanceSuggestion(BaseModel):
    category: str
    action: str
    amount: float
    reason: str
    tax_note: str | None = None
    market_note: str | None = None


class RebalanceResponse(BaseModel):
    total_value: float
    breakdown: list[AllocationBreakdown]
    suggestions: list[RebalanceSuggestion]
    alerts: list[str]
    ai_insights: list[str]
    risk_meter: str


class RiskProfileRequest(BaseModel):
    age: int
    income_level: str
    risk_tolerance: str


class RiskProfileResponse(BaseModel):
    recommended_allocations: list[dict]
    explanation: str


class SimulationPoint(BaseModel):
    period: str
    monthly_rebalance_value: float
    yearly_rebalance_value: float


class SimulationResponse(BaseModel):
    starting_value: float
    ending_monthly_value: float
    ending_yearly_value: float
    points: list[SimulationPoint]
    scenario: str = "base"
