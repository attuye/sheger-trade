from pydantic import BaseModel, Field
from typing import List, Optional, Generic, TypeVar
from uuid import UUID

T = TypeVar("T")

class ProductCreateResponse(BaseModel):
    id: UUID
    name: str

    class Config:
        orm_mode = True

class ProductCreate(BaseModel):
    name: str = Field(..., max_length=128)
    description: Optional[str] = Field(None, max_length=512)
    supplier_price: float
    agent_price: Optional[float] = None
    published: Optional[bool] = False
    stock: Optional[int] = 0

    class Config:
        orm_mode = True

class ProductImageOut(BaseModel):
    id: UUID
    url: str  # ✅ dynamically generated from image ID
    position: Optional[int]

    class Config:
        orm_mode = True

class SupplierInfo(BaseModel):
    id: UUID
    company_name: str

    class Config:
        orm_mode = True

class ProductOutForSupplier(BaseModel):
    id: UUID
    name: str
    description: Optional[str]
    supplier_price: float
    published: bool
    stock: int
    images: List[ProductImageOut]

    class Config:
        orm_mode = True

class ProductOutForAgent(ProductOutForSupplier):
    agent_price: Optional[float]
    supplier: SupplierInfo

    class Config:
        orm_mode = True

class PaginatedProductResponse(BaseModel, Generic[T]):
    total: int
    page: int
    limit: int
    products: List[T]

class ProductUpdateBySupplier(BaseModel):
    name: Optional[str]
    description: Optional[str]
    supplier_price: Optional[float]
    published: Optional[bool]
    stock: Optional[int]

class ProductUpdateByAgent(BaseModel):
    agent_price: float