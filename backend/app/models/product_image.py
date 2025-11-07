# backend/app/models/product_image.py

from sqlalchemy import Column, String, Integer, ForeignKey, LargeBinary
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.db.base import Base
import uuid

class ProductImage(Base):
    __tablename__ = "product_images"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    product_id = Column(UUID(as_uuid=True), ForeignKey("products.id"), nullable=False)
    image_data = Column(LargeBinary, nullable=False)
    position = Column(Integer, nullable=True)

    product = relationship("Product", back_populates="images")
