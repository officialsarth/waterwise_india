import pytest

from chem.treatment import SODIUM_PER_HARDNESS, recommend_treatment


def rec(tds=320.0, hardness=100.0, iron=0.1, chloride=60.0):
    return recommend_treatment(tds, hardness, iron, chloride)


def test_sodium_factor_matches_stoichiometry() -> None:
    # 2 Na (22.99) exchanged per Ca (100.09 g/mol as CaCO3): about 0.459 mg Na per mg/L.
    assert SODIUM_PER_HARDNESS == pytest.approx(0.4594, abs=1e-3)


@pytest.mark.parametrize(
    ("kwargs", "expected"),
    [
        ({}, "neither"),
        ({"tds": 800}, "ro"),
        ({"chloride": 400}, "ro"),
        ({"hardness": 300}, "ion_exchange"),
        ({"tds": 800, "hardness": 300}, "both"),
        ({"tds": 500, "hardness": 180, "chloride": 250}, "neither"),
    ],
)
def test_recommendation(kwargs: dict, expected: str) -> None:
    assert rec(**kwargs).recommendation == expected


def test_iron_requires_pretreatment_first_in_steps() -> None:
    r = rec(tds=800, hardness=300, iron=0.8)
    assert r.pretreatment_required
    assert r.recommendation == "both"
    assert "Pre-treat iron" in r.steps[0]


def test_iron_at_limit_does_not_trigger() -> None:
    assert not rec(iron=0.3).pretreatment_required
    assert rec(iron=0.31).pretreatment_required


def test_softener_warns_about_sodium_and_over_softening() -> None:
    r = rec(hardness=300)
    text = " ".join(r.warnings)
    assert "Over-softening" in text and "Sodium addition" in text
    assert r.sodium_added_mg_l == pytest.approx(137.8, abs=0.1)
    assert "infant" in text and "low-sodium" in text


def test_ro_warns_about_reject_water() -> None:
    assert "RO reject water" in " ".join(rec(tds=800).warnings)


def test_ro_on_low_tds_warns() -> None:
    r = rec(tds=80)
    assert r.recommendation == "neither"
    assert "not advised" in " ".join(r.warnings)


def test_neither_warns_tds_misses_contaminants() -> None:
    assert "NABL" in " ".join(rec().warnings)


def test_above_permissible_warns() -> None:
    assert "permissible" in " ".join(rec(tds=2500).warnings)
    assert "permissible" in " ".join(rec(chloride=1200).warnings)


def test_outputs_state_assumptions_and_rules() -> None:
    r = rec()
    assert r.assumptions and r.formula
