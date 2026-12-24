"""Reads a picture that Blender wrote, as an array of height, width, 4."""

import bpy
import numpy as np


def exr(path):
    im = bpy.data.images.load(path)
    im.colorspace_settings.name = "Non-Color"
    w, h = im.size
    a = np.empty(w * h * 4, "f4")
    im.pixels.foreach_get(a)
    return a.reshape(h, w, 4)[::-1]


def daylight(a, gain=1.0):
    """from light to a picture for the screen: soft in the bright places"""
    c = a[..., :3].clip(0, None) * gain
    c = c * (1 + c / 5.5) / (1 + c)  # rolls off toward white
    c = np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - 0.055)
    grey = c.mean(-1, keepdims=True)
    return (grey + (c - grey) * 1.12).clip(0, 1)
