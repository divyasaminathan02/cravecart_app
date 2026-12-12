"""Pytest suite for CraveCart 2.0 FastAPI endpoints and 10-stage RAG pipeline."""

from __future__ import annotations

import sys
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402
from app.rag.chunker import chunk_documents  # noqa: E402
from app.rag.embeddings import LocalLSAEmbeddingProvider  # noqa: E402
from app.rag.llm import LLMProvider  # noqa: E402
from app.rag.loader import load_knowledge_documents  # noqa: E402
from app.rag.pipeline import RAGPipeline  # noqa: E402
from app.rag.vector_store import SQLiteVectorStore  # noqa: E402
from app.core.config import KNOWLEDGE_BASE_DIR  # noqa: E402


def test_knowledge_loading_and_chunking() -> None:
    docs = load_knowledge_documents(KNOWLEDGE_BASE_DIR)
    chunks = chunk_documents(docs)
    assert len(docs) >= 24
    assert len(chunks) >= 24
    ids = [c.chunk_id for c in chunks]
    assert len(ids) == len(set(ids))


def test_retrieval_and_honest_retrieval_only_mode(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("LLM_PROVIDER", "none")
    pipeline = RAGPipeline(
        vector_store=SQLiteVectorStore(tmp_path / "vec.sqlite"),
        embedding_provider=LocalLSAEmbeddingProvider(tmp_path / "model.pkl"),
        llm_provider=LLMProvider(),
    )
    count = pipeline.ingest()
    assert count >= 24

    res = pipeline.query("What are the delivery charges and free delivery threshold?")
    assert res["mode"] == "retrieval_only"
    assert res["generationConfigured"] is False
    assert len(res["sources"]) > 0
    assert any("delivery" in s["title"].lower() for s in res["sources"])

    unknown = pipeline.query("What is the weather on Jupiter right now?")
    assert unknown["mode"] == "fallback"
    assert unknown["sources"] == []


def test_all_api_endpoints() -> None:
    with TestClient(app) as client:
        h = client.get("/health")
        assert h.status_code == 200
        assert h.json()["status"] == "ok"

        p = client.get("/api/products")
        assert p.status_code == 200
        assert p.json()["count"] == 15

        p_sorted = client.get("/api/products?category=Pastries&sort=price_asc")
        assert p_sorted.status_code == 200
        assert p_sorted.json()["count"] == 3

        c = client.get("/api/categories")
        assert c.status_code == 200
        assert c.json()["count"] == 5

        f = client.get("/api/faqs")
        assert f.status_code == 200
        assert f.json()["count"] == 5

        ing = client.post("/api/ingest")
        assert ing.status_code == 200
        assert ing.json()["status"] == "ingested"

        chat_ok = client.post("/api/chat", json={"message": "What coupon codes are available?"})
        assert chat_ok.status_code == 200
        assert len(chat_ok.json()["sources"]) > 0

        chat_bad = client.post("/api/chat", json={"message": ""})
        assert chat_bad.status_code == 422
