import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_missing_input_exits_2(tmp_path):
    out = tmp_path / "x.glb"
    r = subprocess.run(
        [sys.executable, str(ROOT / "convert_step.py"), str(tmp_path / "nope.step"), str(out)],
        capture_output=True,
        text=True,
    )
    assert r.returncode == 2
    assert "not found" in r.stderr.lower()


def test_converts_fixture_step_to_glb(tmp_path):
    fixture = ROOT.parent / "catalog" / "source" / "29_0947_0.step"
    if not fixture.exists():
        import pytest
        pytest.skip("Fixture STEP fehlt")
    out = tmp_path / "fixture.glb"
    r = subprocess.run(
        [sys.executable, str(ROOT / "convert_step.py"), str(fixture), str(out)],
        capture_output=True,
        text=True,
    )
    assert r.returncode == 0, r.stderr
    assert out.exists() and out.stat().st_size > 0