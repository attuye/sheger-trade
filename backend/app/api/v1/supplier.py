# backend/app/api/v1/supplier.py

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.schemas.supplier import SupplierCreate, PaginatedSupplierResponse, SupplierDetail
from app.models.supplier import Supplier
from app.models.user import User
from app.schemas.user import UserOut, UserRole
from app.models.tenant import Tenant
from app.crud.user import create_user
from app.api.deps import get_db, get_current_user
from typing import List
from app.crud.supplier import get_suppliers_for_agent
from uuid import UUID

router = APIRouter()


@router.post("/{domain}/supplier/register", response_model=UserOut)
def register_supplier(
    domain: str, user_in: SupplierCreate, db: Session = Depends(get_db)
):
    tenant = db.query(Tenant).filter(Tenant.domain == domain).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")
    try:
        user_in.role = UserRole.supplier
        user_in.tenant_id = tenant.id
        user = create_user(db, user_in)
        return user
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")


@router.get("/suppliers", response_model=PaginatedSupplierResponse)
def list_suppliers_for_agent(
    page: int = 1,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "agent":
        raise HTTPException(status_code=403, detail="Only agents can view suppliers")

    suppliers, total = get_suppliers_for_agent(db, current_user.tenant_id, limit, page)
    return {"total": total, "page": page, "limit": limit, "suppliers": suppliers}

@router.get("/suppliers/{supplier_id}", response_model=SupplierDetail)
def get_supplier_detail_for_agent(
    supplier_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "agent":
        raise HTTPException(status_code=403, detail="Only agents can access this endpoint")

    supplier = db.query(Supplier).filter(Supplier.id == supplier_id).first()
    if not supplier or supplier.tenant_id != current_user.tenant_id:
        raise HTTPException(status_code=404, detail="Supplier not found or access denied")

    return supplier

