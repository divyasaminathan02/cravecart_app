"""
Stage 6 — Generation Provider Abstraction
Supports Google Gemini or OpenAI-compatible hosted APIs via server-side environment
variables. Never fabricates credentials or fakes LLM output when unconfigured.
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from dataclasses import dataclass

SYSTEM_PROMPT = (
    "You are CraveCart AI, the grounded assistant for the CraveCart demonstration "
    "bakery, chocolatier, and cafe storefront.\n"
    "RULES:\n"
    "1. Answer ONLY using the provided Context.\n"
    "2. Cite source titles in square brackets like [Source: <Title>].\n"
    "3. If the Context does not contain the answer, respond honestly that the "
    "CraveCart knowledge base does not contain that information.\n"
    "4. Never fabricate prices, ingredients, allergens, availability, or delivery policies.\n"
    "5. Never modify cart items, submit orders, or process payments."
)


@dataclass(frozen=True)
class GenerationResult:
    text: str | None
    configured: bool
    provider: str | None
    model: str | None
    error: str | None = None


class LLMProvider:
    """Server-side LLM provider reading configuration strictly from environment variables."""

    def __init__(self) -> None:
        self.provider = os.environ.get("LLM_PROVIDER", "none").strip().lower()
        self.gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
        self.gemini_model = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash").strip()
        self.openai_key = os.environ.get("OPENAI_API_KEY", "").strip()
        self.openai_base_url = os.environ.get("OPENAI_BASE_URL", "https://api.openai.com/v1").strip().rstrip("/")
        self.openai_model = os.environ.get("OPENAI_MODEL", "gpt-4o-mini").strip()

    @property
    def is_configured(self) -> bool:
        if self.provider == "gemini" and self.gemini_key:
            return True
        if self.provider == "openai_compatible" and self.openai_key:
            return True
        return False

    @property
    def active_provider_name(self) -> str | None:
        if self.provider == "gemini" and self.gemini_key:
            return "google-gemini"
        if self.provider == "openai_compatible" and self.openai_key:
            return "openai-compatible"
        return None

    @property
    def active_model_name(self) -> str | None:
        if self.provider == "gemini" and self.gemini_key:
            return self.gemini_model
        if self.provider == "openai_compatible" and self.openai_key:
            return self.openai_model
        return None

    def generate(self, query: str, context: str) -> GenerationResult:
        if not self.is_configured:
            return GenerationResult(
                text=None,
                configured=False,
                provider=None,
                model=None,
            )

        user_prompt = f"Context:\n{context}\n\nCustomer Question: {query}"

        try:
            if self.provider == "gemini":
                text = self._call_gemini(user_prompt)
            else:
                text = self._call_openai_compatible(user_prompt)

            return GenerationResult(
                text=text,
                configured=True,
                provider=self.active_provider_name,
                model=self.active_model_name,
            )
        except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, RuntimeError, ValueError) as exc:
            return GenerationResult(
                text=None,
                configured=True,
                provider=self.active_provider_name,
                model=self.active_model_name,
                error=type(exc).__name__,
            )

    def _call_gemini(self, user_prompt: str) -> str:
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self.gemini_model}:generateContent?key={self.gemini_key}"
        )
        payload = {
            "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
            "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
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
            raise RuntimeError("Empty Gemini text")
        return text

    def _call_openai_compatible(self, user_prompt: str) -> str:
        url = f"{self.openai_base_url}/chat/completions"
        payload = {
            "model": self.openai_model,
            "temperature": 0.15,
            "max_tokens": 350,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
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
            raise RuntimeError("Empty OpenAI-compatible choices")
        text = (choices[0].get("message", {}).get("content") or "").strip()
        if not text:
            raise RuntimeError("Empty OpenAI-compatible text")
        return text
