"""The pictures of “Styles of climbing”: data/d_styles.json, made from the renderings.

    python3 make_styles.py RENDERINGS BACKGROUNDS OUTPUT.json [STYLE ...]

RENDERINGS   for each style X: X_plate.png (the place without its climber), X_c0.png and so on (reaching up),
             X_f0.png and so on (the fall), X_frames.json (the part of the picture each one shows), X_marks.json
BACKGROUNDS  X.png, the Valley that stands behind the scene
OUTPUT.json  for each style:
  plate        the place without its climber, 2000 x 1000
  sheet        what changes from moment to moment (climber, rope, gear, shadows), side by side in one picture
  up, fall     for each moment [x, y, width, height on the sheet, left, top in the place]
  f            how large the moments are compared with the plate
  marks        where the gear is, as parts of the picture
  catch, feet  the mark of what catches the fall, and how far the climber falls
  see          what should be in sight from left to right where the picture is wide enough, as parts of the picture

Needs numpy, opencv-python-headless, and pillow.
"""

import base64
import io
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

# What catches the fall; from hip to hip, how many feet the climber drops in the scene; and what should be in sight
SCENES = {
    'boulder': ('pads', 4, (0.215, 0.605)),
    'sport': ('bolt', 6, (0.40, 0.62)),
    'trad': ('cam', 6, (0.40, 0.62)),
    'aid': ('below', 5, (0.40, 0.66)),
}
PLATE_QUALITY, SHEET_QUALITY = 80, 78


def load(path):
    return cv2.imread(str(path), cv2.IMREAD_UNCHANGED).astype('f4')


def over(front, back):
    """A rendered scene in front of its background, both as blue, green, red."""
    a = front[..., 3:] / 255
    return front[..., :3] * a + back[..., :3] * (1 - a)


def scaled(a, size):
    return cv2.resize(a, size, interpolation=cv2.INTER_AREA if a.shape[1] > size[0] else cv2.INTER_CUBIC)


def data_url(picture, **options):
    out = io.BytesIO()
    picture.save(out, 'WEBP', method=6, **options)
    return 'data:image/webp;base64,' + base64.b64encode(out.getvalue()).decode(), len(out.getvalue())


def changed(frame, plate):
    """How much of each pixel belongs to the climber, 0 to 1: everything that the empty place does not have."""
    d = cv2.GaussianBlur(np.abs(frame - plate).max(2), (0, 0), 0.9)
    m = (d > 9).astype('u1')
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), 'u1'))  # specks are noise of the rendering
    n, parts, stats, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    peak = np.zeros(n)
    np.maximum.at(peak, parts.ravel(), d.ravel())
    keep = (stats[:, cv2.CC_STAT_AREA] >= 40) & (peak > 22)
    keep[0] = False
    m = keep[parts].astype('u1')
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    return np.clip(cv2.GaussianBlur(m.astype('f4'), (0, 0), 1.3) * 1.25 - 0.12, 0, 1)


def place(crop, whole, box):
    """The corner of a cropped rendering, to the pixel: where it fits the whole picture best."""
    h, w = crop.shape[:2]
    H, W = whole.shape[:2]
    best = None
    for x in range(int(box[0] * W) - 1, int(box[0] * W) + 3):
        for y in range(int(box[1] * H) - 1, int(box[1] * H) + 3):
            if x < 0 or y < 0 or x + w > W or y + h > H:
                continue
            e = np.median(np.abs(crop - whole[y : y + h, x : x + w]).mean(2)[::2, ::2])
            if best is None or e < best[0]:
                best = (e, x, y)
    return best


def style(name, renderings, backgrounds):
    front = load(renderings / f'{name}_plate.png')
    H, W = front.shape[:2]
    back = load(backgrounds / f'{name}.png')
    plate = over(front, scaled(back, (W, H)))
    boxes = json.loads((renderings / f'{name}_frames.json').read_text())
    small = None
    moments = []
    for frame in sorted(boxes, key=lambda f: (f[0], int(f[1:]))):
        a = load(renderings / f'{name}_{frame}.png')
        if small is None:
            f = a.shape[1] / ((boxes[frame][2] - boxes[frame][0]) * W)
            f = min((1, 0.8, 0.4), key=lambda v: abs(v - f))
            size = (round(W * f), round(H * f))
            small = scaled(plate, size)
            far = scaled(back, size)
            alone = scaled(front, size)
        # the edge of the crop is found on the scene alone, then the background goes behind it
        e, x, y = place(a[..., :3] * a[..., 3:] / 255, alone[..., :3] * alone[..., 3:] / 255, boxes[frame])
        h, w = a.shape[:2]
        whole = over(a, far[y : y + h, x : x + w])
        alpha = changed(whole, small[y : y + h, x : x + w])
        ys, xs = np.where(alpha > 0.004)
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        cut = np.dstack([whole[..., ::-1], alpha * 255])[y0:y1, x0:x1]
        moments.append((frame, np.clip(cut + 0.5, 0, 255).astype('u1'), x + int(x0), y + int(y0)))
    gap = 2
    wide = sum(m[1].shape[1] + gap for m in moments)
    high = max(m[1].shape[0] for m in moments)
    sheet = np.zeros((high, wide, 4), 'u1')
    lists, at = {'c': [], 'f': []}, 0
    for frame, cut, x, y in moments:
        h, w = cut.shape[:2]
        sheet[:h, at : at + w] = cut
        lists[frame[0]].append([at, 0, w, h, x, y])
        at += w + gap
    p, n = data_url(Image.fromarray(np.clip(plate[..., ::-1] + 0.5, 0, 255).astype('u1')), quality=PLATE_QUALITY)
    s, m = data_url(Image.fromarray(sheet), quality=SHEET_QUALITY, alpha_quality=80)
    print(f'{name}: plate {W} x {H}, {n // 1000} KB; {len(moments)} moments on {wide} x {high}, {m // 1000} KB')
    marks = json.loads((renderings / f'{name}_marks.json').read_text())
    return {
        'plate': p,
        'sheet': s,
        'w': W,
        'h': H,
        'f': f,
        'up': lists['c'],
        'fall': lists['f'],
        'marks': marks,
        **dict(zip(('catch', 'feet', 'see'), SCENES[name])),
    }


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    renderings, backgrounds, output = map(Path, sys.argv[1:4])
    old = json.loads(output.read_text()) if output.exists() else {}
    for name in sys.argv[4:] or SCENES:
        old[name] = style(name, renderings, backgrounds)
    output.write_text(json.dumps({q: old[q] for q in SCENES if q in old}, separators=(',', ':')))
    print(f'{output}: {output.stat().st_size / 1e6:.2f} million bytes')


if __name__ == '__main__':
    main()
