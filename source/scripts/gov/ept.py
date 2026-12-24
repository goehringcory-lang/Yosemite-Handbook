"""Read laser points from the public USGS scans (Entwine Point Tiles on Amazon S3).
get(project, x0, y0, x1, y1, deep) gives a table of points inside a box in UTM zone 11N, meters:
E, N, height, class, intensity, return number, number of returns.   python ept.py PROJECT E N HALF OUT.npz [deep]"""

import io, json, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
import laspy, numpy as np
from pyproj import Transformer

B = "https://usgs-lidar-public.s3.amazonaws.com/"
to3857, to_utm = Transformer.from_crs(32611, 3857, always_xy=True), Transformer.from_crs(3857, 32611, always_xy=True)


def raw(u):
    for k in range(5):
        try:
            with urllib.request.urlopen(B + u, timeout=60) as r:
                return r.read()
        except Exception as e:
            err = e
            time.sleep(0.5 * 2**k)
    raise err


def get(project, x0, y0, x1, y1, deep=30, z=(-500, 6000), say=True):
    ept = json.loads(raw(f"{project}/ept.json"))
    b = ept["bounds"]
    S = b[3] - b[0]
    c = [to3857.transform(x, y) for x in (x0, x1) for y in (y0, y1)]
    lo, hi = np.min(c, 0), np.max(c, 0)

    def meets(k):
        d, i, j, h = k
        s = S / 2**d
        return (
            b[0] + i * s < hi[0]
            and b[0] + (i + 1) * s > lo[0]
            and b[1] + j * s < hi[1]
            and b[1] + (j + 1) * s > lo[1]
            and b[2] + h * s < z[1]
            and b[2] + (h + 1) * s > z[0]
        )

    nodes, files = {}, ["0-0-0-0"]
    with ThreadPoolExecutor(24) as ex:
        while files:
            more = []
            for t in ex.map(lambda f: json.loads(raw(f"{project}/ept-hierarchy/{f}.json")), files):
                for k, n in t.items():
                    q = tuple(map(int, k.split("-")))
                    if q[0] > deep or not meets(q):
                        continue
                    if n == -1:
                        more.append(k)
                    elif n > 0:
                        nodes[k] = n
            files = more
        if say:
            print(f"{len(nodes)} pieces, {sum(nodes.values()):,} points to read", flush=True)

        def one(k):
            l = laspy.read(
                io.BytesIO(raw(f"{project}/ept-data/{k}.laz")),
                laz_backend=laspy.LazBackend.LazrsParallel if len(nodes) < 8 else laspy.LazBackend.Lazrs,
            )
            x, y = np.asarray(l.x), np.asarray(l.y)
            m = (x >= lo[0]) & (x <= hi[0]) & (y >= lo[1]) & (y <= hi[1])
            if not m.any():
                return None
            e, n = to_utm.transform(x[m], y[m])
            o = np.stack(
                [
                    e,
                    n,
                    np.asarray(l.z)[m],
                    np.asarray(l.classification)[m],
                    np.asarray(l.intensity)[m],
                    np.asarray(l.return_number)[m],
                    np.asarray(l.number_of_returns)[m],
                ],
                1,
            )
            return o[(o[:, 0] >= x0) & (o[:, 0] < x1) & (o[:, 1] >= y0) & (o[:, 1] < y1)]

        P = [p for p in ex.map(one, nodes) if p is not None and len(p)]
    return np.concatenate(P) if P else np.zeros((0, 7))


if __name__ == "__main__":
    p, E, N, h, out = sys.argv[1], *map(float, sys.argv[2:5]), sys.argv[5]
    t = time.time()
    a = get(p, E - h, N - h, E + h, N + h, int(sys.argv[6]) if len(sys.argv) > 6 else 30)
    np.savez_compressed(out, a=a.astype("f8"))
    print(p, f"{len(a):,} points, {len(a) / (4 * h * h):.1f} per square meter, {time.time() - t:.0f} s")
    if len(a):
        print(
            "height %.1f to %.1f" % (a[:, 2].min(), a[:, 2].max()),
            "classes",
            dict(zip(*[v.tolist() for v in np.unique(a[:, 3], return_counts=True)])),
            "intensity",
            np.percentile(a[:, 4], [1, 50, 99]),
        )
