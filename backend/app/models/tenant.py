# backend/app/models/tenant.py

from sqlalchemy import Column, String, UUID
from app.db.base import Base
import uuid
from sqlalchemy.orm import relationship

class Tenant(Base):
    __tablename__ = "tenants"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    slug = Column(String, unique=True, nullable=False)

    # Optional extras:
    domain = Column(String(128), unique=True, nullable=True)
    # logo_url = Column(String, nullable=True)
    # ✅ Add this line
    users = relationship("User", back_populates="tenant")
    suppliers = relationship("Supplier", back_populates="tenant")

