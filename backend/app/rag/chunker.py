"""Stage 2b — Text Chunking with Metadata and Stable IDs."""

from __future__ import annotations

from dataclasses import dataclass

from app.rag.cleaner import clean_text
from app.rag.loader import RawDocument


@dataclass(frozen=True)
class DocumentChunk:
    chunk_id: str
    title: str
    category: str
    source_type: str
    product_id: str | None
    text: str


def chunk_documents(
    docs: list[RawDocument],
    max_chars: int = 440,
    overlap_chars: int = 60,
) -> list[DocumentChunk]:
    """Split cleaned documents into overlapping chunks with stable IDs."""
    chunks: list[DocumentChunk] = []

    for doc in docs:
        cleaned = clean_text(doc.text)
        if not cleaned:
            continue

        if len(cleaned) <= max_chars:
            chunks.append(
                DocumentChunk(
                    chunk_id=f"{doc.doc_id}#chunk-0",
                    title=clean_text(doc.title),
                    category=doc.category,
                    source_type=doc.source_type,
                    product_id=doc.product_id,
                    text=cleaned,
                )
            )
            continue

        start = 0
        idx = 0
        while start < len(cleaned):
            end = min(len(cleaned), start + max_chars)
            slice_text = cleaned[start:end].strip()
            if slice_text:
                chunks.append(
                    DocumentChunk(
                        chunk_id=f"{doc.doc_id}#chunk-{idx}",
                        title=clean_text(doc.title),
                        category=doc.category,
                        source_type=doc.source_type,
                        product_id=doc.product_id,
                        text=slice_text,
                    )
                )
            if end >= len(cleaned):
                break
            start = max(0, end - overlap_chars)
            idx += 1

    return chunks
