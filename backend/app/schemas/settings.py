from pydantic import BaseModel, EmailStr


class UserSettingsProfile(BaseModel):
    full_name: str
    email: EmailStr
    age: int | None
    income_level: str | None
    risk_tolerance: str | None


class UserPreferencesResponse(BaseModel):
    theme: str
    preferred_broker: str
    notifications_enabled: bool
    ai_insights_enabled: bool


class SettingsResponse(BaseModel):
    profile: UserSettingsProfile
    preferences: UserPreferencesResponse


class UpdateSettingsRequest(BaseModel):
    full_name: str
    age: int | None = None
    income_level: str | None = None
    risk_tolerance: str | None = None
    theme: str
    preferred_broker: str
    notifications_enabled: bool
    ai_insights_enabled: bool
