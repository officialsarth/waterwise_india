"""Rule engine for drinking-water and appliance treatment advice."""
from __future__ import annotations

from dataclasses import dataclass, field

# Thresholds in mg/L unless stated. TDS 500 and 2000, chloride 250 and iron 0.3 mirror the BIS
# IS 10500 starting values in the project brief. The others are this tool's own thresholds.
TDS_RO_THRESHOLD = 500.0
TDS_LOW = 150.0
CHLORIDE_RO_THRESHOLD = 250.0
IRON_LIMIT = 0.3
SOFTENER_HARDNESS_THRESHOLD = 180.0
SODIUM_PER_HARDNESS = 2 * 22.99 / 100.09  # mg Na added per mg/L hardness as CaCO3 exchanged
LOW_SODIUM_GUIDE = 20.0

RULES_TEXT = (
    "Pre-treat if iron > 0.3. RO if TDS > 500 or chloride > 250. Ion exchange softener if total "
    "hardness > 180. Both if RO and softener are each triggered. Neither otherwise. "
    "Sodium added = hardness * 2 * 22.99 / 100.09 (about 0.46 mg Na per mg/L hardness as CaCO3)."
)


@dataclass(frozen=True)
class TreatmentAdvice:
    recommendation: str  # "ro", "ion_exchange", "both" or "neither"
    pretreatment_required: bool
    steps: list[str]
    warnings: list[str]
    sodium_added_mg_l: float
    reasons: list[str]
    assumptions: list[str]
    formula: str = RULES_TEXT


def recommend_treatment(
    tds: float, total_hardness: float, iron: float, chloride: float
) -> TreatmentAdvice:
    reasons: list[str] = []
    steps: list[str] = []
    warnings: list[str] = []

    pretreat = iron > IRON_LIMIT
    ro = tds > TDS_RO_THRESHOLD or chloride > CHLORIDE_RO_THRESHOLD
    soften = total_hardness > SOFTENER_HARDNESS_THRESHOLD
    sodium_added = round(total_hardness * SODIUM_PER_HARDNESS, 1)

    if pretreat:
        reasons.append(f"Iron {iron:g} mg/L is above 0.3 mg/L.")
        steps.append(
            "Pre-treat iron first with aeration or oxidation followed by filtration. "
            "Iron stains fixtures and fouls RO membranes and softener resin."
        )
    if tds > TDS_RO_THRESHOLD:
        reasons.append(f"TDS {tds:g} mg/L is above 500 mg/L, which RO reduces.")
    if chloride > CHLORIDE_RO_THRESHOLD:
        reasons.append(f"Chloride {chloride:g} mg/L is above 250 mg/L. Softeners do not remove it, RO does.")
    if soften:
        reasons.append(
            f"Total hardness {total_hardness:g} mg/L is above 180 mg/L, so scale on appliances is likely."
        )

    if ro and soften:
        rec = "both"
        steps.append("Fit an ion exchange softener upstream of the RO to protect the membrane from scale.")
        steps.append("Use RO for the drinking and cooking tap only.")
    elif ro:
        rec = "ro"
        steps.append("Use RO for the drinking and cooking tap.")
    elif soften:
        rec = "ion_exchange"
        steps.append(
            "Use an ion exchange softener on the line to the geyser and washing machine. "
            "Drinking water does not need softening for health reasons."
        )
    else:
        rec = "neither"
        reasons.append("TDS, chloride and hardness are below the trigger levels for RO or softening.")
        steps.append("No RO or softener is needed for dissolved salts or scale on these results.")

    if rec in {"ro", "both"}:
        warnings.append(
            "RO reject water: household RO units commonly send about 1 to 3 litres to drain per litre "
            "of drinking water. Check the model's rated recovery and reuse reject for cleaning "
            "or non-edible plants."
        )
        if tds > 2000:
            warnings.append("TDS above 2000 mg/L means lower recovery and more reject water than usual.")
    if rec in {"ion_exchange", "both"}:
        warnings.append(
            "Over-softening: fully softened water can taste flat and corrode metal over time. "
            "Keep an unsoftened tap for drinking and cooking, or blend to leave some hardness."
        )
        warnings.append(
            f"Sodium addition: softening this water adds about {sodium_added:g} mg/L of sodium if "
            "fully softened. Do not drink softened water if you are on a low-sodium diet, have "
            "kidney or heart conditions, or are preparing infant feeds, unless your doctor agrees."
        )
    if tds < TDS_LOW:
        warnings.append(
            f"TDS is low at {tds:g} mg/L. RO is not advised on water that is already this low, "
            "because it removes nearly all minerals. If you already own an RO, use its TDS "
            "controller or mineral cartridge."
        )
    if rec == "neither":
        warnings.append(
            "TDS and hardness do not detect bacteria, nitrate, fluoride, arsenic or pesticides. "
            "Confirm safety with an NABL-accredited lab."
        )
    if tds > 2000 or chloride > 1000:
        warnings.append(
            "A value is above the BIS permissible limit. Avoid regular drinking until a "
            "NABL-accredited lab confirms it and a qualified professional advises."
        )

    return TreatmentAdvice(
        recommendation=rec,
        pretreatment_required=pretreat,
        steps=steps,
        warnings=warnings,
        sodium_added_mg_l=sodium_added,
        reasons=reasons,
        assumptions=[
            "Rules use only TDS, total hardness, iron and chloride. They cannot see microbes, "
            "nitrate, fluoride, arsenic or other contaminants.",
            "Softener sodium estimate assumes all hardness is exchanged for sodium.",
            "RO and softener thresholds above BIS limits are this tool's own, set for household guidance.",
            "This is advice, not a guarantee. Confirm with an accredited lab or qualified professional.",
        ],
    )
