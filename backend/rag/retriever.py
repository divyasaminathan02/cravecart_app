"""
Stage 5 — Retrieval
Embeds customer queries, searches the persistent vector store, applies relevance
thresholds, and builds grounded context for generation.
"""

from __future__ import annotations

from typing import Any

from rag.embeddings import CachedEmbeddingModel
from rag.vector_store import SQLiteVectorStore

MIN_RELEVANCE_SCORE = 0.22


def retrieve_context(
    query: str,
    embedding_model: CachedEmbeddingModel,
    vector_store: SQLiteVectorStore,
    top_k: int = 4,
    min_score: float = MIN_RELEVANCE_SCORE,
) -> tuple[list[dict[str, Any]], str]:
    """Retrieve relevant chunks above threshold and format grounded context."""
    query_vec = embedding_model.embed_query(query)
    candidates = vector_store.search(query_vec, top_k=top_k)
    relevant = [item for item in candidates if item["score"] >= min_score]

    context_text = "\n\n".join(
        f"[Source: {item['title']} | Category: {item['category']} | Chunk: {item['chunkId']}]\n{item['text']}"
        for item in relevant
    )
    return relevant, context_text
