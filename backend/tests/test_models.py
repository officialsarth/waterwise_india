from __future__ import annotations

from datetime import UTC, date, datetime
from decimal import Decimal

import pytest

pytest.importorskip("sqlalchemy")

from sqlalchemy import create_engine, event, select  # noqa: E402
from sqlalchemy.exc import IntegrityError  # noqa: E402
from sqlalchemy.orm import Session  # noqa: E402

from app.models import Analysis, Appliance, Base, ReferenceData, User, WaterSample  # noqa: E402


@pytest.fixture()
def session():
    engine = create_engine("sqlite+pysqlite:///:memory:")

    @event.listens_for(engine, "connect")
    def _fk_on(dbapi_conn, _record):
        dbapi_conn.execute("PRAGMA foreign_keys=ON")

    Base.metadata.create_all(engine)
    with Session(engine) as s:
        yield s


def make_user(username: str = "Asha_01") -> User:
    return User(username=username, username_key=username.lower(), password_hash="hash")


def make_sample(user: User, **overrides) -> WaterSample:
    values = {
        "user_id": user.id,
        "ph": 7.4,
        "tds": 320.0,
        "total_hardness": 180.0,
        "calcium_hardness": 120.0,
        "iron": 0.1,
        "chloride": 60.0,
        "alkalinity": 150.0,
        "state": "Karnataka",
        "district": "Bengaluru Urban",
        "source_type": "tap",
        "sampled_on": date(2026, 11, 1),
        "public_notice_accepted_at": datetime.now(UTC),
    }
    values.update(overrides)
    return WaterSample(**values)


def test_usernames_are_case_insensitively_unique(session: Session) -> None:
    session.add(make_user("Asha_01"))
    session.commit()
    session.add(make_user("ASHA_01"))
    with pytest.raises(IntegrityError):
        session.commit()


def test_username_key_must_match_lowercase(session: Session) -> None:
    session.add(User(username="Asha_01", username_key="asha_01x", password_hash="h"))
    with pytest.raises(IntegrityError):
        session.commit()


def test_valid_sample_round_trips(session: Session) -> None:
    user = make_user()
    session.add(user)
    session.flush()
    session.add(make_sample(user, latitude=Decimal("12.97"), longitude=Decimal("77.59")))
    session.commit()
    row = session.scalars(select(WaterSample)).one()
    assert row.calcium_hardness == 120.0
    assert row.latitude == Decimal("12.97")


def test_calcium_hardness_may_be_null(session: Session) -> None:
    user = make_user()
    session.add(user)
    session.flush()
    session.add(make_sample(user, calcium_hardness=None))
    session.commit()
    assert session.scalars(select(WaterSample)).one().calcium_hardness is None


@pytest.mark.parametrize(
    "overrides",
    [
        {"ph": -0.1},
        {"ph": 14.1},
        {"tds": -1.0},
        {"tds": 50001.0},
        {"total_hardness": -5.0},
        {"iron": 51.0},
        {"chloride": -1.0},
        {"alkalinity": 5001.0},
        {"calcium_hardness": 200.0, "total_hardness": 100.0},
        {"source_type": "rainwater"},
        {"latitude": Decimal("12.97")},
        {"latitude": Decimal("95.00"), "longitude": Decimal("77.59")},
    ],
)
def test_sample_constraints_reject_bad_values(session: Session, overrides: dict) -> None:
    user = make_user()
    session.add(user)
    session.flush()
    session.add(make_sample(user, **overrides))
    with pytest.raises(IntegrityError):
        session.commit()


def test_deleting_user_cascades(session: Session) -> None:
    user = make_user()
    session.add(user)
    session.flush()
    sample = make_sample(user)
    session.add(sample)
    session.flush()
    session.add(Analysis(sample_id=sample.id, calcium_assumed=False, engine_version="1", result={}))
    session.add(Appliance(user_id=user.id, kind="kettle", label="Kitchen kettle"))
    session.commit()

    session.delete(user)
    session.commit()
    assert session.scalars(select(WaterSample)).all() == []
    assert session.scalars(select(Analysis)).all() == []
    assert session.scalars(select(Appliance)).all() == []


def test_deleting_sample_removes_its_analyses(session: Session) -> None:
    user = make_user()
    session.add(user)
    session.flush()
    sample = make_sample(user)
    session.add(sample)
    session.flush()
    session.add(Analysis(sample_id=sample.id, calcium_assumed=True, engine_version="1", result={}))
    session.commit()
    session.delete(sample)
    session.commit()
    assert session.scalars(select(Analysis)).all() == []


def test_appliance_constraints(session: Session) -> None:
    user = make_user()
    session.add(user)
    session.flush()
    session.add(Appliance(user_id=user.id, kind="toaster", label="x"))
    with pytest.raises(IntegrityError):
        session.commit()


def test_reference_data_requires_permissible_not_below_acceptable(session: Session) -> None:
    session.add(
        ReferenceData(
            parameter="tds",
            unit="mg/L",
            acceptable_max=500.0,
            permissible_max=100.0,
            standard="test",
            source_name="test",
        )
    )
    with pytest.raises(IntegrityError):
        session.commit()
