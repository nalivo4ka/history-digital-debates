def test_register_success(unauth_client):
    response = unauth_client.post("/api/v1/auth/register", json={
        "username": "testuser",
        "password": "password123",
    })
    assert response.status_code == 201
    data = response.json()
    assert data["username"] == "testuser"
    assert "id" in data
    assert "password" not in data
    assert "password_hash" not in data


def test_register_short_password(unauth_client):
    response = unauth_client.post("/api/v1/auth/register", json={
        "username": "testuser2",
        "password": "short",
    })
    assert response.status_code == 422


def test_register_duplicate_username(unauth_client):
    unauth_client.post("/api/v1/auth/register", json={
        "username": "dupuser", "password": "password123",
    })
    response = unauth_client.post("/api/v1/auth/register", json={
        "username": "dupuser", "password": "password456",
    })
    assert response.status_code == 409


def test_login_success(unauth_client):
    unauth_client.post("/api/v1/auth/register", json={
        "username": "loginuser", "password": "password123",
    })
    response = unauth_client.post("/api/v1/auth/login", json={
        "username": "loginuser", "password": "password123",
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_wrong_password(unauth_client):
    unauth_client.post("/api/v1/auth/register", json={
        "username": "user2", "password": "password123",
    })
    response = unauth_client.post("/api/v1/auth/login", json={
        "username": "user2", "password": "wrongpass",
    })
    assert response.status_code == 401


def test_login_unknown_user(unauth_client):
    response = unauth_client.post("/api/v1/auth/login", json={
        "username": "ghost", "password": "password123",
    })
    assert response.status_code == 401


def test_me_requires_auth(unauth_client):
    response = unauth_client.get("/api/v1/auth/me")
    assert response.status_code in (401, 403)


def test_me_with_valid_token(unauth_client):
    unauth_client.post("/api/v1/auth/register", json={
        "username": "meuser", "password": "password123",
    })
    token = unauth_client.post("/api/v1/auth/login", json={
        "username": "meuser", "password": "password123",
    }).json()["access_token"]

    response = unauth_client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    assert response.json()["username"] == "meuser"


def test_debates_require_auth(unauth_client):
    response = unauth_client.post("/api/v1/debates/create", json={
        "char1_id": 1, "char2_id": 2, "initial_topic": "Тест",
    })
    assert response.status_code in (401, 403)
