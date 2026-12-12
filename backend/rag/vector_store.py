"""
Stage 4 — Vector Storage
Lightweight persistent SQLite vector store storing document chunks, metadata,
and cached dense embedding vectors for fast cosine similarity search.
"""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

import numpy as np

from rag.processor import ProcessedChunk

DEFAULT_DB_PATH = Path(__file__).resolve().parent.parent / "data" / "vectors.sqlite"


class SQLiteVectorStore:
    """Persistent lightweight vector store backed by SQLite + NumPy."""

    def __init__(self, db_path: Path | str = DEFAULT_DB_PATH) -> None:
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS chunks (
                    chunk_id TEXT PRIMARY KEY,
                    document_name TEXT NOT NULL,
                    product_id TEXT,
                    category TEXT NOT NULL,
                    source_type TEXT NOT NULL,
                    text TEXT NOT NULL,
                    embedding_json TEXT NOT NULL
                )
                """
            )
            conn.commit()

    def upsert_chunks(self, chunks: list[ProcessedChunk], embeddings: np.ndarray) -> int:
        """Replace stored chunks with freshly embedded chunks."""
        if len(chunks) != len(embeddings):
            raise ValueError("Chunks and embeddings length mismatch.")

        with self._connect() as conn:
            conn.execute("DELETE FROM chunks")
            rows = [
                (
                    chunk.chunk_id,
                    chunk.document_name,
                    chunk.product_id,
                    chunk.category,
                    chunk.source_type,
                    chunk.text,
                    json.dumps(embeddings[i].tolist()),
                )
                for i, chunk in enumerate(chunks)
            ]
            conn.executemany(
                """
                INSERT INTO chunks (
                    chunk_id, document_name, product_id, category, source_type, text, embedding_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                rows,
            )
            conn.commit()
        return len(chunks)

    def count(self) -> int:
        with self._connect() as conn:
            row = conn.execute("SELECT COUNT(*) AS cnt FROM chunks").fetchone()
            return int(row["cnt"]) if row else 0

    def list_sources(self) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT chunk_id, document_name, product_id, category, source_type FROM chunks ORDER BY rowid"
            ).fetchall()
            return [dict(row) for row in rows]

    def search(
        self,
        query_embedding: np.ndarray,
        top_k: int = 4,
        category_filter: str | None = None,
    ) -> list[dict[str, Any]]:
        """Perform cosine similarity search with optional category metadata filtering."""
        query_norm = float(np.linalg.norm(query_embedding))
        if query_norm == 0.0:
            return []

        sql = "SELECT chunk_id, document_name, product_id, category, source_type, text, embedding_json FROM chunks"
        params: tuple[Any, ...] = ()
        if category_filter:
            sql += " WHERE LOWER(category) = LOWER(?)"
            params = (category_filter,)

        with self._connect() as conn:
            rows = conn.execute(sql, params).fetchall()

        results: list[dict[str, Any]] = []
        for row in rows:
            vec = np.array(json.loads(row["embedding_json"]), dtype=np.float32)
            denom = query_norm * float(np.linalg.norm(vec))
            score = float(np.dot(query_embedding, vec) / denom) if denom > 0.0 else 0.0
            results.append(
                {
                    "chunkId": row["chunk_id"],
                    "title": row["document_name"],
                    "productId": row["product_id"],
                    "category": row["category"],
                    "sourceType": row["source_type"],
                    "text": row["text"],
                    "score": round(score, 4),
                }
            )

        results.sort(key=lambda item: item["score"], reverse=True)
        return results[:top_k]
