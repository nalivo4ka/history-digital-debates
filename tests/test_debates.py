def _create_session(client, topic: str = "Должна ли Россия выйти из войны?") -> str:
    response = client.post("/api/v1/debates/create", json={
        "char1_id": 1,
        "char2_id": 2,
        "initial_topic": topic,
    })
    assert response.status_code == 200
    return response.json()["session_id"]


class TestCreateDebate:
    def test_returns_session_id(self, client):
        response = client.post("/api/v1/debates/create", json={
            "char1_id": 1, "char2_id": 2, "initial_topic": "Тема",
        })
        assert response.status_code == 200
        assert "session_id" in response.json()

    def test_char1_not_found(self, client):
        response = client.post("/api/v1/debates/create", json={
            "char1_id": 999, "char2_id": 2, "initial_topic": "Тема",
        })
        assert response.status_code == 404
        assert response.json()["error"] == "CHARACTER_NOT_FOUND"

    def test_char2_not_found(self, client):
        response = client.post("/api/v1/debates/create", json={
            "char1_id": 1, "char2_id": 999, "initial_topic": "Тема",
        })
        assert response.status_code == 404


class TestNextTurn:
    def test_first_turn_is_char1(self, client):
        session_id = _create_session(client)
        response = client.post(f"/api/v1/debates/{session_id}/next-turn")
        assert response.status_code == 200
        data = response.json()
        assert data["role"] == "char1"
        assert data["sender_name"] == "Ленин"

    def test_turns_alternate_char1_char2(self, client):
        session_id = _create_session(client)
        r1 = client.post(f"/api/v1/debates/{session_id}/next-turn").json()
        r2 = client.post(f"/api/v1/debates/{session_id}/next-turn").json()
        r3 = client.post(f"/api/v1/debates/{session_id}/next-turn").json()
        assert r1["role"] == "char1"
        assert r2["role"] == "char2"
        assert r3["role"] == "char1"

    def test_response_has_arbitration_fields(self, client):
        session_id = _create_session(client)
        data = client.post(f"/api/v1/debates/{session_id}/next-turn").json()
        assert "arbitration" in data
        assert "is_error" in data["arbitration"]
        assert "comment" in data["arbitration"]

    def test_session_not_found(self, client):
        response = client.post("/api/v1/debates/nonexistent-uuid/next-turn")
        assert response.status_code == 404
        assert response.json()["error"] == "SESSION_NOT_FOUND"


class TestUserMessage:
    def test_saved_as_moderator(self, client):
        session_id = _create_session(client)
        response = client.post(f"/api/v1/debates/{session_id}/user-message", json={
            "content": "Что вы думаете о крестьянстве?",
        })
        assert response.status_code == 200
        data = response.json()
        assert data["role"] == "user"
        assert data["sender_name"] == "Модератор"
        assert data["content"] == "Что вы думаете о крестьянстве?"

    def test_resets_turn_to_char1(self, client):
        session_id = _create_session(client)
        client.post(f"/api/v1/debates/{session_id}/next-turn")
        client.post(f"/api/v1/debates/{session_id}/user-message", json={"content": "Вопрос"})
        response = client.post(f"/api/v1/debates/{session_id}/next-turn")
        assert response.json()["role"] == "char1"

    def test_session_not_found(self, client):
        response = client.post("/api/v1/debates/nonexistent/user-message", json={"content": "Привет"})
        assert response.status_code == 404


class TestGetMessages:
    def test_returns_messages_in_order(self, client):
        session_id = _create_session(client)
        client.post(f"/api/v1/debates/{session_id}/next-turn")
        client.post(f"/api/v1/debates/{session_id}/next-turn")
        client.post(f"/api/v1/debates/{session_id}/user-message", json={"content": "Вопрос"})

        messages = client.get(f"/api/v1/debates/{session_id}/messages").json()
        assert len(messages) == 3
        assert messages[0]["role"] == "char1"
        assert messages[1]["role"] == "char2"
        assert messages[2]["role"] == "user"

    def test_session_not_found(self, client):
        response = client.get("/api/v1/debates/nonexistent/messages")
        assert response.status_code == 404


class TestHistory:
    def test_contains_created_session(self, client):
        session_id = _create_session(client, topic="Уникальная тема")
        history = client.get("/api/v1/debates/history?user_id=1").json()
        assert any(s["session_id"] == session_id for s in history)

    def test_history_item_fields(self, client):
        _create_session(client)
        item = client.get("/api/v1/debates/history?user_id=1").json()[0]
        assert "session_id" in item
        assert "char1_name" in item
        assert "char2_name" in item
        assert "last_message_date" in item

    def test_empty_for_unknown_user(self, client):
        history = client.get("/api/v1/debates/history?user_id=9999").json()
        assert history == []


class TestSummarization:
    def test_system_stable_after_threshold_exceeded(self, client):
        session_id = _create_session(client)
        for _ in range(12):
            r = client.post(f"/api/v1/debates/{session_id}/next-turn")
            assert r.status_code == 200

        messages = client.get(f"/api/v1/debates/{session_id}/messages").json()
        assert len(messages) == 12

    def test_messages_accessible_after_summary(self, client):
        session_id = _create_session(client)
        for _ in range(12):
            client.post(f"/api/v1/debates/{session_id}/next-turn")

        last = client.post(f"/api/v1/debates/{session_id}/next-turn")
        assert last.status_code == 200
        assert last.json()["content"] != ""
