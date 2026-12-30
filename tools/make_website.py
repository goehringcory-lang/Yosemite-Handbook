"""Make the website in docs/ from The_Yosemite_Handbook.html.

Usage:  python3 tools/make_website.py

Build The_Yosemite_Handbook.html first, with the commands in the README. Git ignores that file.

The handbook is one file of about 100 MB, because it has to work without the internet. A website should not send all of
that before the first page opens. So this takes the pictures, the sounds, the film and the clouds of laser points out of
the file and saves them in folders in docs/, and the browser fetches each one when a page needs it. They keep their exact
bytes. Two files are only in docs/: sharper copies of the film, listed in ONLY_HERE.

Besides these files only the lines in CHANGES and the size beside the download link differ. The script checks that: it
undoes all of it, and stops if the result is not the handbook byte for byte.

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
    ("It works without the internet.", "This website needs the internet. A copy in one file works without it."),
    ("Please tell the person who gave you this file.", "Please tell the person who gave you this address."),
]
DOWNLOAD = "Download the handbook as one file"  # the link on the About page. The website adds how large the file is.

# What is taken out of the handbook: its type there, and the folder and ending of its files on the website.
KINDS = {
    "image/webp": ("pictures", "webp"),
    "image/jpeg": ("pictures", "jpg"),
    "image/png": ("pictures", "png"),
    "audio/mpeg": ("sounds", "mp3"),
    "application/octet-stream": ("points", "bin"),
    "video/webm": ("films", "webm"),
}
# Files that only the website has. It plays these sharper copies of the film "How Yosemite formed": WebM in most browsers,
# MP4 in older versions of Safari. The one-file handbook holds a smaller copy. source/scripts/making/ renders new ones.
ONLY_HERE = {"films/how_yosemite_formed.webm", "films/how_yosemite_formed.mp4"}
FOLDERS = sorted({folder for folder, _ in KINDS.values()})
INSIDE = re.compile(rf"data:({'|'.join(KINDS)});base64,([A-Za-z0-9+/]{{1000,}}={{0,2}})")
OUTSIDE = re.compile("|".join(rf"{folder}/[0-9a-f]{{16}}\.{ending}" for folder, ending in KINDS.values()))


def main():
    if not HANDBOOK.exists():
        sys.exit("The_Yosemite_Handbook.html is missing. Build it first, with the commands in the README.")
    handbook = HANDBOOK.read_bytes().decode()
    changes = [*CHANGES, (DOWNLOAD, f"{DOWNLOAD} ({HANDBOOK.stat().st_size / 1e6:.0f} MB)")]
    if OUTSIDE.search(handbook):
        sys.exit("The handbook already names a file like the ones this script makes. Rename the folders in KINDS.")

    files = {}  # name of the file: its bytes
    inline = {}  # name of the file: the same thing as it stands in the handbook

    def take_out(match):
        folder, ending = KINDS[match[1]]
        data = base64.b64decode(match[2], validate=True)
        name = f"{folder}/{hashlib.sha256(data).hexdigest()[:16]}.{ending}"
        files[name] = data
        inline[name] = match[0]
        return name

    page = INSIDE.sub(take_out, handbook)
    for old, new in changes:
        if page.count(old) != 1:
            sys.exit(f"Found {page.count(old)} times instead of once, so CHANGES needs a look: {old}")
        page = page.replace(old, new)

    for folder in FOLDERS:
        (SITE / folder).mkdir(parents=True, exist_ok=True)
        for file in (SITE / folder).iterdir():
            if f"{folder}/{file.name}" not in {*files, *ONLY_HERE}:
                file.unlink()
    for name in ONLY_HERE:
        if name not in page or not (SITE / name).exists():
            sys.exit(f"docs/{name} is missing, or the handbook does not use it any more.")
    for name, data in files.items():
        if not (SITE / name).exists():
            (SITE / name).write_bytes(data)
    (SITE / ".nojekyll").touch()  # tells GitHub to publish the files as they are
    (SITE / "index.html").write_bytes(page.encode())

    # Read everything back from the disk and turn it into the handbook again.
    again = (SITE / "index.html").read_bytes().decode()
    for old, new in changes:
        again = again.replace(new, old)
    for name in files:
        if (SITE / name).read_bytes() != files[name]:
            sys.exit(f"{name} differs from what is in the handbook")
    if OUTSIDE.sub(lambda match: inline[match[0]], again) != handbook:
        sys.exit("The website differs from the handbook in more than its files and the changes above.")

    print(f"docs/index.html: {len(page.encode()) / 1e6:.1f} MB")
    for folder in FOLDERS:
        sizes = [len(data) for name, data in files.items() if name.startswith(f"{folder}/")]
        print(f"docs/{folder}/: {len(sizes)} files, {sum(sizes) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
