from __future__ import annotations

import uuid
from datetime import UTC, datetime
from typing import Any

from fastapi import APIRouter, Depends, Query, Request, Response
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db import get_session
from app.deps import current_user
from app.errors import ApiError
from app.limits import enforce
from app.models import User, WaterSample
from app.schemas import SampleCreate
from app.serializers import lsi_summary, public_sample
from app.services import analyses_for, store_analysis

router = APIRouter(prefix="/samples", tags=["samples"])


def _owner_view(sample: WaterSample, user: User, result: dict[str, Any] | None) -> dict[str, Any]:
    out = public_sample(sample, user.username)
    out["lsi"] = lsi_summary(result)
    out["calcium_assumed"] = bool(result["calcium_assumed"]) if result else None
    return out


def _owned(db: Session, user: User, sample_id: uuid.UUID) -> WaterSample:
    sample = db.get(WaterSample, sample_id)
    if sample is None:
        raise ApiError(404, "Sample not found.")
    if sample.user_id != user.id:
        raise ApiError(403, "You can only change your own samples.")
    return sample


@router.post("", status_code=201)
def create_sample(
    body: SampleCreate,
    request: Request,
    user: User = Depends(current_user),
    db: Session = Depends(get_session),
) -> dict[str, Any]:
    enforce(request, "sample-create", 30, 3600, extra=str(user.id))
    sample = WaterSample(
        user_id=user.id, public_notice_accepted_at=datetime.now(UTC), **body.columns()
    )
    db.add(sample)
    db.flush()
    result = store_analysis(db, sample)
    db.commit()
    db.refresh(sample)
    return _owner_view(sample, user, result)


@router.get("/mine")
def my_samples(
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0, le=1_000_000),
    user: User = Depends(current_user),
    db: Session = Depends(get_session),
) -> dict[str, Any]:
    total = db.scalar(select(func.count()).select_from(WaterSample).where(WaterSample.user_id == user.id))
    rows = db.scalars(
        select(WaterSample)
        .where(WaterSample.user_id == user.id)
        .order_by(WaterSample.sampled_on.desc(), WaterSample.created_at.desc(), WaterSample.id)
        .limit(limit)
        .offset(offset)
    ).all()
    results = analyses_for(db, [s.id for s in rows])
    return {
        "items": [_owner_view(s, user, results.get(s.id)) for s in rows],
        "total": total or 0,
        "limit": limit,
        "offset": offset,
    }


@router.put("/{sample_id}")
def update_sample(
    sample_id: uuid.UUID,
    body: SampleCreate,
    request: Request,
    user: User = Depends(current_user),
    db: Session = Depends(get_session),
) -> dict[str, Any]:
    enforce(request, "sample-update", 60, 3600, extra=str(user.id))
    sample = _owned(db, user, sample_id)
    for name, value in body.columns().items():
        setattr(sample, name, value)
    sample.public_notice_accepted_at = datetime.now(UTC)
    db.flush()
    result = store_analysis(db, sample)
    db.commit()
    db.refresh(sample)
    return _owner_view(sample, user, result)


@router.delete("/{sample_id}", status_code=204)
def delete_sample(
    sample_id: uuid.UUID, user: User = Depends(current_user), db: Session = Depends(get_session)
) -> Response:
    sample = _owned(db, user, sample_id)
    db.delete(sample)
    db.commit()
    return Response(status_code=204)
