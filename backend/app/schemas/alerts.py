from datetime import datetime

from pydantic import BaseModel

from app.models.alert import AlertType


class AlertResponse(BaseModel):
    id: int
    title: str
    message: str
    alert_type: AlertType
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True
