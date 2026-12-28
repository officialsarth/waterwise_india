"""Optional calcite saturation cross-check with phreeqpython. Off unless PHREEQC_ENABLED is set.

phreeqpython is not in requirements.txt. Install it separately to use this check.
"""
from __future__ import annotations

import importlib
from typing import Any

CA_PER_HARDNESS = 40.078 / 100.0869  # mg/L Ca per mg/L hardness as CaCO3


def calcite_si(ph: float, ca_hardness: float, alkalinity: float, temp_c: float) -> float | None:
    """PHREEQC calcite saturation index, or None if phreeqpython is not installed.

    Uses only pH, calcium and alkalinity, so it ignores ionic strength from other ions. It is a
    rough second opinion on the LSI sign, not a full speciation.
    """
    try:
        module: Any = importlib.import_module("phreeqpython")
    except ImportError:
        return None
    pp = module.PhreeqPython()
    solution = pp.add_solution(
        {
            "units": "mg/l",
            "temp": temp_c,
            "pH": ph,
            "Ca": ca_hardness * CA_PER_HARDNESS,
            "Alkalinity": alkalinity,
        }
    )
    try:
        return float(solution.si("Calcite"))
    finally:
        solution.forget()
