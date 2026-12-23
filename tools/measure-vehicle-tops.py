#!/usr/bin/env python3
"""
Measure what is DRAWN in every vehicle top view - TODO 356.

    python tools/measure-vehicle-tops.py                   rewrite tools/data/vehicle-top-shapes.json
    python tools/measure-vehicle-tops.py --fronts-south    ...after LOOKING at every new picture: its front points DOWN

Run it after adding or replacing a `styles/textures/vehicles/models/*-top.webp`. It records each file's hash and the size of
the box around its visible pixels: Node cannot decode WebP alpha, and a canvas padded to the right aspect round a stubby
drawing would otherwise pass. `tests/vehicle-top-aspect.test.mjs` fails when a file no longer matches its hash.
Needs Pillow.

A front points down (south): that is Foundry's rotation 0, so a token that turns with its movement drives forwards. The
re-render of 2026-12-08 drew most fronts up. No script can see which end is the front, so a new or changed picture is
written `"front": "unchecked"`, which the test refuses, until the flag above says somebody looked.
"""
import hashlib
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'styles/textures/vehicles/models'
OUT = ROOT / 'tools/data/vehicle-top-shapes.json'
ALPHA = 16  # fainter than this is keying haze, not vehicle

checked = '--fronts-south' in sys.argv
known = json.loads(OUT.read_text(encoding='utf-8')) if OUT.exists() else {}
rows = []
for path in sorted(ART.glob('*-top.webp')):
    with Image.open(path) as im:
        box = im.convert('RGBA').getchannel('A').point(lambda a: 255 if a > ALPHA else 0).getbbox()
    sha = hashlib.sha1(path.read_bytes()).hexdigest()
    old = known.get(path.name, {})
    front = 'south' if checked or (old.get('sha1') == sha and old.get('front') == 'south') else 'unchecked'
    rows.append(f'  {json.dumps(path.name)}: {{"sha1": "{sha}", "drawn": [{box[2] - box[0]}, {box[3] - box[1]}], "front": "{front}"}}')

OUT.write_text('{\n' + ',\n'.join(rows) + '\n}\n', encoding='utf-8', newline='\n')
print(f'{len(rows)} top views -> {OUT.relative_to(ROOT).as_posix()}')
