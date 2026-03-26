from pydantic import BaseModel, EmailStr, Field

from app.models.user import RiskTolerance


class UserRegister(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=150)
    password: str = Field(min_length=8, max_length=128)
    age: int | None = Field(default=None, ge=18, le=100)
    income_level: str | None = Field(default=None, max_length=50)
    risk_tolerance: RiskTolerance | None = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    age: int | None
    income_level: str | None
    risk_tolerance: RiskTolerance | None

    class Config:
        from_attributes = True
