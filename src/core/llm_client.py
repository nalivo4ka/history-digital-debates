import logging
import re

import openai
from tenacity import retry, retry_if_exception_type, stop_after_attempt, wait_exponential

from src.core.config import settings

logger = logging.getLogger(__name__)

_RETRYABLE = (openai.APIConnectionError, openai.RateLimitError, openai.InternalServerError)


class LLMClient:
    def __init__(self) -> None:
        self._client = openai.OpenAI(
            api_key=settings.yandex_api_key,
            base_url=settings.yandex_base_url,
            project=settings.yandex_folder_id,
        )

    def _model_uri(self, model: str) -> str:
        return f"gpt://{settings.yandex_folder_id}/{model}"

    def _build_extra_kwargs(self, json_mode: bool, reasoning_effort: str | None) -> dict:
        kwargs: dict = {}
        if json_mode:
            kwargs["response_format"] = {"type": "json_object"}
        if reasoning_effort:
            kwargs["extra_body"] = {"reasoning_effort": reasoning_effort}
        return kwargs

    def _create(
        self,
        model: str,
        instructions: str,
        user_input: str,
        temperature: float,
        max_tokens: int,
        json_mode: bool,
        reasoning_effort: str | None,
    ):
        messages = [
            {"role": "system", "content": instructions},
            {"role": "user", "content": user_input},
        ]
        try:
            return self._client.chat.completions.create(
                model=self._model_uri(model),
                temperature=temperature,
                messages=messages,
                max_tokens=max_tokens,
                **self._build_extra_kwargs(json_mode, reasoning_effort),
            )
        except openai.BadRequestError as error:
            if not reasoning_effort or "reasoning_effort" not in str(error):
                raise
            logger.warning("Model %s rejected reasoning_effort=%s; retrying without it", model, reasoning_effort)
            return self._client.chat.completions.create(
                model=self._model_uri(model),
                temperature=temperature,
                messages=messages,
                max_tokens=max_tokens,
                **self._build_extra_kwargs(json_mode, None),
            )

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=30),
        retry=retry_if_exception_type(_RETRYABLE),
        reraise=True,
    )
    def complete(
        self,
        model: str,
        instructions: str,
        user_input: str,
        temperature: float = 0.6,
        max_tokens: int = 800,
        json_mode: bool = False,
        reasoning_effort: str | None = None,
    ) -> str:
        logger.info("LLM request: model=%s tokens_max=%d", model, max_tokens)
        response = self._create(model, instructions, user_input, temperature, max_tokens, json_mode, reasoning_effort)
        choice = response.choices[0]
        if choice.finish_reason == "length":
            logger.warning("LLM response truncated by max_tokens=%d (model=%s)", max_tokens, model)
        content = choice.message.content or ""
        return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", content)

    def _is_refusal(self, text: str) -> bool:
        if not text.strip():
            return True
        markers = [
            "не могу обсуждать эту тему",
            "не могу помочь с этим",
            "не могу ответить на этот вопрос",
            "давайте поговорим о чём-нибудь",
            "я не в состоянии обсуждать",
        ]
        low = text.lower()
        return any(m in low for m in markers)

    def complete_with_fallback(
        self,
        model: str,
        fallback_model: str,
        instructions: str,
        user_input: str,
        temperature: float = 0.6,
        max_tokens: int = 800,
        json_mode: bool = False,
        reasoning_effort: str | None = None,
    ) -> str:
        result = self.complete(
            model, instructions, user_input, temperature, max_tokens, json_mode, reasoning_effort
        )
        if self._is_refusal(result) and fallback_model != model:
            logger.warning("Primary model refused or returned empty, falling back to %s", fallback_model)
            result = self.complete(
                fallback_model, instructions, user_input, temperature, max_tokens, json_mode, reasoning_effort
            )
        return result


_client_instance: LLMClient | None = None


def get_llm_client() -> LLMClient:
    global _client_instance
    if _client_instance is None:
        _client_instance = LLMClient()
    return _client_instance
