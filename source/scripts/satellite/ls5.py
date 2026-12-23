"""Step 2. Fetch the late-summer Landsat scenes at 80 m, five bands, sun angle corrected.

Reads idx.csv, the lines for path 42 row 34 of the public index gs://gcp-public-data-landsat/index.csv.gz, and the
scenes themselves over the web. Writes q/<satellite>_<date>.npy. SC lists the dates chosen by eye for each summer.
"""

import csv, os, sys, json, numpy as np, rasterio, urllib.request
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_origin
from rasterio.windows import from_bounds
from concurrent.futures import ThreadPoolExecutor

os.environ.update(
    GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
    CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".TIF",
    GDAL_HTTP_MAX_RETRY="4",
    GDAL_HTTP_MULTIRANGE="YES",
    VSI_CACHE="TRUE",
)
X0, X1, Y0, Y1 = 242500, 304500, 4150000, 4231000
R = 80.0
W, H = int((X1 - X0) / R), int((Y1 - Y0) / R)
T = from_origin(X0, Y1, R, R)
PI = {
    (r["PRODUCT_ID"][:4], r["DATE_ACQUIRED"]): r["PRODUCT_ID"]
    for r in csv.DictReader(open("idx.csv"))
    if r["COLLECTION_NUMBER"] == "01" and r["PRODUCT_ID"][5:9] == "L1TP"
}
SC = {
    y: [d]
    for y, d in dict(
        (l[:4], l)
        for l in """1984-08-08 1985-08-11 1986-08-30 1987-08-17 1988-09-04 1989-08-22 1990-08-25 1991-08-28 1992-09-15 1993-09-18 1994-08-20 1995-09-08 1996-09-10 1998-08-31 1999-09-03 2000-08-20 2001-08-23 2002-08-18 2003-08-29 2004-08-31 2005-09-03 2006-08-21 2007-08-24 2008-08-26 2009-08-29 2010-09-01 2011-08-19 2012-07-28 2013-08-24 2014-08-27 2015-07-29 2016-09-01 2019-08-25 2020-08-27 2021-08-30""".split()
    ).items()
}
for y, x in dict(
    ((k[:4]), v)
    for k, v in {
        "1985": ["1985-08-27"],
        "1987": ["1987-09-18"],
        "1992": ["1992-07-29"],
        "1993": ["1993-09-02", "1993-08-01"],
        "1996": ["1996-10-12"],
        "1998": ["1998-10-02", "1998-07-30"],
        "2004": ["2004-09-16"],
        "2011": ["2011-09-20", "2011-09-04"],
        "2012": ["2012-09-14", "2012-09-30", "2012-08-29"],
        "2015": ["2015-08-30"],
    }.items()
).items():
    SC[y] += x


def pid(d):
    for s in (("LE07",) if d in ("2002-08-18",) or d[:4] == "2012" else ("LC08", "LT05", "LE07")):
        if (s, d) in PI:
            return PI[(s, d)]


def band(a):
    p, i, b, m = a
    base = f"https://storage.googleapis.com/gcp-public-data-landsat/{p[:4]}/01/042/034/{p}/{p}"
    with rasterio.open("/vsicurl/" + base + f"_B{b}.TIF") as d:
        w = from_bounds(X0 - 500, Y0 - 500, X1 + 500, Y1 + 500, d.transform).round_offsets().round_lengths()
        a = d.read(1, window=w)
        tr = d.window_transform(w)
        r = a.astype("f4") * m[0] + m[1]
        r[a == 0] = np.nan
        o = np.zeros((H, W), "f4")
        reproject(
            r / m[2],
            o,
            src_transform=tr,
            src_crs=d.crs,
            dst_transform=T,
            dst_crs="EPSG:26911",
            resampling=Resampling.average,
            src_nodata=np.nan,
            dst_nodata=np.nan,
        )
        n = np.zeros((H, W), "f4")
        reproject(
            (a > 0).astype("f4"),
            n,
            src_transform=tr,
            src_crs=d.crs,
            dst_transform=T,
            dst_crs="EPSG:26911",
            resampling=Resampling.average,
        )
        o[n < 0.34] = np.nan
    return p, i, o


if __name__ == "__main__":
    os.makedirs("q", exist_ok=True)
    L = [pid(d) for y in SC for d in SC[y]]
    print([d for y in SC for d in SC[y] if not pid(d)])
    L = [p for p in L if p and not os.path.exists(f"q/{p[:4]}_{p[17:25]}.npy")]

    def mt(p):
        t = (
            urllib.request.urlopen(
                f"https://storage.googleapis.com/gcp-public-data-landsat/{p[:4]}/01/042/034/{p}/{p}_MTL.txt"
            )
            .read()
            .decode()
        )
        g = lambda k: float([l.split("=")[1] for l in t.splitlines() if l.strip().startswith(k + " ")][0])
        B = (7, 5, 4, 3, 2) if p[:4] == "LC08" else (7, 4, 3, 2, 1)
        s = np.sin(np.radians(g("SUN_ELEVATION")))
        return [
            (p, i, b, (g(f"REFLECTANCE_MULT_BAND_{b}"), g(f"REFLECTANCE_ADD_BAND_{b}"), s)) for i, b in enumerate(B)
        ]

    with ThreadPoolExecutor(16) as ex:
        J = [j for x in ex.map(mt, L) for j in x]
        O = {}
        for p, i, o in ex.map(band, J):
            O.setdefault(p, {})[i] = o
            if len(O[p]) == 5:
                np.save(f"q/{p[:4]}_{p[17:25]}.npy", np.stack([O[p][k] for k in range(5)]).astype("f4"))
                O[p] = dict.fromkeys(range(5))
    print(len(os.listdir("q")))
