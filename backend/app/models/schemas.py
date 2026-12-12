"""Pydantic schemas for CraveCart 2.0 API."""

from __future__ import annotations

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=500, description="User question")
    category: str | None = Field(default=None, max_length=50, description="Optional category filter")


class SourceReference(BaseModel):
    chunkId: str
    title: str
    category: str
    sourceType: str
    productId: str | None = None
    score: float
    snippet: str


class ChatResponse(BaseModel):
    answer: str
    mode: str  # "llm_grounded" | "retrieval_only" | "fallback"
    generationConfigured: bool
    provider: str | None = None
    sources: list[SourceReference]
