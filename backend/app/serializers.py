"""Explicit public output. Only listed fields are ever returned, so no column can leak by accident.

Never included: user id, password hash, latitude, longitude, notice timestamp.
"""
from __future__ import annotations

from typing import Any

READING_FIELDS = (
    "ph",
    "tds",
    "total_hardness",
    "calcium_hardness",
    "iron",
    "chloride",
    "alkalinity",
)


def public_sample(sample: Any, username: str) -> dict[str, Any]:
    out: dict[str, Any] = {"id": str(sample.id), "username": username}
    for name in READING_FIELDS:
        out[name] = getattr(sample, name)
    out["state"] = sample.state
    out["district"] = sample.district
    out["source_type"] = sample.source_type
    out["sampled_on"] = sample.sampled_on.isoformat()
    out["created_at"] = sample.created_at.isoformat() if sample.created_at else None
    return out


def lsi_summary(result: dict[str, Any] | None) -> dict[str, float | None] | None:
    if not result:
        return None
    return {place: result["indices"][place]["lsi"] for place in ("tap", "geyser", "kettle")}


def readings_dict(sample: Any) -> dict[str, float]:
    """The six values that have guideline limits, in display order."""
    return {
        "ph": sample.ph,
        "tds": sample.tds,
        "total_hardness": sample.total_hardness,
        "iron": sample.iron,
        "chloride": sample.chloride,
        "alkalinity": sample.alkalinity,
    }
