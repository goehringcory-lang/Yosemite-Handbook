"""Shared by every script in this folder: the handbook's map frame, the park outline, and how a data file is written."""
import base64
import io
import json
import zlib
from pathlib import Path

import numpy as np
from pyproj import Transformer
from shapely.geometry import shape
from shapely.ops import transform
from shapely.prepared import prep

# The handbook draws every map in this frame: UTM zone 11 north, 62 km wide and 81 km tall.
WEST, NORTH = 242_500, 4_231_000
WIDTH_KM, HEIGHT_KM = 62, 81
UTM = "EPSG:32611"
_to_utm = Transformer.from_crs("EPSG:4326", UTM, always_xy=True)


def frame_xy(lon, lat):
    """Meters east and south of the frame's northwest corner."""
    x, y = _to_utm.transform(np.asarray(lon, float), np.asarray(lat, float))
    return x - WEST, NORTH - y


def frame_transform(cell):
    """The rasterio transform of a grid that covers the frame with square cells of this many meters."""
    from rasterio.transform import from_origin

    return from_origin(WEST, NORTH, cell, cell)


def park_shape(path):
    """The park outline in longitude and latitude, from the National Park Service boundary as GeoJSON."""
    for feature in json.loads(Path(path).read_text())["features"]:
        if feature["properties"].get("NAME") == "Yosemite National Park":
            return shape(feature["geometry"])
    raise SystemExit(f"{path} has no feature named Yosemite National Park")


def park_test(path):
    """A fast yes or no: does this point (longitude, latitude) lie in the park?"""
    from shapely.geometry import Point

    outline = prep(park_shape(path))
    return lambda lon, lat: outline.contains(Point(lon, lat))


def to_utm(geometry):
    return transform(lambda x, y, z=None: _to_utm.transform(x, y), geometry)


def deflate(array):
    """What un() in the handbook's data.js reads: zlib, then base64."""
    return base64.b64encode(zlib.compress(np.ascontiguousarray(array).tobytes(), 9)).decode()


def picture(array, kind="PNG", **options):
    """A gray picture as a data address."""
    from PIL import Image

    out = io.BytesIO()
    Image.fromarray(array).save(out, kind, **options)
    return f"data:image/{kind.lower()};base64," + base64.b64encode(out.getvalue()).decode()


def rounded(values, digits):
    return [round(float(v), digits) for v in values]


def write(folder, name, data):
    path = Path(folder) / f"{name}.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
    path.write_text(text, encoding="utf-8")
    print(f"{path.name}: {len(text) / 1000:.0f} KB")
