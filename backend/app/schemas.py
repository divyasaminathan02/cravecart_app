"""Pydantic request and response schemas for CraveCart FastAPI backend."""

from __future__ import annotations

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=500, description="User question for CraveCart AI")


class SourceAttribution(BaseModel):
    chunkId: str
    title: str
    productId: str | None = None
    category: str
    sourceType: str
    text: str
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceAttribution]
    grounded: bool
    generationConfigured: bool
    provider: str | None = None
    fallback: bool
    generationError: str | None = None
