#!/usr/bin/env python3
"""Check the embedded cloth module, or regenerate it with --write.

Only needed when editing the solver. Requires WABT 1.0.39 on PATH.
Example: npx --package=wabt@1.0.39 -c 'python3 tools/cloth.py --write'
"""
import argparse
import base64
from pathlib import Path
import re
import subprocess
import tempfile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--write', action='store_true', help='update src/core/anim.js in place')
args = parser.parse_args()
core = Path(__file__).resolve().parents[1] / 'src/core'
with tempfile.TemporaryDirectory() as tmp:
    wasm = Path(tmp) / 'cloth.wasm'
    subprocess.run(['wat2wasm', core / 'cloth.wat', '-o', wasm], check=True)
    module = wasm.read_bytes()

js = core / 'anim.js'
src = js.read_text(encoding='utf-8')
data = base64.b64encode(module).decode('ascii')
updated, count = re.subn(r"^const CLOTH_WASM = '[^']*';$", f"const CLOTH_WASM = '{data}';", src, flags=re.M)
if count != 1:
    raise SystemExit('Expected one CLOTH_WASM constant')
if updated != src:
    if not args.write:
        raise SystemExit('Outdated cloth module. Run python3 tools/cloth.py --write')
    js.write_text(updated, encoding='utf-8')
print(f'Cloth module matches source ({len(module)} bytes)')
