import json
import sys
import types

import pytest

from chem import WaterInput, analyze, phreeqc_check


def sample(**over) -> WaterInput:
    base = dict(
        ph=7.4,
        tds=320.0,
        total_hardness=170.0,
        iron=0.1,
        chloride=60.0,
        alkalinity=150.0,
        calcium_hardness=120.0,
    )
    base.update(over)
    return WaterInput(**base)


def test_full_result_matches_hand_values() -> None:
    r = analyze(sample())
    assert r["indices"]["tap"]["lsi"] == pytest.approx(-0.2835, abs=2e-3)
    assert r["indices"]["geyser"]["lsi"] == pytest.approx(0.3492, abs=2e-3)
    assert r["indices"]["kettle"]["lsi"] == pytest.approx(0.9956, abs=2e-3)
    assert r["indices"]["kettle"]["ryznar"] == pytest.approx(5.4088, abs=2e-3)
    assert (r["descaling"]["kettle"]["low"], r["descaling"]["kettle"]["high"]) == (30, 60)
    assert (r["descaling"]["geyser"]["low"], r["descaling"]["geyser"]["high"]) == (9, 12)
    assert r["detergent"]["hardness_class"] == "hard"
    assert r["treatment"]["recommendation"] == "neither"
    assert r["calcium_assumed"] is False


def test_missing_calcium_assumes_70_percent_and_says_so() -> None:
    r = analyze(sample(calcium_hardness=None, total_hardness=200.0))
    assert r["calcium_assumed"] is True
    assert r["calcium_hardness_used"] == pytest.approx(140.0)
    assert "70 percent" in r["assumptions"][0]


def test_zero_inputs_skip_indices_with_warning() -> None:
    r = analyze(sample(alkalinity=0.0))
    assert r["indices"]["tap"]["lsi"] is None
    assert r["descaling"]["kettle"]["low"] is None
    assert "not calculated" in " ".join(r["warnings"])
    # Hardness driven advice still works.
    assert r["detergent"]["hardness_class"] == "hard"


def test_out_of_range_input_adds_warning() -> None:
    r = analyze(sample(ph=5.5))
    assert any("pH" in w for w in r["warnings"])


def test_kettle_always_extrapolated_warning() -> None:
    assert any("extrapolated" in w for w in analyze(sample())["warnings"])


def test_result_is_json_serialisable_and_states_formulas() -> None:
    r = analyze(sample())
    json.dumps(r)
    assert any("pHs" in f for f in r["index_formulas"])
    assert r["engine_version"]


def test_phreeqc_returns_none_without_package(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setitem(sys.modules, "phreeqpython", None)
    assert phreeqc_check.calcite_si(7.4, 120, 150, 25) is None


def test_phreeqc_wiring_with_fake_module(monkeypatch: pytest.MonkeyPatch) -> None:
    calls: dict = {}

    class FakeSolution:
        def si(self, phase: str) -> float:
            calls["phase"] = phase
            return -0.3

        def forget(self) -> None:
            calls["forgotten"] = True

    class FakePP:
        def add_solution(self, spec: dict) -> FakeSolution:
            calls["spec"] = spec
            return FakeSolution()

    fake = types.ModuleType("phreeqpython")
    fake.PhreeqPython = FakePP  # type: ignore[attr-defined]
    monkeypatch.setitem(sys.modules, "phreeqpython", fake)

    assert phreeqc_check.calcite_si(7.4, 100.0, 150.0, 25.0) == -0.3
    assert calls["phase"] == "Calcite" and calls["forgotten"]
    assert calls["spec"]["Ca"] == pytest.approx(40.0, abs=0.1)
    assert calls["spec"]["temp"] == 25.0
