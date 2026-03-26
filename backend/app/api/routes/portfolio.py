from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.db.session import get_db
from app.models.asset import Asset
from app.models.target_allocation import TargetAllocation
from app.models.transaction import Transaction
from app.schemas.portfolio import (
    AssetCreate,
    AssetResponse,
    AssetUpdate,
    TargetAllocationItem,
    TargetAllocationResponse,
    TransactionCreate,
    TransactionResponse,
)
from app.services.portfolio_service import (
    add_transaction,
    create_asset,
    delete_asset,
    get_dashboard_data,
    refresh_alerts,
    replace_target_allocations,
    serialize_asset_with_market,
    update_asset,
)

router = APIRouter(prefix="/portfolio", tags=["portfolio"])


@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    data = get_dashboard_data(db, current_user)
    refresh_alerts(db, current_user, data, get_settings().allocation_alert_threshold)
    return data


@router.get("", response_model=list[AssetResponse])
def list_assets(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    assets = db.query(Asset).filter(Asset.user_id == current_user.id).all()
    return [serialize_asset_with_market(asset) for asset in assets]


@router.post("", response_model=AssetResponse)
def create_portfolio_asset(
    payload: AssetCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    asset = create_asset(db, current_user, payload)
    return serialize_asset_with_market(asset)


@router.put("/{asset_id}", response_model=AssetResponse)
def edit_portfolio_asset(
    asset_id: int,
    payload: AssetUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    asset = (
        db.query(Asset)
        .filter(Asset.id == asset_id, Asset.user_id == current_user.id)
        .first()
    )
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    updated = update_asset(db, asset, payload)
    return serialize_asset_with_market(updated)


@router.delete("/{asset_id}")
def remove_portfolio_asset(
    asset_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    asset = (
        db.query(Asset)
        .filter(Asset.id == asset_id, Asset.user_id == current_user.id)
        .first()
    )
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    delete_asset(db, asset)
    return {"message": "Asset deleted successfully"}


@router.post("/{asset_id}/transactions", response_model=TransactionResponse)
def create_transaction(
    asset_id: int,
    payload: TransactionCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    asset = (
        db.query(Asset)
        .filter(Asset.id == asset_id, Asset.user_id == current_user.id)
        .first()
    )
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    transaction = add_transaction(db, asset, payload)
    return {
        **transaction.__dict__,
        "asset_name": asset.name,
        "asset_symbol": asset.symbol,
        "asset_category": asset.category,
    }


@router.get("/transactions", response_model=list[TransactionResponse])
def list_transactions(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    records = (
        db.query(Transaction, Asset)
        .join(Asset, Transaction.asset_id == Asset.id)
        .filter(Asset.user_id == current_user.id)
        .order_by(Transaction.transaction_date.desc(), Transaction.created_at.desc())
        .all()
    )
    return [
        {
            "id": transaction.id,
            "asset_id": transaction.asset_id,
            "transaction_type": transaction.transaction_type,
            "quantity": transaction.quantity,
            "price": transaction.price,
            "transaction_date": transaction.transaction_date,
            "created_at": transaction.created_at,
            "notes": transaction.notes,
            "asset_name": asset.name,
            "asset_symbol": asset.symbol,
            "asset_category": asset.category,
        }
        for transaction, asset in records
    ]


@router.get("/targets", response_model=list[TargetAllocationResponse])
def get_targets(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return (
        db.query(TargetAllocation)
        .filter(TargetAllocation.user_id == current_user.id)
        .order_by(TargetAllocation.category.asc())
        .all()
    )


@router.put("/targets", response_model=list[TargetAllocationResponse])
def set_targets(
    payload: list[TargetAllocationItem],
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    total = round(sum(item.percentage for item in payload), 2)
    if abs(total - 100.0) > 0.01:
        raise HTTPException(status_code=400, detail="Target allocation total must equal 100%")
    return replace_target_allocations(db, current_user, [item.model_dump() for item in payload])
