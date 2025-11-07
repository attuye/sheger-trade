# backend/app/schemas/auth.py
from pydantic import BaseModel, EmailStr, Field

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=64)

class LoginResponseForAgent(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    tenant_slug: str
    tenant_name: str
    tenant_domain: str | None = None

class LoginResponseForSupplier(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    tenant_slug: str