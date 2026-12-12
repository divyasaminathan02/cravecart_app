"""Comprehensive pytest suite for CraveCart 7-stage RAG pipeline and FastAPI endpoints."""

from __future__ import annotations

import os
import sys
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402
from rag.embeddings import CachedEmbeddingModel  # noqa: E402
from rag.llm import LLMProvider  # noqa: E402
from rag.pipeline import CraveCartRAGPipeline  # noqa: E402
from rag.processor import load_and_process_documents  # noqa: E402
from rag.vector_store import SQLiteVectorStore  # noqa: E402


def test_stage2_document_processing() -> None:
    chunks = load_and_process_documents()
    assert len(chunks) >= 24
    ids = [c.chunk_id for c in chunks]
    assert len(ids) == len(set(ids)), "Chunk IDs must be unique and stable"
    assert any(c.product_id == "pastry-croissant" for c in chunks)


def test_stage3_to_5_embeddings_vector_store_and_retrieval(tmp_path: Path) -> None:
    db_path = tmp_path / "test_vectors.sqlite"
    model_path = tmp_path / "test_model.pkl"

    pipeline = CraveCartRAGPipeline(
        vector_store=SQLiteVectorStore(db_path=db_path),
        embedding_model=CachedEmbeddingModel(model_path=model_path),
        llm_provider=LLMProvider(),
    )

    count = pipeline.ingest()
    assert count >= 24
    assert db_path.exists()
    assert model_path.exists()

    # Known CraveCart questions
    delivery_res = pipeline.ask("What are the delivery charges and free delivery limit?")
    assert delivery_res["fallback"] is False
    assert any(s["chunkId"].startswith("delivery-policy") for s in delivery_res["sources"])

    choco_res = pipeline.ask("What chocolate products do you offer?")
    assert choco_res["fallback"] is False
    assert len(choco_res["sources"]) > 0

    # Unknown / unrelated question -> honest fallback
    unknown_res = pipeline.ask("What is the capital of Mars in 2099?")
    assert unknown_res["fallback"] is True
    assert unknown_res["sources"] == []


def test_unconfigured_llm_does_not_fake_generation(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("LLM_PROVIDER", "none")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)

    pipeline = CraveCartRAGPipeline(
        vector_store=SQLiteVectorStore(db_path=tmp_path / "vec.sqlite"),
        embedding_model=CachedEmbeddingModel(model_path=tmp_path / "mod.pkl"),
        llm_provider=LLMProvider(),
    )
    res = pipeline.ask("Which pastries are available?")
    assert res["generationConfigured"] is False
    assert "not configured" in res["answer"].lower()
    assert len(res["sources"]) > 0


def test_fastapi_endpoints() -> None:
    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.status_code == 200
        assert health.json()["status"] == "ok"
        assert health.json()["chunksIndexed"] >= 24

        products = client.get("/api/products")
        assert products.status_code == 200
        assert products.json()["count"] == 15

        pastries = client.get("/api/products?category=Pastries")
        assert pastries.status_code == 200
        assert pastries.json()["count"] == 3

        categories = client.get("/api/categories")
        assert categories.status_code == 200
        assert categories.json()["count"] == 5

        kb_status = client.get("/api/knowledge/status")
        assert kb_status.status_code == 200
        assert kb_status.json()["vectorStore"] == "SQLiteVectorStore"

        sources = client.get("/api/knowledge/sources")
        assert sources.status_code == 200
        assert sources.json()["count"] >= 24

        chat_ok = client.post("/api/chat", json={"message": "How does checkout work?"})
        assert chat_ok.status_code == 200
        body = chat_ok.json()
        assert body["grounded"] is True
        assert len(body["sources"]) > 0

        chat_invalid = client.post("/api/chat", json={"message": ""})
        assert chat_invalid.status_code == 422
