"""From the raw light of a rendering to a finished picture: glow around bright things, film curve, background."""

import numpy as np, cv2, OpenEXR
import PyOpenColorIO as ocio
from pathlib import Path
import importlib.util, site

CONFIG = ocio.Config.CreateFromFile(
    str(next(Path(site.getsitepackages()[0]).glob("bpy/*/datafiles/colormanagement/config.ocio")))
)
_cache = {}


def curve(look="ACES 1.3"):
    if look not in _cache:
        view, _, more = look.partition("/")
        v = ocio.LegacyViewingPipeline()
        v.setDisplayViewTransform(ocio.DisplayViewTransform(src="Linear Rec.709", display="sRGB", view=view))
        if more:
            v.setLooksOverrideEnabled(True)
            v.setLooksOverride(more)
        _cache[look] = v.getProcessor(CONFIG).getDefaultCPUProcessor()
    return _cache[look]


def read(path):
    with OpenEXR.File(str(path)) as f:
        c = f.channels()
        k = "RGBA" if "RGBA" in c else next(x for x in c if x.endswith("RGBA") or x.endswith("Combined"))
        return np.array(c[k].pixels, "f4")


def bloom(a, amount=0.12, start=1.0):
    """Light that spills over from very bright places, in three widths."""
    h, w = a.shape[:2]
    s = cv2.resize(a, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    l = s.max(-1, keepdims=True)
    s = s * np.clip((l - start) / (l + 1e-4), 0, 1)
    s = np.minimum(s, 12)
    o = 0
    for k, v in ((w / 4 * 0.008, 0.5), (w / 4 * 0.025, 0.3), (w / 4 * 0.07, 0.2)):
        o = o + v * cv2.GaussianBlur(s, (0, 0), k)
    return a + amount * cv2.resize(o, (w, h), interpolation=cv2.INTER_LINEAR)


def background(h, w, low=(0.0065, 0.0105, 0.0125), high=(0.012, 0.021, 0.026)):
    """The dark room around the block, a little lighter in the middle."""
    y, x = np.mgrid[0:h, 0:w].astype("f4")
    d = np.hypot((x / w - 0.5) * 1.15, (y / h - 0.42))
    k = np.clip(1 - d / 0.75, 0, 1)[..., None] ** 1.5
    return np.asarray(low, "f4") * (1 - k) + np.asarray(high, "f4") * k


def finish(a, exposure=0.35, look="ACES 1.3", glow=0.12, start=1.0, back=None, vignette=0.12):
    h, w = a.shape[:2]
    rgb = a[..., :3].copy()
    if back is not None:
        rgb += back * (1 - np.clip(a[..., 3:4], 0, 1))
    if glow:
        rgb = bloom(rgb, glow, start)
    if vignette:
        y, x = np.mgrid[0:h, 0:w].astype("f4")
        rgb *= (1 - vignette * np.clip(np.hypot((x / w - 0.5) * 1.3, (y / h - 0.5) * 1.1) * 1.35, 0, 1) ** 2.5)[..., None]
    rgb = np.ascontiguousarray(rgb * 2.0**exposure, "f4")
    curve(look).applyRGB(rgb)
    return np.clip(rgb, 0, 1)


def save(path, rgb, q=95):
    b = (rgb * 255 + 0.5).astype("u1")
    cv2.imwrite(
        str(path), b[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, q] if str(path).endswith("jpg") else [cv2.IMWRITE_PNG_COMPRESSION, 1]
    )
