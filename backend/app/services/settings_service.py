from sqlalchemy.orm import Session

from app.models.user import RiskTolerance, User
from app.models.user_setting import UserSetting


def ensure_user_settings(db: Session, user: User) -> UserSetting:
    settings = db.query(UserSetting).filter(UserSetting.user_id == user.id).first()
    if settings:
        return settings

    settings = UserSetting(user_id=user.id)
    db.add(settings)
    db.commit()
    db.refresh(settings)
    return settings


def serialize_settings(user: User, settings: UserSetting) -> dict:
    return {
        "profile": {
            "full_name": user.full_name,
            "email": user.email,
            "age": user.age,
            "income_level": user.income_level,
            "risk_tolerance": user.risk_tolerance.value if user.risk_tolerance else None,
        },
        "preferences": {
            "theme": settings.theme,
            "preferred_broker": settings.preferred_broker,
            "notifications_enabled": settings.notifications_enabled,
            "ai_insights_enabled": settings.ai_insights_enabled,
        },
    }


def update_settings(db: Session, user: User, payload) -> dict:
    settings = ensure_user_settings(db, user)

    user.full_name = payload.full_name
    user.age = payload.age
    user.income_level = payload.income_level
    user.risk_tolerance = (
        RiskTolerance(payload.risk_tolerance) if payload.risk_tolerance else None
    )

    settings.theme = payload.theme
    settings.preferred_broker = payload.preferred_broker
    settings.notifications_enabled = payload.notifications_enabled
    settings.ai_insights_enabled = payload.ai_insights_enabled

    db.commit()
    db.refresh(user)
    db.refresh(settings)
    return serialize_settings(user, settings)
