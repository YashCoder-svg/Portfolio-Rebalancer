from datetime import date, datetime

from pydantic import BaseModel, Field

from app.models.asset import AssetType
from app.models.transaction import TransactionType


class AssetBase(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    symbol: str = Field(min_length=1, max_length=30)
    asset_type: AssetType
    category: str = Field(min_length=1, max_length=50)
    quantity: float = Field(gt=0)
    buy_price: float = Field(gt=0)
    purchase_date: date
    notes: str | None = Field(default=None, max_length=500)


class AssetCreate(AssetBase):
    pass


class AssetUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    symbol: str | None = Field(default=None, min_length=1, max_length=30)
    asset_type: AssetType | None = None
    category: str | None = Field(default=None, min_length=1, max_length=50)
    quantity: float | None = Field(default=None, gt=0)
    buy_price: float | None = Field(default=None, gt=0)
    purchase_date: date | None = None
    notes: str | None = Field(default=None, max_length=500)


class AssetResponse(AssetBase):
    id: int
    current_price: float | None = None
    current_value: float | None = None
    gain_loss: float | None = None
    gain_loss_pct: float | None = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class TransactionCreate(BaseModel):
    transaction_type: TransactionType
    quantity: float = Field(gt=0)
    price: float = Field(gt=0)
    transaction_date: date
    notes: str | None = Field(default=None, max_length=300)


class TransactionResponse(TransactionCreate):
    id: int
    asset_id: int
    asset_name: str | None = None
    asset_symbol: str | None = None
    asset_category: str | None = None
    created_at: datetime

    class Config:
        from_attributes = True


class TargetAllocationItem(BaseModel):
    category: str = Field(min_length=1, max_length=50)
    percentage: float = Field(gt=0, le=100)


class TargetAllocationResponse(TargetAllocationItem):
    id: int

    class Config:
        from_attributes = True
