# backend/app/schemas/supplier.py

from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field, field_validator, ValidationInfo
from uuid import UUID
from app.schemas.user import UserRole
from app.schemas.validators import validate_password_strength


class SupplierCreate(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=4, max_length=64)
    password: str = Field(..., min_length=8, max_length=64)
    confirm_password: str = Field(..., min_length=8, max_length=64)

    company_name: Optional[str] = Field(default=None, max_length=128)
    phone_number: Optional[str] = Field(default=None, max_length=20)
    address: Optional[str] = Field(default=None, max_length=256)

    # ✅ Hidden fields for internal use
    role: Optional[UserRole] = Field(default=UserRole.supplier, exclude=True)
    tenant_id: Optional[UUID] = Field(default=None, exclude=True)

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
    
class SupplierUserInfo(BaseModel):
    full_name: Optional[str]
    email: Optional[str]
    phone_number: Optional[str]
    company_name: Optional[str]

    class Config:
        orm_mode = True

class SupplierOut(BaseModel):
    id: UUID
    company_name: str
    phone_number: Optional[str]
    address: Optional[str]
    user: SupplierUserInfo

    class Config:
        orm_mode = True

class PaginatedSupplierResponse(BaseModel):
    total: int
    page: int
    limit: int
    suppliers: List[SupplierOut]

class SupplierDetail(BaseModel):
    id: UUID
    company_name: str
    phone_number: Optional[str]
    address: Optional[str]
    user: SupplierUserInfo

    class Config:
        orm_mode = True





