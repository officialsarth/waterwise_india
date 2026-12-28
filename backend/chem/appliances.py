"""Descaling interval estimates from the LSI at an appliance's operating temperature."""
from __future__ import annotations

from dataclasses import dataclass

# (upper LSI bound exclusive, low, high). Bands are defined by this tool as rough
# household estimates. They are not taken from a standard or a manufacturer.
KETTLE_BANDS_DAYS: list[tuple[float, int, int]] = [
    (0.0, 180, 365),
    (0.5, 60, 120),
    (1.0, 30, 60),
    (2.0, 14, 30),
    (float("inf"), 7, 14),
]
GEYSER_BANDS_MONTHS: list[tuple[float, int, int]] = [
    (0.0, 12, 24),
    (0.5, 9, 12),
    (1.0, 6, 9),
    (2.0, 3, 6),
    (float("inf"), 2, 3),
]

BANDS_TEXT = (
    "Bands by LSI at the appliance temperature. Kettle, days: below 0: 180 to 365, 0 to 0.5: "
    "60 to 120, 0.5 to 1: 30 to 60, 1 to 2: 14 to 30, 2 or more: 7 to 14. Geyser, months: below 0: "
    "12 to 24, 0 to 0.5: 9 to 12, 0.5 to 1: 6 to 9, 1 to 2: 3 to 6, 2 or more: 2 to 3."
)


@dataclass(frozen=True)
class DescaleInterval:
    appliance: str
    temp_c: float
    lsi: float | None
    low: int | None
    high: int | None
    unit: str  # "days" or "months"
    summary: str
    assumptions: list[str]
    formula: str


def _pick(bands: list[tuple[float, int, int]], lsi: float) -> tuple[int, int]:
    for upper, low, high in bands:
        if lsi < upper:
            return low, high
    raise AssertionError("bands must end with an infinite upper bound")


def descale_interval(appliance: str, lsi: float | None, temp_c: float) -> DescaleInterval:
    if appliance not in {"kettle", "geyser"}:
        raise ValueError(f"unknown appliance {appliance!r}")
    unit = "days" if appliance == "kettle" else "months"
    assumptions = [
        "Estimate for ordinary household use, roughly daily.",
        f"LSI evaluated at {temp_c:g} C.",
        "Always follow the appliance maker's manual, and descale sooner if you see scale.",
        "Geyser anode and heating element condition also matter, so have it inspected on service.",
    ]
    formula = "Interval read from LSI bands. " + BANDS_TEXT
    if lsi is None:
        return DescaleInterval(
            appliance,
            temp_c,
            None,
            None,
            None,
            unit,
            "Cannot estimate: LSI needs non-zero TDS, calcium hardness and alkalinity.",
            assumptions,
            formula,
        )
    low, high = _pick(KETTLE_BANDS_DAYS if appliance == "kettle" else GEYSER_BANDS_MONTHS, lsi)
    summary = f"Estimated every {low} to {high} {unit} (LSI {lsi:.2f} at {temp_c:g} C)."
    if lsi < 0:
        summary += " Scale is unlikely, so this is a precaution only."
    return DescaleInterval(appliance, temp_c, lsi, low, high, unit, summary, assumptions, formula)
