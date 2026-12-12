"""Stage 7 — End-to-End RAG Pipeline Orchestrator."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from app.core.config import DATA_DIR, KNOWLEDGE_BASE_DIR
from app.rag.chunker import chunk_documents
from app.rag.embeddings import EmbeddingProvider, LocalLSAEmbeddingProvider
from app.rag.llm import LLMProvider
from app.rag.loader import load_knowledge_documents
from app.rag.retriever import retrieve_relevant_chunks
from app.rag.vector_store import SQLiteVectorStore


class RAGPipeline:
    """Modular RAG pipeline supporting both grounded LLM generation and transparent retrieval-only mode."""

    def __init__(
        self,
        kb_dir: Path = KNOWLEDGE_BASE_DIR,
        vector_store: SQLiteVectorStore | None = None,
        embedding_provider: EmbeddingProvider | None = None,
        llm_provider: LLMProvider | None = None,
    ) -> None:
        self.kb_dir = kb_dir
        self.vector_store = vector_store or SQLiteVectorStore(DATA_DIR / "vectors.sqlite")
        self.embedding_provider = embedding_provider or LocalLSAEmbeddingProvider(
            DATA_DIR / "embedding_model.pkl"
        )
        self.llm_provider = llm_provider or LLMProvider()

    def ensure_indexed(self) -> int:
        if self.vector_store.count() > 0 and self.embedding_provider.load_cached():
            return self.vector_store.count()
        return self.ingest()

    def ingest(self) -> int:
        docs = load_knowledge_documents(self.kb_dir)
        chunks = chunk_documents(docs)
        vectors = self.embedding_provider.fit_documents([c.text for c in chunks])
        return self.vector_store.replace_all(chunks, vectors)

    def status(self) -> dict[str, Any]:
        return {
            "chunksIndexed": self.vector_store.count(),
            "embeddingProvider": self.embedding_provider.name,
            "vectorStore": "SQLiteVectorStore",
            "generationConfigured": self.llm_provider.is_configured,
            "llmProvider": self.llm_provider.active_provider_name,
        }

    def query(self, question: str, category_filter: str | None = None) -> dict[str, Any]:
        self.ensure_indexed()
        cleaned = question.strip()

        retrieved, context = retrieve_relevant_chunks(
            cleaned,
            self.embedding_provider,
            self.vector_store,
            top_k=4,
            category_filter=category_filter,
        )

        if not retrieved:
            return {
                "answer": (
                    "I could not find matching information in the CraveCart knowledge base for that question. "
                    "I can help with CraveCart menu items, INR prices, listed ingredients, delivery charges, "
                    "coupons (CRAVE10 / SWEET50), demo checkout, and order tracking."
                ),
                "mode": "fallback",
                "generationConfigured": self.llm_provider.is_configured,
                "provider": self.llm_provider.active_provider_name,
                "sources": [],
            }

        gen = self.llm_provider.generate(cleaned, context)

        if not gen.configured:
            # Honest retrieval-only response — clearly labeled, never disguised as LLM output
            top_snippets = "\n".join(
                f"• [{item['title']}]: {item['snippet']}"
                for item in retrieved[:2]
            )
            return {
                "answer": (
                    "Retrieval-Only Mode (no LLM API key is currently configured on the server):\n\n"
                    f"{top_snippets}"
                ),
                "mode": "retrieval_only",
                "generationConfigured": False,
                "provider": None,
                "sources": retrieved,
            }

        if gen.error or not gen.text:
            top_snippets = "\n".join(
                f"• [{item['title']}]: {item['snippet']}"
                for item in retrieved[:2]
            )
            return {
                "answer": (
                    f"LLM generation is temporarily unavailable ({gen.error}). "
                    f"Showing retrieved knowledge-base excerpts:\n\n{top_snippets}"
                ),
                "mode": "retrieval_only",
                "generationConfigured": True,
                "provider": gen.provider,
                "sources": retrieved,
            }

        return {
            "answer": gen.text,
            "mode": "llm_grounded",
            "generationConfigured": True,
            "provider": gen.provider,
            "sources": retrieved,
        }
