from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict


# Store domain DTOs aligned with PostgreSQL schema in app/schema.sql


class CategoryDAO(BaseModel):
    id: int = Field(..., ge=1)
    name: str = Field(..., min_length=1)
    description: Optional[str] = Field(None)
    created_at: Optional[datetime] = Field(None)
    updated_at: Optional[datetime] = Field(None)

    model_config = ConfigDict(from_attributes=True)


class CategoryCreateDAO(BaseModel):
    name: str = Field(..., min_length=1)
    description: Optional[str] = Field(None)


class CategoryUpdateDAO(BaseModel):
    name: Optional[str] = Field(None, min_length=1)
    description: Optional[str] = Field(None)


class ProductDAO(BaseModel):
    id: int = Field(..., ge=1)
    name: str = Field(..., min_length=1)
    description: Optional[str] = Field(None)
    price: Decimal = Field(..., ge=0)
    stock: int = Field(..., ge=0)
    sku: Optional[str] = Field(None, min_length=1)
    category_id: Optional[int] = Field(None, ge=1)
    created_at: Optional[datetime] = Field(None)
    updated_at: Optional[datetime] = Field(None)

    model_config = ConfigDict(from_attributes=True)


class ProductCreateDAO(BaseModel):
    name: str = Field(..., min_length=1)
    description: Optional[str] = Field(None)
    price: Decimal = Field(..., ge=0)
    stock: int = Field(0, ge=0)
    sku: Optional[str] = Field(None, min_length=1)
    category_id: Optional[int] = Field(None, ge=1)


class ProductUpdateDAO(BaseModel):
    name: Optional[str] = Field(None, min_length=1)
    description: Optional[str] = Field(None)
    price: Optional[Decimal] = Field(None, ge=0)
    stock: Optional[int] = Field(None, ge=0)
    sku: Optional[str] = Field(None, min_length=1)
    category_id: Optional[int] = Field(None, ge=1)


