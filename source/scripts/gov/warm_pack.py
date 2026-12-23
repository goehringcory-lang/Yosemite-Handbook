"""Packs the temperature of the park, measured and modeled, for the handbook picture.   python warm_pack.py g_climate.json d_warm.json"""
import json
import sys

source, out = sys.argv[1:3]
climate = json.load(open(source))
measured, futures = climate["measured"], climate["futures"]
first = measured["y0"] + len(measured["meanF"])
base = sum(measured["meanF"][1961 - measured["y0"] : 1991 - measured["y0"]]) / 30
packed = {
    "y0": measured["y0"],
    "base": round(base, 2),
    "measured": [round(t - base, 1) for t in measured["meanF"]],
    "from": first,
    **{path: [round(t, 1) for t in futures[path]["warmerThan1961to1990F"][first - futures["y0"] :]] for path in ("middle", "high", "highest")},
}
json.dump(packed, open(out, "w"), separators=(",", ":"))
print(first, base, {k: len(v) for k, v in packed.items() if isinstance(v, list)})
