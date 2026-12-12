"""Stage 5 — Semantic Context Retrieval."""

from __future__ import annotations

from typing import Any

from app.rag.embeddings import EmbeddingProvider
from app.rag.vector_store import SQLiteVectorStore

MIN_RELEVANCE_SCORE = 0.20


def retrieve_relevant_chunks(
    query: str,
    embedding_provider: EmbeddingProvider,
    vector_store: SQLiteVectorStore,
    top_k: int = 4,
    category_filter: str | None = None,
    min_score: float = MIN_RELEVANCE_SCORE,
) -> tuple[list[dict[str, Any]], str]:
    """Embed query, search vector store, filter by threshold, and build context."""
    q_vec = embedding_provider.embed_query(query)
    candidates = vector_store.search(q_vec, top_k=top_k, category_filter=category_filter)
    relevant = [c for c in candidates if c["score"] >= min_score]

    context = "\n\n".join(
        f"[Source: {c['title']} | Category: {c['category']}]\n{c['snippet']}"
        for c in relevant
    )
    return relevant, context
