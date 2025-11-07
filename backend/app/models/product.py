# backend/app/models/product.py

from sqlalchemy import Column, String, Float, Boolean, Integer, ForeignKey, JSON, DateTime, LargeBinary
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.db.base import Base
import uuid
from datetime import datetime

class Product(Base):
    __tablename__ = "products"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"), nullable=False)
    supplier_id = Column(UUID(as_uuid=True), ForeignKey("suppliers.id"), nullable=False)

    name = Column(String(128), nullable=False)
    description = Column(String(512), nullable=True)
    sku = Column(String(64), nullable=True)
    supplier_price = Column(Float, nullable=False)
    agent_price = Column(Float, nullable=True)
    published = Column(Boolean, default=False)
    stock = Column(Integer, default=0)
    # extra_data = Column("metadata", JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    images = relationship("ProductImage", back_populates="product", cascade="all, delete-orphan")
    supplier = relationship("Supplier", back_populates="products")
