from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.schemas.analytics import AnalyticsOverviewResponse
from app.services.analytics_service import get_analytics_overview

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/overview", response_model=AnalyticsOverviewResponse)
def analytics_overview(
    range_key: str = Query(default="1m", pattern="^(1w|1m|1y)$"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_analytics_overview(db, current_user, range_key)
