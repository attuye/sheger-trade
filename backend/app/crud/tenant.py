# backend/app/crud/tenant.py
from sqlalchemy.orm import Session
from app.models.tenant import Tenant
from app.schemas.tenant import TenantCreate

def create_tenant(db: Session, tenant_in: TenantCreate) -> Tenant:
    tenant = Tenant(
        name=tenant_in.name,
        slug=tenant_in.slug,
        domain=tenant_in.domain,
        logo_url=tenant_in.logo_url,
        config=tenant_in.config
    )
    db.add(tenant)
    db.commit()
    db.refresh(tenant)
    return tenant

def get_tenant_by_slug(db: Session, slug: str) -> Tenant | None:
    return db.query(Tenant).filter(Tenant.slug == slug).first()

def get_tenant_by_domain(db: Session, domain: str) -> Tenant | None:
    return db.query(Tenant).filter(Tenant.domain == domain).first()
