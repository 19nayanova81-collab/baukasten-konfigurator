#!/usr/bin/env python3
"""STEP → glTF (.glb) Konverter.

Usage: python convert_step.py <input.step> <output.glb>
"""
import sys
from pathlib import Path

import trimesh


def convert(inp: Path, out: Path) -> Path:
    if not inp.exists():
        print(f"input not found: {inp}", file=sys.stderr)
        raise SystemExit(2)
    scene = trimesh.load(inp, force="scene")
    out.parent.mkdir(parents=True, exist_ok=True)
    scene.export(out)  # .glb derived from extension
    return out


def main() -> None:
    if len(sys.argv) != 3:
        print("usage: convert_step.py <input.step> <output.glb>", file=sys.stderr)
        raise SystemExit(2)
    out = convert(Path(sys.argv[1]), Path(sys.argv[2]))
    print(out)


if __name__ == "__main__":
    main()