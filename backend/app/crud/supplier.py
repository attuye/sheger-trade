# backend/app/crud/supplier.py
from sqlalchemy.orm import Session
from app.models.supplier import Supplier
from app.schemas.supplier import SupplierCreate
from uuid import UUID
from typing import List, Tuple


def create_supplier(
    db: Session, user_id: UUID, tenant_id: UUID, supplier_in: SupplierCreate
) -> Supplier:
    supplier = Supplier(
        user_id=user_id,
        tenant_id=tenant_id,
        company_name=supplier_in.company_name,
        phone_number=supplier_in.phone_number,
        address=supplier_in.address,
    )
    db.add(supplier)
    db.commit()
    db.refresh(supplier)
    return supplier


def get_suppliers_for_agent(db: Session, tenant_id: UUID) -> List[Supplier]:
    return (
        db.query(Supplier)
        .filter(Supplier.tenant_id == tenant_id)
        .order_by(Supplier.company_name)
        .all()
    )


def get_supplier_by_user_id(db: Session, user_id: UUID) -> Supplier | None:
    return db.query(Supplier).filter(Supplier.user_id == user_id).first()


# def get_suppliers_by_tenant(db: Session, tenant_id: UUID) -> list[Supplier]:
#     return db.query(Supplier).filter(Supplier.tenant_id == tenant_id).all()


def get_suppliers_for_agent(
    db: Session, tenant_id: UUID, limit: int = 10, page: int = 1
) -> Tuple[List[Supplier], int]:
    query = (
        db.query(Supplier)
        .filter(Supplier.tenant_id == tenant_id)
        .order_by(Supplier.company_name)
    )
    total = query.count()
    suppliers = query.offset((page - 1) * limit).limit(limit).all()
    return suppliers, total
