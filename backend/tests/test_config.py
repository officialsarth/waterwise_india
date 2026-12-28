import pytest

from app import config
from app.config import LIMITS, SITE, get_settings, normalize_database_url


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("postgres://u:p@h:5432/db", "postgresql+psycopg://u:p@h:5432/db"),
        ("postgresql://u:p@h/db?sslmode=require", "postgresql+psycopg://u:p@h/db?sslmode=require"),
        ("postgresql+psycopg://u:p@h/db", "postgresql+psycopg://u:p@h/db"),
        ("sqlite:///x.db", "sqlite:///x.db"),
    ],
)
def test_normalize_database_url(raw: str, expected: str) -> None:
    assert normalize_database_url(raw) == expected


def test_settings_require_database_url(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("DATABASE_URL", raising=False)
    with pytest.raises(RuntimeError):
        get_settings()


def test_settings_read_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "postgres://u:p@h/db")
    monkeypatch.setenv("PHREEQC_ENABLED", "true")
    monkeypatch.setenv("NEXT_PUBLIC_SITE_URL", "https://example.in")
    settings = get_settings()
    assert settings.database_url.startswith("postgresql+psycopg://")
    assert settings.phreeqc_enabled is True
    assert settings.site_url == "https://example.in"


def test_phreeqc_defaults_off(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "postgres://u:p@h/db")
    monkeypatch.delenv("PHREEQC_ENABLED", raising=False)
    assert get_settings().phreeqc_enabled is False


def test_site_name_lives_in_shared_config() -> None:
    assert SITE["name"] == "WaterWise India"


def test_limits_are_sane() -> None:
    params = LIMITS["parameters"]
    assert set(params) == {
        "ph",
        "tds",
        "total_hardness",
        "calcium_hardness",
        "iron",
        "chloride",
        "alkalinity",
    }
    assert params["ph"]["min"] == 0 and params["ph"]["max"] == 14
    for spec in params.values():
        assert spec["min"] == 0
        assert spec["max"] > spec["min"]
    assert LIMITS["username"]["min_length"] == 3
    assert LIMITS["username"]["max_length"] == 20
    assert LIMITS["password"]["min_length"] == 8
    assert LIMITS["calcium_fraction_default"] == 0.7


def test_shared_dir_override(monkeypatch: pytest.MonkeyPatch, tmp_path) -> None:
    monkeypatch.setenv("SHARED_DIR", str(tmp_path))
    assert config.shared_dir() == tmp_path
