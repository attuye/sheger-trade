# backend/app/api/v1/tenant.py

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.models.tenant import Tenant
from app.api.deps import get_db

router = APIRouter()

@router.get("/by-domain/{domain}")
def get_tenant_by_domain(domain: str, db: Session = Depends(get_db)):
    tenant = db.query(Tenant).filter(Tenant.domain == domain).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")

    return {
        "id": str(tenant.id),
        "name": tenant.name,
        "slug": tenant.slug,
        "domain": tenant.domain,
        # Optional extras:
        # "logo_url": tenant.logo_url,
        # "config": tenant.config,
    }