# backend/app/api/v1/customer.py

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import uuid4

from app.schemas.customer import CustomerCreate
from app.schemas.user import UserOut, UserRole
from app.models.tenant import Tenant
from app.crud.user import create_user
from app.api.deps import get_db

# router = APIRouter(prefix="/agent/{slug}/supplier", tags=["Supplier"])
router = APIRouter()
@router.post("/{slug}/customer/register", response_model=UserOut)
def register_customer(slug: str, user_in: CustomerCreate, db: Session = Depends(get_db)):
    tenant = db.query(Tenant).filter(Tenant.slug == slug).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")

    user_in.role = UserRole.customer
    user_in.tenant_id = tenant.id

    user = create_user(db, user_in)
    db.commit()
    db.refresh(user)
    return user