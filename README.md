# The Yosemite Handbook

The science and stories of the park, for the people who share it.

A reference on Yosemite National Park for rangers, naturalists and educators: geology and climate, living things, key species, the night sky, cultural history and ideas for programs. It is a single web page in one file, and it works without the internet.

## Open it

1. Open [The_Yosemite_Handbook.html](The_Yosemite_Handbook.html) and use **Download raw file**. It is about 40 MB.
2. Open the downloaded file in a browser.

GitHub cannot show a file this large on its own page.

## This is a draft

- No subject specialist has reviewed it, and no tribal partner has reviewed the pages on Native history.
- Findings marked "preliminary" or "not published" are this project's own calculations. Check them before repeating them.
- Numbers that change, such as road rules, falcon counts and bear incidents, need checking again each spring.

## What is here

| Path | What it holds |
|---|---|
| `The_Yosemite_Handbook.html` | The current build |
| `source/` | The code, data, fonts, scripts and tests behind it. Start with [source/README.md](source/README.md) |
| `sections/` | Newer work on single sections, with notes on how each part goes in |
| `research/` | Research notes behind the species pages and the section introductions |

Notes in `sections/` and `research/` use the folder names of the working project: `working_files_v3` there is `source/` here.

## Build it

**For now the source is a step behind the built file.** The latest changes are in the HTML and not yet in `source/`, so building it again would undo them.

Needs Node 18 or newer and Python 3.9 or newer.

```
cd source/app
npm install
python3 assemble.py ../../The_Yosemite_Handbook.html
```

## What is deliberately left out

The handbook is built not to show where sensitive species live or nest, or where village and archaeological sites are. Please keep it that way. The rules are in [source/README.md](source/README.md).

## Credits and reuse

Sources are linked beside each fact, and photo credits stand beside each picture. Data, photos and typefaces keep their own licenses, which the About page inside the handbook lists. They include OpenStreetMap data (Open Database License), the HYG star catalog (CC BY-SA 4.0) and records shared through GBIF, many of them licensed for noncommercial use. The two typefaces are under the SIL Open Font License (`source/fonts/`). No license has been chosen for the text and code.
