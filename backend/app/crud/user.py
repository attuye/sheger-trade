# backend/app/crud/user.py

from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.user import User
from app.models.tenant import Tenant
from app.schemas.user import UserCreate, UserRole
from app.models.supplier import Supplier  # ✅ Import your Supplier model
from app.core.security import get_password_hash
import re


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.query(User).filter(User.email == email).first()


def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")

def create_user(db: Session, user_in: UserCreate) -> User:
    if get_user_by_email(db, user_in.email):
        raise HTTPException(status_code=400, detail="Email already registered")

    tenant_id = None

    if user_in.role == UserRole.agent:
        if not user_in.company_name:
            raise HTTPException(status_code=400, detail="Company name is required for agent registration")

        if not user_in.tenant_id:
            slug = slugify(user_in.company_name)

            existing = db.query(Tenant).filter(Tenant.slug == slug).first()
            if existing:
                raise HTTPException(status_code=400, detail="Slug already taken")

            domain = f"{slug}.com"  # Replace with your actual base domain
            tenant = Tenant(name=user_in.company_name, slug=slug, domain=domain)
            db.add(tenant)
            db.flush()
            tenant_id = tenant.id
        else:
            tenant_id = user_in.tenant_id

    elif user_in.role in [UserRole.supplier, UserRole.customer]:
        if not user_in.tenant_id:
            raise HTTPException(status_code=400, detail=f"{user_in.role} must be linked to a tenant")
        tenant = db.get(Tenant, user_in.tenant_id)
        if not tenant:
            raise HTTPException(status_code=400, detail="Tenant does not exist")
        tenant_id = tenant.id

    hashed_pw = get_password_hash(user_in.password)
    db_user = User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=hashed_pw,
        company_name=user_in.company_name,
        phone_number=user_in.phone_number,
        role=user_in.role,
        tenant_id=tenant_id,
    )
    db.add(db_user)
    db.flush()  # ✅ Flush to get db_user.id before committing

    # ✅ Create supplier record if role is supplier
    if user_in.role == UserRole.supplier:
        supplier = Supplier(
            user_id=db_user.id,
            tenant_id=tenant_id,
            company_name=user_in.company_name,
            phone_number=user_in.phone_number,
            address=getattr(user_in, "address", None)
        )
        db.add(supplier)

    db.commit()
    db.refresh(db_user)
    return db_user
# def create_user(db: Session, user_in: UserCreate) -> User:
#     if get_user_by_email(db, user_in.email):
#         raise HTTPException(status_code=400, detail="Email already registered")

#     tenant_id = None

#     if user_in.role == UserRole.agent:
#         if not user_in.company_name:
#             raise HTTPException(status_code=400, detail="Company name is required for agent registration")

#         if not user_in.tenant_id:
#             slug = slugify(user_in.company_name)

#             existing = db.query(Tenant).filter(Tenant.slug == slug).first()
#             if existing:
#                 raise HTTPException(status_code=400, detail="Slug already taken")
#             # domain = f"{slug}.yourapp.com"  # Replace with your actual base domain
#             domain = f"{slug}.com"  # Replace with your actual base domain
#             tenant = Tenant(name=user_in.company_name, slug=slug, domain=domain)
#             db.add(tenant)
#             db.flush()
#             tenant_id = tenant.id
#         else:
#             tenant_id = user_in.tenant_id

#     elif user_in.role in [UserRole.supplier, UserRole.customer]:
#         if not user_in.tenant_id:
#             raise HTTPException(status_code=400, detail=f"{user_in.role} must be linked to a tenant")
#         tenant = db.get(Tenant, user_in.tenant_id)
#         if not tenant:
#             raise HTTPException(status_code=400, detail="Tenant does not exist")
#         tenant_id = tenant.id

#     hashed_pw = get_password_hash(user_in.password)
#     db_user = User(
#         email=user_in.email,
#         full_name=user_in.full_name,
#         hashed_password=hashed_pw,
#         company_name=user_in.company_name,
#         phone_number=user_in.phone_number,
#         role=user_in.role,
#         tenant_id=tenant_id,
#     )

#     db.add(db_user)
#     db.commit()
#     db.refresh(db_user)
#     return db_user
