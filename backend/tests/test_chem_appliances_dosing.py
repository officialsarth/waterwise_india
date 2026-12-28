import pytest

from chem.appliances import descale_interval
from chem.dosing import detergent_dosing


@pytest.mark.parametrize(
    ("lsi", "low", "high"),
    [(-1.0, 180, 365), (0.0, 60, 120), (0.49, 60, 120), (0.5, 30, 60), (1.0, 14, 30), (2.0, 7, 14)],
)
def test_kettle_bands(lsi: float, low: int, high: int) -> None:
    r = descale_interval("kettle", lsi, 100.0)
    assert (r.low, r.high, r.unit) == (low, high, "days")


@pytest.mark.parametrize(
    ("lsi", "low", "high"),
    [(-1.0, 12, 24), (0.0, 9, 12), (0.5, 6, 9), (1.0, 3, 6), (2.0, 2, 3)],
)
def test_geyser_bands(lsi: float, low: int, high: int) -> None:
    r = descale_interval("geyser", lsi, 60.0)
    assert (r.low, r.high, r.unit) == (low, high, "months")


def test_interval_states_assumptions_and_formula() -> None:
    r = descale_interval("kettle", 0.9956, 100.0)
    assert "estimate" in r.summary.lower() or "Estimated" in r.summary
    assert r.assumptions
    assert "LSI bands" in r.formula


def test_negative_lsi_is_labelled_precaution() -> None:
    assert "precaution" in descale_interval("geyser", -0.3, 60.0).summary


def test_no_lsi_gives_no_interval() -> None:
    r = descale_interval("kettle", None, 100.0)
    assert r.low is None and r.high is None


def test_unknown_appliance_rejected() -> None:
    with pytest.raises(ValueError):
        descale_interval("toaster", 0.0, 25.0)


@pytest.mark.parametrize(
    ("hardness", "name", "mult"),
    [
        (0, "soft", 1.0),
        (60, "soft", 1.0),
        (61, "moderately hard", 1.0),
        (120, "moderately hard", 1.0),
        (121, "hard", 1.25),
        (180, "hard", 1.25),
        (181, "very hard", 1.5),
        (900, "very hard", 1.5),
    ],
)
def test_dosing_bands(hardness: float, name: str, mult: float) -> None:
    d = detergent_dosing(hardness)
    assert (d.hardness_class, d.multiplier) == (name, mult)
    assert d.assumptions and d.formula


def test_negative_hardness_rejected() -> None:
    with pytest.raises(ValueError):
        detergent_dosing(-1)
