# The Yosemite Handbook

The science and stories of the park, for the people who share it.

A reference on Yosemite National Park for rangers, naturalists and educators: geology and climate, living things, key species, giant sequoias, the night sky, cultural history and ideas for programs. It is a single web page in one file, and it works without the internet.

## Open it

Online: **https://goehringcory-lang.github.io/Yosemite-Handbook/**

To use it without the internet:

1. Open [The_Yosemite_Handbook.html](The_Yosemite_Handbook.html) and use **Download raw file**. It is about 55 MB. GitHub cannot show a file this large on its own page.
2. Open the downloaded file in a browser.

## This is a draft

- No subject specialist has reviewed it, and no tribal partner has reviewed the pages on Native history.
- Findings marked "preliminary" or "not published" are this project's own calculations. Check them before repeating them.
- Numbers that change, such as road rules, falcon counts and bear incidents, need checking again each spring.

## What is here

| Path | What it holds |
|---|---|
| `The_Yosemite_Handbook.html` | The current build |
| `docs/` | The website version: the same handbook with its pictures in separate files, so that it opens faster |
| `source/` | The code, data, fonts, scripts and tests behind it. Start with [source/README.md](source/README.md) |
| `sections/` | Work on single sections, with notes on how each part goes in |
| `research/` | Research notes behind the species pages and the section introductions |

Notes in `sections/` and `research/` use the folder names of the working project: `working_files_v3` and `next_version/source` there are `source/` here.

## Build it

Needs Node 18 or newer and Python 3.9 or newer.

```
cd source/app
npm install
python3 assemble.py ../../The_Yosemite_Handbook.html
python3 ../../tools/make_website.py
```

The last line makes the website in `docs/` from the new file.

## How changes get here

Every change comes as a pull request. The website is published from `main`, so it changes when a pull request is merged.

## What is deliberately left out

The handbook is built not to show where sensitive species live or nest, or where village and archaeological sites are. Please keep it that way. The rules are in [source/README.md](source/README.md).

## Credits and reuse

Sources are linked beside each fact, and photo credits stand beside each picture. Data, photos and typefaces keep their own licenses, which the About page inside the handbook lists. They include OpenStreetMap data (Open Database License), the HYG star catalog (CC BY-SA 4.0) and records shared through GBIF, many of them licensed for noncommercial use. Cliff Stone's photograph of the Firefall is under CC BY-ND 2.0: share it only unchanged, with its credit (`source/scripts/firefall/photo/`). The two typefaces are under the SIL Open Font License (`source/fonts/`). No license has been chosen for the text and code.
