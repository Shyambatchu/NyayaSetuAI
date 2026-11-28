"""LLM providers behind one function. Returns raw model text (expected JSON).

Providers: "gemini" (Google Generative Language REST API), "openai_compatible"
(Groq and similar), "mock" (no network; the pipeline then uses its extractive
answer). Primary is tried first, then the fallback; any failure raises LLMError.
"""

from dataclasses import dataclass

import httpx

from app.core.config import settings

TIMEOUT = httpx.Timeout(25.0, connect=5.0)


class LLMError(Exception):
    pass


@dataclass
class LLMReply:
    text: str
    provider: str
    model: str
    input_tokens: int | None = None
    output_tokens: int | None = None


async def _gemini(model: str, api_key: str, system: str, user: str) -> LLMReply:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload = {
        "systemInstruction": {"parts": [{"text": system}]},
        "contents": [{"role": "user", "parts": [{"text": user}]}],
        "generationConfig": {"temperature": 0.1, "responseMimeType": "application/json"},
    }
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        r = await client.post(url, json=payload, headers={"x-goog-api-key": api_key})
    if r.status_code != 200:
        raise LLMError(f"gemini: HTTP {r.status_code}")
    data = r.json()
    try:
        text = "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"])
    except (KeyError, IndexError) as exc:
        reason = (data.get("candidates") or [{}])[0].get("finishReason") or data.get("promptFeedback")
        raise LLMError(f"gemini: no answer text ({reason})"[:120]) from exc
    usage = data.get("usageMetadata", {})
    return LLMReply(
        text, "gemini", model, usage.get("promptTokenCount"), usage.get("candidatesTokenCount")
    )


async def _openai_compatible(
    model: str, api_key: str, base_url: str, system: str, user: str
) -> LLMReply:
    url = base_url.rstrip("/") + "/chat/completions"
    payload = {
        "model": model,
        "temperature": 0.1,
        "response_format": {"type": "json_object"},
        "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
    }
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        r = await client.post(url, json=payload, headers={"Authorization": f"Bearer {api_key}"})
    if r.status_code != 200:
        raise LLMError(f"openai_compatible: HTTP {r.status_code}")
    data = r.json()
    try:
        text = data["choices"][0]["message"]["content"]
    except (KeyError, IndexError) as exc:
        raise LLMError("openai_compatible: unexpected response shape") from exc
    usage = data.get("usage", {})
    return LLMReply(
        text, "openai_compatible", model, usage.get("prompt_tokens"), usage.get("completion_tokens")
    )


async def _call(
    provider: str, model: str, api_key: str, base_url: str, system: str, user: str
) -> LLMReply:
    if provider == "gemini":
        return await _gemini(model, api_key, system, user)
    if provider == "openai_compatible":
        return await _openai_compatible(model, api_key, base_url, system, user)
    raise LLMError(f"provider {provider!r} not callable")


def configured_providers() -> list[tuple[str, str, str, str]]:
    out = []
    if settings.LLM_PROVIDER not in ("", "mock") and settings.LLM_API_KEY:
        out.append(
            (settings.LLM_PROVIDER, settings.LLM_MODEL, settings.LLM_API_KEY, settings.LLM_BASE_URL)
        )
    if settings.LLM_FALLBACK_PROVIDER not in ("", "mock") and settings.LLM_FALLBACK_API_KEY:
        out.append(
            (
                settings.LLM_FALLBACK_PROVIDER,
                settings.LLM_FALLBACK_MODEL,
                settings.LLM_FALLBACK_API_KEY,
                settings.LLM_FALLBACK_BASE_URL,
            )
        )
    return out


async def generate(system: str, user: str) -> tuple[LLMReply | None, list[str]]:
    """Try each configured provider in order. Returns (reply or None, errors)."""
    errors: list[str] = []
    for provider, model, key, base in configured_providers():
        try:
            reply = await _call(provider, model, key, base, system, user)
            if not reply.text.strip():
                raise LLMError(f"{provider}: empty reply")
            return reply, errors
        except LLMError as exc:
            errors.append(str(exc)[:300])
        except httpx.TimeoutException:
            errors.append(f"{provider}: timeout")
        except Exception as exc:  # noqa: BLE001 -- any provider failure must fall through
            # Malformed bodies (ValueError), network errors, unexpected shapes. Only the
            # exception type is recorded: no prompt or user text goes into the trace.
            errors.append(f"{provider}: {type(exc).__name__}")
    return None, errors
