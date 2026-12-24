
import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database import Base, get_db

# Import all database models
from app.models import Board, BoardList, Card


# Separate temporary test database
TEST_DATABASE_URL = "sqlite://"

test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine
)


@pytest.fixture
def client():

    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()

        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()

    Base.metadata.drop_all(bind=test_engine)


def create_test_board(client):

    response = client.post(
        "/api/boards/",
        json={
            "name": "Testing Board",
            "description": "Automated testing project"
        }
    )

    assert response.status_code == 201

    return response.json()


def create_test_list(client, board_id, name, position):

    response = client.post(
        f"/api/boards/{board_id}/lists",
        json={
            "name": name,
            "position": position
        }
    )

    assert response.status_code == 201

    return response.json()


def create_test_card(client, list_id, title, position):

    response = client.post(
        f"/api/lists/{list_id}/cards",
        json={
            "title": title,
            "description": "Automated test card",
            "priority": "Medium",
            "due_date": "2026-12-24",
            "position": position
        }
    )

    assert response.status_code == 201

    return response.json()


def test_health_check(client):

    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_create_and_get_board(client):

    board = create_test_board(client)

    response = client.get("/api/boards/")

    assert response.status_code == 200
    assert any(item["id"] == board["id"] for item in response.json())


def test_update_board(client):

    board = create_test_board(client)

    response = client.put(
        f"/api/boards/{board['id']}",
        json={"name": "Updated Testing Board"}
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated Testing Board"


def test_create_and_get_lists(client):

    board = create_test_board(client)

    created_list = create_test_list(
        client, board["id"], "To Do", 0
    )

    response = client.get(
        f"/api/boards/{board['id']}/lists"
    )

    assert response.status_code == 200
    assert response.json()[0]["id"] == created_list["id"]


def test_create_and_get_cards(client):

    board = create_test_board(client)

    board_list = create_test_list(
        client, board["id"], "To Do", 0
    )

    card = create_test_card(
        client, board_list["id"], "Test Card", 0
    )

    response = client.get(
        f"/api/lists/{board_list['id']}/cards"
    )

    assert response.status_code == 200
    assert response.json()[0]["id"] == card["id"]


def test_move_card_between_lists(client):

    board = create_test_board(client)

    todo = create_test_list(
        client, board["id"], "To Do", 0
    )

    progress = create_test_list(
        client, board["id"], "In Progress", 1
    )

    first_card = create_test_card(
        client, todo["id"], "First Task", 0
    )

    second_card = create_test_card(
        client, todo["id"], "Second Task", 1
    )

    response = client.patch(
        f"/api/cards/{second_card['id']}/move",
        json={
            "target_list_id": progress["id"],
            "position": 0
        }
    )

    assert response.status_code == 200
    assert response.json()["list_id"] == progress["id"]

    source_cards = client.get(
        f"/api/lists/{todo['id']}/cards"
    ).json()

    target_cards = client.get(
        f"/api/lists/{progress['id']}/cards"
    ).json()

    assert len(source_cards) == 1
    assert source_cards[0]["id"] == first_card["id"]
    assert source_cards[0]["position"] == 0

    assert len(target_cards) == 1
    assert target_cards[0]["id"] == second_card["id"]
    assert target_cards[0]["position"] == 0


def test_invalid_board_returns_404(client):

    response = client.get("/api/boards/99999")

    assert response.status_code == 404


def test_invalid_card_returns_404(client):

    response = client.get("/api/cards/99999")

    assert response.status_code == 404


def test_invalid_card_priority_returns_422(client):

    board = create_test_board(client)

    board_list = create_test_list(
        client, board["id"], "To Do", 0
    )

    response = client.post(
        f"/api/lists/{board_list['id']}/cards",
        json={
            "title": "Invalid Priority Test",
            "priority": "Urgent",
            "position": 0
        }
    )

    assert response.status_code == 422