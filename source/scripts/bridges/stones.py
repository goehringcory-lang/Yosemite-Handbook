"""Find every stone in the engineers' elevation drawing of a bridge.

    python stones.py SHEET X0 Y0 X1 Y1 UPSCALE LEAST OUT.json OUT.png

SHEET is a scan of the drawing; X0 Y0 X1 Y1 is the part to search, in its pixels. UPSCALE enlarges that part first, so that
thin joints between the stones stay closed. LEAST is the smallest stone, in enlarged pixels.
OUT.json holds the outline of each stone, in pixels of the scan. OUT.png shows them in different colors, to check them.
"""

import json
import sys

import cv2
import numpy as np

img, x0, y0, x1, y1, up, amin, out, pic = sys.argv[1:10]
x0, y0, x1, y1 = map(int, (x0, y0, x1, y1))
up = float(up)
amin = float(amin)
g = cv2.imread(img, 0)[y0:y1, x0:x1]
if up != 1:
    g = cv2.resize(g, None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC)
ink = (g < 135).astype(np.uint8)
# the dots that shade the stones are small pieces of ink: take them away
n, lab, st, _ = cv2.connectedComponentsWithStats(ink, connectivity=8)
keep = np.zeros(n, bool)
keep[1:] = st[1:, cv2.CC_STAT_AREA] > 260 * (up / 3) ** 2 * 1.0
line = keep[lab].astype(np.uint8)
white = 1 - line
n, lab, st, cen = cv2.connectedComponentsWithStats(white, connectivity=4)
dist = cv2.distanceTransform(white, cv2.DIST_L2, 5)
stones = []
for i in range(1, n):
    a = st[i, cv2.CC_STAT_AREA]
    x, y, w, h = st[i, :4]
    if a < amin or x == 0 and y == 0 or w > g.shape[1] * 0.5:
        continue
    m = (lab[y : y + h, x : x + w] == i).astype(np.uint8)
    thick = dist[y : y + h, x : x + w][m > 0].max()
    if thick < 5 * up / 3 * 1.0:
        continue
    m = cv2.copyMakeBorder(m, 6, 6, 6, 6, cv2.BORDER_CONSTANT)
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)), iterations=max(1, int(round(up / 3 * 2))))
    c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(c, key=cv2.contourArea)
    c = cv2.approxPolyDP(c, 1.6 * up / 3, True)[:, 0, :].astype(float) - 6 + [x, y]
    stones.append((c / up + [x0, y0]).round(2).tolist())
json.dump(stones, open(out, "w"))
v = cv2.cvtColor(g, cv2.COLOR_GRAY2BGR)
rng = np.random.default_rng(3)
o = v.copy()
for s in stones:
    p = ((np.array(s) - [x0, y0]) * up).round().astype(np.int32)
    cv2.fillPoly(o, [p], tuple(int(q) for q in rng.integers(60, 235, 3)))
cv2.imwrite(pic, cv2.addWeighted(v, 0.35, o, 0.65, 0))
print(len(stones), "stones", g.shape)
