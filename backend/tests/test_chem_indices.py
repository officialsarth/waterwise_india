import pytest

from chem import indices

# Hand-derived worked example: pH 7.4, TDS 320, Ca hardness 120, alkalinity 150 (all mg/L).
# A = (log10 320 - 1) / 10 = 0.1505, C = log10 120 - 0.4 = 1.6792, D = log10 150 = 2.1761.
# B at 25, 60, 100 C = 2.0883, 1.4555, 0.8092.
CASES = [
    (25.0, 2.0883, 7.6835, -0.2835, 7.9671),
    (60.0, 1.4555, 7.0508, 0.3492, 6.7015),
    (100.0, 0.8092, 6.4044, 0.9956, 5.4088),
]


@pytest.mark.parametrize(("temp", "b", "phs", "lsi", "ri"), CASES)
def test_worked_example(temp: float, b: float, phs: float, lsi: float, ri: float) -> None:
    assert indices.ph_saturation(320, 120, 150, temp) == pytest.approx(phs, abs=1e-3)
    assert indices.langelier(7.4, 320, 120, 150, temp) == pytest.approx(lsi, abs=1e-3)
    assert indices.ryznar(7.4, indices.ph_saturation(320, 120, 150, temp)) == pytest.approx(
        ri, abs=1e-3
    )
    # B term on its own, via a case where A, C and D cancel: TDS 10 gives A = 0.
    # Ca 10^0.4 gives C = 0, alkalinity 1 gives D = 0, so pHs = 9.3 + B.
    assert indices.ph_saturation(10, 10**0.4, 1, temp) == pytest.approx(9.3 + b, abs=1e-3)


def test_lsi_zero_when_ph_equals_phs() -> None:
    phs = indices.ph_saturation(500, 200, 180, 25)
    assert indices.langelier(phs, 500, 200, 180, 25) == pytest.approx(0.0, abs=1e-12)


def test_hotter_water_scales_more() -> None:
    values = [indices.langelier(7.5, 400, 150, 120, t) for t in (25, 60, 100)]
    assert values[0] < values[1] < values[2]


def test_higher_hardness_and_alkalinity_lower_phs() -> None:
    base = indices.ph_saturation(400, 100, 100, 25)
    assert indices.ph_saturation(400, 200, 100, 25) < base
    assert indices.ph_saturation(400, 100, 200, 25) < base


@pytest.mark.parametrize("args", [(0, 100, 100), (100, 0, 100), (100, 100, 0), (-1, 100, 100)])
def test_non_positive_inputs_raise(args: tuple[float, float, float]) -> None:
    with pytest.raises(ValueError):
        indices.ph_saturation(*args, 25)


@pytest.mark.parametrize(
    ("lsi", "label"),
    [
        (-2.5, "severely corrosive tendency"),
        (-1.0, "corrosive tendency"),
        (-0.5, "near balance"),
        (0.0, "near balance"),
        (0.5, "near balance"),
        (1.0, "scale-forming tendency"),
        (2.0, "scale-forming tendency"),
        (2.1, "strongly scale-forming tendency"),
    ],
)
def test_classify_lsi(lsi: float, label: str) -> None:
    assert indices.classify_lsi(lsi) == label


@pytest.mark.parametrize(
    ("ri", "label"),
    [
        (5.0, "heavy scale tendency"),
        (5.9, "scale tendency"),
        (6.5, "near balance"),
        (7.5, "corrosive tendency"),
        (9.0, "severely corrosive tendency"),
    ],
)
def test_classify_ryznar(ri: float, label: str) -> None:
    assert indices.classify_ryznar(ri) == label


@pytest.mark.parametrize(
    ("chloride", "level"),
    [(0, "low"), (250, "low"), (250.1, "elevated"), (1000, "elevated"), (1000.1, "high")],
)
def test_chloride_flag_levels(chloride: float, level: str) -> None:
    flag = indices.chloride_flag(chloride)
    assert flag.level == level
    assert flag.rule


def test_validity_warnings_quiet_inside_range() -> None:
    assert indices.validity_warnings(7.5, 300, 100, 120, [25.0, 60.0]) == []


def test_validity_warnings_for_each_input_and_hot_temperature() -> None:
    out = indices.validity_warnings(5.0, 8000, 2000, 2000, [25.0, 100.0])
    text = " ".join(out)
    for label in ("pH", "TDS", "Calcium hardness", "Alkalinity", "extrapolated"):
        assert label in text
    assert len(out) == 5
