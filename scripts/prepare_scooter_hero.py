"""Prepare a real scooter photo for the Streetmob home hero.

Run from the repository root after placing public/img/scooter-cs.jpg:
    pip install "rembg[cpu]" pillow
    python scripts/prepare_scooter_hero.py

The first run downloads the isnet-general-use segmentation model.
Never generates/repaints the vehicle: only cuts the real photo's background.
"""
from __future__ import annotations

from io import BytesIO
from pathlib import Path
from PIL import Image
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public/img/scooter-cs.jpg"
OUTPUT = SOURCE.parent

if not SOURCE.is_file():
    raise SystemExit(f"Missing original photograph: {SOURCE}")

session = new_session("isnet-general-use")
with SOURCE.open("rb") as fh:
    cutout = Image.open(
        BytesIO(remove(fh.read(), session=session, post_process_mask=True))
    ).convert("RGBA")

# Trim empty transparent margins; keep all original vehicle pixels.
alpha = cutout.getchannel("A")
bbox = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
if not bbox:
    raise SystemExit("Could not isolate the scooter from the provided photo.")
cutout = cutout.crop(bbox)
cutout.save(OUTPUT / "scooter-cs-cutout.png", optimize=True)

for width in (640, 1080, 1600):
    height = round(cutout.height * width / cutout.width)
    resized = cutout.resize((width, height), Image.Resampling.LANCZOS)
    path = OUTPUT / f"scooter-cs-{width}.webp"
    for quality in (85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30):
        resized.save(path, "WEBP", quality=quality, method=6)
        if path.stat().st_size <= 150_000:
            break
    print(f"{path.relative_to(ROOT)}: {path.stat().st_size / 1024:.1f} KiB, quality {quality}")

# The frontal blue LED measures approximately 76% x, 57% y in the
# trim from the attached image. Re-check if the mask / crop changes.
