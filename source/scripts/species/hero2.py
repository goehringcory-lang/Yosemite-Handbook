"""Step 11. Cut and save the chosen large photographs with their credits. Writes hero.json."""

import pickle, subprocess, os, io, base64, json
from PIL import Image

H = pickle.load(open("H.pkl", "rb"))
K = {k[:8]: k for k in H}
D = pickle.load(open("idx.pkl", "rb"))
who = D["who"]
SEL = {
    "bear": ("Ursus am", 22),
    "bear2": ("Ursus am", 15),
    "sequoia": ("Sequoiad", 21),
    "cone": ("Sequoiad", 13),
    "sequp": ("Sequoiad", 8),
    "frog": ("Rana sie", 6),
    "falcon": ("Falco pe", 3),
    "falcon2": ("Falco pe", 2),
    "owl": ("Strix ne", 2),
    "fisher": ("Pekania ", 5),
    "bighorn": ("Ovis can", 2),
    "bighorn2": ("Ovis can", 8),
    "granary": ("Melanerp", 4),
    "acornwp": ("Melanerp", 5),
    "oakleaf": ("Quercus ", 10),
    "nutcracker": ("Nucifrag", 18),
    "nutcracker2": ("Nucifrag", 12),
    "whitebark": ("Pinus al", 3),
    "pika": ("Ochotona", 9),
    "haypile": ("Ochotona", 3),
    "deer": ("Odocoile", 18),
    "deer2": ("Odocoile", 23),
    "lion": ("Puma con", 1),
    "dipper": ("Cinclus ", 10),
    "bat": ("Antrozou", 8),
    "bat2": ("Lasiurus", 6),
    "snowplant": ("Sarcodes", 0),
    "snowplant2": ("Sarcodes", 11),
}
os.makedirs("L", exist_ok=True)
O = {}
for k, (a, i) in SEL.items():
    p = H[K[a]][i]
    f = f"L/{k}.jpg"
    if not os.path.exists(f):
        r = subprocess.run(
            [
                "curl",
                "-s",
                "-f",
                "-m",
                "60",
                "-o",
                f,
                f"https://inaturalist-open-data.s3.amazonaws.com/photos/{p[0]}/original.{p[1]}",
            ]
        )
        if r.returncode:
            subprocess.run(
                [
                    "curl",
                    "-s",
                    "-f",
                    "-m",
                    "60",
                    "-o",
                    f,
                    f"https://inaturalist-open-data.s3.amazonaws.com/photos/{p[0]}/large.{p[1]}",
                ]
            )
    im = Image.open(f).convert("RGB")
    w = who.get(p[6], ("?", ""))
    if k == "fisher":
        W, h = im.size
        im = im.crop((int(W * 0.0), int(h * 0.08), int(W * 0.62), int(h * 0.88)))
    im.thumbnail((1180, 1180), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, "WEBP", quality=66, method=6)
    O[k] = dict(
        u="data:image/webp;base64," + base64.b64encode(b.getvalue()).decode(),
        w=im.size[0],
        h=im.size[1],
        by=(w[1] or w[0]),
        lic=p[2],
        id=p[0],
        sci=K[a],
    )
    print(k, im.size, b.tell() // 1024, "KB", w, p[2], p[0])
json.dump(O, open("hero.json", "w"))
print(sum(len(v["u"]) for v in O.values()) / 1e6)
