"""The background for bouldering: more forest behind the trees, out of focus, with pale granite and sky between the crowns.

camp_back.py OUT.png"""

import sys

import cv2
import numpy as np

import kit_np as q

W, H = 2000, 1000
r = np.random.default_rng(12)
X, Y = np.meshgrid(np.arange(W) / H, np.arange(H) / H)
soft = lambda a, s: cv2.GaussianBlur(a.astype('f4'), (0, 0), s)

# the wall of the Valley in the sun, and the sky over it
wall = np.array([0.36, 0.335, 0.30]) * (0.72 + 0.55 * q.smooth(q.fbm(X * 7, Y * 1.6, 5, 5), -0.3, 0.4))[..., None]
sky = q.smooth(Y - 0.05 * q.fbm(X * 3, Y * 0, 6, 4), 0.10, 0.06)[..., None]

# the forest floor, brown and in patches of sun
floor = np.array([0.30, 0.20, 0.115]) * (0.62 + 0.9 * q.smooth(q.fbm(X * 5, Y * 26, 3, 4), 0.05, 0.42))[..., None]

# rows of trees, the far ones paler. Each row has crowns that thin out below, and trunks
out = wall * (1 - sky) + np.array([0.33, 0.55, 0.86]) * sky
air = np.array([0.46, 0.50, 0.47])
rows = (
    # top of the crowns, ground, trunks, their width, haze, how far up the trunks are bare
    (0.16, 0.450, 60, 0.008, 0.44, 0.07),
    (0.10, 0.457, 40, 0.011, 0.34, 0.20),
    (0.00, 0.475, 28, 0.017, 0.20, 0.24),
    (-0.2, 0.500, 17, 0.026, 0.08, 0.24),
)
for k, (top, low, n, wide, pale, bare) in enumerate(rows):
    crown = q.fbm(X * (10 - 1.8 * k), Y * (8 - 1.4 * k), 40 + k, 5, 0.6) + 0.55 * q.fbm(X * 3.1, Y * 0.0, 50 + k, 3)
    thin = q.smooth(Y, low - 0.2 * bare, low - bare)  # few branches near the ground
    m = q.smooth(crown + 0.34 * thin - 0.62 * (1 - thin) - 0.9 * q.smooth(Y, top + 0.16, top - 0.04), -0.10, 0.10)
    light = q.smooth(q.fbm(X * 24, Y * 20, 60 + k, 5, 0.65), -0.05, 0.75)[..., None]
    leaf = np.array([0.022, 0.042, 0.015]) * (1 - light) + np.array([0.16, 0.19, 0.050]) * light
    trunk = np.zeros((H, W))
    for x in np.sort(r.uniform(-0.02, 2.02, n)):
        w = wide * r.uniform(0.6, 1.2)
        trunk = np.maximum(
            trunk, q.smooth(np.abs(X - x - 0.01 * Y), w * 0.62, w * 0.38) * q.smooth(Y, low + 0.012, low - 0.004)
        )
    bark = (
        np.array([0.125, 0.070, 0.042]) * (0.6 + 0.9 * q.smooth(q.fbm(X * 60, Y * 9, 70 + k, 3), -0.2, 0.5))[..., None]
    )
    for mask, color in ((trunk, bark), (m, leaf)):
        mask = soft(mask, 6 - k)[..., None]
        out = out * (1 - mask) + (color * (1 - pale) + air * pale * 0.62) * mask
    ground = soft(q.smooth(Y, low - 0.004, low + 0.008), 3)[..., None]
    out = out * (1 - ground) + (floor * (1 - pale) + air * pale * 0.55) * ground
out = soft(out, 5.5)
cv2.imwrite(sys.argv[1], (out[..., ::-1].clip(0, 1) ** (1 / 2.2) * 255 + 0.5).astype('u1'))
