"""
CraveCart FastAPI Backend
Serves product/category metadata and the 7-stage RAG chatbot API.
"""

from __future__ import annotations

import json
import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.schemas import ChatRequest, ChatResponse
from rag.pipeline import CraveCartRAGPipeline

BACKEND_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = BACKEND_DIR.parent
load_dotenv(ROOT_DIR / ".env")

KB_PATH = BACKEND_DIR / "rag" / "knowledge_base.json"
MAX_REQUEST_BYTES = 16_384

pipeline = CraveCartRAGPipeline(kb_path=KB_PATH)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    pipeline.ensure_indexed()
    yield


app = FastAPI(
    title="CraveCart AI API",
    version="2.0.0",
    description="FastAPI backend and 7-stage RAG pipeline for CraveCart.",
    lifespan=lifespan,
)

raw_origins = os.environ.get(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
)
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def limit_request_size(request: Request, call_next):
    content_length = request.headers.get("content-length")
    if content_length:
        try:
            if int(content_length) > MAX_REQUEST_BYTES:
                return JSONResponse(
                    status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                    content={"detail": "Request payload too large."},
                )
        except ValueError:
            return JSONResponse(
                status_code=status.HTTP_400_BAD_REQUEST,
                content={"detail": "Invalid Content-Length header."},
            )
    return await call_next(request)


def _load_kb_docs() -> list[dict[str, Any]]:
    return json.loads(KB_PATH.read_text(encoding="utf-8"))


@app.get("/api/health")
def health() -> dict[str, Any]:
    st = pipeline.status()
    return {
        "status": "ok",
        "chunksIndexed": st["chunksIndexed"],
        "generationConfigured": st["generationConfigured"],
        "provider": st["provider"],
    }


@app.get("/api/products")
def get_products(category: str | None = Query(default=None)) -> dict[str, Any]:
    docs = _load_kb_docs()
    products = [d for d in docs if d.get("source_type") == "product"]
    if category and category.lower() != "all":
        products = [p for p in products if p.get("category", "").lower() == category.lower()]
    return {"count": len(products), "products": products}


@app.get("/api/categories")
def get_categories() -> dict[str, Any]:
    docs = _load_kb_docs()
    categories = [d for d in docs if d.get("source_type") == "category"]
    return {"count": len(categories), "categories": categories}


@app.get("/api/knowledge/status")
def knowledge_status() -> dict[str, Any]:
    pipeline.ensure_indexed()
    return pipeline.status()


@app.post("/api/knowledge/ingest")
def knowledge_ingest() -> dict[str, Any]:
    count = pipeline.ingest()
    return {"status": "ingested", "chunksIndexed": count}


@app.get("/api/knowledge/sources")
def knowledge_sources() -> dict[str, Any]:
    pipeline.ensure_indexed()
    sources = pipeline.vector_store.list_sources()
    return {"count": len(sources), "sources": sources}


@app.post("/api/chat", response_model=ChatResponse)
def chat(payload: ChatRequest) -> dict[str, Any]:
    try:
        return pipeline.ask(payload.message)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"RAG pipeline error: {type(exc).__name__}",
        ) from exc
