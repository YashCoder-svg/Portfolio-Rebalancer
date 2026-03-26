from sqlalchemy.orm import Session

from app.models.affiliate_click import AffiliateClick
from app.models.user import User


def track_affiliate_click(db: Session, user: User, broker: str, destination_url: str, context: str | None) -> dict:
    click = AffiliateClick(
        user_id=user.id,
        broker=broker,
        destination_url=destination_url,
        context=context,
    )
    db.add(click)
    db.commit()
    return {"redirect_url": destination_url, "tracked": True}
