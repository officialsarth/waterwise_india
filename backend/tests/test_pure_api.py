from __future__ import annotations

from datetime import UTC, date, datetime, timedelta
from decimal import Decimal
from types import SimpleNamespace

import pytest
from pydantic import ValidationError

from app.errors import friendly_errors
from app.origin import origin_allowed
from app.ratelimit import RateLimiter, client_ip
from app.schemas import STATES, Readings, SampleCreate, SignUp
from app.serializers import lsi_summary, public_sample, readings_dict
from app.tokens import create_token, decode_token
from chem.analyze import WaterInput, analyze
from chem.guidelines import assess, status_for

SECRET = "x" * 40

GOOD = {
    "ph": 7.4,
    "tds": 320,
    "total_hardness": 180,
    "iron": 0.1,
    "chloride": 60,
    "alkalinity": 150,
}


def errors_of(model, data) -> list[dict]:
    with pytest.raises(ValidationError) as exc:
        model(**data)
    return friendly_errors(exc.value.errors())


def sample_data(**over) -> dict:
    base = {
        **GOOD,
        "state": "Karnataka",
        "district": "Bengaluru Urban",
        "source_type": "tap",
        "sampled_on": date.today(),
        "public_notice_accepted": True,
    }
    base.update(over)
    return base


# ---------- readings ----------


def test_valid_readings_and_optional_calcium() -> None:
    r = Readings(**GOOD)
    assert r.calcium_hardness is None


@pytest.mark.parametrize(
    ("field", "value", "message"),
    [
        ("ph", -0.1, "Must be at least 0."),
        ("ph", 14.5, "Must be at most 14."),
        ("tds", -5, "Must be at least 0."),
        ("tds", 60000, "Must be at most 50000."),
        ("iron", 99, "Must be at most 50."),
        ("chloride", "abc", "Enter a number."),
        ("alkalinity", True, "Enter a number."),
        ("ph", float("nan"), "Enter a finite number."),
    ],
)
def test_reading_errors_are_per_field_and_friendly(field: str, value, message: str) -> None:
    errs = errors_of(Readings, {**GOOD, field: value})
    assert {"field": field, "message": message} in errs


def test_missing_and_unknown_fields() -> None:
    data = {k: v for k, v in GOOD.items() if k != "ph"}
    assert {"field": "ph", "message": "This field is required."} in errors_of(Readings, data)
    assert {"field": "extra", "message": "This field is not allowed."} in errors_of(
        Readings, {**GOOD, "extra": 1}
    )


def test_calcium_cannot_exceed_total() -> None:
    errs = errors_of(Readings, {**GOOD, "calcium_hardness": 200})
    assert errs == [
        {"field": "calcium_hardness", "message": "Calcium hardness cannot be higher than total hardness."}
    ]


# ---------- sample ----------


def test_sample_columns_round_coordinates_and_drop_notice() -> None:
    s = SampleCreate(**sample_data(latitude=12.97654, longitude=77.59123))
    cols = s.columns()
    assert cols["latitude"] == Decimal("12.98") and cols["longitude"] == Decimal("77.59")
    assert "public_notice_accepted" not in cols
    assert cols["state"] == "Karnataka" and cols["calcium_hardness"] is None


def test_sample_without_coordinates() -> None:
    cols = SampleCreate(**sample_data()).columns()
    assert cols["latitude"] is None and cols["longitude"] is None


@pytest.mark.parametrize(
    ("over", "field", "message"),
    [
        ({"public_notice_accepted": False}, "public_notice_accepted", "You must accept the public data notice to save a sample."),
        ({"state": "Atlantis"}, "state", "Choose a state or union territory from the list."),
        ({"source_type": "rain"}, "source_type", "Choose one of: tap, borewell, filtered, tanker, river, other."),
        ({"sampled_on": date.today() + timedelta(days=5)}, "sampled_on", "The sample date cannot be in the future."),
        ({"sampled_on": date(1999, 1, 1)}, "sampled_on", "The sample date is too far in the past."),
        ({"latitude": 50.0, "longitude": 77.0}, "latitude", "Latitude is outside India."),
        ({"latitude": 12.0, "longitude": 120.0}, "longitude", "Longitude is outside India."),
        ({"latitude": 12.0}, "longitude", "Provide both latitude and longitude, or neither."),
        ({"district": "   "}, "district", "Must be at least 1 characters."),
        ({"district": "a" * 97}, "district", "Must be at most 96 characters."),
    ],
)
def test_sample_errors(over: dict, field: str, message: str) -> None:
    assert {"field": field, "message": message} in errors_of(SampleCreate, sample_data(**over))


def test_today_is_always_accepted() -> None:
    SampleCreate(**sample_data(sampled_on=datetime.now(UTC).date()))


def test_states_list_is_complete() -> None:
    assert len(STATES) == 36 and "Delhi" in STATES and "Ladakh" in STATES


# ---------- sign up ----------


@pytest.mark.parametrize("name", ["abc", "Asha_01", "a" * 20, "user_name_9"])
def test_valid_usernames(name: str) -> None:
    assert SignUp(username=name, password="longenough").username == name


@pytest.mark.parametrize(
    ("name", "message"),
    [
        ("ab", "Use 3 to 20 characters."),
        ("a" * 21, "Use 3 to 20 characters."),
        ("bad name", "Use only letters, numbers and underscores."),
        ("abc\n", "Use only letters, numbers and underscores."),
        ("a-b-c", "Use only letters, numbers and underscores."),
        ("नमस्ते1", "Use only letters, numbers and underscores."),
    ],
)
def test_invalid_usernames(name: str, message: str) -> None:
    assert {"field": "username", "message": message} in errors_of(
        SignUp, {"username": name, "password": "longenough"}
    )


def test_password_length_rules() -> None:
    assert {"field": "password", "message": "Must be at least 8 characters."} in errors_of(
        SignUp, {"username": "abc", "password": "short"}
    )
    assert {"field": "password", "message": "Must be at most 128 characters."} in errors_of(
        SignUp, {"username": "abc", "password": "x" * 129}
    )


# ---------- tokens ----------


def test_token_round_trip_and_tamper() -> None:
    token = create_token("user-1", SECRET)
    assert decode_token(token, SECRET) == "user-1"
    assert decode_token(token, "y" * 40) is None
    assert decode_token(token + "x", SECRET) is None
    assert decode_token("garbage", SECRET) is None


def test_expired_token_rejected() -> None:
    old = datetime.now(UTC) - timedelta(days=30)
    assert decode_token(create_token("user-1", SECRET, now=old), SECRET) is None


def test_short_secret_refused() -> None:
    with pytest.raises(RuntimeError):
        create_token("u", "short")


# ---------- rate limiter ----------


def test_limiter_blocks_then_frees() -> None:
    now = [0.0]
    lim = RateLimiter(clock=lambda: now[0])
    assert all(lim.check("k", 3, 60) == 0 for _ in range(3))
    wait = lim.check("k", 3, 60)
    assert wait == pytest.approx(60.0)
    now[0] = 30.0
    assert lim.check("k", 3, 60) == pytest.approx(30.0)
    now[0] = 61.0
    assert lim.check("k", 3, 60) == 0


def test_limiter_keys_are_independent_and_reset() -> None:
    lim = RateLimiter(clock=lambda: 0.0)
    assert lim.check("a", 1, 60) == 0 and lim.check("a", 1, 60) > 0
    assert lim.check("b", 1, 60) == 0
    lim.reset()
    assert lim.check("a", 1, 60) == 0


def test_limiter_evicts_stale_keys() -> None:
    now = [0.0]
    lim = RateLimiter(clock=lambda: now[0])
    lim._max_keys = 5
    for i in range(6):
        lim.check(f"k{i}", 1, 10)
    now[0] = 100.0
    lim.check("new", 1, 10)
    assert set(lim._hits) == {"new"}


@pytest.mark.parametrize(
    ("xff", "peer", "hops", "expected"),
    [
        (None, "10.0.0.1", 1, "10.0.0.1"),
        ("1.1.1.1", "10.0.0.1", 1, "1.1.1.1"),
        ("9.9.9.9, 1.1.1.1", "10.0.0.1", 1, "1.1.1.1"),
        ("1.1.1.1, 2.2.2.2", "10.0.0.1", 2, "1.1.1.1"),
        ("1.1.1.1", "10.0.0.1", 2, "10.0.0.1"),
        ("1.1.1.1", "10.0.0.1", 0, "10.0.0.1"),
        (None, None, 1, "unknown"),
    ],
)
def test_client_ip(xff, peer, hops, expected) -> None:
    assert client_ip(xff, peer, hops) == expected


# ---------- origin guard ----------


@pytest.mark.parametrize(
    ("method", "origin", "ok"),
    [
        ("GET", "https://evil.example", True),
        ("POST", None, True),
        ("POST", "https://site.in", True),
        ("POST", "https://site.in/", True),
        ("DELETE", "https://evil.example", False),
        ("PUT", "http://site.in", False),
    ],
)
def test_origin_allowed(method: str, origin, ok: bool) -> None:
    assert origin_allowed(method, origin, "https://site.in") is ok


# ---------- guidelines ----------

TDS_ROW = {
    "parameter": "tds", "unit": "mg/L", "acceptable_min": None, "acceptable_max": 500.0,
    "permissible_max": 2000.0, "standard": "IS 10500:2012", "source_name": "BIS", "verified": False,
}
PH_ROW = {
    "parameter": "ph", "unit": "pH units", "acceptable_min": 6.5, "acceptable_max": 8.5,
    "permissible_max": 8.5, "standard": "IS 10500:2012", "source_name": "BIS", "verified": True,
}
IRON_ROW = {
    "parameter": "iron", "unit": "mg/L", "acceptable_min": None, "acceptable_max": 0.3,
    "permissible_max": 0.3, "standard": "IS 10500:2012", "source_name": "BIS", "verified": False,
}


@pytest.mark.parametrize(
    ("value", "row", "status"),
    [
        (500, TDS_ROW, "within_acceptable"),
        (500.1, TDS_ROW, "within_permissible"),
        (2000, TDS_ROW, "within_permissible"),
        (2000.1, TDS_ROW, "above_permissible"),
        (6.4, PH_ROW, "below_range"),
        (6.5, PH_ROW, "within_acceptable"),
        (8.6, PH_ROW, "above_permissible"),
        (0.3, IRON_ROW, "within_acceptable"),
        (0.31, IRON_ROW, "above_permissible"),
    ],
)
def test_status(value: float, row: dict, status: str) -> None:
    assert status_for(value, row) == status


def test_assess_formats_limits_and_skips_unknown() -> None:
    out = assess({"ph": 7.0, "tds": 800.0, "chloride": 10.0}, [PH_ROW, TDS_ROW])
    assert [o["parameter"] for o in out] == ["ph", "tds"]
    ph, tds = out
    assert ph["acceptable"] == "6.5 to 8.5" and ph["permissible"] is None
    assert tds["acceptable"] == "up to 500" and tds["permissible"] == "up to 2000"
    assert tds["status"] == "within_permissible" and tds["verified"] is False
    assert (tds["acceptable_min"], tds["acceptable_max"], tds["permissible_max"]) == (None, 500.0, 2000.0)
    assert (ph["acceptable_min"], ph["acceptable_max"], ph["permissible_max"]) == (6.5, 8.5, 8.5)


# ---------- serializers ----------


def fake_sample(**over):
    base = dict(
        id="abc", user_id="SECRET-USER", ph=7.4, tds=320.0, total_hardness=180.0,
        calcium_hardness=None, iron=0.1, chloride=60.0, alkalinity=150.0, state="Kerala",
        district="Kochi", source_type="tap", sampled_on=date(2026, 11, 1),
        created_at=datetime(2026, 11, 2, tzinfo=UTC), latitude=Decimal("9.93"),
        longitude=Decimal("76.26"), password_hash="SECRET-HASH",
        public_notice_accepted_at=datetime(2026, 11, 2, tzinfo=UTC),
    )
    base.update(over)
    return SimpleNamespace(**base)


def test_public_sample_never_leaks_private_fields() -> None:
    out = public_sample(fake_sample(), "asha")
    text = repr(out)
    for secret in ("SECRET-USER", "SECRET-HASH", "9.93", "76.26"):
        assert secret not in text
    assert set(out) == {
        "id", "username", "ph", "tds", "total_hardness", "calcium_hardness", "iron",
        "chloride", "alkalinity", "state", "district", "source_type", "sampled_on", "created_at",
    }
    assert out["username"] == "asha" and out["sampled_on"] == "2026-11-01"


def test_lsi_summary_and_readings_dict() -> None:
    result = analyze(WaterInput(7.4, 320, 170, 0.1, 60, 150, 120))
    summary = lsi_summary(result)
    assert summary is not None and set(summary) == {"tap", "geyser", "kettle"}
    assert lsi_summary(None) is None
    assert list(readings_dict(fake_sample())) == [
        "ph", "tds", "total_hardness", "iron", "chloride", "alkalinity"
    ]
