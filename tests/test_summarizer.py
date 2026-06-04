from src.services.summarizer_service import generate_summary


def test_generate_summary_returns_string():
    result = generate_summary("[CHAR1]: Товарищи!\n[CHAR2]: Граждане!", "власть Советам")
    assert isinstance(result, str)
    assert len(result) > 0


def test_generate_summary_contains_topic():
    result = generate_summary("some text", "уникальная тема xyz")
    assert "уникальная тема xyz" in result


def test_generate_summary_not_empty_on_short_input():
    result = generate_summary("[CHAR1]: Один аргумент.", "тема")
    assert len(result) > 10
