"""python pack.py SMALL.webm STILL.webp OUT/d_film.json    the film, its still picture, and its names in one file"""

import base64, json, sys

b = lambda p, t: f"data:{t};base64," + base64.b64encode(open(p, "rb").read()).decode()
n = json.load(open("out/names.json"))
focus = json.load(open("focus.json"))
json.dump(
    dict(
        small=b(sys.argv[1], "video/webm"),
        type='video/webm; codecs="vp9"',
        large=[
            ["films/how_yosemite_formed.webm", 'video/webm; codecs="vp9"'],
            ["films/how_yosemite_formed.mp4", 'video/mp4; codecs="avc1.640028"'],
        ],
        still=b(sys.argv[2], "image/webp"),
        step=n["step"],
        focus=focus,
        names=n["names"],
    ),
    open(sys.argv[3], "w"),
    ensure_ascii=False,
    separators=(",", ":"),
)
import os

print(sys.argv[3], os.path.getsize(sys.argv[3]))
