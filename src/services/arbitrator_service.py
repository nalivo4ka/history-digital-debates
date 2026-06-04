import json
import logging
import re

from src.core.config import settings
from src.core.content_filter import sanitize
from src.core.llm_client import get_llm_client
from src.core.prompts import ARBITRATOR_PROMPT_TEMPLATE
from src.schemas.message import ArbitrationResult

logger = logging.getLogger(__name__)

_ARBITRATOR_INSTRUCTIONS = (
    "Ты — беспристрастный эксперт-историограф. "
    "Проверяй реплики персонажей на анахронизмы и соответствие историческому образу. "
    "Отвечай строго в формате JSON без лишнего текста."
)


def _load_json(text: str) -> dict | None:
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    match = re.search(r"\{.*\"is_error\".*\}", text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            return None
    return None


def _parse_arbitrator_json(text: str) -> ArbitrationResult:
    data = _load_json(text)
    if isinstance(data, dict) and "is_error" in data:
        return ArbitrationResult(
            is_error=bool(data.get("is_error", False)),
            comment=data.get("comment") or None,
        )
    logger.warning("Arbitrator returned unparseable JSON: %s", text[:300])
    return ArbitrationResult(is_error=False, comment=None)


def run_arbitrator(
    content: str,
    full_name: str,
    era: str,
    context_summary: str | None,
    forbidden_knowledge: str | None,
) -> ArbitrationResult:
    if settings.mock_llm:
        return ArbitrationResult(is_error=False, comment=None)

    user_input = ARBITRATOR_PROMPT_TEMPLATE.format(
        full_name=full_name,
        era=era,
        context_summary=context_summary or "не указано",
        forbidden_knowledge=forbidden_knowledge or "не указано",
        content=sanitize(content),
    )

    response_text = get_llm_client().complete_with_fallback(
        model=settings.arbitrator_model,
        fallback_model=settings.arbitrator_fallback_model,
        instructions=_ARBITRATOR_INSTRUCTIONS,
        user_input=user_input,
        temperature=settings.arbitrator_temperature,
        max_tokens=settings.arbitrator_max_tokens,
        json_mode=True,
        reasoning_effort=settings.reasoning_effort or None,
    )
    return _parse_arbitrator_json(response_text)
