import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from src.core.config import settings
from src.core.database import Base, get_db
from src.core.security import get_current_user
from src.main import app
from src.models.character import Character
from src.models.user import User


@pytest.fixture(autouse=True)
def force_mock_llm(monkeypatch):
    monkeypatch.setattr(settings, "mock_llm", True)
    monkeypatch.setattr("src.main.seed_initial_data", lambda: None)


def _seed_test_db(engine) -> None:
    Session = sessionmaker(bind=engine)
    db = Session()
    db.add(User(id=1, username="moderator", email="test@debates.ru"))
    db.add(Character(
        id=1, full_name="Ленин", era="1917",
        system_prompt="Ты Ленин.", is_active=True,
        forbidden_knowledge="Октябрьская революция.",
    ))
    db.add(Character(
        id=2, full_name="Керенский", era="1917",
        system_prompt="Ты Керенский.", is_active=True,
        forbidden_knowledge="Октябрьский переворот.",
    ))
    db.commit()
    db.close()


@pytest.fixture
def db_engine():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    _seed_test_db(engine)
    yield engine
    engine.dispose()


@pytest.fixture
def client(db_engine):
    TestingSession = sessionmaker(bind=db_engine)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    test_user = User(id=1, username="moderator", email="test@debates.ru")

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user] = lambda: test_user
    with TestClient(app, raise_server_exceptions=True) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def unauth_client(db_engine):
    """Client without auth override — for testing auth endpoints directly."""
    TestingSession = sessionmaker(bind=db_engine)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app, raise_server_exceptions=False) as c:
        yield c
    app.dependency_overrides.clear()
