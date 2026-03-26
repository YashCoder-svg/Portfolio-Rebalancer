from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.schemas.rebalance import (
    RebalanceResponse,
    RiskProfileRequest,
    RiskProfileResponse,
    SimulationResponse,
)
from app.services.rebalance_service import generate_rebalancing_plan, run_rebalance_simulation
from app.services.risk_service import recommend_allocation

router = APIRouter(tags=["rebalance"])


@router.get("/rebalance", response_model=RebalanceResponse)
def rebalance(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return generate_rebalancing_plan(db, current_user)


@router.post("/rebalance/risk-profile", response_model=RiskProfileResponse)
def risk_profile(payload: RiskProfileRequest):
    recommendations, explanation = recommend_allocation(
        payload.age, payload.income_level, payload.risk_tolerance
    )
    return {"recommended_allocations": recommendations, "explanation": explanation}


@router.get("/rebalance/simulation", response_model=SimulationResponse)
def simulation(
    scenario: str = Query(default="base", pattern="^(base|crash|bull)$"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return run_rebalance_simulation(db, current_user, scenario)
