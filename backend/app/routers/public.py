from __future__ import annotations

import statistics
import uuid
from dataclasses import dataclass
from datetime import date
from typing import Any

from fastapi import APIRouter, Depends, Query
from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session

from app.db import get_session
from app.errors import ApiError
from app.models import Analysis, User, WaterSample
from app.schemas import SOURCE_TYPES, STATES
from app.serializers import public_sample, readings_dict
from app.services import reference_rows
from chem.guidelines import assess

router = APIRouter(prefix="/public", tags=["public"])

SUMMARY_ROW_CAP = 20000
SUMMARY_PARAMS = ("ph", "tds", "total_hardness", "iron", "chloride", "alkalinity")


@dataclass(frozen=True)
class Filters:
    state: str | None
    district: str | None
    source_type: str | None
    date_from: date | None
    date_to: date | None


def filters(
    state: str | None = Query(None, max_length=64),
    district: str | None = Query(None, max_length=96),
    source_type: str | None = Query(None, max_length=16),
    date_from: date | None = None,
    date_to: date | None = None,
) -> Filters:
    if state is not None and state not in STATES:
        raise ApiError(422, "Unknown state.", field="state")
    if source_type is not None and source_type not in SOURCE_TYPES:
        raise ApiError(422, "Unknown source type.", field="source_type")
    if date_from and date_to and date_from > date_to:
        raise ApiError(422, "The start date is after the end date.", field="date_from")
    return Filters(state, district.strip() if district else None, source_type, date_from, date_to)


def _apply(stmt: Select[Any], f: Filters) -> Select[Any]:
    if f.state:
        stmt = stmt.where(WaterSample.state == f.state)
    if f.district:
        stmt = stmt.where(func.lower(WaterSample.district) == f.district.lower())
    if f.source_type:
        stmt = stmt.where(WaterSample.source_type == f.source_type)
    if f.date_from:
        stmt = stmt.where(WaterSample.sampled_on >= f.date_from)
    if f.date_to:
        stmt = stmt.where(WaterSample.sampled_on <= f.date_to)
    return stmt


@router.get("/samples")
def list_samples(
    f: Filters = Depends(filters),
    limit: int = Query(25, ge=1, le=100),
    offset: int = Query(0, ge=0, le=1_000_000),
    db: Session = Depends(get_session),
) -> dict[str, Any]:
    total = db.scalar(_apply(select(func.count()).select_from(WaterSample), f)) or 0
    rows = db.execute(
        _apply(select(WaterSample, User.username).join(User, User.id == WaterSample.user_id), f)
        .order_by(WaterSample.sampled_on.desc(), WaterSample.created_at.desc(), WaterSample.id)
        .limit(limit)
        .offset(offset)
    ).all()
    return {
        "items": [public_sample(sample, username) for sample, username in rows],
        "total": total,
        "limit": limit,
        "offset": offset,
    }


def _stats(values: list[float]) -> dict[str, float | int] | None:
    if not values:
        return None
    return {
        "n": len(values),
        "mean": round(statistics.fmean(values), 3),
        "median": round(statistics.median(values), 3),
        "min": min(values),
        "max": max(values),
    }


@router.get("/summary")
def summary(f: Filters = Depends(filters), db: Session = Depends(get_session)) -> dict[str, Any]:
    """Statistics computed from the filtered rows. Capped at the newest rows when very large."""
    total = db.scalar(_apply(select(func.count()).select_from(WaterSample), f)) or 0
    cols = [getattr(WaterSample, p) for p in SUMMARY_PARAMS]
    rows = db.execute(
        _apply(select(WaterSample.sampled_on, WaterSample.source_type, *cols), f)
        .order_by(WaterSample.sampled_on.desc(), WaterSample.id)
        .limit(SUMMARY_ROW_CAP)
    ).all()
    parameters = {
        p: _stats([row[2 + i] for row in rows]) for i, p in enumerate(SUMMARY_PARAMS)
    }
    by_source: dict[str, int] = {}
    by_month: dict[str, list[float]] = {}
    for row in rows:
        by_source[row[1]] = by_source.get(row[1], 0) + 1
        by_month.setdefault(row[0].strftime("%Y-%m"), []).append(row[2 + SUMMARY_PARAMS.index("tds")])
    return {
        "total": total,
        "used": len(rows),
        "truncated": total > len(rows),
        "parameters": parameters,
        "by_source_type": by_source,
        "by_month": [
            {"month": m, "n": len(v), "mean_tds": round(statistics.fmean(v), 3)}
            for m, v in sorted(by_month.items())
        ],
    }


@router.get("/filters")
def filter_options(db: Session = Depends(get_session)) -> dict[str, Any]:
    count = func.count()
    districts = db.execute(
        select(WaterSample.state, WaterSample.district, count)
        .group_by(WaterSample.state, WaterSample.district)
        .order_by(WaterSample.state, WaterSample.district)
    ).all()
    states: dict[str, int] = {}
    for st, _district, n in districts:
        states[st] = states.get(st, 0) + n
    return {
        "states": [{"state": s, "count": n} for s, n in sorted(states.items())],
        "districts": [{"state": st, "district": d, "count": n} for st, d, n in districts],
    }


@router.get("/samples/{sample_id}")
def sample_detail(sample_id: uuid.UUID, db: Session = Depends(get_session)) -> dict[str, Any]:
    row = db.execute(
        select(WaterSample, User.username)
        .join(User, User.id == WaterSample.user_id)
        .where(WaterSample.id == sample_id)
    ).one_or_none()
    if row is None:
        raise ApiError(404, "Sample not found.")
    sample, username = row
    analysis = db.scalar(
        select(Analysis.result)
        .where(Analysis.sample_id == sample.id)
        .order_by(Analysis.created_at.desc())
        .limit(1)
    )
    return {
        "sample": public_sample(sample, username),
        "analysis": analysis,
        "guidelines": assess(readings_dict(sample), reference_rows(db)),
    }
