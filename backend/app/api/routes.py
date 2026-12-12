"""FastAPI REST API routes for CraveCart 2.0."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException, Query, status

from app.models.schemas import ChatRequest, ChatResponse
from app.services.catalog_service import list_categories, list_faqs, list_products
from app.services.chat_service import rag_pipeline

router = APIRouter()


@router.get("/health")
@router.get("/api/health")
def health_check() -> dict[str, Any]:
    st = rag_pipeline.status()
    return {
        "status": "ok",
        "chunksIndexed": st["chunksIndexed"],
        "embeddingProvider": st["embeddingProvider"],
        "generationConfigured": st["generationConfigured"],
        "llmProvider": st["llmProvider"],
    }


@router.get("/api/products")
def get_products(
    category: str | None = Query(default=None),
    search: str | None = Query(default=None),
    sort: str | None = Query(default=None),
) -> dict[str, Any]:
    items = list_products(category=category, search=search, sort=sort)
    return {"count": len(items), "products": items}


@router.get("/api/categories")
def get_categories() -> dict[str, Any]:
    cats = list_categories()
    return {"count": len(cats), "categories": cats}


@router.get("/api/faqs")
def get_faqs() -> dict[str, Any]:
    faqs = list_faqs()
    return {"count": len(faqs), "faqs": faqs}


@router.post("/api/chat", response_model=ChatResponse)
def post_chat(payload: ChatRequest) -> dict[str, Any]:
    try:
        return rag_pipeline.query(payload.message, category_filter=payload.category)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Chat service error: {type(exc).__name__}",
        ) from exc


@router.post("/api/ingest")
def post_ingest() -> dict[str, Any]:
    count = rag_pipeline.ingest()
    return {"status": "ingested", "chunksIndexed": count}


@router.get("/api/knowledge/status")
def get_knowledge_status() -> dict[str, Any]:
    rag_pipeline.ensure_indexed()
    return rag_pipeline.status()
