# backend/app/schemas/user.py

from typing import Optional
from pydantic import BaseModel, EmailStr, Field, field_validator, ValidationInfo
from uuid import UUID
from enum import Enum
from app.schemas.validators import validate_password_strength  # 🔁 moved to shared module

class UserRole(str, Enum):
    admin = "admin"
    agent = "agent"
    supplier = "supplier"
    customer = "customer"

class UserCreate(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=4, max_length=64)
    password: str = Field(..., min_length=8, max_length=64)
    confirm_password: str = Field(..., min_length=8, max_length=64)

    company_name: Optional[str] = Field(default=None, max_length=128)
    phone_number: Optional[str] = Field(default=None, max_length=20)

    role: Optional[UserRole] = Field(default=UserRole.customer, exclude=True)
    tenant_id: Optional[UUID] = Field(default=None, exclude=True) # 🔁 UUID for tenant-aware systems
    slug: Optional[str] = Field(default=None, exclude=True) # 🔁 slug for tenant creation

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        return validate_password_strength(v)

    @field_validator("confirm_password")
    @classmethod
    def passwords_match(cls, v: str, info: ValidationInfo):
        pw = info.data.get("password") if info.data else None
        if pw and v != pw:
            raise ValueError("Passwords do not match")
        return v

class UserOut(BaseModel):
    id: UUID
    email: EmailStr
    full_name: str
    company_name: Optional[str]
    phone_number: Optional[str]
    role: UserRole
    tenant_id: Optional[UUID]

    model_config = {"from_attributes": True}