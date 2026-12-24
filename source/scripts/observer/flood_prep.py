"""Water surfaces for the floods of Yosemite Valley, and what stands on the Valley floor.

    python flood_prep.py WORK_FOLDER

Needs near5.npy (bare ground, 5 m, made by scripts/gov/valley_ground.py). For each flood the park has mapped a line where the
water ends. The ground under that line tells how high the water stood, so a smooth sheet through all points of the line is
the surface of the flood. Everything lower than the sheet, and joined to the river, is under water.
"""

import sys

import numpy as np
import shapely
from rasterio.features import rasterize
from rasterio.transform import from_origin
from scipy import ndimage as N
from scipy.interpolate import RBFInterpolator

from lines import mask, parts, records, utm

work = sys.argv[1]
WEST, EAST, SOUTH, NORTH, CELL = 269800, 275400, 4178600, 4181600, 5
near = np.load(f"{work}/near5.npy")  # its corner: 261000 E, 4189000 N
z = near[
    (4189000 - NORTH) // CELL : (4189000 - SOUTH) // CELL, (WEST - 261000) // CELL : (EAST - 261000) // CELL
].copy()
H, W = z.shape
grid = from_origin(WEST, NORTH, CELL, CELL)
slope = np.hypot(*np.gradient(z, float(CELL)))


def under(points, field):
    rows, cols = (NORTH - points[:, 1]) / CELL - 0.5, (points[:, 0] - WEST) / CELL - 0.5
    return N.map_coordinates(field, [rows, cols], order=1, mode="nearest")


edge = {}
for row in records("FloodPlains__2_"):
    if row["properties"]["LOCATION"] == "Yosemite Valley":
        edge.setdefault(row["properties"]["HIGHWATERTYPE"], []).extend(q for q in parts(utm(row)) if q.length > 1)
two = [
    utm(r)
    for r in records("FloodPlains__1_")
    if r["properties"]["LOCATION"] == "Yosemite Valley" and r["properties"]["HIGHWATERTYPE"] == "2 Year"
]
edge["2 Year"] = [shapely.LineString(ring.coords) for g in two for q in parts(g) for ring in [q.exterior, *q.interiors]]
river = rasterize([(g, 1) for g in two], out_shape=z.shape, transform=grid).astype(bool)

cols, rows = np.meshgrid(np.arange(W), np.arange(H))
out = {}
for name in ("2 Year", "10 Year", "25 Year", "100 Year"):
    points = np.concatenate([np.array(shapely.segmentize(q, 8).coords)[:, :2] for q in edge[name]])
    level = under(points, z)
    gentle = under(points, slope) < 0.35  # on a steep bank a small shift of the line is a big error in height
    points, level = points[gentle], level[gentle]
    block = (points[:, 0] // 80).astype(int) * 10000 + (points[:, 1] // 80).astype(int)
    _, which = np.unique(block, return_inverse=True)
    knots = np.stack(
        [
            [points[which == i, 0].mean(), points[which == i, 1].mean(), np.median(level[which == i])]
            for i in range(which.max() + 1)
        ]
    )
    for _ in range(3):  # drop what does not fit a smooth sheet
        sheet = RBFInterpolator(knots[:, :2] / 1000, knots[:, 2], smoothing=0.02, kernel="linear", neighbors=60)
        off = np.abs(knots[:, 2] - sheet(knots[:, :2] / 1000))
        knots = knots[off < max(0.35, 3.3 * np.median(off))]
    c, r = cols[::8, ::8], rows[::8, ::8]
    top = sheet(np.stack([(WEST + (c.ravel() + 0.5) * CELL) / 1000, (NORTH - (r.ravel() + 0.5) * CELL) / 1000], -1))
    top = N.zoom(top.reshape(c.shape), (H / c.shape[0], W / c.shape[1]), order=1)[:H, :W]
    top = N.gaussian_filter(top, 12)
    reach = shapely.MultiPoint(points).convex_hull
    wet = (top > z) & N.binary_dilation(
        rasterize([(reach, 1)], out_shape=z.shape, transform=grid).astype(bool), iterations=2
    )
    piece, _ = N.label(wet)
    joined = np.unique(piece[river & wet])
    wet = np.isin(piece, joined[joined > 0])
    depth = np.where(wet, top - z, 0)
    print(
        f"{name}: {wet.sum() * 25 / 4046.86:.0f} acres, half of it deeper than {np.median(depth[wet]) * 3.2808:.1f} feet, "
        f"{depth.sum() * 25 / 1233.48:.0f} acre-feet"
    )
    out[name.split()[0]] = (top.astype("f4"), wet, depth.astype("f4"))
# the river of a summer day: the laser scan of 2019 saw its surface, the lowest ground nearby inside the yearly flood
bed = N.minimum_filter(np.where(river, z, 9999), size=15)
low = N.gaussian_filter(np.where(bed < 9000, bed, out["2"][0] - 2), 3) + 0.55
wet = river & (z < low)
piece, _ = N.label(N.binary_closing(wet, iterations=1))
sizes = np.bincount(piece.ravel())
wet = np.isin(piece, [i for i in range(1, len(sizes)) if sizes[i] > 60])
print(f"summer river: {wet.sum() * 25 / 4046.86:.0f} acres")
out["0"] = (low.astype("f4"), wet, np.where(wet, low - z, 0).astype("f4"))
np.savez_compressed(
    f"{work}/water.npz", z=z, **{f"{k}_{n}": a for k, v in out.items() for n, a in zip(("top", "wet", "depth"), v)}
)

# ---------- roads and parking as a mask in squares of 2 m, and the houses
fine = from_origin(269000, 4182000, 2, 2)
size = (1900, 3750)
road = (mask(records("YOSE_RoadAreas"), size, fine) | mask(records("YOSE_Parking__0"), size, fine)).astype("u1")
np.save(f"{work}/roads2.npy", road)
houses = []
for row in records("Buildings__1_"):
    p = row["properties"]
    if p["BLDGSTATUS"] == "Decommissioned":
        continue
    for q in parts(utm(row)):
        x, y = q.centroid.coords[0]
        if 266000 < x < 277500 and 4176000 < y < 4182600 and q.area > 6:
            q = q.simplify(0.4)
            tent = "Tent" in str(p["MAPLABEL"]) or "Tent" in str(p["BLDGTYPE"])
            houses.append(
                (
                    np.array(shapely.geometry.polygon.orient(q).exterior.coords)[:-1, :2],
                    3.2 if tent else min(4.2 + q.area**0.5 / 7, 11),
                    tent,
                )
            )
print(len(houses), "houses,", int(road.sum() * 4 / 4046.86), "acres of roads and parking in the picture")
np.save(f"{work}/houses.npy", np.array(houses, dtype=object), allow_pickle=True)
