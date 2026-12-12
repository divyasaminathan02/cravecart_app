"""
Stage 7 — End-to-End Grounded RAG Pipeline
Coordinates ingestion, cached embeddings, persistent vector storage,
retrieval, grounded LLM generation, and honest fallbacks.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from rag.embeddings import CachedEmbeddingModel
from rag.llm import LLMProvider
from rag.processor import DEFAULT_KB_PATH, load_and_process_documents
from rag.retriever import retrieve_context
from rag.vector_store import SQLiteVectorStore


class CraveCartRAGPipeline:
    """Complete 7-stage RAG pipeline for CraveCart."""

    def __init__(
        self,
        kb_path: Path | str = DEFAULT_KB_PATH,
        vector_store: SQLiteVectorStore | None = None,
        embedding_model: CachedEmbeddingModel | None = None,
        llm_provider: LLMProvider | None = None,
    ) -> None:
        self.kb_path = Path(kb_path)
        self.vector_store = vector_store or SQLiteVectorStore()
        self.embedding_model = embedding_model or CachedEmbeddingModel()
        self.llm_provider = llm_provider or LLMProvider()

    def ensure_indexed(self) -> int:
        """Ingest knowledge base if vector store or cached embedding model is missing."""
        if self.vector_store.count() > 0 and self.embedding_model.load():
            return self.vector_store.count()
        return self.ingest()

    def ingest(self) -> int:
        """Run Stages 1–4: load, clean/chunk, embed, cache model, persist vectors."""
        chunks = load_and_process_documents(self.kb_path)
        embeddings = self.embedding_model.fit_and_save([c.text for c in chunks])
        return self.vector_store.upsert_chunks(chunks, embeddings)

    def status(self) -> dict[str, Any]:
        return {
            "chunksIndexed": self.vector_store.count(),
            "embeddingModel": self.embedding_model.model_name,
            "vectorStore": "SQLiteVectorStore",
            "generationConfigured": self.llm_provider.is_configured,
            "provider": self.llm_provider.active_provider_name,
            "model": self.llm_provider.active_model_name,
        }

    def ask(self, query: str) -> dict[str, Any]:
        """Run Stages 5–7: retrieve chunks, generate grounded answer or honest fallback."""
        self.ensure_indexed()
        cleaned = query.strip()

        if not cleaned:
            return {
                "answer": "Please enter a question about CraveCart's menu, ingredients, delivery policy, or demo checkout.",
                "sources": [],
                "grounded": True,
                "generationConfigured": self.llm_provider.is_configured,
                "provider": self.llm_provider.active_provider_name,
                "fallback": True,
            }

        retrieved, context_text = retrieve_context(
            cleaned,
            self.embedding_model,
            self.vector_store,
            top_k=4,
        )

        if not retrieved:
            return {
                "answer": (
                    "I could not find relevant information for that question in the CraveCart knowledge base. "
                    "I can help with CraveCart menu items, INR prices, listed ingredients, delivery charges, "
                    "demo checkout, and About CraveCart."
                ),
                "sources": [],
                "grounded": True,
                "generationConfigured": self.llm_provider.is_configured,
                "provider": self.llm_provider.active_provider_name,
                "fallback": True,
            }

        gen = self.llm_provider.generate(cleaned, context_text)

        if not gen.configured:
            return {
                "answer": (
                    "LLM generation is not configured (no API key is set in the server environment). "
                    "However, the CraveCart semantic retrieval pipeline found the relevant knowledge-base sources listed below."
                ),
                "sources": retrieved,
                "grounded": True,
                "generationConfigured": False,
                "provider": None,
                "fallback": False,
            }

        if gen.error or not gen.text:
            return {
                "answer": (
                    "Grounded LLM generation is temporarily unavailable. "
                    "Please review the retrieved CraveCart knowledge-base sources below."
                ),
                "sources": retrieved,
                "grounded": True,
                "generationConfigured": True,
                "provider": gen.provider,
                "fallback": False,
                "generationError": gen.error,
            }

        return {
            "answer": gen.text,
            "sources": retrieved,
            "grounded": True,
            "generationConfigured": True,
            "provider": gen.provider,
            "fallback": False,
        }
