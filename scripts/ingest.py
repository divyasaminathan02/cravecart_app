"""Standalone CLI script to ingest knowledge_base/ into the persistent SQLite vector store."""

from __future__ import annotations

import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
sys.path.insert(0, str(BACKEND_DIR))

from app.services.chat_service import rag_pipeline  # noqa: E402


def main() -> None:
    count = rag_pipeline.ingest()
    st = rag_pipeline.status()
    print(f"Ingested {count} chunks into {st['vectorStore']} using {st['embeddingProvider']}.")


if __name__ == "__main__":
    main()
