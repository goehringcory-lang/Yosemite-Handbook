"""The 59 place-name stories, with where each one comes from. Writes data/d_names.json."""

import json

P = json.load(open("/root/w/data/d_places.json"))
I = {}
for p in P:
    I.setdefault(p[0], p)
F = "Farquhar, Place Names of the High Sierra (1926)"
R = [
    (
        "Tenaya Lake",
        0,
        "n",
        "In the spring of 1851 soldiers captured Chief Tenaya’s people on this shore. One of them, Lafayette Bunnell, told the chief that the lake would now carry his name. Tenaya pointed to the shining peaks at its head and answered: “It already has a name; we call it Py-we-ack.” Bunnell wrote that the chief’s face fell, as if the honor was “no equivalent for the loss of his territory.”",
        "Bunnell, Discovery of the Yosemite (1880)",
    ),
    (
        "Mirror Lake",
        0,
        "n",
        "Scouts with the 1851 soldiers pointed at the still morning water and said “Look at Wai-ack,” which was explained as “Water Rock.” The English name came from the same moment.",
        "Bunnell 1880, in " + F,
    ),
    (
        "North Dome",
        0,
        "n",
        "Written down in 1851 as To-ko-ya, “The Basket.” Look at its round shape beside the arches below.",
        "Bunnell 1880, in " + F,
    ),
    (
        "Royal Arches",
        0,
        "n",
        "The rock was called Scho-ko-ni, the arched shade that covers a baby’s head on a cradle. A soldier who was a Freemason gave the English name, after a rank in his lodge.",
        "Bunnell 1880, in " + F,
    ),
    (
        "Nevada Fall",
        0,
        "n",
        "Written down as Yo-wy-we, “the twist or squirm of the falling water.” Watch how the fall slides and turns partway down. The English name means snowy.",
        "Bunnell 1880, in " + F,
    ),
    (
        "Vernal Fall",
        0,
        "n",
        "Called Yan-o-pah, “a little cloud,” because the old trail passed straight through its spray. It still does.",
        "Bunnell 1880, in " + F,
    ),
    (
        "El Capitan",
        0,
        "n",
        "C. Hart Merriam wrote the name as To-to-kon oo-lah, from the word for sandhill crane. “El Capitan” was the soldiers’ Spanish version of an earlier spelling, Tote-ack-ah-noo-la.",
        "Merriam 1917 and Bunnell 1880, in " + F,
    ),
    (
        "Lost Arrow",
        0,
        "n",
        "The name is a translation. In 1868 the state survey recorded Ummo for these rocks, meaning “lost arrow.”",
        "Whitney 1868, in " + F,
    ),
    (
        "Hetch Hetchy Reservoir",
        0,
        "n",
        "From a Central Miwok word for a kind of grass or plant with edible seeds that filled the valley. The valley was named for food.",
        "Kroeber 1916, in " + F,
    ),
    (
        "Bridalveil Fall",
        0,
        "n",
        "Early writers recorded Po-ho-no. The English name was claimed in print by a newspaper editor, Warren Baer, in August 1856: “We make bold to call it Bridal Veil.”",
        "Mariposa Democrat 1856, in " + F,
    ),
    (
        "Three Brothers",
        0,
        "n",
        "The English name marks a capture. In May 1851 three sons of Chief Tenaya were taken prisoner at the foot of these cliffs.",
        "Bunnell 1880, in " + F,
    ),
    (
        "Tuolumne Meadows",
        0,
        "n",
        "From the name of a people of the lower river, written Tawalimni. The meaning is not known.",
        "Kroeber, in " + F,
    ),
    (
        "Wawona",
        0,
        "n",
        "Nobody has settled this one. Galen Clark said it meant “Big Tree.” The linguist Alfred Kroeber doubted the word was local at all.",
        "Clark 1904 and Kroeber 1916, in " + F,
    ),
    (
        "White Wolf",
        0,
        "n",
        "Said to be named by a sheepherder who saw a white wolf here. A later account says it honors a Native leader of that name. Two stories, one meadow.",
        F + ", with a later editor’s note",
    ),
    (
        "Benson Lake",
        0,
        "a",
        "Lieutenant Harry Benson rode this country with the cavalry from 1895 and later came back to run the park.",
        F,
    ),
    (
        "Volunteer Peak",
        0,
        "a",
        "This should have been Regulation Peak. In 1895 Lieutenant Benson and a trumpeter named McBride were nailing the park rules to trees. McBride tacked a copy to a tree on this summit and suggested the name. Mapmakers later put it on the wrong mountain, so the true peak got a new name.",
        F,
    ),
    (
        "Regulation Peak",
        0,
        "a",
        "The name landed here by mistake. The tree with the park rules tacked to it stood on the next peak north.",
        F,
    ),
    (
        "Bigelow Peak",
        0,
        "a",
        "Major John Bigelow Jr. of the 9th Cavalry was acting superintendent in 1904. The 9th was one of the Army’s Black regiments, the Buffalo Soldiers. That summer his men built an arboretum near Wawona with what may be the first marked nature trail in a national park.",
        F + "; NPS, Buffalo Soldiers",
    ),
    (
        "Fernandez Pass",
        0,
        "a",
        "First Sergeant Joseph Fernandez of the 4th Cavalry explored the head of the Merced from 1895 to 1897. His captain later praised him by name for helping plant fish.",
        F,
    ),
    (
        "Isberg Pass",
        0,
        "a",
        "A soldier born in Norway found this pass in 1895 while looking for the trails that sheepherders used.",
        F,
    ),
    (
        "Arndt Lake",
        0,
        "a",
        "First Sergeant Alvin Arndt crossed this canyon country in September 1893 and found a way through to Hetch Hetchy.",
        F,
    ),
    ("Bearup Lake", 0, "a", "Named in 1894 for a soldier called Bearup. Say it “Beer-up.”", F),
    (
        "Branigan Lake",
        0,
        "a",
        "A soldier named Branigan explored here with the Army in 1894. He was later killed in the Philippines.",
        F,
    ),
    ("Donohue Pass", 0, "a", "Named in 1895 for a sergeant on patrol. The John Muir Trail now crosses it.", F),
    ("Smedberg Lake", 0, "a", "For Second Lieutenant William Smedberg, 24 years old and on park duty in 1895.", F),
    ("Rafferty Peak", 0, "a", "For Captain Ogden Rafferty, an Army surgeon who came along on a patrol in 1895.", F),
    (
        "Young Lakes",
        0,
        "a",
        "Samuel Young joined the Army as a private in 1861 and ran this park in 1896. He finished as the Army’s chief of staff.",
        F,
    ),
    ("Rodgers Peak", 0, "a", "For Captain Alexander Rodgers, acting superintendent in 1895 and 1897.", F),
    (
        "Forsyth Peak",
        0,
        "a",
        "Major William Forsyth ran the park from 1909 to 1912. Find his family nearby and south of here: Dorothy Lake, Evelyn Lake and Polly Dome are his daughters.",
        F,
    ),
    (
        "Dorothy Lake",
        0,
        "a",
        "Dorothy was a daughter of Major Forsyth, the park’s superintendent from 1909 to 1912.",
        F,
    ),
    ("Evelyn Lake", 0, "a", "Evelyn was a daughter of Major Forsyth, the park’s superintendent from 1909 to 1912.", F),
    (
        "Polly Dome",
        0,
        "a",
        "Polly was a daughter of Major Forsyth. She married a lieutenant named McCabe, and McCabe Lakes are named for him.",
        F,
    ),
    (
        "Mount Lyell",
        0,
        "s",
        "Named for Charles Lyell, the British geologist who argued that slow forces, given enough time, can shape anything. In 1863 the state survey failed to reach the top and thought it could not be climbed. John Tileston did it alone in 1871.",
        F,
    ),
    (
        "Mount Maclure",
        0,
        "s",
        "For William Maclure, called the pioneer of American geology. The glacier beneath it is the one John Muir measured in 1872.",
        F,
    ),
    (
        "Mount Hoffmann",
        0,
        "s",
        "Charles Hoffmann drew the first good maps of this country. In 1863 the state survey gave his name to this mountain, near the middle of today’s park.",
        F,
    ),
    (
        "May Lake",
        0,
        "s",
        "Charles Hoffmann named it for Lucy Mayotta Browne. They married in 1870. The lake sits at the foot of the mountain that carries his name.",
        F,
    ),
    (
        "Mount Conness",
        0,
        "s",
        "John Conness left Ireland as a boy and became a United States senator. In 1864 he carried the bill that set Yosemite aside.",
        F + "; NPS",
    ),
    (
        "Sing Peak",
        0,
        "w",
        "Tie Sing cooked for government mapmakers in these mountains for thirty years. He was born in Nevada but could not prove it, because fire had destroyed the records, and so he was denied citizenship. The survey put his name on this peak in 1899. He died in the field in 1918.",
        F,
    ),
    ("Dog Lake", 0, "w", "In 1898 a mapmaker found a sheepdog here, left behind with a litter of puppies.", F),
    ("Johnson Peak", 0, "w", "For a teamster who hauled gear for the survey in the 1890s and knew the way.", F),
    (
        "Lembert Dome",
        0,
        "w",
        "John Lembert homesteaded in Tuolumne Meadows in 1885 and raised goats until storms killed them. After that he sold butterflies and pressed plants to museums. He was found murdered in his winter cabin in 1897.",
        F,
    ),
    ("Gaylor Lakes", 0, "w", "Jack Gaylor was a Yosemite ranger for many years. He died in service in April 1921.", F),
    (
        "Miguel Meadow",
        0,
        "w",
        "Miguel Errera ran a ranch here. His neighbors could not manage the name and turned it into “McGill.”",
        F,
    ),
    (
        "Tioga Pass",
        0,
        "w",
        "The word is Iroquois, from the other side of the continent, and means “where it forks.” Miners brought it with them from New York.",
        F,
    ),
    (
        "Washburn Lake",
        0,
        "w",
        "For Albert Henry Washburn, one of the brothers who ran the stage road and the Wawona Hotel.",
        F,
    ),
    (
        "Grace Meadow",
        0,
        "w",
        "For Grace Sovulewski. Her father, Gabriel, came as a soldier and spent his working life on the park’s trails.",
        F,
    ),
    (
        "Mount Clark",
        0,
        "o",
        "For Galen Clark, first guardian of the 1864 Yosemite Grant. He came to Wawona in his forties for his health, after bleeding from the lungs. He died at 95 and is buried in the Valley.",
        F + "; NPS",
    ),
    (
        "Mount Raymond",
        0,
        "o",
        "For Israel Raymond, a steamship company agent. His letter to Senator Conness asked for the law that protected Yosemite.",
        F,
    ),
    (
        "Mount Watkins",
        0,
        "o",
        "Carleton Watkins hauled giant glass plates in by mule in 1861. His prints showed Yosemite to people who would never see it. A popular view of this mountain in Mirror Lake helped fix his name to it.",
        F,
    ),
    (
        "Mount Starr King",
        0,
        "o",
        "Thomas Starr King was a San Francisco minister who visited in 1860 and praised Yosemite in print. Then he traveled the state arguing to keep California in the Union. He died in 1864 at 39.",
        F,
    ),
    (
        "Bunnell Point",
        0,
        "o",
        "For Lafayette Bunnell of the Mariposa Battalion, who proposed “Yosemite” for the Valley and wrote the book most of these early stories come from.",
        F,
    ),
    (
        "Florence Creek",
        ("Mount Florence",),
        "o",
        "Florence Hutchings was the first settlers’ child born in the Valley, in August 1864. She died there at 17.",
        F,
    ),
    (
        "Clouds Rest",
        0,
        "o",
        "In 1851 a party turned back and hurried to camp because they saw clouds settling down on this summit to rest. Snow followed.",
        "Bunnell 1880, in " + F,
    ),
    (
        "Crane Flat",
        0,
        "o",
        "Sandhill cranes, resting on migration, startled the 1851 soldiers with their cries. John Muir wrote that cranes still used the meadow in 1869.",
        "Bunnell 1880 and Muir 1911, in " + F,
    ),
    (
        "Liberty Cap",
        0,
        "o",
        "In 1865 Governor Leland Stanford was shown a half-dollar. The cap on the coin matched the mountain, and he named it on the spot.",
        "Hutchings 1886, in " + F,
    ),
    (
        "Ten Lakes",
        0,
        "o",
        "John Muir, 1872: “ten glassy lakes set all near together like eggs in a nest.”",
        "Muir 1872, in " + F,
    ),
    (
        "Cathedral Peak",
        0,
        "o",
        "Named by the state survey in the 1860s. John Muir climbed to the topmost spire in September 1869 and called it one of nature’s cathedrals, “hewn from the living rock.”",
        "Muir 1911, in " + F,
    ),
    (
        "Glen Aulin",
        0,
        "o",
        "Gaelic for beautiful valley. A mapmaker showed the place to an Irish-speaking colleague in Washington and asked him for a word.",
        F,
    ),
    (
        "Mariposa Grove",
        0,
        "o",
        "Galen Clark named the grove after its county. The county was named by Spanish explorers for butterflies, mariposas, which they met in clouds in 1806.",
        F,
    ),
]
out = []
for n, alt, g, t, s in R:
    nm = n
    key = n
    if alt:
        key = alt[0]
        if "@" in key:
            k, x = key.split("@")
            c = [p for p in P if p[0] == k and abs(p[2] / 1000 - float(x)) < 0.05][0]
        else:
            c = I[key]
            nm = key
    else:
        if n not in I:
            print("missing", n)
            continue
        c = I[n]
    # the longer list has two Tuolumne/Eagle entries etc: first match kept
    out.append([nm, round(c[2] / 1000, 2), round(81 - c[3] / 1000, 2), g, t, s])
json.dump(out, open("/root/w/data/d_names.json", "w"), ensure_ascii=False, separators=(",", ":"))
import collections

print(len(out), collections.Counter(o[3] for o in out))
print([o[:3] for o in out])
