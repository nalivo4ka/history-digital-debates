def test_list_characters_returns_two(client):
    response = client.get("/api/v1/characters")
    assert response.status_code == 200
    assert len(response.json()) == 2


def test_list_characters_required_fields(client):
    char = client.get("/api/v1/characters").json()[0]
    assert "id" in char
    assert "full_name" in char
    assert "era" in char
    assert "bio_short" in char
    assert "portrait_url" in char


def test_list_characters_no_system_prompt_leaked(client):
    char = client.get("/api/v1/characters").json()[0]
    assert "system_prompt" not in char
    assert "forbidden_knowledge" not in char
