"""Mix the pictures of light of the Valley (sun, sky, distance) into one background with air and sky.

mix.py BASE OUT.png    BASE_sun.png, BASE_sky.png, and BASE_far.png come from valley_view.py"""

import sys

import cv2
import numpy as np

import kit_np as q


def load(p):
    a = cv2.imread(p, cv2.IMREAD_UNCHANGED)[..., [2, 1, 0, 3]].astype("f4")
    return a / (65535.0 if a.max() > 255 else 255.0)


def valley(
    base,
    sun=(1.0, 0.80, 0.58),
    sky=(0.50, 0.64, 0.92),
    top=(0.17, 0.36, 0.68),
    low=(0.78, 0.80, 0.80),
    air=0.020,
    horizon=0.5,
    gain=1.0,
    clouds=0.35,
    seed=4,
    haze=(0.62, 0.70, 0.80),
):
    s, k, f = (load(f'{base}_{n}.png') for n in ('sun', 'sky', 'far'))
    a = s[..., 3:4]
    un = lambda im: np.where(im[..., 3:4] > 0.003, im[..., :3] / np.maximum(im[..., 3:4], 0.003), 0)
    s, k = un(s), un(k)
    d = un(f)[..., :1] ** 2 * 64.0
    land = s * np.array(sun) * 3.4 + k * np.array(sky) * 0.85
    fog = 1 - np.exp(-np.maximum(d - 0.4, 0) * air)
    land = land * (1 - fog) + np.array(haze) * fog * 0.62
    H, W = a.shape[:2]
    y = np.linspace(0, 1, H)[:, None]
    t = np.clip(y / horizon, 0, 1) ** 1.25
    sk = np.array(top) * (1 - t[..., None]) + np.array(low) * t[..., None]
    sk = np.repeat(sk, W, 1)
    if clouds:
        X, Y = np.meshgrid(np.linspace(0, W / H, W), np.linspace(0, 1, H))
        n = q.fbm(X * 1.5 + 0.4 * q.fbm(X * 2, Y * 6, seed + 3, 3), Y * 6.5, seed, 7, 0.55)
        m = q.smooth(n, 0.05, 0.55) * q.smooth(Y, horizon * 1.05, horizon * 0.4) * q.smooth(Y, -0.1, 0.12)
        sk = sk * (1 - clouds * m[..., None]) + np.array([1.0, 0.97, 0.93]) * clouds * m[..., None]
    return (sk * (1 - a) + land * a) * gain


def film(x):
    """Linear light to a picture: a soft shoulder, then the screen's curve."""
    x = np.maximum(x, 0)
    x = x * (1 + x / 4.0) / (1 + x * 0.72)
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)


def save(p, x):
    cv2.imwrite(str(p), (np.clip(x, 0, 1)[..., ::-1] * 255 + 0.5).astype("u1"))


if __name__ == '__main__':
    save(sys.argv[2], film(valley(sys.argv[1])))
