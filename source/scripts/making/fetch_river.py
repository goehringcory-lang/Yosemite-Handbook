"""The Merced River and Tenaya Creek at full detail, from the National Hydrography Dataset (USGS, public domain).

python fetch_river.py NHD.gpkg      writes data/river.json, km east and south of the corner of the handbook's 3D map
The file: NHD_H_1804_HU4_GPKG.zip from https://prd-tnm.s3.amazonaws.com/StagedProducts/Hydrography/NHD/HU4/GPKG/"""

import json, sqlite3, struct, sys
import numpy as np
from rasterio.warp import transform


def lines(blob):
    """The lines in one GeoPackage geometry: a header of 8 bytes, a box, then well-known binary with or without height."""
    at = 8 + {0: 0, 1: 32, 2: 48, 3: 48, 4: 64}[blob[3] >> 1 & 7]

    def read(at):
        e = "<" if blob[at] else ">"
        kind = struct.unpack_from(e + "I", blob, at + 1)[0]
        at += 5
        kind, dims = kind % 1000, 2 + (kind // 1000 in (1, 2)) + 2 * (kind // 1000 == 3)
        n = struct.unpack_from(e + "I", blob, at)[0]
        at += 4
        if kind == 2:
            return [np.frombuffer(blob, e + "f8", n * dims, at).reshape(n, dims)[:, :2]], at + n * dims * 8
        out = []
        for _ in range(n):
            part, at = read(at)
            out += part
        return out, at

    return read(at)[0]


db = sqlite3.connect(sys.argv[1])
shape = db.execute("select column_name from gpkg_geometry_columns where table_name = 'NHDFlowline'").fetchone()[0]
out = {}
for key, name in (("merced", "Merced River"), ("tenaya", "Tenaya Creek")):
    out[key] = []
    for (blob,) in db.execute(f"select {shape} from NHDFlowline where gnis_name = ?", (name,)):
        for p in lines(blob):
            e, n = transform("EPSG:4269", "EPSG:32611", p[:, 0], p[:, 1])
            x, z = np.array(e) / 1000 - 242.5, 4231 - np.array(n) / 1000
            if ((x > 18) & (x < 45) & (z > 40) & (z < 60)).any():
                out[key].append([round(float(v), 4) for q in zip(x, z) for v in q])
    d = np.concatenate([np.hypot(*np.diff(np.array(f).reshape(-1, 2), axis=0).T) for f in out[key]])
    print(name, len(out[key]), "lines", len(d), "steps, median", np.median(d).round(4), "km, length", d.sum().round(1), "km")
json.dump(out, open("data/river.json", "w"), separators=(",", ":"))
