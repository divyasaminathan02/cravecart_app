"""Stage 2a — Text Extraction and Cleaning."""

from __future__ import annotations

import re


def clean_text(raw: str) -> str:
    """Normalize whitespace, strip markdown markers, and preserve INR symbols."""
    text = re.sub(r"[*_`#]+", " ", raw)
    text = re.sub(r"\s+", " ", text).strip()
    return text
