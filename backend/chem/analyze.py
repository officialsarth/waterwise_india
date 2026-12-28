"""Single entry point that turns one water test into a JSON-ready result."""
from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Any

from chem import indices
from chem.appliances import descale_interval
from chem.dosing import detergent_dosing
from chem.treatment import recommend_treatment

ENGINE_VERSION = "1.0.0"
CALCIUM_FRACTION = 0.7


@dataclass(frozen=True)
class WaterInput:
    ph: float
    tds: float
    total_hardness: float
    iron: float
    chloride: float
    alkalinity: float
    calcium_hardness: float | None = None


def analyze(w: WaterInput) -> dict[str, Any]:
    assumptions: list[str] = []
    warnings: list[str] = []

    calcium_assumed = w.calcium_hardness is None
    if w.calcium_hardness is None:
        ca = w.total_hardness * CALCIUM_FRACTION
        assumptions.append(
            f"Calcium hardness was not provided, so it was assumed to be 70 percent of total "
            f"hardness ({ca:.1f} mg/L as CaCO3). Measure it for a more reliable result."
        )
    else:
        ca = w.calcium_hardness

    computable = w.tds > 0 and ca > 0 and w.alkalinity > 0
    lsi_by_place: dict[str, dict[str, Any]] = {}
    lsi_values: dict[str, float | None] = {}
    for place, temp in indices.TEMPERATURES_C.items():
        if computable:
            phs = indices.ph_saturation(w.tds, ca, w.alkalinity, temp)
            lsi = w.ph - phs
            ri = indices.ryznar(w.ph, phs)
            lsi_by_place[place] = {
                "temp_c": temp,
                "phs": round(phs, 3),
                "lsi": round(lsi, 3),
                "lsi_class": indices.classify_lsi(lsi),
                "ryznar": round(ri, 3),
                "ryznar_class": indices.classify_ryznar(ri),
            }
            lsi_values[place] = lsi
        else:
            lsi_by_place[place] = {"temp_c": temp, "phs": None, "lsi": None, "ryznar": None}
            lsi_values[place] = None

    if computable:
        warnings.extend(
            indices.validity_warnings(
                w.ph, w.tds, ca, w.alkalinity, list(indices.TEMPERATURES_C.values())
            )
        )
    else:
        warnings.append(
            "LSI and Ryznar index were not calculated because TDS, calcium hardness and "
            "alkalinity must all be above 0 to take a logarithm."
        )

    kettle = descale_interval("kettle", lsi_values["kettle"], indices.TEMPERATURES_C["kettle"])
    geyser = descale_interval("geyser", lsi_values["geyser"], indices.TEMPERATURES_C["geyser"])
    dosing = detergent_dosing(w.total_hardness)
    treatment = recommend_treatment(w.tds, w.total_hardness, w.iron, w.chloride)
    chloride = indices.chloride_flag(w.chloride)

    return {
        "engine_version": ENGINE_VERSION,
        "calcium_assumed": calcium_assumed,
        "calcium_hardness_used": round(ca, 2),
        "indices": lsi_by_place,
        "index_formulas": [indices.LSI_FORMULA, indices.RYZNAR_FORMULA],
        "chloride_corrosion": asdict(chloride),
        "descaling": {"kettle": asdict(kettle), "geyser": asdict(geyser)},
        "detergent": asdict(dosing),
        "treatment": asdict(treatment),
        "assumptions": assumptions
        + [
            "Temperatures: 25 C for tap, 60 C for geyser, 100 C for kettle.",
            "All hardness and alkalinity values are mg/L as CaCO3.",
        ],
        "warnings": warnings,
    }
