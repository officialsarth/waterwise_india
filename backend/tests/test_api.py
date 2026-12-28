"""End-to-end API tests on in-memory SQLite. Skipped when the web dependencies are not installed."""
from __future__ import annotations

from datetime import date

import pytest

pytest.importorskip("fastapi")
pytest.importorskip("sqlalchemy")
pytest.importorskip("argon2")
pytest.importorskip("httpx")

from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine, event, select  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402

from app.db import get_session  # noqa: E402
from app.limits import limiter  # noqa: E402
from app.main import create_app  # noqa: E402
from app.models import Analysis, Base, ReferenceData, WaterSample  # noqa: E402

PASSWORD = "correct horse battery"


def sample_body(**over) -> dict:
    body = {
        "ph": 7.4,
        "tds": 320,
        "total_hardness": 170,
        "calcium_hardness": 120,
        "iron": 0.1,
        "chloride": 60,
        "alkalinity": 150,
        "state": "Karnataka",
        "district": "Bengaluru Urban",
        "source_type": "tap",
        "sampled_on": date.today().isoformat(),
        "latitude": 12.97654,
        "longitude": 77.59123,
        "public_notice_accepted": True,
    }
    body.update(over)
    return body


@pytest.fixture()
def env(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("DATABASE_URL", "sqlite+pysqlite:///:memory:")
    monkeypatch.setenv("JWT_SECRET", "s" * 40)
    monkeypatch.setenv("COOKIE_SECURE", "false")
    monkeypatch.setenv("NEXT_PUBLIC_SITE_URL", "http://testserver")

    engine = create_engine(
        "sqlite+pysqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )

    @event.listens_for(engine, "connect")
    def _fk_on(dbapi_conn, _record):
        dbapi_conn.execute("PRAGMA foreign_keys=ON")

    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    with factory() as s:
        s.add(
            ReferenceData(
                parameter="tds",
                unit="mg/L",
                acceptable_max=500.0,
                permissible_max=2000.0,
                standard="IS 10500:2012",
                source_name="BIS",
            )
        )
        s.commit()

    def override():
        session = factory()
        try:
            yield session
        finally:
            session.close()

    app = create_app()
    app.dependency_overrides[get_session] = override
    limiter.reset()
    with TestClient(app) as client:
        yield client, factory


def signup(client: TestClient, name: str = "asha_01"):
    return client.post("/api/auth/signup", json={"username": name, "password": PASSWORD})


# ---------- auth ----------


def test_signup_sets_httponly_cookie_and_me_works(env) -> None:
    client, _ = env
    r = signup(client)
    assert r.status_code == 201 and r.json() == {"username": "asha_01"}
    cookie = r.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=lax" in cookie
    assert "password" not in r.text
    assert client.get("/api/auth/me").json() == {"username": "asha_01"}


def test_username_unique_case_insensitively(env) -> None:
    client, _ = env
    signup(client, "Asha_01")
    client.cookies.clear()
    r = signup(client, "ASHA_01")
    assert r.status_code == 409
    assert r.json()["errors"] == [{"field": "username", "message": "That username is already taken."}]


def test_signup_validation_errors_are_inline(env) -> None:
    client, _ = env
    r = client.post("/api/auth/signup", json={"username": "a b", "password": "short"})
    assert r.status_code == 422
    fields = {e["field"]: e["message"] for e in r.json()["errors"]}
    assert fields["username"] == "Use only letters, numbers and underscores."
    assert fields["password"] == "Must be at least 8 characters."


def test_login_logout_and_wrong_password(env) -> None:
    client, _ = env
    signup(client)
    client.post("/api/auth/logout")
    assert client.get("/api/auth/me").status_code == 401
    bad = client.post("/api/auth/login", json={"username": "asha_01", "password": "nope"})
    assert bad.status_code == 401 and bad.json()["detail"] == "Incorrect username or password."
    unknown = client.post("/api/auth/login", json={"username": "ghost", "password": "nope"})
    assert unknown.json() == bad.json()
    ok = client.post("/api/auth/login", json={"username": "ASHA_01", "password": PASSWORD})
    assert ok.status_code == 200
    assert client.get("/api/auth/me").status_code == 200


def test_login_is_rate_limited(env) -> None:
    client, _ = env
    signup(client)
    client.post("/api/auth/logout")
    codes = [
        client.post("/api/auth/login", json={"username": "asha_01", "password": "bad"}).status_code
        for _ in range(11)
    ]
    assert codes[:10] == [401] * 10 and codes[10] == 429
    last = client.post("/api/auth/login", json={"username": "asha_01", "password": PASSWORD})
    assert last.status_code == 429 and "Retry-After" in last.headers


def test_tampered_cookie_is_rejected(env) -> None:
    client, _ = env
    signup(client)
    client.cookies.set("ww_session", "not-a-token")
    assert client.get("/api/auth/me").status_code == 401


def test_cross_site_origin_rejected(env) -> None:
    client, _ = env
    r = client.post(
        "/api/auth/signup",
        json={"username": "evil_1", "password": PASSWORD},
        headers={"Origin": "https://evil.example"},
    )
    assert r.status_code == 403


# ---------- samples ----------


def test_saving_requires_login_and_notice(env) -> None:
    client, _ = env
    assert client.post("/api/samples", json=sample_body()).status_code == 401
    signup(client)
    r = client.post("/api/samples", json=sample_body(public_notice_accepted=False))
    assert r.status_code == 422
    assert r.json()["errors"][0]["field"] == "public_notice_accepted"


def test_create_stores_analysis_and_rounds_private_coordinates(env) -> None:
    client, factory = env
    signup(client)
    r = client.post("/api/samples", json=sample_body())
    assert r.status_code == 201
    body = r.json()
    assert body["username"] == "asha_01" and body["lsi"]["kettle"] == pytest.approx(0.9956, abs=2e-3)
    with factory() as s:
        row = s.scalars(select(WaterSample)).one()
        assert float(row.latitude) == 12.98 and float(row.longitude) == 77.59
        assert row.public_notice_accepted_at is not None
        assert s.scalars(select(Analysis)).one().calcium_assumed is False


def test_public_api_hides_coordinates_and_internal_ids(env) -> None:
    client, _ = env
    signup(client)
    sample_id = client.post("/api/samples", json=sample_body()).json()["id"]
    client.cookies.clear()

    listing = client.get("/api/public/samples")
    assert listing.status_code == 200
    detail = client.get(f"/api/public/samples/{sample_id}")
    assert detail.status_code == 200
    for text in (listing.text, detail.text, client.get("/api/public/filters").text):
        for banned in ("latitude", "longitude", "user_id", "password", "12.98", "77.59"):
            assert banned not in text
    item = listing.json()["items"][0]
    assert item["username"] == "asha_01" and item["id"] == sample_id
    assert detail.json()["guidelines"][0]["parameter"] == "tds"
    assert detail.json()["analysis"]["engine_version"]


def test_public_filters_and_summary(env) -> None:
    client, _ = env
    signup(client)
    client.post("/api/samples", json=sample_body(tds=300))
    client.post("/api/samples", json=sample_body(tds=500, state="Kerala", district="Kochi", source_type="borewell"))
    client.cookies.clear()

    kar = client.get("/api/public/samples", params={"state": "Karnataka"}).json()
    assert kar["total"] == 1
    bore = client.get("/api/public/samples", params={"source_type": "borewell"}).json()
    assert bore["items"][0]["district"] == "Kochi"
    kochi = client.get("/api/public/samples", params={"district": "kochi"}).json()
    assert kochi["total"] == 1
    assert client.get("/api/public/samples", params={"state": "Atlantis"}).status_code == 422
    assert client.get("/api/public/samples", params={"date_from": "2999-01-01"}).json()["total"] == 0

    s = client.get("/api/public/summary").json()
    assert s["total"] == 2 and s["parameters"]["tds"]["mean"] == 400.0
    assert s["parameters"]["tds"]["median"] == 400.0
    assert s["by_source_type"] == {"tap": 1, "borewell": 1}
    f = client.get("/api/public/filters").json()
    assert {x["state"] for x in f["states"]} == {"Karnataka", "Kerala"}


def test_my_samples_update_and_delete_own_only(env) -> None:
    client, factory = env
    signup(client, "owner_1")
    sid = client.post("/api/samples", json=sample_body()).json()["id"]
    mine = client.get("/api/samples/mine").json()
    assert mine["total"] == 1 and mine["items"][0]["id"] == sid

    changed = client.put(f"/api/samples/{sid}", json=sample_body(tds=900, calcium_hardness=None))
    assert changed.status_code == 200 and changed.json()["tds"] == 900
    assert changed.json()["calcium_assumed"] is True
    with factory() as s:
        assert len(s.scalars(select(Analysis)).all()) == 1

    client.cookies.clear()
    signup(client, "other_2")
    assert client.put(f"/api/samples/{sid}", json=sample_body()).status_code == 403
    assert client.delete(f"/api/samples/{sid}").status_code == 403

    client.post("/api/auth/login", json={"username": "owner_1", "password": PASSWORD})
    assert client.delete(f"/api/samples/{sid}").status_code == 204
    assert client.delete(f"/api/samples/{sid}").status_code == 404
    with factory() as s:
        assert s.scalars(select(Analysis)).all() == []


def test_delete_account_removes_samples(env) -> None:
    client, _ = env
    signup(client)
    client.post("/api/samples", json=sample_body())
    wrong = client.post("/api/auth/delete-account", json={"password": "wrong password"})
    assert wrong.status_code == 403
    assert client.post("/api/auth/delete-account", json={"password": PASSWORD}).status_code == 204
    assert client.get("/api/public/samples").json()["total"] == 0
    assert client.get("/api/auth/me").status_code == 401


# ---------- analyzer ----------


def test_analyzer_works_without_login_and_saves_nothing(env) -> None:
    client, factory = env
    r = client.post(
        "/api/analyze",
        json={"ph": 7.4, "tds": 320, "total_hardness": 170, "iron": 0.1, "chloride": 60, "alkalinity": 150},
    )
    assert r.status_code == 200
    data = r.json()
    assert data["analysis"]["calcium_assumed"] is True
    assert data["guidelines"][0]["status"] == "within_acceptable"
    with factory() as s:
        assert s.scalars(select(WaterSample)).all() == []


def test_analyzer_validation_errors(env) -> None:
    client, _ = env
    r = client.post("/api/analyze", json={"ph": 15, "tds": -1})
    assert r.status_code == 422
    fields = {e["field"]: e["message"] for e in r.json()["errors"]}
    assert fields["ph"] == "Must be at most 14." and fields["tds"] == "Must be at least 0."
    assert fields["alkalinity"] == "This field is required."


def test_unknown_route_uses_same_error_shape(env) -> None:
    client, _ = env
    r = client.get("/api/nope")
    assert r.status_code == 404 and set(r.json()) == {"detail", "errors"}
