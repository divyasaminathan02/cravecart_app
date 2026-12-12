"""Stage 3 — Configurable Embedding Provider Interface."""

from __future__ import annotations

import pickle
from abc import ABC, abstractmethod
from pathlib import Path
from typing import Sequence

import numpy as np
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import Normalizer


class EmbeddingProvider(ABC):
    """Abstract interface for embedding providers."""

    @property
    @abstractmethod
    def name(self) -> str:
        ...

    @abstractmethod
    def fit_documents(self, texts: Sequence[str]) -> np.ndarray:
        ...

    @abstractmethod
    def embed_query(self, query: str) -> np.ndarray:
        ...

    @abstractmethod
    def load_cached(self) -> bool:
        ...


class LocalLSAEmbeddingProvider(EmbeddingProvider):
    """
    Lightweight TF-IDF + TruncatedSVD (LSA) semantic embedding provider.
    Cached on disk so embeddings are not recomputed per chat request, and uses
    minimal RAM (~65 MB total process footprint) suitable for 1 GB EC2 instances.
    """

    def __init__(self, cache_path: Path, n_components: int = 48) -> None:
        self.cache_path = cache_path
        self.n_components = n_components
        self._pipeline = None

    @property
    def name(self) -> str:
        return "local-tfidf-lsa-normalized"

    def fit_documents(self, texts: Sequence[str]) -> np.ndarray:
        if not texts:
            raise ValueError("Cannot fit embeddings on empty corpus.")

        vectorizer = TfidfVectorizer(
            lowercase=True,
            stop_words="english",
            ngram_range=(1, 2),
            sublinear_tf=True,
        )
        tfidf = vectorizer.fit_transform(texts)
        dim = min(self.n_components, max(2, min(tfidf.shape) - 1))

        svd = TruncatedSVD(n_components=dim, random_state=42)
        normalizer = Normalizer(copy=False)
        self._pipeline = make_pipeline(vectorizer, svd, normalizer)

        reduced = svd.fit_transform(tfidf)
        vectors = normalizer.fit_transform(reduced).astype(np.float32)

        self.cache_path.parent.mkdir(parents=True, exist_ok=True)
        with self.cache_path.open("wb") as fh:
            pickle.dump(self._pipeline, fh)

        return vectors

    def load_cached(self) -> bool:
        if not self.cache_path.exists():
            return False
        with self.cache_path.open("rb") as fh:
            self._pipeline = pickle.load(fh)
        return True

    def embed_query(self, query: str) -> np.ndarray:
        if self._pipeline is None and not self.load_cached():
            raise RuntimeError("Embedding model not fitted or cached.")
        vec = self._pipeline.transform([query])
        return vec[0].astype(np.float32)
