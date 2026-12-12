"""Chat service wrapping the singleton RAGPipeline."""

from __future__ import annotations

from app.rag.pipeline import RAGPipeline

rag_pipeline = RAGPipeline()
