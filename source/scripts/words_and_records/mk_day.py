"""Every day of the year, in every year on record: Valley temperatures, rain, snow on the ground, and the river at Happy Isles.
in:  NOAA GHCN-Daily USC00049855 (Yosemite Park Headquarters) and USC00043939 (Hetch Hetchy); USGS 11264500 daily values
out: data/d_day.json. Arrays are years x 366 days, deflated and base64: tn, tx int8 in F (-128 = no reading), q uint16 cubic feet a second (65535 = none).
Readings that NOAA flagged are left out. So are Valley readings that disagree with Hetch Hetchy by more than 15 F from the usual gap for that month
(this removes, for example, a run of false cold in January 2024).
"""

import base64, json, zlib, numpy as np, pandas as pd

R = "/mnt/user-data/uploads/Projects/Yosemite-DaDa/"
Y0, Y1 = 1906, 2026
NY = Y1 - Y0 + 1


def ghcn(s):
    d = pd.read_csv(
        R + f"data_climate/raw/ghcnd_by_station/{s}.csv.gz",
        header=None,
        usecols=[1, 2, 3, 5],
        names=["date", "el", "v", "q"],
        dtype={"date": str},
    )
    d = d[d.q.isna()]
    d["t"] = pd.to_datetime(d.date)
    return d.pivot_table(index="t", columns="el", values="v")


doy = lambda t: (pd.to_datetime(dict(year=2024, month=t.month, day=t.day)) - pd.Timestamp("2024-01-01")).dt.days.values


def lay(s, fill, dt):
    a = np.full((NY, 366), fill, dt)
    s = s.dropna()
    s = s[(s.index.year >= Y0) & (s.index.year <= Y1)]
    a[s.index.year - Y0, doy(s.index)] = np.round(s.values).astype(dt)
    return a


pk = lambda a: base64.b64encode(zlib.compress(a.tobytes(), 9)).decode()
a, h = ghcn("USC00049855"), ghcn("USC00043939")
out = {"y0": Y0, "ny": NY}
dropped = 0
for e, k in (("TMIN", "tn"), ("TMAX", "tx")):
    v = a[e] * 0.18 + 32
    g = (v - (h[e] * 0.18 + 32).reindex(v.index)).dropna()
    m = g.groupby(g.index.month).median()
    bad = g.index[(g - m.reindex(g.index.month).values).abs() > 15]
    dropped += len(bad)
    v = v.drop(bad)
    A = lay(v, -128, np.int8)
    out[k] = pk(A)
    print(e, len(v), v.min(), v.idxmin().date(), v.max(), v.idxmax().date())
p = a["PRCP"].dropna() / 254
D = doy(p.index)
p = pd.DataFrame({"d": D, "v": p.values, "y": p.index.year})
r = p.loc[p.groupby("d").v.idxmax()].set_index("d")
out["pr"] = [[round(float(r.v[i]) * 100), int(r.y[i])] for i in range(366)]
s = a["SNWD"].dropna() / 25.4
g = (
    pd.DataFrame({"d": doy(s.index), "v": s.values > 0})
    .groupby("d")
    .v.agg(["sum", "size"])
    .reindex(range(366))
    .fillna(0)
    .astype(int)
)
out["sg"] = g.values.tolist()
ls = [l for l in open(R + "data_water/raw/usgs_dv/dv_11264500.rdb") if not l.startswith("#")]
c = ls[0].rstrip("\n").split("\t")
d = pd.DataFrame([l.rstrip("\n").split("\t") for l in ls[2:]], columns=c)
q = pd.Series(pd.to_numeric(d["9532_00060_00003"], errors="coerce").values, index=pd.to_datetime(d.datetime))
Q = lay(q, 65535, np.uint16)
out["q"] = pk(Q.astype("<u2"))
json.dump(out, open("/root/w/data/d_day.json", "w"), separators=(",", ":"))
import os

print("dropped", dropped, "readings;", os.path.getsize("/root/w/data/d_day.json") // 1024, "KB")
for n in (0, 51, 356):
    print(
        n,
        out["pr"][n],
        out["sg"][n],
        "river median",
        int(np.median(Q[:, n][Q[:, n] < 65535])),
        "max",
        int(Q[:, n][Q[:, n] < 65535].max()),
    )
