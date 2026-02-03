from contextlib import contextmanager
from typing import Callable

from app.dto import (
    CategoryCreateDAO,
    CategoryDAO,
    CategoryUpdateDAO,
    ProductCreateDAO,
    ProductDAO,
    ProductUpdateDAO,
)
from app.repository import (
    CategoryRepository,
    ProductRepository,
)


class Service:
    def __init__(self, session_factory: Callable):
        self.session_factory = session_factory

    @contextmanager
    def session_scope(self):
        with self.session_factory() as session:
            yield session

    # Category operations
    def create_category(self, dto: CategoryCreateDAO) -> CategoryDAO:
        with self.session_scope() as session:
            repo = CategoryRepository(session)
            return repo.create(dto)

    def list_categories(self) -> list[CategoryDAO]:
        with self.session_scope() as session:
            repo = CategoryRepository(session)
            return repo.list()

    def update_category(
        self, category_id: int, dto: CategoryUpdateDAO
    ) -> CategoryDAO | None:
        with self.session_scope() as session:
            repo = CategoryRepository(session)
            return repo.update(category_id, dto)

    # Product operations
    def create_product(self, dto: ProductCreateDAO) -> ProductDAO:
        with self.session_scope() as session:
            repo = ProductRepository(session)
            return repo.create(dto)

    def list_products(self) -> list[ProductDAO]:
        with self.session_scope() as session:
            repo = ProductRepository(session)
            return repo.list()

    def update_product(
        self, product_id: int, dto: ProductUpdateDAO
    ) -> ProductDAO | None:
        with self.session_scope() as session:
            repo = ProductRepository(session)
            return repo.update(product_id, dto)

