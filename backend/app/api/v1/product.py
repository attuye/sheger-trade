# api/v1/product.py

from fastapi import APIRouter, Depends, HTTPException, Form, File, UploadFile, Query
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session, joinedload
from app.schemas.product import (
    ProductCreate,
    ProductOutForSupplier,
    ProductOutForAgent,
    PaginatedProductResponse,
    ProductUpdateBySupplier,
    ProductUpdateByAgent,
)
from app.crud.product import (
    create_product,
    get_products_by_supplier,
    get_products_for_agent,
)
from app.models.user import User
from app.models.supplier import Supplier
from app.models.product import Product
from app.crud.product import transform_product_images
from app.api.deps import get_db, get_current_user
from typing import List, Optional
from fastapi.responses import StreamingResponse
from app.models.product_image import ProductImage
from uuid import UUID
import json

router = APIRouter()

@router.post("/supplier/products")
async def add_product(
    product_in: str = Form(...),  # JSON string
    images: List[UploadFile] = File(...),  # image files
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "supplier":
        raise HTTPException(status_code=403, detail="Only suppliers can add products")

    supplier = db.query(Supplier).filter(Supplier.user_id == current_user.id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier profile not found")

    try:
        product_data = json.loads(product_in)
        product_model = ProductCreate(**product_data)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON in product_in")

    product = create_product(
        db=db,
        supplier_id=supplier.id,
        tenant_id=current_user.tenant_id,
        name=product_model.name,
        description=product_model.description,
        supplier_price=product_model.supplier_price,
        agent_price=product_model.agent_price,
        published=product_model.published,
        stock=product_model.stock,
        images=images
    )

    return {"id": str(product.id), "name": product.name}

from fastapi.responses import StreamingResponse
from io import BytesIO

@router.get("/products/images/{image_id}")
def get_product_image(image_id: UUID, db: Session = Depends(get_db)):
    image = db.query(ProductImage).filter(ProductImage.id == image_id).first()
    if not image or not image.image_data:
        raise HTTPException(status_code=404, detail="Image not found")

    return StreamingResponse(
        content=BytesIO(image.image_data),  # ✅ wrap in BytesIO
        media_type="image/jpeg"  # or detect dynamically
    )

@router.get("/supplier/products", response_model=PaginatedProductResponse[ProductOutForSupplier])
def list_supplier_products(
    page: int = 1,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "supplier":
        raise HTTPException(
            status_code=403, detail="Only suppliers can view their products"
        )

    supplier = db.query(Supplier).filter(Supplier.user_id == current_user.id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier profile not found")

    products, total = get_products_by_supplier(db, supplier.id, limit, page)

    return {"total": total, "page": page, "limit": limit, "products": products}


@router.get(
    "/agent/products", response_model=PaginatedProductResponse[ProductOutForAgent]
)
def list_agent_products(
    page: int = 1,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "agent":
        raise HTTPException(status_code=403, detail="Only agents can view products")

    products, total = get_products_for_agent(db, current_user.tenant_id, limit, page)

    return {"total": total, "page": page, "limit": limit, "products": products}

@router.get("/products/{product_id}")
def get_product_detail(
    product_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    supplier = db.query(Supplier).filter(Supplier.id == product.supplier_id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    # Supplier access: only if they own the product
    if current_user.role == "supplier":
        supplier_for_user = db.query(Supplier).filter(Supplier.user_id == current_user.id).first()
        if not supplier_for_user or supplier_for_user.id != product.supplier_id:
            raise HTTPException(status_code=403, detail="Access denied")

        data = jsonable_encoder(product)
        data["images"] = transform_product_images(product)
        return ProductOutForSupplier(**data)

    # Agent access: can view any product from their tenant
    elif current_user.role == "agent":
        if supplier.tenant_id != current_user.tenant_id:
            raise HTTPException(status_code=403, detail="Access denied")

        data = jsonable_encoder(product)
        data["images"] = transform_product_images(product)
        data["supplier"] = {
            "id": supplier.id,
            "company_name": supplier.company_name
        }
        return ProductOutForAgent(**data)

    raise HTTPException(status_code=403, detail="Unsupported role")

@router.patch("/products/{product_id}")
def update_product(
    product_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    supplier_update: Optional[ProductUpdateBySupplier] = None,
    agent_update: Optional[ProductUpdateByAgent] = None,
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if current_user.role == "supplier":
        supplier = db.query(Supplier).filter(Supplier.user_id == current_user.id).first()
        if not supplier or product.supplier_id != supplier.id:
            raise HTTPException(status_code=403, detail="Access denied")

        if not supplier_update:
            raise HTTPException(status_code=400, detail="Missing supplier update data")

        for field, value in supplier_update.dict(exclude_unset=True).items():
            setattr(product, field, value)

    elif current_user.role == "agent":
        if product.supplier.tenant_id != current_user.tenant_id:
            raise HTTPException(status_code=403, detail="Access denied")

        if not agent_update:
            raise HTTPException(status_code=400, detail="Missing agent update data")

        product.agent_price = agent_update.agent_price

    else:
        raise HTTPException(status_code=403, detail="Unsupported role")

    db.commit()
    db.refresh(product)
    return {"message": "Product updated successfully"}

@router.patch("/agent/products/{product_id}/publish")
def toggle_product_publish_status(
    product_id: UUID,
    publish: bool,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "agent":
        raise HTTPException(status_code=403, detail="Only agents can publish/unpublish products")

    product = db.query(Product).filter(Product.id == product_id).first()
    if not product or product.supplier.tenant_id != current_user.tenant_id:
        raise HTTPException(status_code=404, detail="Product not found or access denied")

    product.published = publish
    db.commit()
    return {"message": f"Product {'published' if publish else 'unpublished'} successfully"}

@router.get("/marketplace/products", response_model=PaginatedProductResponse[ProductOutForAgent])
def list_published_products_for_marketplace(
    db: Session = Depends(get_db),
    limit: int = Query(10, ge=1),
    page: int = Query(1, ge=1),
):
    query = (
        db.query(Product)
        .options(joinedload(Product.images), joinedload(Product.supplier))  # ✅ eager load
        .filter(Product.published == True)
        .order_by(Product.created_at.desc())
    )

    total = query.count()
    products = query.offset((page - 1) * limit).limit(limit).all()

    product_dicts = []
    for product in products:
        data = jsonable_encoder(product, exclude={"images": {"__all__": {"image_data"}}})
        data["images"] = transform_product_images(product)
        data["supplier"] = {
            "id": product.supplier.id,
            "company_name": product.supplier.company_name
        }
        product_dicts.append(ProductOutForAgent(**data))

    return PaginatedProductResponse[ProductOutForAgent](
        total=total,
        page=page,
        limit=limit,
        products=product_dicts
    )



