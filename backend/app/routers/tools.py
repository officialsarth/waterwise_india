from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.db import get_session
from app.limits import enforce
from app.schemas import STATES, Readings
from app.serializers import readings_dict
from app.services import reference_rows, water_input
from chem.analyze import analyze
from chem.guidelines import assess

router = APIRouter(tags=["tools"])


@router.post("/analyze")
def run_analysis(
    body: Readings, request: Request, db: Session = Depends(get_session)
) -> dict[str, Any]:
    """Analyse one water test without saving anything. No sign in needed."""
    enforce(request, "analyze", 60, 60)
    return {
        "analysis": analyze(water_input(body)),
        "guidelines": assess(readings_dict(body), reference_rows(db)),
    }


@router.get("/reference")
def reference(db: Session = Depends(get_session)) -> dict[str, Any]:
    return {"items": reference_rows(db)}


@router.get("/meta/states")
def states() -> dict[str, Any]:
    return {"states": STATES}


@router.get("/healthz")
def healthz() -> dict[str, str]:
    return {"status": "ok"}
