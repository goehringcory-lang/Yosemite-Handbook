# Data inventory for the Yosemite learning tool

Checked 2026-12-22. "Opened" means I read the file and confirmed its dates and counts. "Earlier work" means another thread in this project read it and I am relying on its notes. Paths starting with `data_` are in the local research library (not in this repository) unless marked (shared folder).

## Can be shown changing through time

| Subject | What it holds | Years | Checked | Watch for |
|---|---|---|---|---|
| Merced River at Happy Isles | Daily flow | 1915 to Dec 2026 | Opened | Recent days are provisional |
| Merced water temperature, Happy Isles | Daily max and min | 1965 to 2022 | Opened | Long gap (1993 to 2012, earlier work) |
| Tuolumne River near Hetch Hetchy | Daily flow | 1910 to Dec 2026 | Opened | Gauge 11276500; dam-regulated, so not a natural signal |
| Snow sensors | Daily snow water content. Tuolumne Meadows from 1979, Dana Meadows from 1980, Gin Flat from 1981 | To Dec 2026 | Opened 3 of 23 | Raw sensor errors need cleaning |
| Weather, Yosemite Valley | Daily high, low, rain, snow | 1905 to Nov 2026 | Opened | Missing days; station changes |
| Weather, Hetch Hetchy | Same | 1910 to Oct 2026 | Opened | Same |
| Fire perimeters | 2,175 mapped fires: wildfire, prescribed and managed | 1930 to 2025 | Opened | Date errors in some older records |
| Rockfall | 1,759 events with place, size and trigger | 1857 to 2025 | Opened | Early years record only what people noticed |
| Visitors | Monthly park totals and traffic | 1979 to 2025 | Opened | Annual totals before 1979 need another source |
| Songbird point counts | 1,226 points, about 4,830 visits | 2011 to 2024 | Earlier work | No Yosemite counts in 2015 or 2020 |
| Breeding Bird Survey | 8 routes around the park | 1997 to 2025 | Earlier work | Roadside only |
| Forest plots (USGS) | 5 Yosemite plots, every tree tracked | 1991 to 2019, 5 or 6 censuses each | Opened | Only 5 places |
| Air quality | Daily ozone; fine particles (smoke) | Ozone 1981 to 2025, particles 1988 to 2025 | File list only | Which years cover Yosemite's own monitors not checked |

## Then and now, but not a continuous record

| Subject | What it holds | Checked |
|---|---|---|
| Grinnell and Storer animals | 1914 to 1920 ranges and quotes (full text in the shared folder), with the modern resurvey report | Earlier work |
| Vegetation maps | 1937 and 1997 | Earlier work. The two used different methods, so a difference is not always a change |
| Tioga glacial extent | One outline of ice-age ice | Opened |
| Glacier retreat | NPS: Lyell and Maclure lost 67 to 78% of their combined area, 1883 to 2017. Web page only, no outlines in hand | Opened page |

## Best as a place or species layer

| Subject | What it holds | Checked |
|---|---|---|
| Plant records (GBIF) | 83,069 records, 2,205 species, 11,168 from before 1940 | Opened |
| Mammal records (GBIF) | 19,048 records, 102 species, 2,045 from before 1940 | Opened |
| Bird records (GBIF, mostly eBird) | 447,073 records; download finished Dec 9 | Opened summary file |
| Insects, fungi, mosses, amphibians, reptiles, fish | About 46,000 records together | Earlier work |
| Wetlands, sugar pine, sequoia groves, owl prey, alien plants | Survey sites | Earlier work |
| Terrain, rivers, trails, place names, geology, soils | Full park | Files present |
| Historic books and Nature Notes | 513 Nature Notes files and 935 library files in the shared folder | Counted, not read |

Warning on GBIF records: they show where people looked, not how many animals there are. Records since 2000 dominate because of phone apps. About 4 in 10 plant records and nearly half of mammal records have a location that is missing an error estimate or is off by more than 1 km. They should not be drawn as a trend.

## Outside sources

- **Direct download from the cloud is still blocked** for NPS DataStore, GBIF, USGS water, CDEC, ScienceBase and the Internet Archive (tested today). New files from those must come through a local computer.
- **Reachable today:** Sentinel-2 satellite images on AWS (August scenes found for 2017, 2021 and 2025), NOAA daily weather on AWS, and AWS terrain tiles. The satellite images could show real before-and-after views of recent fires and snow.

## Missing or restricted

- Yellow-legged frog and fisher surveys: restricted, need a request to the owner.
- Burn severity maps for each fire: not downloaded. Without them the tool can show where fire went, not how hard it burned.
- Glacier outlines by year: not in hand.
- Songbird banding after 2014: needs a request.

## Rules to carry over from earlier maps

- Owl prey sites, sugar pine plots and wetland plots stay blurred in the data itself, not only on screen.
- Owls, other raptors, Willow Flycatcher and Black Swift stay out of species finders.
- Many GBIF records (69,341 of the plant records, 8,049 of the mammal records) are licensed for non-commercial use with credit. That matters if the tool is ever sold or used in a paid program.
