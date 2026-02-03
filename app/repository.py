from contextlib import contextmanager
from datetime import datetime
from typing import Iterable

from sqlalchemy.orm import Session

from app.dto import (
    CategoryCreateDAO,
    CategoryDAO,
    CategoryUpdateDAO,
    ProductCreateDAO,
    ProductDAO,
    ProductUpdateDAO,
)
from app.model import Category, Product, SessionLocal


@contextmanager
def get_session() -> Iterable[Session]:
    db: Session = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class CategoryRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, dto: CategoryCreateDAO) -> CategoryDAO:
        category = Category(name=dto.name, description=dto.description)
        self.db.add(category)
        self.db.commit()
        self.db.refresh(category)
        return CategoryDAO.from_orm(category)

    def list(self) -> list[CategoryDAO]:
        categories = self.db.query(Category).all()
        return [CategoryDAO.from_orm(c) for c in categories]

    def update(
        self, category_id: int, dto: CategoryUpdateDAO
    ) -> CategoryDAO | None:
        category = (
            self.db.query(Category)
            .filter(Category.id == category_id)
            .first()
        )
        if not category:
            return None
        for field, value in dto.dict(exclude_unset=True).items():
            setattr(category, field, value)
        category.updated_at = datetime.utcnow()
        self.db.commit()
        self.db.refresh(category)
        return CategoryDAO.from_orm(category)


class ProductRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, dto: ProductCreateDAO) -> ProductDAO:
        product = Product(
            name=dto.name,
            description=dto.description,
            price=dto.price,
            stock=dto.stock,
            sku=dto.sku,
            category_id=dto.category_id,
        )
        self.db.add(product)
        self.db.commit()
        self.db.refresh(product)
        return ProductDAO.from_orm(product)

    def list(self) -> list[ProductDAO]:
        products = self.db.query(Product).all()
        return [ProductDAO.from_orm(p) for p in products]

    def update(
        self, product_id: int, dto: ProductUpdateDAO
    ) -> ProductDAO | None:
        product = (
            self.db.query(Product)
            .filter(Product.id == product_id)
            .first()
        )
        if not product:
            return None
        for field, value in dto.dict(exclude_unset=True).items():
            setattr(product, field, value)
        product.updated_at = datetime.utcnow()
        self.db.commit()
        self.db.refresh(product)
        return ProductDAO.from_orm(product)
