"""Make the website in docs/ from The_Yosemite_Handbook.html.

Usage:  python3 tools/make_website.py

The handbook is one file of about 50 MB, because it has to work without the internet. A website should not send all of
that before the first page opens. So this takes the pictures out of the file and saves them in docs/pictures/, and the
browser fetches each one when a page needs it. The pictures keep their exact bytes.

Besides the pictures only the lines in CHANGES differ. The script checks that: it undoes both, and stops if the result
is not the handbook byte for byte.

GitHub Pages publishes the docs/ folder of the main branch.
"""

import base64
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HANDBOOK = ROOT / "The_Yosemite_Handbook.html"
SITE = ROOT / "docs"

# What the web page says differently: (words in the handbook, words on the website). Each has to occur exactly once.
CHANGES = [
    # The handbook is a draft, so search engines are asked not to list the website. Take this out to let them.
    ('<meta charset="utf-8" />', '<meta charset="utf-8" />\n    <meta name="robots" content="noindex" />'),
    (
        "It works without the internet.",
        "This website needs the internet. A copy in one file works without it: you can download it from "
        "github.com/goehringcory-lang/Yosemite-Handbook.",
    ),
    ("Please tell the person who gave you this file.", "Please tell the person who gave you this address."),
]

ENDING = {"webp": "webp", "jpeg": "jpg", "png": "png"}
INSIDE = re.compile(r"data:image/(webp|jpeg|png);base64,([A-Za-z0-9+/]{1000,}={0,2})")
OUTSIDE = re.compile(r"pictures/[0-9a-f]{16}\.(?:webp|jpg|png)")


def main():
    handbook = HANDBOOK.read_bytes().decode()
    if OUTSIDE.search(handbook):
        sys.exit("The handbook already names a file in pictures/. Rename the folder in this script.")

    pictures = {}  # name of the file: its bytes
    inline = {}  # name of the file: the same picture as it stands in the handbook

    def take_out(match):
        data = base64.b64decode(match[2], validate=True)
        name = f"pictures/{hashlib.sha256(data).hexdigest()[:16]}.{ENDING[match[1]]}"
        pictures[name] = data
        inline[name] = match[0]
        return name

    page = INSIDE.sub(take_out, handbook)
    for old, new in CHANGES:
        if page.count(old) != 1:
            sys.exit(f"Found {page.count(old)} times instead of once, so CHANGES needs a look: {old}")
        page = page.replace(old, new)

    (SITE / "pictures").mkdir(parents=True, exist_ok=True)
    (SITE / ".nojekyll").touch()  # tells GitHub to publish the files as they are
    (SITE / "index.html").write_bytes(page.encode())
    for name, data in pictures.items():
        if not (SITE / name).exists():
            (SITE / name).write_bytes(data)
    for file in (SITE / "pictures").iterdir():
        if f"pictures/{file.name}" not in pictures:
            file.unlink()

    # Read everything back from the disk and turn it into the handbook again.
    again = (SITE / "index.html").read_bytes().decode()
    for old, new in CHANGES:
        again = again.replace(new, old)
    for name in pictures:
        if (SITE / name).read_bytes() != pictures[name]:
            sys.exit(f"{name} differs from the picture in the handbook")
    if OUTSIDE.sub(lambda match: inline[match[0]], again) != handbook:
        sys.exit("The website differs from the handbook in more than the pictures and CHANGES.")

    size = sum(map(len, pictures.values()))
    print(f"docs/index.html: {len(page.encode()) / 1e6:.1f} MB. docs/pictures/: {len(pictures)} files, {size / 1e6:.1f} MB.")


if __name__ == "__main__":
    main()
