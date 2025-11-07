from typing import Optional
from pydantic import BaseModel, EmailStr, Field, field_validator, ValidationInfo
from uuid import UUID
from app.schemas.user import UserRole
from app.schemas.validators import validate_password_strength

class CustomerCreate(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=4, max_length=64)
    password: str = Field(..., min_length=8, max_length=64)
    confirm_password: str = Field(..., min_length=8, max_length=64)

    # Hidden fields for internal use
    role: Optional[UserRole] = Field(default=UserRole.customer, exclude=True)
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