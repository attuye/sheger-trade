# backend/app/models/supplier.py

from sqlalchemy import Column, String, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.db.base import Base
import uuid

class Supplier(Base):
    __tablename__ = "suppliers"  # ✅ Explicit table name

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False)

    company_name = Column(String(128), nullable=True)
    phone_number = Column(String(20), nullable=True)
    address = Column(String(256), nullable=True)

    # Optional relationships
    user = relationship("User", back_populates="supplier")
    tenant = relationship("Tenant", back_populates="suppliers")
    products = relationship("Product", back_populates="supplier")
