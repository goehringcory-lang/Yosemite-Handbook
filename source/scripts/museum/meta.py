"""Step 3. Print title, maker, date and rights of each chosen picture. All are CC0."""

import json, glob, re, os, gzip

want = [os.path.basename(f).rsplit(".", 1)[0] for f in glob.glob("img/*")]
key = {
    "SAAM-": "",
}
W = {}
for w in want:
    W[w] = None
for f in glob.glob("hits/*"):
    op = gzip.open if f.endswith(".gz") else open
    try:
        L = op(f, "rt", errors="replace").read().split("\n")
    except Exception:
        continue
    for l in L:
        for w in want:
            k = w.split("-", 1)[1]
            k2 = re.sub(r"(_\d+|_ext|S_d1|-000001|_d1)$", "", k)
            if W[w] is None and (w in l or k2 in l):
                try:
                    j = json.loads(l)
                except Exception:
                    continue
                W[w] = j
for w, j in sorted(W.items()):
    if not j:
        print("??", w)
        continue
    c = j.get("content", {})
    d = c.get("descriptiveNonRepeating", {})
    fr = c.get("freetext", {})
    g = lambda k: [x.get("content") for x in fr.get(k, [])]
    print(
        "##",
        w,
        "|",
        d.get("title", {}).get("content"),
        "|",
        g("date"),
        "|",
        g("name")[:4],
        "|",
        g("objectRights"),
        d.get("metadata_usage"),
        "|",
        d.get("record_link") or d.get("guid"),
        "|",
        [x.get("usage") for x in d.get("online_media", {}).get("media", [])][:1],
        "|",
        (g("notes") or [""])[0][:700],
    )
