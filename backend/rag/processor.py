"""
Stage 2 — Document Processing
Loads structured knowledge base documents, cleans text, splits into overlapping
chunks with stable IDs and rich metadata.
"""

from __future__ import annotations

import json
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any

DEFAULT_KB_PATH = Path(__file__).resolve().parent / "knowledge_base.json"


@dataclass(frozen=True)
class ProcessedChunk:
    chunk_id: str
    document_name: str
    product_id: str | None
    category: str
    source_type: str
    text: str


def clean_text(raw: str) -> str:
    """Normalize whitespace and strip control characters."""
    text = re.sub(r"\s+", " ", raw).strip()
    return text


def load_and_process_documents(
    kb_path: Path | str = DEFAULT_KB_PATH,
    max_chars: int = 450,
    overlap_chars: int = 60,
) -> list[ProcessedChunk]:
    """Load KB JSON, clean text, split into overlapping chunks with stable IDs."""
    path = Path(kb_path)
    docs: list[dict[str, Any]] = json.loads(path.read_text(encoding="utf-8"))
    chunks: list[ProcessedChunk] = []

    for doc in docs:
        doc_id = str(doc.get("id", "doc")).strip()
        document_name = clean_text(str(doc.get("document_name", doc_id)))
        category = clean_text(str(doc.get("category", "General")))
        source_type = clean_text(str(doc.get("source_type", "document")))
        product_id = doc.get("product_id")
        content = clean_text(str(doc.get("content", "")))
        if not content:
            continue

        full_text = f"{document_name}. {content}"
        if len(full_text) <= max_chars:
            chunks.append(
                ProcessedChunk(
                    chunk_id=f"{doc_id}#chunk-0",
                    document_name=document_name,
                    product_id=product_id,
                    category=category,
                    source_type=source_type,
                    text=full_text,
                )
            )
            continue

        start = 0
        idx = 0
        while start < len(full_text):
            end = min(len(full_text), start + max_chars)
            piece = full_text[start:end].strip()
            if piece:
                chunks.append(
                    ProcessedChunk(
                        chunk_id=f"{doc_id}#chunk-{idx}",
                        document_name=document_name,
                        product_id=product_id,
                        category=category,
                        source_type=source_type,
                        text=piece,
                    )
                )
            if end >= len(full_text):
                break
            start = max(0, end - overlap_chars)
            idx += 1

    return chunks
