"""Detergent dosing guidance from total hardness bands (mg/L as CaCO3)."""
from __future__ import annotations

from dataclasses import dataclass

# (upper bound inclusive, class name, multiplier of the pack's standard dose).
# Class boundaries follow the widely used 60/120/180 mg/L CaCO3 hardness classes.
# Multipliers are this tool's rough estimates, not a manufacturer instruction.
BANDS: list[tuple[float, str, float, str]] = [
    (60.0, "soft", 1.0, "Use the standard dose. Do not overdose, as soft water makes extra suds."),
    (120.0, "moderately hard", 1.0, "Use the standard dose."),
    (
        180.0,
        "hard",
        1.25,
        "Start about a quarter above the standard dose, then adjust by how clean and soft clothes feel.",
    ),
    (
        float("inf"),
        "very hard",
        1.5,
        "Start about half above the standard dose, or use a softener or washing soda, "
        "and check clothes for stiffness and residue.",
    ),
]

FORMULA = (
    "Hardness class: soft up to 60, moderately hard 61 to 120, hard 121 to 180, very hard above "
    "180 mg/L as CaCO3. Dose multiplier: 1.0, 1.0, 1.25, 1.5 of the pack's standard dose."
)


@dataclass(frozen=True)
class Dosing:
    hardness_class: str
    multiplier: float
    advice: str
    assumptions: list[str]
    formula: str


def detergent_dosing(total_hardness: float) -> Dosing:
    if total_hardness < 0:
        raise ValueError("total_hardness must not be negative")
    for upper, name, mult, advice in BANDS:
        if total_hardness <= upper:
            return Dosing(
                name,
                mult,
                advice,
                [
                    "Multiplier applies to the standard dose printed on your detergent pack.",
                    "Heavily soiled loads and detergent type change the right dose.",
                    "Hot-water washes in very hard water can leave scale inside the machine.",
                ],
                FORMULA,
            )
    raise AssertionError("bands must end with an infinite upper bound")
