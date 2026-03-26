from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.schemas.affiliate import AffiliateClickRequest, AffiliateClickResponse
from app.services.affiliate_service import track_affiliate_click

router = APIRouter(prefix="/affiliate", tags=["affiliate"])


@router.post("/click", response_model=AffiliateClickResponse)
def click(
    payload: AffiliateClickRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return track_affiliate_click(
        db,
        current_user,
        broker=payload.broker,
        destination_url=str(payload.destination_url),
        context=payload.context,
    )
