"""Stage 4 — Lightweight Persistent Vector Database (SQLite + NumPy)."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

import numpy as np

from app.rag.chunker import DocumentChunk


class SQLiteVectorStore:
    """Persistent vector store backed by SQLite with cosine similarity search."""

    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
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
                    title TEXT NOT NULL,
                    category TEXT NOT NULL,
                    source_type TEXT NOT NULL,
                    product_id TEXT,
                    text TEXT NOT NULL,
                    embedding_json TEXT NOT NULL
                )
                """
            )
            conn.commit()

    def replace_all(self, chunks: list[DocumentChunk], embeddings: np.ndarray) -> int:
        if len(chunks) != len(embeddings):
            raise ValueError("Chunks and embeddings count mismatch.")

        with self._connect() as conn:
            conn.execute("DELETE FROM chunks")
            rows = [
                (
                    c.chunk_id,
                    c.title,
                    c.category,
                    c.source_type,
                    c.product_id,
                    c.text,
                    json.dumps(embeddings[i].tolist()),
                )
                for i, c in enumerate(chunks)
            ]
            conn.executemany(
                """
                INSERT INTO chunks (
                    chunk_id, title, category, source_type, product_id, text, embedding_json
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

    def search(
        self,
        query_embedding: np.ndarray,
        top_k: int = 4,
        category_filter: str | None = None,
    ) -> list[dict[str, Any]]:
        q_norm = float(np.linalg.norm(query_embedding))
        if q_norm == 0.0:
            return []

        sql = "SELECT chunk_id, title, category, source_type, product_id, text, embedding_json FROM chunks"
        params: tuple[Any, ...] = ()
        if category_filter:
            sql += " WHERE LOWER(category) = LOWER(?)"
            params = (category_filter,)

        with self._connect() as conn:
            rows = conn.execute(sql, params).fetchall()

        scored: list[dict[str, Any]] = []
        for row in rows:
            vec = np.array(json.loads(row["embedding_json"]), dtype=np.float32)
            denom = q_norm * float(np.linalg.norm(vec))
            score = float(np.dot(query_embedding, vec) / denom) if denom > 0.0 else 0.0
            scored.append(
                {
                    "chunkId": row["chunk_id"],
                    "title": row["title"],
                    "category": row["category"],
                    "sourceType": row["source_type"],
                    "productId": row["product_id"],
                    "snippet": row["text"],
                    "score": round(score, 4),
                }
            )

        scored.sort(key=lambda item: item["score"], reverse=True)
        return scored[:top_k]
