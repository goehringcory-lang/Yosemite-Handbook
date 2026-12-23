"""Writes data/d_ffphoto.json: the one photograph of the Firefall, byte for byte as it was published.

    python3 scripts/firefall/make_photo.py

Cliff Stone's picture is under CC BY-ND 2.0. It may be shared only unchanged, so this script never opens or saves
the image: it copies the bytes of the file into the data, with the credit that goes beside the picture.
"""
import base64
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PHOTO = ROOT / "scripts/firefall/photo/firefall_1962_Cliff_Stone_CC-BY-ND.jpg"
MD5 = "70b10408217d6ca3763669e61c4870ac"

raw = PHOTO.read_bytes()
assert hashlib.md5(raw).hexdigest() == MD5, "the picture file has been changed"
data = {
    "u": "data:image/jpeg;base64," + base64.b64encode(raw).decode("ascii"),
    "w": 296,
    "h": 500,
    "t": "Firefall - The real one!",
    "a": "Cliff Stone",
    "d": "1962",
    "page": "https://www.flickr.com/photos/85977374@N00/113397525/",
    "lic": "CC BY-ND 2.0",
    "licUrl": "https://creativecommons.org/licenses/by-nd/2.0/",
    "cap": "The Firefall in the summer of 1962. The shutter stayed open for the whole fall, so the embers draw one unbroken line.",
    "alt": "Photograph at dusk: a thin orange line of glowing coals falls down a dark cliff under a blue sky",
}
(ROOT / "data/d_ffphoto.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print("data/d_ffphoto.json written:", len(raw), "bytes of picture")
