from pydantic import BaseModel


class AnalyticsMetric(BaseModel):
    label: str
    value: float
    description: str


class AnalyticsPoint(BaseModel):
    period: str
    portfolio_value: float
    benchmark_value: float


class AnalyticsOverviewResponse(BaseModel):
    range_key: str
    cagr: float
    volatility: float
    sharpe_ratio: float
    max_drawdown: float
    risk_level: str
    metrics: list[AnalyticsMetric]
    history: list[AnalyticsPoint]
