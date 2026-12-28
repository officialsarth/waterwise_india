"""Compare readings with guideline limits held in the reference_data table. Pure functions."""
from __future__ import annotations

from typing import Any

STATUS_LABELS = {
    "within_acceptable": "Within the acceptable limit",
    "within_permissible": "Above acceptable, within the permissible limit",
    "above_permissible": "Above the permissible limit",
    "below_range": "Below the acceptable range",
}


def _fmt(value: float) -> str:
    return f"{value:g}"


def describe_limits(row: dict[str, Any]) -> tuple[str, str | None]:
    """Human text for the acceptable and permissible limits of one reference row."""
    lo, hi, perm = row.get("acceptable_min"), row.get("acceptable_max"), row.get("permissible_max")
    if lo is not None and hi is not None:
        acceptable = f"{_fmt(lo)} to {_fmt(hi)}"
    elif hi is not None:
        acceptable = f"up to {_fmt(hi)}"
    elif lo is not None:
        acceptable = f"at least {_fmt(lo)}"
    else:
        acceptable = "not set"
    permissible = None
    if perm is not None and (hi is None or perm > hi):
        permissible = f"up to {_fmt(perm)}"
    return acceptable, permissible


def status_for(value: float, row: dict[str, Any]) -> str:
    lo, hi, perm = row.get("acceptable_min"), row.get("acceptable_max"), row.get("permissible_max")
    if lo is not None and value < lo:
        return "below_range"
    if hi is None or value <= hi:
        return "within_acceptable"
    if perm is not None and value <= perm:
        return "within_permissible"
    return "above_permissible"


def assess(readings: dict[str, float], reference: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """One entry per reading that has a reference row, in the order of the readings."""
    by_param = {r["parameter"]: r for r in reference}
    out: list[dict[str, Any]] = []
    for parameter, value in readings.items():
        row = by_param.get(parameter)
        if row is None or value is None:
            continue
        status = status_for(value, row)
        acceptable, permissible = describe_limits(row)
        out.append(
            {
                "parameter": parameter,
                "value": value,
                "unit": row["unit"],
                "status": status,
                "status_label": STATUS_LABELS[status],
                "acceptable": acceptable,
                "permissible": permissible,
                "acceptable_min": row.get("acceptable_min"),
                "acceptable_max": row.get("acceptable_max"),
                "permissible_max": row.get("permissible_max"),
                "standard": row["standard"],
                "clause": row.get("clause"),
                "source_name": row["source_name"],
                "source_url": row.get("source_url"),
                "verified": bool(row.get("verified")),
            }
        )
    return out
