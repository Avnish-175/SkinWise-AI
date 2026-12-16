"""Database engine, session management, and initialization for SkinWise AI.

Supports PostgreSQL via DATABASE_URL (e.g. postgresql+psycopg://...) and falls
back to a local SQLite database (sqlite:///./skinwise.db) when DATABASE_URL is
unset so the application can run locally without external cloud dependencies.
"""

from __future__ import annotations

import os
from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///./skinwise.db").strip()

_connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=_connect_args, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)


class Base(DeclarativeBase):
    """Base class for SQLAlchemy ORM models."""


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a scoped database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Create tables if needed and seed initial knowledge & product records."""
    from backend.app.db.seed import seed_knowledge_and_products
    from backend.app.models import skincare  # noqa: F401

    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_knowledge_and_products(db)
