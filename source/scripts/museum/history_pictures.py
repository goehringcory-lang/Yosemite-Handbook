"""Historic pictures for the history pages and the timeline -> data/d_hist.json

usage: python3 -I history_pictures.py WORK_FOLDER ../../data/d_hist.json

Two open collections serve the files:
  Biodiversity Heritage Library (page scans of books and journals printed before 1931, public domain in the USA)
  Smithsonian Open Access (CC0)
Files are fetched once and kept in WORK_FOLDER. Each picture is cut out of its page, turned the right way up,
made smaller and stored as WebP inside the JSON file, with title, maker, date, holder and link.

Table: key: (file, page box, turn, long side, title, maker, date)
  page box: left, top, right, bottom as parts of the page; turn: degrees, clockwise
"""
import base64
import io
import json
import os
import subprocess
import sys

from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = None
BHL = "https://bhl-open-data.s3.amazonaws.com/images/{0}/{0}_{1:04d}.jp2"
SI = "https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/{}/{}.jpg"

# printed sources: barcode, how the credit names it
BOOKS = {
    "b5": ("sierraclubbu519041905sier", "Sierra Club Bulletin, volume 5"),
    "b6": ("sierraclubbu619071908sier", "Sierra Club Bulletin, volume 6"),
    "b7": ("sierraclubbu719091910sier", "Sierra Club Bulletin, volume 7"),
    "b8": ("sierraclubbu819111912sier", "Sierra Club Bulletin, volume 8"),
    "b9": ("sierraclubbu919131915sier", "Sierra Club Bulletin, volume 9"),
    "b10": ("sierraclubb1019161919sier", "Sierra Club Bulletin, volume 10"),
    "b11": ("sierraclubb1119201922sier", "Sierra Club Bulletin, volume 11"),
    "summer": ("myfirstsummerins00muir", "My First Summer in the Sierra, 1911"),
    "clark": ("bigtreesofcalifo01clar", "The Big Trees of California, 1907"),
    "leitch": ("mariposagroveofb00leit", "Mariposa Grove of Big Trees, 1910"),
    "ranger": ("ohrangerbookabou00albrrich", "Oh, Ranger!, 1928"),
}
PRINTED = {
    # Hetch Hetchy before the dam
    "hh_yosemite": ("b7:101", (0.075, 0.088, 0.888, 0.842), -90, 1100, "Hetch Hetchy, “the Tuolumne Yosemite”", "Joseph N. LeConte", "1908"),
    "hh_wall": ("b7:105", (0.076, 0.092, 0.886, 0.84), -90, 1000, "Hetch Hetchy Valley before the dam", "Joseph N. LeConte", "1908"),
    "hh_meadow": ("b7:109", (0.055, 0.092, 0.846, 0.826), 0, 940, "The meadow of Hetch Hetchy", "Joseph N. LeConte", "1908"),
    "hh_river": ("b7:110", (0.107, 0.094, 0.932, 0.834), 0, 940, "The Tuolumne River in Hetch Hetchy", "Joseph N. LeConte", "1908"),
    "hh_falls": ("b7:223", (0.1, 0.118, 0.862, 0.797), -90, 1000, "Tueeulala and Wapama Falls, Hetch Hetchy", "Herbert W. Gleason", "about 1909"),
    "hh_floor": ("b7:283", (0.081, 0.098, 0.864, 0.887), -90, 1000, "Hetch Hetchy Valley", "J. F. Kinman", "about 1910"),
    "hh_garden": ("b7:375", (0.107, 0.098, 0.92, 0.825), -90, 1000, "The floor of Hetch Hetchy Valley", "Herbert W. Gleason", "about 1909"),
    "hh_kolana": ("b7:379", (0.07, 0.08, 0.88, 0.857), 0, 940, "Kolana Rock, Hetch Hetchy", "Herbert W. Gleason", "about 1909"),
    "hh_park": ("b6:351", (0.119, 0.069, 0.49, 0.884), -90, 1050, "“The flowery park-like floor of Hetch-Hetchy”", "Edward T. Parsons", "1907"),
    # John Muir
    "m_signed": ("b10:20", (0.157, 0.131, 0.921, 0.758), 0, 860, "John Muir", "William E. Dassonville", "about 1912"),
    "m_camp": ("b10:26", (0.117, 0.086, 0.902, 0.871), 0, 960, "John Muir in camp, Kern Canyon", "Walter L. Huber", "1908"),
    "m_hands": ("b10:31", (0.066, 0.081, 0.858, 0.769), 0, 860, "John Muir", "William E. Dassonville", "about 1912"),
    "m_home": ("b10:62", (0.106, 0.129, 0.879, 0.822), 90, 1050, "John Muir at home with Sierra Club friends", "Herbert W. Gleason", "September 1913"),
    # John Muir's own drawings of 1869
    "s_bend": ("summer:34", (0.0437, 0.3656, 0.8099, 0.5578), 0, 820, "Horseshoe Bend, Merced River", "John Muir", "1869"),
    "s_forest": ("summer:38", (0.0418, 0.292, 0.8099, 0.5989), 0, 820, "The edge of the main forest belt", "John Muir", "1869"),
    "s_camp": ("summer:61", (0.0437, 0.3411, 0.8099, 0.5833), 0, 820, "Camp on the North Fork of the Merced", "John Muir", "1869"),
    "s_oak": ("summer:73", (0.1369, 0.34, 0.9068, 0.6178), 0, 820, "Mountain live oak, eight feet thick", "John Muir", "1869"),
    "s_sugar": ("summer:90", (0.22, 0.183, 0.62, 0.703), 0, 760, "Sugar pine", "John Muir", "1869"),
    "s_squirrel": ("summer:119", (0.297, 0.296, 0.8, 0.617), 0, 640, "“Douglas squirrel observing brother man”", "John Muir", "1869"),
    "s_hopper": ("summer:222", (0.255, 0.288, 0.866, 0.674), 0, 640, "The path of a dancing grasshopper over North Dome", "John Muir", "1869"),
    "s_fir": ("summer:227", (0.189, 0.193, 0.682, 0.674), 0, 700, "A silver fir", "John Muir", "1869"),
    "s_creek": ("summer:237", (0.1901, 0.1744, 0.6673, 0.6822), 0, 760, "Dome Creek on its way to Yosemite", "John Muir", "1869"),
    "s_junipers": ("summer:263", (0.046, 0.283, 0.824, 0.6178), 0, 820, "Junipers in Tenaya Canyon", "John Muir", "1869"),
    "s_tenaya": ("summer:305", (0.019, 0.292, 0.7947, 0.5911), 0, 820, "Tenaya Lake and Cathedral Peak", "John Muir", "1869"),
    "s_hoffman": ("summer:307", (0.0133, 0.286, 0.7966, 0.5811), 0, 820, "A canyon on the north side of the Hoffman Range", "John Muir", "1869"),
    "s_meadow": ("summer:319", (0.107, 0.267, 0.944, 0.577), 0, 820, "A glacier meadow at 9,500 feet", "John Muir", "1869"),
    "s_mono": ("summer:351", (0.177, 0.302, 0.966, 0.5489), 0, 820, "Mono Lake and its volcanic cones", "John Muir", "1869"),
    "s_ritter": ("summer:371", (0.0456, 0.286, 0.8137, 0.61), 0, 820, "A snow basin high on Mount Ritter", "John Muir", "1869"),
    "s_cathedral": ("summer:383", (0.0457, 0.31, 0.822, 0.5867), 0, 820, "The front of Cathedral Peak", "John Muir", "1869"),
    "s_tuolumne": ("summer:388", (0.1673, 0.1844, 0.9411, 0.7033), 0, 820, "The upper Tuolumne Valley", "John Muir", "1869"),
    # the Sierra Club
    "c_walk": ("b5:207", (0.02, 0.05, 0.955, 0.426), 0, 1050, "The Sierra Club’s first local walk", "Antoine Schmitt", "1904"),
    "c_lodge": ("b5:119", (0.04, 0.05, 0.92, 0.449), 0, 1000, "LeConte Memorial Lodge, Yosemite Valley", "Hallett-Taylor Company", "1904"),
    "c_inside": ("b5:119", (0.043, 0.5275, 0.926, 0.931), 0, 1000, "Inside LeConte Memorial Lodge", "Hallett-Taylor Company", "1904"),
    "c_leconte": ("b6:60", (0.156, 0.2, 0.841, 0.762), 0, 760, "Memorial tablet for Joseph LeConte, by Douglas Tilden", "T. D’Estrella", "about 1907"),
    "c_bulletin": ("b6:303", (0, 0, 1, 1), 0, 900, "Cover of the Sierra Club’s special Yosemite number", "Sierra Club", "January 1908"),
    "c_gorge": ("b6:348", (0.079, 0.083, 0.871, 0.824), 0, 940, "Muir Gorge, in the canyon of the Tuolumne", "F. M. Fultz", "1908"),
    "c_camp": ("b8:199", (0.099, 0.127, 0.944, 0.885), -90, 1000, "The Merced River at the Sierra Club camp", "Pillsbury Picture Company", "1911"),
    "c_parsons": ("b9:336", (0.167, 0.128, 0.927, 0.835), 0, 760, "Edward T. Parsons of the Sierra Club", "Unknown", "before 1914"),
    "c_plodge": ("b10:118", (0.182, 0.44, 0.944, 0.776), 0, 1000, "Parsons Memorial Lodge, Tuolumne Meadows", "Tracy I. Storer", "about 1916"),
    # places, people and roads
    "r_clark": ("clark:8", (0.177, 0.15, 0.865, 0.815), 0, 900, "Galen Clark, first guardian of the Yosemite Grant", "Putnam and Valentine", "before 1907"),
    "r_monarch": ("clark:77", (0.11, 0.123, 0.812, 0.892), -90, 1000, "A stage and its team on the Fallen Monarch", "George Fiske", "before 1907"),
    "r_wawona": ("clark:87", (0.114, 0.061, 0.821, 0.829), 0, 940, "A stage in the Wawona Tree", "Julius T. Boysen", "before 1907"),
    "r_merced": ("clark:49", (0.071, 0.146, 0.816, 0.89), 0, 940, "A stage in the Merced Grove", "Hallett-Taylor Company", "before 1907"),
    "r_dead": ("clark:105", (0.157, 0.102, 0.868, 0.869), -90, 1000, "The Dead Giant, Tuolumne Grove", "Julius T. Boysen", "before 1907"),
    "r_tunnel": ("leitch:6", (0.218, 0.101, 0.891, 0.789), 0, 940, "Riders in the Wawona Tree", "Unknown", "before 1910"),
    "r_grove": ("leitch:14", (0.217, 0.098, 0.888, 0.784), 0, 940, "A stage on the Mariposa Grove road", "Southern Pacific Company", "before 1910"),
    "r_hotel": ("leitch:31", (0.103, 0.104, 0.779, 0.797), 90, 1050, "The Wawona Hotel", "Southern Pacific Company", "before 1910"),
    "r_winter": ("b8:409", (0.147, 0.156, 0.867, 0.84), 0, 940, "Yosemite Falls in winter", "Pillsbury Picture Company", "about 1912"),
    # the National Park Service
    "p_albright": ("ranger:20", (0.097, 0.075, 0.928, 0.858), 0, 940, "Horace M. Albright", "Unknown", "before 1928"),
    "p_cabin": ("ranger:19", (0.077, 0.078, 0.903, 0.443), 0, 1000, "“A national park ranger cabin”", "Unknown", "before 1928"),
    "p_patrol": ("ranger:19", (0.076, 0.491, 0.901, 0.86), 0, 1000, "“A national park ranger riding patrol”", "Unknown", "before 1928"),
    "p_bears": ("ranger:55", (0.074, 0.075, 0.896, 0.44), 0, 1000, "“Bears raiding a garbage can in Yosemite”", "Unknown", "before 1928"),
    "p_car": ("ranger:130", (0.109, 0.073, 0.938, 0.858), 0, 940, "The road through the Wawona Tree", "George E. Stone", "before 1928"),
    "p_guide": ("b11:237", (0.104, 0.126, 0.856, 0.774), -90, 1050, "“A nature-guide excursion in Yosemite”", "Pillsbury", "about 1921"),
    "p_cables": ("b11:139", (0.096, 0.103, 0.846, 0.783), 0, 940, "The new cable stairway up Half Dome", "Sierra Club Bulletin", "about 1920"),
    "p_adams": ("b11:355", (0.125, 0.136, 0.868, 0.774), -90, 1050, "The Lyell Fork of the Merced River", "Ansel E. Adams", "before 1922"),
}
MUSEUM = {
    # key: (unit, file, box, turn, long side, title, maker, date, holder, link)
    "lincoln": ("npg", "NPG-NPG_83_142Lincoln-000003", (0.14, 0.06, 0.9, 0.85), 700, "Abraham Lincoln", "Anthony Berger, Brady studio", "February 9, 1864", "NPG.83.142"),
    "greeley": ("npg", "NPG-8500212C_2", (0, 0.02, 1, 0.98), 640, "Horace Greeley, newspaper editor", "Napoleon Sarony", "1869", "NPG.85.106"),
    "starrking": ("npg", "NPG-NPG_2011_110King_int", (0.12, 0.07, 0.89, 0.86), 640, "Thomas Starr King, preacher", "James Wallace Black", "about 1860", "NPG.2011.110"),
    "fremont": ("npg", "NPG-S-NPG_85_274", (0.06, 0.03, 0.96, 0.93), 640, "Jessie Benton Frémont, writer", "Meade Brothers studio", "about 1861", "S_NPG.85.274"),
    "survey": ("npg", "NPG-NPG_92_61_ext", (0.13, 0.09, 0.93, 0.89), 900, "The California survey party: James Gardiner, Richard Cotter, William Brewer and Clarence King", "Silas Selleck", "1864", "NPG.92.61"),
    "emerson": ("npg", "NPG-NPG_79_21Emerson-000002", (0.08, 0.035, 0.93, 0.885), 640, "Ralph Waldo Emerson", "George Kendall Warren", "about 1870", "NPG.79.21"),
    "bierstadt": ("npg", "NPG-NPG_76_106Bierdstadt", (0.09, 0.045, 0.93, 0.83), 640, "Albert Bierstadt, painter", "Napoleon Sarony", "about 1870", "NPG.76.106"),
    "harrison": ("npg", "NPG-NPG_77_179Harrison-000001", None, 700, "Benjamin Harrison", "Joseph Gray Kitchell", "1897", "NPG.77.179"),
    "roosevelt": ("npg", "NPG-NPG_81_169Roosevelt-000001", None, 760, "Theodore Roosevelt", "Peter A. Juley", "1903", "NPG.81.169"),
    "party": ("npg", "NPG-NPG_80_82_inex", (0.062, 0.085, 0.94, 0.9), 1500, "President Roosevelt and his party at the Grizzly Giant, left half of a card for a stereo viewer", "Underwood and Underwood", "1903", "NPG.80.82"),
    "pinchot": ("npg", "NPG-S_NPG_2002_378Pinchot-000003", (0.18, 0.075, 0.82, 0.9), 700, "Gifford Pinchot, chief of the Forest Service", "Pirie MacDonald", "1909", "S_NPG.2002.378"),
    "taft": ("npg", "NPG-S-NPG_84_287", (0.2, 0.125, 0.8, 0.76), 640, "William Howard Taft", "Harris and Ewing studio", "1908", "S_NPG.84.287"),
    "wilson": ("npg", "NPG-8400598C_1", (0.11, 0.095, 0.885, 0.83), 700, "Woodrow Wilson", "Harris and Ewing studio", "about 1912", "NPG.84.256"),
    "lane": ("npg", "NPG-S_NPG_66_72_ext", None, 860, "Franklin K. Lane, Secretary of the Interior", "Ossip Perelma", "1918", "S_NPG.66.72"),
    "burroughs": ("npg", "NPG-NPG_2013_62-000002", None, 900, "John Burroughs and John Muir at the Grand Canyon", "Carl E. Moon", "1909", "NPG.2013.62"),
    "stamp34": ("npm", "NPM-0_242263_15919", (0.105, 0.04, 0.3, 0.2), 700, "One-cent Yosemite stamps", "Bureau of Engraving and Printing", "1934", "0.242263.15919"),
    "stamp64": ("npm", "NPM-2009_2019_15", (0.103, 0.17, 0.236, 0.329), 700, "Five-cent John Muir stamps", "Bureau of Engraving and Printing", "1964", "2009.2019.15"),
    "w_valley": ("chsdm", "CHSDM-1C7012CBABD12-000001", (0.035, 0.045, 0.962, 0.955), 1200, "Up the Valley", "Carleton Watkins", "1861–66", "156106"),
    "w_capitan": ("chsdm", "CHSDM-4510A4F2CF142-000001", (0.028, 0.03, 0.968, 0.935), 1100, "El Capitan", "Carleton Watkins", "1861–66", "156130"),
    "w_rocks": ("chsdm", "CHSDM-195036E2BC012-000001", (0.033, 0.03, 0.965, 0.955), 1200, "Cathedral Rocks", "Carleton Watkins", "1861–66", "156133"),
    "w_halfdome": ("chsdm", "CHSDM-CHP4416", (0.012, 0.012, 0.985, 0.975), 1100, "Half Dome", "Carleton Watkins", "1861–66", "156131"),
    "w_hotel": ("chsdm", "CHSDM-CHP4575", (0.02, 0.012, 0.978, 0.98), 1000, "Hutchings’ hotel below Sentinel Rock", "Carleton Watkins", "1861–66", "156125"),
    "w_falls": ("chsdm", "CHSDM-CHP4615", (0.015, 0.015, 0.98, 0.975), 1100, "Yosemite Falls from the Upper House", "Carleton Watkins", "1861–66", "156120"),
    "w_giant": ("chsdm", "CHSDM-BD66E0763AF42-000001", (0.055, 0.04, 0.93, 0.95), 1050, "The Grizzly Giant, Mariposa Grove", "Carleton Watkins", "before April 1864", "156126"),
    "w_nevada": ("chsdm", "CHSDM-8BC4E97E03CC2-000001", (0.045, 0.035, 0.962, 0.955), 1100, "Nevada Fall", "Carleton Watkins", "1861–66", "156112"),
    "w_mirror": ("chsdm", "CHSDM-5E7614C9378B2-000001", (0.045, 0.05, 0.955, 0.945), 1000, "Mirror Lake, “Lake Ah-Wi-Yah”", "Carleton Watkins", "1861", "156122"),
    "moran": ("chsdm", "CHSDM-21748_02-000004", (0.035, 0.03, 0.965, 0.975), 840, "Half Dome", "Thomas Moran", "1873", "21748"),
}
HOLDER = {
    "npg": ("National Portrait Gallery, Smithsonian", "https://npg.si.edu/object/npg_{}"),
    "npm": ("National Postal Museum, Smithsonian", "https://postalmuseum.si.edu/object/npm_{}"),
    "chsdm": ("Cooper Hewitt, Smithsonian Design Museum", "https://collection.cooperhewitt.org/objects/{}/"),
}


def fetch(url, path):
    if not os.path.exists(path):
        subprocess.run(["curl", "-sSf", "-m", "120", "-o", path, url], check=True)
    return path


def page(folder, book, number):
    """A page of a book. The scans are JPEG 2000; a JPEG copy is kept because it opens much faster."""
    name = f"{BOOKS[book][0]}_{number:04d}"
    copy = os.path.join(folder, name + ".jpg")
    if not os.path.exists(copy):
        raw = fetch(BHL.format(BOOKS[book][0], number), os.path.join(folder, name + ".jp2"))
        Image.open(raw).convert("RGB").save(copy, quality=92)
        os.remove(raw)
    return Image.open(copy)


def cut(im, box):
    w, h = im.size
    return im.crop((int(w * box[0]), int(h * box[1]), int(w * box[2]), int(h * box[3]))) if box else im


def warm(im):
    """Old print on yellowed paper: gray, a little more contrast, then one warm tone for all of them."""
    gray = ImageOps.autocontrast(im.convert("L"), cutoff=(0.4, 0.8))
    return ImageOps.colorize(gray, (26, 22, 19), (252, 246, 234))


def store(im, side, quality):
    im.thumbnail((side, side), Image.LANCZOS)
    out = io.BytesIO()
    im.save(out, "WEBP", quality=quality, method=6)
    return {"u": "data:image/webp;base64," + base64.b64encode(out.getvalue()).decode(), "w": im.width, "h": im.height}


def main(folder, target, only=None):
    os.makedirs(folder, exist_ok=True)
    made = {}
    for key, (where, box, turn, side, title, maker, date) in PRINTED.items():
        if only and key not in only:
            continue
        book, number = where.split(":")
        im = cut(page(folder, book, int(number)), box)
        if turn:
            im = im.rotate(-turn, expand=True)
        cover = key == "c_bulletin"
        picture = store(im.convert("RGB") if cover else warm(im), side, 56 if cover else 50)
        code, name = BOOKS[book]
        made[key] = picture | {
            "t": title,
            "a": maker,
            "d": date,
            "s": f"{name}, Biodiversity Heritage Library",
            "l": f"https://archive.org/details/{code}",
        }
    for key, (unit, name, box, side, title, maker, date, number) in MUSEUM.items():
        if only and key not in only:
            continue
        im = Image.open(fetch(SI.format(unit, name), os.path.join(folder, name + ".jpg"))).convert("RGB")
        picture = store(cut(im, box), side, 58)
        holder, link = HOLDER[unit]
        made[key] = picture | {"t": title, "a": maker, "d": date, "s": holder, "l": link.format(number)}
    with open(target, "w") as f:
        json.dump(made, f, separators=(",", ":"), ensure_ascii=False)
    for key, p in made.items():
        print(f"{key:12} {p['w']}x{p['h']} {len(p['u']) // 1366} KB")
    print(len(made), "pictures,", round(sum(len(p["u"]) for p in made.values()) / 1e6, 1), "MB")


if __name__ == "__main__":
    main(*sys.argv[1:3], only=sys.argv[3:] or None)
