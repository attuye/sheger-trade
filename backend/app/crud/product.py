# backend/app/crud/product.py

from app.models.product import Product
from app.models.product_image import ProductImage
from app.models.supplier import Supplier
from app.schemas.product import ProductCreate
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List, Tuple, Optional
from fastapi import UploadFile
from sqlalchemy import select

def create_product(
    db: Session,
    supplier_id: UUID,
    tenant_id: UUID,
    name: str,
    description: Optional[str],
    supplier_price: float,
    agent_price: Optional[float],
    published: bool,
    stock: int,
    images: List[UploadFile]
) -> Product:
    product = Product(
        supplier_id=supplier_id,
        tenant_id=tenant_id,
        name=name,
        description=description,
        supplier_price=supplier_price,
        agent_price=agent_price,
        published=published,
        stock=stock,
    )
    db.add(product)
    db.flush()

    for image_file in images:
        image_bytes = image_file.file.read()
        image = ProductImage(product_id=product.id, image_data=image_bytes)
        db.add(image)

    db.commit()
    db.refresh(product)
    return product

from fastapi.encoders import jsonable_encoder

def transform_product_images(product):
    return [
        {
            "id": image.id,
            "url": f"/products/images/{image.id}",
            "position": image.position
        }
        for image in product.images
    ]

def get_products_by_supplier(db: Session, supplier_id: UUID, limit: int = 10, page: int = 1):
    query = db.query(Product).filter(Product.supplier_id == supplier_id)
    total = query.count()
    products = query.offset((page - 1) * limit).limit(limit).all()

    product_dicts = []
    for p in products:
        data = jsonable_encoder(p)
        data["images"] = transform_product_images(p)
        product_dicts.append(data)

    return product_dicts, total

# def get_products_for_agent(
#     db: Session, tenant_id: UUID, limit: int = 10, page: int = 1
# ) -> Tuple[List[dict], int]:
#     query = (
#         db.query(Product)
#         .filter(Product.tenant_id == tenant_id)
#         .order_by(Product.created_at.desc())
#     )

#     total = query.count()
#     products = query.offset((page - 1) * limit).limit(limit).all()

#     product_dicts = []
#     for product in products:
#         data = jsonable_encoder(product)
#         data["images"] = transform_product_images(product)
#         data["supplier"] = {
#             "id": product.supplier.id,
#             "company_name": product.supplier.company_name
#         }
#         product_dicts.append(data)

#     return product_dicts, total

def get_products_for_agent(
    db: Session, tenant_id: UUID, limit: int = 10, page: int = 1
) -> Tuple[List[dict], int]:
    query = (
        db.query(Product)
        .join(Product.supplier)  # ✅ join to Supplier
        .filter(Supplier.tenant_id == tenant_id)
        .order_by(Product.created_at.desc())
    )

    total = query.count()
    products = query.offset((page - 1) * limit).limit(limit).all()

    product_dicts = []
    for product in products:
        data = jsonable_encoder(product)
        data["images"] = transform_product_images(product)
        data["supplier"] = {
            "id": product.supplier.id,
            "company_name": product.supplier.company_name
        }
        product_dicts.append(data)

    return product_dicts, total


# def get_products_by_supplier(
#     db: Session, supplier_id: UUID, limit: int = 10, page: int = 1
# ) -> Tuple[List[Product], int]:

#     query = db.query(Product).filter(Product.supplier_id == supplier_id)
#     total = query.count()
#     products = query.offset((page - 1) * limit).limit(limit).all()
#     return products, total


# def get_products_for_agent(
#     db: Session, tenant_id: UUID, limit: int = 10, page: int = 1
# ) -> Tuple[List[Product], int]:
#     supplier_ids_query = select(Supplier.id).where(Supplier.tenant_id == tenant_id)

#     query = (
#         db.query(Product)
#         .filter(Product.supplier_id.in_(supplier_ids_query))
#         .order_by(Product.created_at.desc())
#     )

#     total = query.count()
#     products = query.offset((page - 1) * limit).limit(limit).all()

#     return products, total
