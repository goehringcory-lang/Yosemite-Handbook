"""Step 5. Cut and save the pictures with their captions. Writes pics.json."""

from PIL import Image
import io, base64, json

Image.MAX_IMAGE_PIXELS = None
P = {  # key: file, crop fractions, long side, title, maker, date, record id
    "vernal": (
        "SAAM-1994.91.281_1",
        None,
        1250,
        "The Vernal and Nevada Falls, from Glacier Point",
        "Carleton Watkins",
        "about 1870",
        "Smithsonian American Art Museum",
    ),
    "union": (
        "SAAM-1994.89.1_1",
        None,
        1350,
        "Valley of the Yosemite from Union Point",
        "Eadweard Muybridge",
        "1872",
        "Smithsonian American Art Museum",
    ),
    "elcap": (
        "SAAM-1992.78_2",
        None,
        1050,
        "El Capitan",
        "Carleton Watkins",
        "1860s",
        "Smithsonian American Art Museum",
    ),
    "yfalls": (
        "SAAM-1994.91.283_1",
        None,
        1050,
        "Yosemite Falls, Reflected",
        "Carleton Watkins",
        "about 1870",
        "Smithsonian American Art Museum",
    ),
    "brothers": (
        "SAAM-1994.91.280_2",
        None,
        900,
        "The Three Brothers",
        "Carleton Watkins",
        "about 1865",
        "Smithsonian American Art Museum",
    ),
    "grizzly": (
        "SAAM-1994.91.278_2",
        None,
        1100,
        "The Grizzly Giant, Mariposa Grove",
        "Carleton Watkins",
        "1861",
        "Smithsonian American Art Museum",
    ),
    "mirror": (
        "SAAM-1994.89.5_1",
        None,
        1100,
        "Mirror Lake and Reflections",
        "Charles L. Weed",
        "1865",
        "Smithsonian American Art Museum",
    ),
    "fiske": (
        "SAAM-1994.91.50_1",
        (0.012, 0.02, 0.988, 0.98),
        1050,
        "Yosemite Valley, with Clouds",
        "George Fiske",
        "about 1885",
        "Smithsonian American Art Museum",
    ),
    "council": (
        "SAAM-1998.148_1",
        None,
        1250,
        "Indians in Council, California",
        "Albert Bierstadt",
        "about 1872",
        "Smithsonian American Art Museum",
    ),
    "gates": (
        "SAAM-2006.1.1_1",
        None,
        1250,
        "Gates of the Yosemite",
        "Albert Bierstadt",
        "about 1882",
        "Smithsonian American Art Museum",
    ),
    "artist": (
        "SAAM-2004.29.50_1",
        (0.004, 0.008, 0.996, 0.985),
        1250,
        "Yosemite Valley from Artist’s Point",
        "Detroit Photographic Company",
        "about 1900",
        "Smithsonian American Art Museum",
    ),
    "elcap2": (
        "SAAM-2004.29.51_1",
        (0.01, 0.005, 0.99, 0.995),
        900,
        "El Capitan",
        "Detroit Photographic Company",
        "about 1900",
        "Smithsonian American Art Museum",
    ),
    "muir": (
        "NPG-NPG_65_79MuirS_d1",
        None,
        1000,
        "John Muir",
        "Orlando Rouland",
        "about 1917, from a 1909 photograph",
        "National Portrait Gallery",
    ),
    "fiskes": (
        "NPG-S_NPG_2007_59_ext",
        (0.055, 0.058, 0.93, 0.93),
        1000,
        "George and Myra Fiske",
        "George Fiske",
        "about 1890",
        "National Portrait Gallery",
    ),
    "muybridge": (
        "NPG-NPG_2007_92Muybridge-000001",
        None,
        1000,
        "Eadweard Muybridge at the foot of a giant sequoia",
        "Eadweard Muybridge",
        "1872",
        "National Portrait Gallery",
    ),
    "navy": (
        "NPM-2013_2019_1a",
        (0.03, 0.05, 0.97, 0.94),
        900,
        "Letter from the Navy hospital at Yosemite",
        "",
        "February 4, 1945",
        "National Postal Museum",
    ),
}
O = {}
for k, (f, c, n, t, a, d, s) in P.items():
    im = Image.open(f"sm/{f}.jpg").convert("RGB")
    w, h = im.size
    if c:
        im = im.crop((int(w * c[0]), int(h * c[1]), int(w * c[2]), int(h * c[3])))
    im.thumbnail((n, n), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, "WEBP", quality=60, method=6)
    O[k] = dict(
        u="data:image/webp;base64," + base64.b64encode(b.getvalue()).decode(),
        w=im.size[0],
        h=im.size[1],
        t=t,
        a=a,
        d=d,
        s=s,
    )
    print(k, im.size, b.tell() // 1024)
im = Image.open("img/NPM-0_242263_15919.jpg").convert("RGB")
w, h = im.size
print(w, h)
im.crop((int(w * 0.10), int(h * 0.03), int(w * 0.26), int(h * 0.19))).save("/root/w/out/stamp.jpg")
json.dump(O, open("pics.json", "w"))
print(sum(len(v["u"]) for v in O.values()) / 1e6)
