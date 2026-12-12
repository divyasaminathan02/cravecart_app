"""Stage 6 — Configurable LLM Generation Provider Interface."""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from dataclasses import dataclass

from app.core.config import settings

SYSTEM_PROMPT = (
    "You are CraveCart Assistant, the grounded support assistant for CraveCart 2.0.\n"
    "RULES:\n"
    "1. Answer ONLY using the provided Context.\n"
    "2. Cite source titles in brackets like [Source: <Title>].\n"
    "3. If the Context does not contain the answer, honestly state that the knowledge base "
    "does not have that information.\n"
    "4. Never fabricate menu items, prices, ingredients, delivery times, or order statuses."
)


@dataclass(frozen=True)
class LLMResponse:
    text: str | None
    configured: bool
    provider: str | None
    error: str | None = None


class LLMProvider:
    """Configurable LLM provider reading credentials solely from server environment variables."""

    def __init__(self) -> None:
        self.provider = settings.LLM_PROVIDER
        self.gemini_key = settings.GEMINI_API_KEY
        self.gemini_model = settings.GEMINI_MODEL
        self.openai_key = settings.OPENAI_API_KEY
        self.openai_base_url = settings.OPENAI_BASE_URL
        self.openai_model = settings.OPENAI_MODEL

    @property
    def is_configured(self) -> bool:
        if self.provider == "gemini" and bool(self.gemini_key):
            return True
        if self.provider == "openai_compatible" and bool(self.openai_key):
            return True
        return False

    @property
    def active_provider_name(self) -> str | None:
        if self.provider == "gemini" and self.gemini_key:
            return "google-gemini"
        if self.provider == "openai_compatible" and self.openai_key:
            return "openai-compatible"
        return None

    def generate(self, query: str, context: str) -> LLMResponse:
        if not self.is_configured:
            return LLMResponse(text=None, configured=False, provider=None)

        prompt = f"Context:\n{context}\n\nCustomer Question: {query}"
        try:
            if self.provider == "gemini":
                text = self._call_gemini(prompt)
            else:
                text = self._call_openai_compatible(prompt)
            return LLMResponse(
                text=text,
                configured=True,
                provider=self.active_provider_name,
            )
        except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, RuntimeError, ValueError) as exc:
            return LLMResponse(
                text=None,
                configured=True,
                provider=self.active_provider_name,
                error=type(exc).__name__,
            )

    def _call_gemini(self, prompt: str) -> str:
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self.gemini_model}:generateContent?key={self.gemini_key}"
        )
        payload = {
            "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.15, "maxOutputTokens": 350},
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        candidates = data.get("candidates") or []
        if not candidates:
            raise RuntimeError("Empty Gemini candidates")
        parts = candidates[0].get("content", {}).get("parts", [])
        text = "".join(p.get("text", "") for p in parts).strip()
        if not text:
            raise RuntimeError("Empty Gemini response")
        return text

    def _call_openai_compatible(self, prompt: str) -> str:
        url = f"{self.openai_base_url}/chat/completions"
        payload = {
            "model": self.openai_model,
            "temperature": 0.15,
            "max_tokens": 350,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": prompt},
            ],
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.openai_key}",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        choices = data.get("choices") or []
        if not choices:
            raise RuntimeError("Empty OpenAI choices")
        text = (choices[0].get("message", {}).get("content") or "").strip()
        if not text:
            raise RuntimeError("Empty OpenAI response")
        return text
