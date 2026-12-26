"""Finds photographs of meadow insects and plants in the iNaturalist Open Dataset, and fetches the chosen ones.

    python choose_photos.py kinds FOLDER                                       ids.tsv, for find_photos.sh
    python choose_photos.py sheets FOLDER leafhoppers flies "alpine aster"     sheet.jpg, small pictures to choose from
    python choose_photos.py take FOLDER                                        the chosen photographs, cropped to a square

find_photos.sh fills FOLDER, and calls the first of these three:
    ids_all.tsv        the wanted observations: uuid, topic, name, observer, latitude, longitude, accuracy, date
    photos.tsv         their photographs: uuid, number, observation, observer, extension, license, width, height, position
    observers.csv.gz   who took them
`take` writes photos/<key>.jpg and photos/photos.json, which pack_pictures.py reads. Only photographs in the public domain
(CC0) or under CC BY are used, each with its credit, the address of its page, and a mark if it was taken outside the park. For
that, the script has to stand in the handbook's own folder scripts/meadow/. Needs pandas and pillow."""

import io
import json
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pandas as pd
from PIL import Image, ImageDraw, ImageOps

WHERE = "https://inaturalist-open-data.s3.amazonaws.com/photos"
# what a photograph may show, by the name that the page uses
BUGS = {
    "leafhoppers": ["Cicadellidae"],
    "planthoppers": ["Delphacidae"],
    "aphids": ["Aphididae"],
    "bugs": ["Miridae", "Nabidae", "Lygaeidae"],
    "flies": ["Dolichopodidae", "Muscidae", "Drosophilidae", "Ephydridae", "Chloropidae"],
    "spiders": ["Araneidae", "Thomisidae", "Tetragnathidae"],
    "beetles": ["Mordellidae", "Anthicidae", "Coccinellidae"],
    "wasps": ["Braconidae", "Ichneumonidae", "Pteromalidae"],
    "others": ["Crambidae", "Acrididae", "Lycaenidae"],
}
PLANTS = {
    "mosses": ["Philonotis fontana", "Aulacomnium palustre", "Ptychostomum pseudotriquetrum"],
    "Holm’s sedge": ["Carex scopulorum"],
    "sphagnum moss": ["Sphagnum"],
    "alpine aster": ["Oreostemma alpigenum"],
    "tufted hairgrass": ["Deschampsia cespitosa"],
    "water plantain buttercup": ["Ranunculus alismifolius"],
    "primrose monkeyflower": ["Erythranthe primuloides"],
    "inflated sedge": ["Carex vesicaria"],
    "pull-up muhly": ["Muhlenbergia filiformis"],
    "other sedges": ["Carex", "Carex nebrascensis", "Carex fissuricola"],
    "bentgrass": ["Agrostis idahoensis", "Agrostis variabilis", "Agrostis scabra"],
    "tinker’s penny": ["Hypericum anagalloides"],
    "beaked sedge": ["Carex utriculata"],
    "Mertens’ rush": ["Juncus mertensianus"],
    "Muir’s reedgrass": ["Calamagrostis muiriana", "Calamagrostis breweri"],
    "fringed cottongrass": ["Calliscirpus criniger"],
    "bluejoint": ["Calamagrostis canadensis"],
    "western blueberry": ["Vaccinium uliginosum"],
    "willowherb": ["Epilobium"],
    "Sierra willow": ["Salix eastwoodiae", "Salix orestera"],
    "tall mannagrass": ["Glyceria elata"],
    "alpine shooting star": ["Primula tetrandra"],
    "carpet clover": ["Trifolium monanthum"],
    "western mountain aster": ["Symphyotrichum spathulatum"],
    "Sierra butterweed": ["Senecio scorzonella"],
    "California goldenrod": ["Solidago velutina"],
    "cow clover": ["Trifolium wormskioldii"],
    "larger mountain monkeyflower": ["Erythranthe tilingii"],
    "little elephant’s head": ["Pedicularis attollens"],
}
# The chosen photographs: number, and which part to show, as left, top, and side in parts of the shorter side of the
# photograph (nothing: the middle).
CHOSEN = {
    "leafhoppers": (8363759, 0.27, 0.05, 0.9),
    "planthoppers": (322896752, 0.33, 0.16, 0.44),
    "aphids": (209620120, 0.35, 0.03, 0.75),
    "bugs": (51355814, 0.06, 0.1, 0.85),
    "flies": (304065822, 0.17, 0.05, 0.85),
    "spiders": (208471674, 0.3, 0, 1),
    "beetles": (513523430, 0.16, 0.3, 0.75),
    "wasps": (302814917, 0.2, 0, 1),
    "others": (198187944, 0.26, 0.02, 0.98),
    "mosses": (413302759, 0, 0.25, 1),
    "Holm’s sedge": (168315405, 0.2, 0.3, 0.7),
    "sphagnum moss": (34604657, 0.33, 0, 1),
    "alpine aster": (20870871, 0.22, 0.12, 0.8),
    "tufted hairgrass": (156515279, 0.2, 0, 1),
    "water plantain buttercup": (132784350, 0.02, 0.5, 0.95),
    "primrose monkeyflower": (408407460, 0.3, 0.18, 0.8),
    "inflated sedge": (328418344, 0, 0.17, 1),
    "pull-up muhly": (420351108, 0, 0.15, 1),
    "other sedges": (167682320, 0.2, 0, 1),
    "bentgrass": (154761107, 0.25, 0, 1),
    "tinker’s penny": (492368, 0.29, 0, 1),
    "beaked sedge": (318335141, 0, 0.15, 1),
    "Mertens’ rush": (169731496, 0.25, 0.08, 0.9),
    "Muir’s reedgrass": (107735387, 0, 0.05, 0.95),
    "fringed cottongrass": (47178487, 0.22, 0.1, 0.78),
    "bluejoint": (325182448, 0, 0.05, 1),
    "western blueberry": (316305494, 0, 0.1, 1),
    "willowherb": (48300128, 0.31, 0.1, 0.62),
    "Sierra willow": (111367302, 0.3, 0.25, 0.75),
    "tall mannagrass": (25503739, 0.1, 0.1, 0.85),
    "alpine shooting star": (77680731, 0.15, 0.05, 0.9),
    "carpet clover": (552983933, 0.1, 0, 0.95),
    "western mountain aster": (154594187, 0.08, 0, 0.92),
    "Sierra butterweed": (493404, 0, 0.1, 0.85),
    "California goldenrod": (327425402,),
    "cow clover": (318302879,),
    "larger mountain monkeyflower": (156174766,),
    "little elephant’s head": (549658298,),
}


def kinds(folder):
    """The number of every kind that a photograph may show, with the family, genus, or species above that asks for it."""
    t = pd.read_csv(
        folder / "taxa.csv.gz",
        sep="\t",
        dtype=str,
        usecols=["taxon_id", "ancestry", "rank", "name"],
        keep_default_na=False,
    )
    families, plants = ({name for names in of.values() for name in names} for of in (BUGS, PLANTS))
    wanted = (
        t[(t.name.isin(families) & (t["rank"] == "family")) | t.name.isin(plants)].set_index("taxon_id").name.to_dict()
    )
    with open(folder / "ids.tsv", "w", encoding="utf-8") as out:
        for number, above, name in zip(t.taxon_id, t.ancestry, t.name):
            nearest = next((q for q in [number, *above.split("/")[::-1]] if q in wanted), None)
            if nearest:
                print(number, wanted[nearest], name, sep="\t", file=out)


def candidates(folder, key):
    """The photographs of a topic: first those from Yosemite, then the Sierra Nevada, California, and the rest."""
    seen = pd.read_csv(
        folder / "ids_all.tsv",
        sep="\t",
        header=None,
        names=["obs", "topic", "name", "who", "lat", "lon", "acc", "day"],
        dtype={"obs": str},
    )
    pics = pd.read_csv(
        folder / "photos.tsv", sep="\t", header=None, names=["uuid", "id", "obs", "who2", "ext", "lic", "w", "h", "pos"]
    )
    d = pics.dropna(subset=["id", "w"]).astype({"id": int}).merge(seen[seen.topic.isin((BUGS | PLANTS)[key])], on="obs")
    within = lambda s, n, w, e: d.lat.between(s, n) & d.lon.between(w, e)
    d["far"] = 3
    d.loc[within(32.5, 42, -124.5, -114), "far"] = 2
    d.loc[within(35.5, 40.5, -121.5, -117.5), "far"] = 1
    d.loc[within(37.45, 38.2, -119.95, -119.15), "far"] = 0
    d = d.sort_values(["far", "pos", "w"], ascending=[True, True, False])
    return d[d.groupby("who").cumcount() < 4]


def in_park(lat, lon):
    """Is a place inside the border of the park? The border counts meters from the southwest corner of the handbook's map."""
    home = Path(__file__).resolve().parents[2]
    sys.path.insert(0, str(home / "scripts/inat"))
    from build_data import TALL, X0, Y1, inside, utm11

    x, y = utm11(lat, lon)
    return inside(json.loads((home / "data/d_grids.json").read_text())["bnd"], x - X0, y - (Y1 - TALL * 1000))


def fetch(row, size="small", tries=3):
    try:
        with urllib.request.urlopen(f"{WHERE}/{row.id}/{size}.{row.ext}", timeout=40) as r:
            return ImageOps.exif_transpose(Image.open(io.BytesIO(r.read()))).convert("RGB")
    except OSError:
        if tries < 2:
            raise
        return fetch(row, size, tries - 1)


def sheets(folder, keys, many=14, box=150):
    """One row for each topic, with the number and the origin of each photograph under it."""
    rows = [(k, candidates(folder, k).head(many)) for k in keys]
    out = Image.new("RGB", (many * box, len(rows) * (box + 30)), "white")
    pen = ImageDraw.Draw(out)
    with ThreadPoolExecutor(16) as pool:
        for n, (key, d) in enumerate(rows):
            y = n * (box + 30)
            for i, (pic, q) in enumerate(zip(pool.map(lambda q: quiet(q), list(d.itertuples())), d.itertuples())):
                if pic:
                    out.paste(ImageOps.fit(pic, (box - 4, box - 4)), (i * box, y + 14))
                pen.text((i * box + 2, y + box + 14), f"{q.id} {q.far}", fill="black")
            pen.text((2, y + 1), key, fill="red")
    return out


def quiet(row):
    try:
        return fetch(row)
    except Exception:
        return None


def take(folder):
    names = pd.read_csv(folder / "observers.csv.gz", sep="\t", dtype=str).set_index("observer_id")
    pics = pd.read_csv(
        folder / "photos.tsv", sep="\t", header=None, names=["uuid", "id", "obs", "who", "ext", "lic", "w", "h", "pos"]
    )
    pics = pics.dropna(subset=["id", "w"]).astype({"id": int, "who": int}).drop_duplicates("id").set_index("id")
    seen = (
        pd.read_csv(
            folder / "ids_all.tsv",
            sep="\t",
            header=None,
            names=["obs", "topic", "name", "who", "lat", "lon", "acc", "day"],
        )
        .drop_duplicates("obs")
        .set_index("obs")
    )
    to = folder / "photos"
    to.mkdir(exist_ok=True)
    out = []
    for key, (number, *crop) in CHOSEN.items():
        q = pics.loc[number]
        q["id"] = number
        pic = fetch(q, "large")
        side = min(pic.size)
        if crop:
            left, top, part = [round(v * side) for v in crop]
            pic = pic.crop((left, top, left + part, top + part))
        pic = ImageOps.fit(pic, (600, 600), Image.LANCZOS)
        file = f"{number}.jpg"
        pic.save(to / file, quality=92)
        who = names.loc[str(q.who)]
        by = who["name"] if isinstance(who["name"], str) and who["name"].strip() else who["login"]
        out.append(
            {
                "for": "bugphotos" if key in BUGS else "plants",
                "key": key,
                "file": file,
                "by": by.strip(),
                "lic": {"CC-BY": "CC-BY", "CC0": "CC0", "PD": "CC0"}[q.lic],
                "name": seen.loc[q.obs, "name"],
                "page": f"https://www.inaturalist.org/photos/{number}",
                "out": int(not in_park(*seen.loc[q.obs, ["lat", "lon"]])),
            }
        )
    (to / "photos.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(len(out), "photographs")


if __name__ == "__main__":
    what, folder, *keys = sys.argv[1:]
    if what == "kinds":
        kinds(Path(folder))
    elif what == "sheets":
        sheets(Path(folder), keys).save(Path(folder) / "sheet.jpg", quality=84)
    else:
        take(Path(folder))
