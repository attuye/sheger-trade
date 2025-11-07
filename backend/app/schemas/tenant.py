# backend/app/schemas/tenant.py
from pydantic import BaseModel, Field, HttpUrl
from typing import Optional
from uuid import UUID

class TenantCreate(BaseModel):
    name: str = Field(..., min_length=3, max_length=64)
    slug: str = Field(..., min_length=3, max_length=64, pattern=r"^[a-z0-9-]+$")
    domain: Optional[HttpUrl] = None
    logo_url: Optional[HttpUrl] = None
    config: Optional[dict] = None  # JSONB-compatible

class TenantOut(BaseModel):
    id: UUID
    name: str
    slug: str
    domain: Optional[HttpUrl] = None
    logo_url: Optional[HttpUrl] = None
    config: Optional[dict] = None

    class Config:
        orm_mode = True
# Usage: from app.schemas.tenant import TenantCreate, TenantOut