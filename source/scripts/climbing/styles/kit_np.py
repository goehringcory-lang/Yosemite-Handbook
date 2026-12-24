"""Noise for shapes and clouds, in numpy."""

import numpy as np


def value_noise(x, y, seed=0):
    x, y = np.asarray(x, float), np.asarray(y, float)
    i, j = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
    u, v = x - i, y - j
    u, v = u * u * u * (u * (u * 6 - 15) + 10), v * v * v * (v * (v * 6 - 15) + 10)

    def h(a, b):
        n = (a * 374761393 + b * 668265263 + seed * 1274126177) & 0xFFFFFFFF
        n = ((n ^ (n >> 13)) * 1103515245) & 0xFFFFFFFF
        return ((n ^ (n >> 16)) & 0xFFFFFF) / 0xFFFFFF

    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v


def fbm(x, y, seed=0, n=5, gain=0.5, step=2.03):
    """Clouds of noise around zero, about -1 to 1."""
    out, a, s = 0, 1.0, 0
    for k in range(n):
        out = out + a * (
            value_noise(np.asarray(x) * step**k + 17.3 * k, np.asarray(y) * step**k - 9.1 * k, seed + k) * 2 - 1
        )
        s += a
        a *= gain
    return out / s


def smooth(x, a, b):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
