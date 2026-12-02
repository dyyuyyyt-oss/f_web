from types import SimpleNamespace

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.deps import get_current_user
from app.api.routes import tasks
from app.db.base import Base
from app.db.session import get_db
from app.models import User


@pytest.fixture
def task_app():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    db = Session(engine)
    db.add_all([
        User(id=1, username="owner", role="user"),
        User(id=2, username="other", role="user"),
    ])
    db.commit()
    app = FastAPI()
    app.include_router(tasks.router, prefix="/api")
    app.dependency_overrides[get_db] = lambda: db
    app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(id=1, role="user")
    with TestClient(app) as client:
        yield app, client
    db.close()
    engine.dispose()


def test_tasks_require_authentication(task_app):
    app, client = task_app
    app.dependency_overrides.pop(get_current_user)
    assert client.get("/api/tasks").status_code == 401


def test_task_create_complete_edit_and_delete(task_app):
    _, client = task_app
    created = client.post("/api/tasks", json={
        "title": "  Finish the draft  ", "notes": "Add the final section", "category": "Study",
        "priority": 3, "due_date": "2026-12-10",
    })
    assert created.status_code == 201
    task = created.json()
    assert task["title"] == "Finish the draft"
    assert task["priority"] == 3

    updated = client.patch(f"/api/tasks/{task['id']}", json={"is_completed": True, "due_date": None})
    assert updated.status_code == 200
    assert updated.json()["is_completed"] is True
    assert updated.json()["due_date"] is None

    listing = client.get("/api/tasks")
    assert listing.status_code == 200
    assert listing.json()[0]["title"] == "Finish the draft"
    assert client.delete(f"/api/tasks/{task['id']}").status_code == 204
    assert client.get("/api/tasks").json() == []


def test_tasks_are_isolated_by_account(task_app):
    app, client = task_app
    created = client.post("/api/tasks", json={"title": "Private item"}).json()
    app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(id=2, role="user")
    assert client.get("/api/tasks").json() == []
    assert client.patch(f"/api/tasks/{created['id']}", json={"title": "Changed"}).status_code == 404
    assert client.delete(f"/api/tasks/{created['id']}").status_code == 404


@pytest.mark.parametrize("payload", [{"title": "   "}, {"title": "bad date", "due_date": "not-a-date"}])
def test_tasks_reject_invalid_values(task_app, payload):
    _, client = task_app
    assert client.post("/api/tasks", json=payload).status_code == 422
