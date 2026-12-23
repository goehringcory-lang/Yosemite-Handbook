"""Clean the list of studies: one row for each study, complete authors and titles, no working notes.
in:  data/d_papers.json as made for the first version (kept as data/d_papers_v1.json)
out: data/d_papers.json, rows of [subject, authors, year, title, journal, link, what Yosemite data, 1 if we have not confirmed Yosemite sites]
"""

import json, os, re

D = "work/data/"
if not os.path.exists(D + "d_papers_v1.json"):
    os.rename(D + "d_papers.json", D + "d_papers_v1.json")
P = [list(map(str, q)) for q in json.load(open(D + "d_papers_v1.json"))]
A, Y, T, J, U, N = 1, 2, 3, 4, 5, 6
FIX = {
    8: {A: "Roberts, S.L.; van Wagtendonk, J.W.; Miles, A.K.; Kelt, D.A."},
    38: {
        A: "Bradford, D.F.; Stanley, K.; Tallent, N.G.; Sparling, D.W.; Nash, M.S.; Knapp, R.A.; McConnell, L.L.; Massey Simonich, S.L."
    },
    39: {A: "Clow, D.W.; Mast, M.A.; Campbell, D.H."},
    49: {N: "Fire scars and forest structure across 5,250 acres that burned later in the Rim Fire"},
    172: {N: "One meadow population of frogs, marked and followed for years"},
    184: {N: "Frogs marked and followed at two Yosemite sites, 2004 to 2008"},
    178: {N: "Breeding and loss of eggs in Yosemite toads, 1996 to 2001"},
    # no link: the paper names the caves
    199: {U: "", N: "A new species of pseudoscorpion from caves in Yosemite Valley"},
    281: {A: "Drexler, J.Z.; Fuller, C.C.; Orlando, J.; Moore, P.E.", Y: "2015"},
    285: {A: "van Wagtendonk, J.W.; Root, R.R."},
    255: {A: "van Wagtendonk, J.W."},
    45: {N: "Merced River basin, water model"},
    26: {A: "Brook; Bernstein; Hadly"},
    175: {N: "Skin swabs from 88 sites in two Yosemite watersheds, 2005 to 2007"},
    9: {A: "Eyes, S.A.; Roberts, S.L.; Johnson, M.D."},
    43: {
        A: "Rice, R.; Bales, R.C.; Painter, T.H.; Dozier, J.",
        J: "Water Resources Research 47",
        N: "Snow in the Merced and Tuolumne River basins",
    },
    46: {
        A: "Clow, D.W.; Striegl, R.G.; Nanus, L.; Mast, M.A.; Campbell, D.H.; Krabbenhoft, D.P.",
        N: "High lakes in seven parks, Yosemite among them",
    },
    55: {N: "Illilouette Creek basin, vegetation change"},
    56: {N: "Illilouette Creek basin, water model"},
    84: {N: "Illilouette Creek basin, water model"},
    62: {A: "Vachula, R.S.; Russell, J.M.; Huang, Y."},
    63: {
        T: "Potential of paleoecology and paleolandscape modeling to identify pre-Colonial cultural burning in montane forests: case studies in California"
    },
    65: {J: "Forest Ecology and Management 463:118511", N: "Spotted owls followed by radio after the 2013 Rim Fire"},
    66: {N: "Yosemite bird counts, 1999 to 2004 and 2011 to 2019, matched to fire history"},
    85: {
        A: "Hankin, L.E.; Anderson, C.T.; Dickman, G.J.; Bevington, P.; Stephens, S.L.",
        T: "How forest management changed the course of the Washburn fire and the fate of Yosemite’s giant sequoias (Sequoiadendron giganteum)",
        J: "Fire Ecology 19",
        N: "The 2022 Washburn Fire in the Mariposa Grove",
    },
    87: {
        A: "Lutz, J.A.; Larson, A.J.; Swanson, M.E.; Freund, J.A.",
        U: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3342248",
        N: "Every stem in the Yosemite Forest Dynamics Plot, 63 acres",
    },
    90: {
        A: "Kane, V.R.; Lutz, J.A.; Roberts, S.L.; Smith, D.F.; McGaughey, R.J.; Povak, N.A.; Brooks, M.L.",
        Y: "2013",
        J: "Forest Ecology and Management 287:17-31",
    },
    91: {
        A: "Furniss, T.J.; Larson, A.J.; Kane, V.R.; Lutz, J.A.",
        N: "Yosemite Forest Dynamics Plot, trees followed through fire and drought",
    },
    92: {A: "Lutz, J.A.; Larson, A.J.; Swanson, M.E.", N: "Review built on the Yosemite Forest Dynamics Plot"},
    97: {N: "Whitebark pine and nutcracker surveys in Sierra Nevada and Cascade parks"},
    101: {N: "Lodgepole pine forests of the central Sierra Nevada"},
    109: {
        A: "Swetnam, T.W.; Touchan, R.; Baisan, C.H.; Caprio, A.C.; Brown, P.M.",
        Y: "1990",
        J: "Yosemite Centennial Symposium Proceedings",
        U: "https://www.ltrr.arizona.edu/~tswetnam/tws-pdf/Yosemite.pdf",
        N: "Fire scars from the Mariposa Grove, a record 1,438 years long",
    },
    110: {
        A: "Collins, B.M.; Everett, R.G.; Stephens, S.L.",
        T: "Impacts of fire exclusion and recent managed fire on forest structure in old growth Sierra Nevada mixed-conifer forests",
        J: "Ecosphere 2(4)",
        N: "A 1911 timber inventory in and near Yosemite, measured again",
    },
    111: {
        A: "Collins, B.M.; Fry, D.L.; Lydersen, J.M.; Everett, R.; Stephens, S.L.",
        N: "Forest counts from 1911 and the 2000s, Yosemite and the Stanislaus National Forest",
    },
    117: {J: "National Park Service Science Report NPS/SR-2026/384"},
    147: {N: "Laser scans of Yosemite Valley cliffs"},
    179: {
        A: "Daversa, D.R.; Grasso, R.L.; Posta, M.; Lloyd-Smith, J.O.; Shaffer, H.B.",
        T: "Fungal Batrachochytrium dendrobatidis infections proliferate during amphibian terrestrial dormancy",
        N: "About 1,800 skin swabs from Yosemite toads, 2021 to 2023",
    },
    185: {
        J: "Conservation Biology 10(2):414-425",
        N: "Frogs of the Yosemite area, looked for again at places surveyed in the 1910s",
    },
    187: {A: "Sparling, D.W.; Bickham, J.; Cowman, D.; Fellers, G.M.; Lacher, T.; Matson, C.W.; McConnell, L."},
    194: {N: "Lichen surveys that found signs of extra ammonia at Yosemite and Sequoia"},
    195: {N: "Review of lichen data for the Sierra Nevada parks"},
    197: {T: re.sub(r"\s*\[[^\]]*\]", "", P[197][3])},
    209: {A: "Hopkins, J.B.; Koch, P.L.; Schwartz, C.C.; Ferguson, J.M.; Greenleaf, S.S.; Kalinowski, S.T."},
    211: {N: "Camera surveys in the Sierra National Forest and southern Yosemite"},
    224: {A: "Hopkins, J.B.", N: "Which Yosemite bears learned to take human food, and from whom"},
    272: {J: "Science 189:88", N: "Crowding on Yosemite shuttle buses"},
    274: {N: "How people have tended the land in Yosemite"},
    276: {N: "Restoration of high meadows in Yosemite"},
    289: {N: "High-elevation plants of Yosemite over thirty years"},
    290: {N: "Vegetation change in the high country of Yosemite"},
    293: {N: "Plants and slope in Yosemite Valley"},
    22: {N: "Willow Flycatcher surveys and records in Yosemite"},
    223: {A: "Green and others", N: "Black bears and people in Yosemite"},
}
DROP = {47, 88}
WIDE = {
    2,
    14,
    15,
    16,
    17,
    19,
    20,
    21,
    24,
    83,
    94,
    95,
    96,
    98,
    100,
    104,
    105,
    112,
    113,
    114,
    115,
    118,
    148,
    202,
    203,
    204,
    213,
    214,
    215,
    216,
    217,
    218,
    219,
    220,
    230,
    232,
    233,
    234,
    236,
    271,
    11,
    229,
    231,
    235,
}
for i, f in FIX.items():
    for k, v in f.items():
        P[i][k] = v
R = []
for i, q in enumerate(P):
    if i in DROP:
        continue
    w = 1 if i in WIDE else 0
    n = q[N]
    n = re.sub(
        r"\s*\((?:from title[^)]*|inferred[^)]*|per [^)]*|bird thread overlap|abstract not seen|details not read|content not read|title/context[^)]*)\)",
        "",
        n,
    )
    n = re.sub(r"\s*\((?:title|details[^)]*|check[^)]*)\)", "", n)
    n = re.sub(r";?\s*(?:article type not checked|findings not read|park extirpation|title middle.*)$", "", n).strip(
        " ;"
    )
    if w:
        n = "A wider study. We have not confirmed that it used Yosemite sites"
    a = re.sub(r"\s*\([^)]*(?:not|full)[^)]*\)", "", q[A]).strip(" ;")
    j = re.sub(
        r"\s*\((?:from memory|journal from memory|volume/article[^)]*|not journal|NOT a journal[^)]*|not a journal[^)]*|Springer[^)]*|20\d\d|journal not shown[^)]*)\)",
        "",
        q[J],
    ).strip()
    R.append([q[0], a, q[Y], q[T], j, q[U].split(";")[0].strip() if " " in q[U] else q[U], n, w, i])
# one row for each study: the fullest list of authors, then a DOI, then the longest journal reference
key = lambda q: re.sub(r"[^a-z]", "", q[3].lower())[:60]
best = {}
for q in R:
    s = (
        0 if re.search(r"not (retrieved|shown|seen|confirmed)|^\(", q[1]) else 1,
        1 - q[7],
        "doi.org" in q[5],
        len(q[1]),
        len(q[4]),
    )
    k = key(q)
    for h, (t, b) in list(best.items()):
        if q[5] and q[5].lower() == b[5].lower() and h != k:
            k = h
    if k not in best or s > best[k][0]:
        best[k] = (s, q)
O = sorted((b for _, b in best.values()), key=lambda q: q[8])
bad = [
    q
    for q in O
    if re.search(
        r"not retrieved|not confirmed\)|unknown|UNVERIFIED|LEAD|from title|inferred|\[|this session|thread|not read|not checked|not shown|not seen|probably|likely",
        " ".join(q[1:5] + [q[6]]),
        re.I,
    )
    and "3356/0892" not in q[5]
]
for q in bad:
    print("CHECK", q)
json.dump([q[:8] for q in O], open(D + "d_papers.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(
    len(P),
    "rows in,",
    len(O),
    "out,",
    sum(q[7] for q in O),
    "about the wider region; years",
    min(q[2] for q in O if q[2].isdigit()),
    max(q[2] for q in O if q[2].isdigit()),
)
