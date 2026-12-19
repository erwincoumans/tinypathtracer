"""Pixel comparison at the reference resolution; no registration hides framing errors.

python tools/compare_holiday.py /tmp/reference.jpeg /tmp/render.png --output /tmp/holiday-comparison
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

REGIONS = {
    "whole": (0, 0, 1024, 576),
    "lettering": (255, 155, 775, 205),
    "teapot": (335, 225, 515, 317),
    "bunny": (535, 250, 670, 384),
    "lamp": (105, 195, 340, 545),
    "pedestal_and_lights": (335, 315, 520, 490),
    "crystal_sphere": (470, 415, 570, 518),
    "foreground_marble": (0, 520, 1024, 576),
    "back_wall": (355, 205, 755, 225),
}


def compare(reference, candidate, output):
    ref = Image.open(reference).convert("RGB")
    got = Image.open(candidate).convert("RGB")
    if ref.size != (1024, 576) or got.size != ref.size:
        raise ValueError("Use matching 1024x576 images to preserve pixel correspondence")
    a, b = np.asarray(ref, float), np.asarray(got, float)
    difference = np.abs(a-b)
    report = {}
    for name, (x0, y0, x1, y1) in REGIONS.items():
        r, g, d = a[y0:y1,x0:x1], b[y0:y1,x0:x1], difference[y0:y1,x0:x1]
        weights = np.array([.2126, .7152, .0722])
        report[name] = dict(mae=float(d.mean()), rmse=float(np.sqrt((d*d).mean())),
                            reference_luma=float((r @ weights).mean()), render_luma=float((g @ weights).mean()))
    output.parent.mkdir(parents=True, exist_ok=True)
    output.with_suffix(".json").write_text(json.dumps(report, indent=2)+"\n")
    # Red = disagreement, with the same scale for every iteration.
    error = difference.mean(axis=2) / 255
    heat = np.stack([np.minimum(error*4,1), np.minimum(error*1.3,1), np.zeros_like(error)], axis=-1)
    canvas = Image.new("RGB", (1024*3, 606), "#151515")
    canvas.paste(ref, (0,30)); canvas.paste(got, (1024,30))
    canvas.paste(Image.fromarray((heat*255).astype(np.uint8)), (2048,30))
    draw = ImageDraw.Draw(canvas)
    for x, label in [(0,"Reference"),(1024,"Render"),(2048,"Absolute pixel error (fixed scale)")]:
        draw.text((x+12,8), label, fill="white")
    canvas.save(output.with_suffix(".png"))
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference", type=Path)
    parser.add_argument("candidate", type=Path)
    parser.add_argument("--output", type=Path, default=Path("/tmp/holiday-comparison"))
    args = parser.parse_args()
    compare(args.reference, args.candidate, args.output)
