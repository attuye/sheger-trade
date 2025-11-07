# backend/app/api/v1/auth.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.schemas.auth import LoginRequest, LoginResponseForAgent, LoginResponseForSupplier
from app.models.user import User, UserRole
from sqlalchemy.orm import joinedload
from app.core.security import verify_password, create_access_token
from app.api.deps import get_db

# router = APIRouter(prefix="/agent")
router = APIRouter()


@router.post("/agent/login", response_model=LoginResponseForAgent)
def login_agent(login_in: LoginRequest, db: Session = Depends(get_db)):
    user = (
        db.query(User)
        .filter(User.email == login_in.email, User.role == UserRole.agent)
        .first()
    )

    if not user or not verify_password(login_in.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not user.tenant:
        raise HTTPException(
            status_code=500, detail="Agent is missing tenant association"
        )

    token_data = {
        "sub": str(user.id),
        "role": user.role,
        "tenant_slug": user.tenant.slug if user.tenant else None,
    }
    access_token = create_access_token(data=token_data)

    return LoginResponseForAgent(
        access_token=access_token,
        role=user.role.value,
        tenant_slug=user.tenant.slug,
        tenant_name=user.tenant.name,
        tenant_domain=user.tenant.domain if user.tenant else None,
    )


@router.post("/supplier/login", response_model=LoginResponseForSupplier)
def login_supplier(login_in: LoginRequest, db: Session = Depends(get_db)):
    user = (
        db.query(User)
        .filter(User.email == login_in.email, User.role == UserRole.supplier)
        .options(joinedload(User.tenant))
        .first()
    )

    if not user or not verify_password(login_in.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not user.tenant:
        raise HTTPException(
            status_code=500, detail="Supplier is missing tenant association"
        )

    token_data = {
        "sub": str(user.id),
        "role": user.role,
        "tenant_slug": user.tenant.slug,
    }
    access_token = create_access_token(data=token_data)

    return LoginResponseForSupplier(
        access_token=access_token, role=user.role.value, tenant_slug=user.tenant.slug
    )
