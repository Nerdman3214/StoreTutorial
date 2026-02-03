from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.dto import (
    CategoryCreateDAO,
    CategoryDAO,
    CategoryUpdateDAO,
    ProductCreateDAO,
    ProductDAO,
    ProductUpdateDAO,
)
from app.model import create_tables, engine
from app.repository import get_session
from app.service import Service

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"


app = FastAPI(title="Store Management API", version="1.0.0")
service = Service(get_session)

# Serve static frontend
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/", include_in_schema=False)
def serve_index():
    index_path = STATIC_DIR / "index.html"
    return FileResponse(index_path)


@app.on_event("startup")
def on_startup():
    create_tables()


# Category endpoints
@app.post("/categories", response_model=CategoryDAO)
def create_category(dto: CategoryCreateDAO):
    return service.create_category(dto)


@app.get("/categories", response_model=list[CategoryDAO])
def list_categories():
    return service.list_categories()


@app.put("/categories/{category_id}", response_model=CategoryDAO)
def update_category(category_id: int, dto: CategoryUpdateDAO):
    updated = service.update_category(category_id, dto)
    if updated is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return updated


# Product endpoints
@app.post("/products", response_model=ProductDAO)
def create_product(dto: ProductCreateDAO):
    return service.create_product(dto)


@app.get("/products", response_model=list[ProductDAO])
def list_products():
    return service.list_products()


@app.put("/products/{product_id}", response_model=ProductDAO)
def update_product(product_id: int, dto: ProductUpdateDAO):
    updated = service.update_product(product_id, dto)
    if updated is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return updated


@app.on_event("shutdown")
def shutdown_event():
    engine.dispose()
