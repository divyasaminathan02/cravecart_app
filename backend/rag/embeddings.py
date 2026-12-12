"""
Stage 3 — Embedding Generation
Generates dense semantic embeddings using TF-IDF + TruncatedSVD (LSA) with L2 normalization.
Caches the fitted embedding model on disk so embeddings are not recomputed per request.
"""

from __future__ import annotations

import pickle
from pathlib import Path
from typing import Sequence

import numpy as np
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import Normalizer

DEFAULT_MODEL_PATH = Path(__file__).resolve().parent.parent / "data" / "embedding_model.pkl"


class CachedEmbeddingModel:
    """Lightweight, t3.micro-friendly semantic embedding model cached on disk."""

    def __init__(self, model_path: Path | str = DEFAULT_MODEL_PATH, n_components: int = 48) -> None:
        self.model_path = Path(model_path)
        self.n_components = n_components
        self._pipeline = None

    @property
    def model_name(self) -> str:
        return "tfidf-lsa-svd-normalized"

    def fit_and_save(self, texts: Sequence[str]) -> np.ndarray:
        """Fit the TF-IDF + SVD pipeline on corpus texts, save to disk, and return embeddings."""
        if not texts:
            raise ValueError("Cannot fit embedding model on empty corpus.")

        vectorizer = TfidfVectorizer(
            lowercase=True,
            stop_words="english",
            ngram_range=(1, 2),
            sublinear_tf=True,
        )
        tfidf_matrix = vectorizer.fit_transform(texts)
        max_dim = min(self.n_components, max(2, min(tfidf_matrix.shape) - 1))

        svd = TruncatedSVD(n_components=max_dim, random_state=42)
        normalizer = Normalizer(copy=False)
        self._pipeline = make_pipeline(vectorizer, svd, normalizer)

        # Fit SVD + Normalizer on the already-computed TF-IDF matrix
        reduced = svd.fit_transform(tfidf_matrix)
        embeddings = normalizer.fit_transform(reduced).astype(np.float32)

        self.model_path.parent.mkdir(parents=True, exist_ok=True)
        with self.model_path.open("wb") as fh:
            pickle.dump(self._pipeline, fh)

        return embeddings

    def load(self) -> bool:
        """Load cached embedding pipeline from disk if available."""
        if not self.model_path.exists():
            return False
        with self.model_path.open("rb") as fh:
            self._pipeline = pickle.load(fh)
        return True

    def embed_query(self, text: str) -> np.ndarray:
        """Transform a single query string into a normalized dense embedding vector."""
        if self._pipeline is None and not self.load():
            raise RuntimeError("Embedding model is not fitted or cached on disk.")
        vec = self._pipeline.transform([text])
        return vec[0].astype(np.float32)
