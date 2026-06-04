from src.core.config import settings
from src.core.llm_client import get_llm_client

_SUMMARIZER_INSTRUCTIONS = (
    "Ты — помощник историка. Кратко суммируй ход дебатов: "
    "перечисли основные тезисы каждого участника. "
    "Пиши нейтрально, без оценок, не более 5 предложений."
)


def generate_summary(messages_text: str, topic: str) -> str:
    if settings.mock_llm:
        lines = [line for line in messages_text.strip().splitlines() if line]
        preview = " | ".join(lines[:4])[:400]
        return f"[Краткое изложение дебатов по теме «{topic}»] {preview}..."

    user_input = (
        f"Тема дебатов: {topic}\n\n"
        f"История реплик:\n{messages_text}"
    )
    return get_llm_client().complete_with_fallback(
        model=settings.summarizer_model,
        fallback_model=settings.summarizer_fallback_model,
        instructions=_SUMMARIZER_INSTRUCTIONS,
        user_input=user_input,
        temperature=settings.summarizer_temperature,
        max_tokens=settings.summarizer_max_tokens,
        reasoning_effort=settings.reasoning_effort or None,
    )
