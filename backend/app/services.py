from __future__ import annotations

from typing import Any

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.models import Analysis, ReferenceData, WaterSample
from chem.analyze import WaterInput, analyze


def water_input(obj: Any) -> WaterInput:
    return WaterInput(
        ph=obj.ph,
        tds=obj.tds,
        total_hardness=obj.total_hardness,
        iron=obj.iron,
        chloride=obj.chloride,
        alkalinity=obj.alkalinity,
        calcium_hardness=obj.calcium_hardness,
    )


def store_analysis(db: Session, sample: WaterSample) -> dict[str, Any]:
    """Replace the stored analysis of a sample with a fresh one and return the result."""
    db.execute(delete(Analysis).where(Analysis.sample_id == sample.id))
    result = analyze(water_input(sample))
    db.add(
        Analysis(
            sample_id=sample.id,
            calcium_assumed=result["calcium_assumed"],
            engine_version=result["engine_version"],
            result=result,
        )
    )
    return result


def analyses_for(db: Session, sample_ids: list[Any]) -> dict[Any, dict[str, Any]]:
    if not sample_ids:
        return {}
    rows = db.execute(
        select(Analysis.sample_id, Analysis.result)
        .where(Analysis.sample_id.in_(sample_ids))
        .order_by(Analysis.created_at)
    ).all()
    return {sample_id: result for sample_id, result in rows}


def reference_rows(db: Session) -> list[dict[str, Any]]:
    rows = db.scalars(select(ReferenceData).order_by(ReferenceData.id)).all()
    return [
        {
            "parameter": r.parameter,
            "unit": r.unit,
            "acceptable_min": r.acceptable_min,
            "acceptable_max": r.acceptable_max,
            "permissible_max": r.permissible_max,
            "standard": r.standard,
            "clause": r.clause,
            "source_name": r.source_name,
            "source_url": r.source_url,
            "region_notes": r.region_notes,
            "verified": r.verified,
        }
        for r in rows
    ]
