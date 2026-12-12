"""Catalog service reading products, categories, offers, and FAQs from knowledge_base/."""

from __future__ import annotations

import json
from typing import Any

from app.core.config import KNOWLEDGE_BASE_DIR


def _read_catalog() -> dict[str, Any]:
    return json.loads((KNOWLEDGE_BASE_DIR / "catalog.json").read_text(encoding="utf-8"))


def list_products(
    category: str | None = None,
    search: str | None = None,
    sort: str | None = None,
) -> list[dict[str, Any]]:
    products = _read_catalog().get("products", [])

    if category and category.lower() != "all":
        products = [p for p in products if p["category"].lower() == category.lower()]

    if search and search.strip():
        q = search.strip().lower()
        products = [
            p
            for p in products
            if q in p["name"].lower()
            or q in p["description"].lower()
            or q in p["category"].lower()
            or any(q in ing.lower() for ing in p.get("ingredients", []))
        ]

    if sort == "price_asc":
        products = sorted(products, key=lambda p: p["price"])
    elif sort == "price_desc":
        products = sorted(products, key=lambda p: p["price"], reverse=True)
    elif sort == "popular":
        products = sorted(products, key=lambda p: (p.get("rating", 0), p.get("bestseller", False)), reverse=True)

    return products


def list_categories() -> list[dict[str, Any]]:
    products = _read_catalog().get("products", [])
    counts: dict[str, int] = {}
    for p in products:
        counts[p["category"]] = counts.get(p["category"], 0) + 1
    return [{"name": name, "count": cnt} for name, cnt in counts.items()]


def list_faqs() -> list[dict[str, Any]]:
    return json.loads((KNOWLEDGE_BASE_DIR / "faqs.json").read_text(encoding="utf-8"))
