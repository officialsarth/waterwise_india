"""Saturation indices and corrosion flags. Pure functions, no I/O.

All hardness and alkalinity inputs are mg/L as CaCO3. TDS and chloride are mg/L.
"""
from __future__ import annotations

import math
from dataclasses import dataclass

TEMPERATURES_C: dict[str, float] = {"tap": 25.0, "geyser": 60.0, "kettle": 100.0}

LSI_FORMULA = (
    "LSI = pH - pHs; pHs = (9.3 + A + B) - (C + D); A = (log10(TDS) - 1) / 10; "
    "B = -13.12 * log10(T_C + 273) + 34.55; C = log10(Ca hardness as CaCO3) - 0.4; "
    "D = log10(alkalinity as CaCO3)"
)
RYZNAR_FORMULA = "Ryznar index = 2 * pHs - pH"

# Conservative bounds chosen for this tool. They are not taken from a standard.
# Outside them the approximation is extrapolated and a warning is attached.
VALIDITY_RANGES: dict[str, tuple[float, float]] = {
    "ph": (6.0, 9.5),
    "tds": (10.0, 5000.0),
    "calcium_hardness": (5.0, 1000.0),
    "alkalinity": (5.0, 1000.0),
}
MAX_TEMP_C_IN_RANGE = 80.0

# Chloride bands in mg/L. 250 and 1000 mirror the BIS IS 10500 acceptable and permissible limits.
CHLORIDE_ELEVATED = 250.0
CHLORIDE_HIGH = 1000.0


def ph_saturation(tds: float, ca_hardness: float, alkalinity: float, temp_c: float) -> float:
    """pHs from the approximation in LSI_FORMULA. Inputs must be positive."""
    for name, value in (("tds", tds), ("ca_hardness", ca_hardness), ("alkalinity", alkalinity)):
        if value <= 0:
            raise ValueError(f"{name} must be greater than 0 to take a logarithm, got {value}")
    a = (math.log10(tds) - 1.0) / 10.0
    b = -13.12 * math.log10(temp_c + 273.0) + 34.55
    c = math.log10(ca_hardness) - 0.4
    d = math.log10(alkalinity)
    return (9.3 + a + b) - (c + d)


def langelier(ph: float, tds: float, ca_hardness: float, alkalinity: float, temp_c: float) -> float:
    return ph - ph_saturation(tds, ca_hardness, alkalinity, temp_c)


def ryznar(ph: float, phs: float) -> float:
    return 2.0 * phs - ph


def classify_lsi(lsi: float) -> str:
    if lsi < -2.0:
        return "severely corrosive tendency"
    if lsi < -0.5:
        return "corrosive tendency"
    if lsi <= 0.5:
        return "near balance"
    if lsi <= 2.0:
        return "scale-forming tendency"
    return "strongly scale-forming tendency"


def classify_ryznar(ri: float) -> str:
    if ri < 5.5:
        return "heavy scale tendency"
    if ri < 6.2:
        return "scale tendency"
    if ri <= 6.8:
        return "near balance"
    if ri <= 8.5:
        return "corrosive tendency"
    return "severely corrosive tendency"


@dataclass(frozen=True)
class ChlorideFlag:
    level: str  # "low", "elevated" or "high"
    chloride_mg_l: float
    message: str
    rule: str


def chloride_flag(chloride: float) -> ChlorideFlag:
    rule = (
        f"low if chloride <= {CHLORIDE_ELEVATED:g} mg/L, elevated up to {CHLORIDE_HIGH:g} mg/L, "
        "high above that"
    )
    if chloride <= CHLORIDE_ELEVATED:
        return ChlorideFlag("low", chloride, "Chloride is unlikely to drive corrosion on its own.", rule)
    if chloride <= CHLORIDE_HIGH:
        return ChlorideFlag(
            "elevated",
            chloride,
            "Elevated chloride can speed up pitting of stainless steel and corrosion of "
            "metal pipes and geyser tanks, even when the LSI looks balanced.",
            rule,
        )
    return ChlorideFlag(
        "high",
        chloride,
        "High chloride is strongly corrosive to metals and will taste salty. "
        "Ask a qualified professional about materials and treatment.",
        rule,
    )


def validity_warnings(
    ph: float, tds: float, ca_hardness: float, alkalinity: float, temps_c: list[float]
) -> list[str]:
    values = {"ph": ph, "tds": tds, "calcium_hardness": ca_hardness, "alkalinity": alkalinity}
    labels = {
        "ph": "pH",
        "tds": "TDS",
        "calcium_hardness": "Calcium hardness",
        "alkalinity": "Alkalinity",
    }
    out: list[str] = []
    for key, (low, high) in VALIDITY_RANGES.items():
        v = values[key]
        if v < low or v > high:
            out.append(
                f"{labels[key]} of {v:g} is outside {low:g} to {high:g}, the range this tool treats "
                "as reliable for the LSI approximation. Treat the index as rough."
            )
    hot = [t for t in temps_c if t > MAX_TEMP_C_IN_RANGE]
    if hot:
        temps = ", ".join(f"{t:g} C" for t in hot)
        out.append(
            f"The temperature term was extrapolated above {MAX_TEMP_C_IN_RANGE:g} C ({temps}). "
            "Use these values to compare waters, not as exact predictions."
        )
    return out
