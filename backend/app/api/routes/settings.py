from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.schemas.settings import SettingsResponse, UpdateSettingsRequest
from app.services.settings_service import ensure_user_settings, serialize_settings, update_settings

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("", response_model=SettingsResponse)
def get_settings_route(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    settings = ensure_user_settings(db, current_user)
    return serialize_settings(current_user, settings)


@router.put("", response_model=SettingsResponse)
def update_settings_route(
    payload: UpdateSettingsRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return update_settings(db, current_user, payload)
