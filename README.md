# The Yosemite Handbook

The science and stories of Yosemite National Park, for the people who share it.

A reference on Yosemite National Park for rangers, naturalists, and educators covering geology and climate, ecosystems, key species, giant sequoias, the night sky, cultural history, and interpretive program ideas. It ships as a single self-contained HTML file that works offline.

## Open it

Online: **https://goehringcory-lang.github.io/Yosemite-Handbook/**

To use it offline:

1. Download [The_Yosemite_Handbook.html](https://github.com/goehringcory-lang/Yosemite-Handbook/releases/latest/download/The_Yosemite_Handbook.html), the newest version. The file is about 100 MB.
2. Open the downloaded file in a web browser. Only the videos from the National Park Service need an internet connection.

Each version since December 2026 stays on the [download page](https://github.com/goehringcory-lang/Yosemite-Handbook/releases).

## Draft status

- No subject-matter specialist has reviewed this draft, and no Tribal partner has reviewed the pages on Native American history.
- Findings marked "preliminary" or "not published" are this project's own calculations. Verify them before repeating them.
- Figures that change from year to year, such as road regulations, falcon counts, and bear incidents, require verification each spring.

## What is here

| Path | Contents |
|---|---|
| `docs/` | The website build: the same handbook with images, sounds, laser point clouds, and a sharper copy of the film “How Yosemite formed” stored in separate files so it loads faster |
| `source/` | The code, data, fonts, scripts, and tests behind the build. Start with [source/README.md](source/README.md) |
| `sections/` | Work on individual sections, with notes on how each part fits in |
| `research/` | Research notes behind the species pages and section introductions |
| `tools/` | The script that makes the website from the single-file build |
| `.github/workflows/` | What GitHub does with every change: build the single file, compare the website with it, and put the file on the download page |

Notes in `sections/` and `research/` use the folder names of the working project: `working_files_v3` and `next_version/source` there correspond to `source/` here.

## Build it

Requires Node 18 or newer and Python 3.9 or newer.

```
cd source/app
npm install
python3 assemble.py ../../The_Yosemite_Handbook.html
python3 ../../tools/make_website.py
```

The final command builds the website version in `docs/` from the assembled file. Commit `docs/`, but not the single file: Git ignores it, because GitHub builds its own copy from `source/`.

## How changes get here

Every change comes as a pull request. GitHub builds the single file from it, checks that the website in `docs/` holds the same handbook, and attaches the file to the check, so you can open it before you merge.

When a pull request is merged, two things follow within a few minutes:

- The website changes, because it is published from `main`.
- The new single file appears on the [download page](https://github.com/goehringcory-lang/Yosemite-Handbook/releases).

## What is deliberately left out

To protect sensitive resources, this handbook does not publish where sensitive species live or nest, or where Native American village and archaeological sites are located. Keep those exclusions intact; the rules are documented in [source/README.md](source/README.md).

## Credits and reuse

Sources are linked beside each fact, and photo credits appear beside each image. Data, photographs, and typefaces retain their original licenses, listed on the About page inside the handbook. They include OpenStreetMap data (Open Database License), the HYG star catalog (CC BY-SA 4.0), and occurrence records shared through GBIF and iNaturalist, many licensed for noncommercial use. Cliff Stone's photograph of the Firefall is licensed under CC BY-ND 2.0: share it only unchanged and with credit (`source/scripts/firefall/photo/`). Both typefaces use the SIL Open Font License (`source/fonts/`). No license has been chosen for the text and code.
