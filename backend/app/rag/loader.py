"""Stage 1 — Knowledge Document Loader."""

from __future__ import annotations

import json
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any


@dataclass(frozen=True)
class RawDocument:
    doc_id: str
    title: str
    category: str
    source_type: str
    product_id: str | None
    text: str


def load_knowledge_documents(kb_dir: Path) -> list[RawDocument]:
    """Load structured products, offers, markdown policies, and FAQs from knowledge_base/."""
    docs: list[RawDocument] = []

    catalog_path = kb_dir / "catalog.json"
    if catalog_path.exists():
        catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
        for offer in catalog.get("offers", []):
            code = offer["code"]
            docs.append(
                RawDocument(
                    doc_id=f"offer-{code.lower()}",
                    title=f"Special Offer: {code}",
                    category="Offers",
                    source_type="offer",
                    product_id=None,
                    text=f"Coupon code {code}: {offer['description']}. Minimum subtotal: ₹{offer['min_subtotal']}.",
                )
            )
        for p in catalog.get("products", []):
            ingredients_str = ", ".join(p.get("ingredients", []))
            tags = []
            if p.get("bestseller"):
                tags.append("Bestseller")
            if p.get("new_arrival"):
                tags.append("New Arrival")
            if p.get("popular"):
                tags.append("Popular")
            tag_str = f" Tags: {', '.join(tags)}." if tags else ""
            docs.append(
                RawDocument(
                    doc_id=f"product-{p['id']}",
                    title=f"{p['name']} ({p['category']})",
                    category=p["category"],
                    source_type="product",
                    product_id=p["id"],
                    text=(
                        f"{p['name']} (Product ID: {p['id']}) belongs to {p['category']} and costs ₹{p['price']}. "
                        f"Rating: {p.get('rating', 4.8)}/5.{tag_str} "
                        f"Description: {p['description']} "
                        f"Available ingredients: {ingredients_str}."
                    ),
                )
            )

    policies_path = kb_dir / "policies.md"
    if policies_path.exists():
        md_text = policies_path.read_text(encoding="utf-8")
        sections = re.split(r"\n##\s+", md_text)
        for idx, section in enumerate(sections):
            section = section.strip()
            if not section or section.startswith("# "):
                continue
            lines = section.splitlines()
            heading = lines[0].strip()
            body = " ".join(line.strip() for line in lines[1:] if line.strip())
            if body:
                slug = re.sub(r"[^a-z0-9]+", "-", heading.lower()).strip("-")
                docs.append(
                    RawDocument(
                        doc_id=f"policy-{slug or idx}",
                        title=heading,
                        category="Policy",
                        source_type="policy",
                        product_id=None,
                        text=f"{heading}: {body}",
                    )
                )

    faqs_path = kb_dir / "faqs.json"
    if faqs_path.exists():
        faqs: list[dict[str, Any]] = json.loads(faqs_path.read_text(encoding="utf-8"))
        for faq in faqs:
            docs.append(
                RawDocument(
                    doc_id=str(faq["id"]),
                    title=str(faq["question"]),
                    category="FAQ",
                    source_type="faq",
                    product_id=None,
                    text=f"Question: {faq['question']} Answer: {faq['answer']}",
                )
            )

    return docs
