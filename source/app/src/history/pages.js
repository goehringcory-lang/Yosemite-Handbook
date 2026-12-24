// The pages on the history of the park: the words around the pictures.
// Facts and tips are in facts/parkhistory.js, the pictures are listed in scenes.js. The pages on John Muir and on
// Hetch Hetchy are in human.js.
import { sourceOf } from '../facts/sources.js';

const from = keys => keys.split(' ').map(sourceOf);

export const HISTORY_PAGES = [
  {
    id: 'battalion',
    nav: 'Mariposa Battalion',
    name: 'The Mariposa Battalion, 1851',
    short: 'Follow step by step on a map how state militia forced Native American families from Yosemite Valley.',
    s: [
      {
        k: 'batt_march',
        t: 'The march of 1851, mapped',
        b: ['March 27, 1851', 'state militia enter Yosemite Valley'],
        p: 'Step through the campaign. Orange marks the soldiers’ route; white marks the movement of Tenaya’s people. The map plots only routes published by historians, and no village sites are marked.',
      },
      {
        k: 'batt_behind',
        t: 'Events unfolding across California',
        b: ['150,000 to 30,000', 'Native American population in California, 1846 and 1870'],
        p: 'This expedition was one of many across California. Examine the forces behind it: the Gold Rush, new state laws, state-funded militia, and 18 treaties the US Senate kept sealed for more than 50 years.',
      },
      {
        k: 'batt_words',
        t: 'Who recorded this history',
        b: ['29 years', 'until a soldier published his account of the march'],
        p: 'Nearly all contemporary written records came from the soldiers themselves. Read their accounts alongside the words of Native American people from 1929 to today.',
      },
    ],
    hook: 'The first outsiders known to walk into Yosemite Valley arrived as armed soldiers.',
    door: 'Descendants of Yosemite Valley’s original families live in surrounding communities today. What would you ask them about this place?',
    arrive: 'Look across the meadow. In 1851, Native American families made their homes in this valley and stored acorns here for the year.',
    leave:
      'Thirteen years later, Congress protected Yosemite Valley. The law made no mention of the people forced from their homes.',
    voice: {
      q: '… let us remain in the mountains where we were born …',
      by: 'Tenaya in March 1851, as recorded by Lafayette Bunnell 29 years later',
      now: 'These words passed through an interpreter and then through a soldier’s memory nearly three decades later. They remain the closest written record of what Tenaya spoke.',
    },
    know: 'A soldier’s field diary from the march (published in 1957), another soldier’s book written 29 years later, oral accounts shared by Native American people including To-tu-ya in 1929, and state and federal treaty records.',
    sure: [
      [
        'Strong',
        'The months of the marches, the burning of homes and food stores, and the battalion’s disbandment on July 1, 1851.',
      ],
      ['Probable', 'The entry date of March 27, based on the field diary. Bunnell later wrote March 25.'],
      ['Debated', 'How Tenaya died, and what the word “Yosemite” meant to the people who first used it.'],
      ['Missing', 'The names of the families and the exact number of people displaced or killed.'],
    ],
    src: from('bunnell greene disrupt madley act1850 treaties relations'),
  },

  {
    id: 'grant',
    nav: 'Yosemite Grant',
    name: 'The Yosemite Grant, 1864',
    short: 'Abraham Lincoln’s signature, the photographs that built public support, and the law word by word.',
    s: [
      {
        k: 'grant_story',
        t: 'How the grant came about',
        b: ['131 days', 'from Israel Raymond’s letter to Lincoln’s signature'],
        p: 'A newspaper editor, a minister, a photographer, a steamship agent, and a senator all played a role. Follow 13 cards from the first famous visitors to the year California returned the land to the nation.',
      },
      {
        k: 'grant_law',
        t: 'Read the law of 1864',
        b: ['“for all time”', 'the three words that set the grant apart'],
        p: 'Read nearly the entire statute. Select any highlighted phrase to learn what it meant and what followed.',
      },
      {
        k: 'grant_watkins',
        t: 'Carleton Watkins’s photographs',
        b: ['18 by 22 inches', 'the size of each glass plate'],
        p: 'Eastern audiences saw Yosemite through large-format photographs like these. Watkins hauled his bulky camera into Yosemite Valley by mule. Select an image to spot smaller details: a cabin, a person, or a road.',
      },
    ],
    hook: 'During the fourth summer of the Civil War, Abraham Lincoln signed a law protecting a valley he never saw.',
    door: 'You share ownership of this valley with everyone in the country. How would you care for your share?',
    arrive: 'Look from cliff to cliff. Everything between these rims entered public trust in 1864.',
    leave: 'The 1864 boundary stopped just beyond the rim, while the water feeding these falls originates far above it.',
    voice: {
      q: 'The establishment by government of great public grounds for the free enjoyment of the people under certain circumstances, is thus justified and enforced as a political duty.',
      by: 'Frederick Law Olmsted, in his 1865 report',
      now: 'Officials set Olmsted’s report aside, and it did not appear in print in full until 1952. Today it stands as a foundational statement on why public parks matter.',
    },
    know: 'The statute, correspondence, and Senate debate survive in archival records. State commissioners’ reports document the decades that followed, and Carleton Watkins’s photographs show Yosemite Valley in the 1860s.',
    sure: [
      ['Strong', 'The dates, statutory text, and names of the people who advocated for the grant.'],
      ['Not known', 'Who first proposed the idea. Several people claimed credit or received it later.'],
      ['Limits', 'The exact acreage of the grant. Early surveys were approximate, and published figures differ.'],
    ],
    src: from('grantact archives64 senate huth law1864 olmsted greene court watkins nga'),
  },

  {
    id: 'park',
    nav: 'National park, 1890',
    name: 'Yosemite becomes a national park, 1890',
    short: 'A campfire plan, two magazine articles, a railroad’s backing, and a bill passed in a single day.',
    s: [
      {
        k: 'park_story',
        t: 'How the park came about',
        b: ['16 months', 'from a Tuolumne Meadows campfire to federal law'],
        p: 'Sheep, a mountaineer, an editor, a railroad, and a swift congressional vote shaped the park. Step through the story and select any image for a closer look.',
      },
      {
        k: 'park_law',
        t: 'Read the law of 1890',
        b: ['No park name', 'the act never says “Yosemite National Park”'],
        p: 'Explore the key sections of the act. Select any highlighted phrase to see what it meant. The same statute protected the General Grant tree, now part of Kings Canyon National Park.',
      },
    ],
    hook: 'When Congress established Yosemite National Park, Yosemite Valley was not inside it.',
    door: 'Look up toward the rim. The 1864 grant ended one mile behind it. What might have happened to these waterfalls without protection for the high country above?',
    arrive: 'Find the highest point in view. In 1890, the new national park stretched far beyond it.',
    leave: 'Less than 15 years later, Congress removed more than a third of that park.',
    voice: {
      q: 'The preservation by the Government in all its original beauty of a region like this seems to the committee to be a duty to the present and to future generations.',
      by: 'House Committee on Public Lands, 1890',
      now: 'The phrase “future generations” returned in 1916 in the law that established the National Park Service.',
    },
    know: 'The congressional bills, committee reports, and final statute are preserved in Washington, DC. John Muir and Robert Underwood Johnson documented their campaign in letters and later writings.',
    sure: [
      ['Strong', 'The dates, acreage, and statutory language.'],
      ['Probable', 'The extent of the railroad’s influence, since much of its lobbying happened behind the scenes.'],
      ['Debated', 'The exact severity of ecological damage caused by sheep grazing.'],
    ],
    src: from('enabling greene treasures features handbook taylor36 snyder'),
  },

  {
    id: 'club',
    nav: 'Sierra Club',
    name: 'The Sierra Club, from 1892',
    short: 'How 182 early members launched a mountain club, and how one dam vote divided it.',
    s: [
      {
        k: 'club_story',
        t: 'The first 30 years',
        b: ['May 28, 1892', 'founded in a San Francisco law office'],
        p: 'Members ages 11 to 78, a granite lodge, a high-country outing for 100 people, cables on Half Dome, and a young caretaker named Ansel Adams.',
      },
      {
        k: 'club_vote',
        t: 'The vote that split the club',
        b: ['1910', 'ballots mailed to every member'],
        p: 'Should San Francisco build a dam in Hetch Hetchy Valley? Each dot represents one member’s ballot. Predict the outcome first, then see the tally.',
      },
    ],
    hook: 'One of the Sierra Club’s own founders campaigned for the dam in Hetch Hetchy Valley.',
    door: 'If a single letter from you could protect one landscape for the future, which place would you choose?',
    arrive: 'For more than a century, people have gathered here to debate how best to care for these mountains.',
    leave: 'The club’s largest battle centered on a valley out of sight from here, now submerged beneath a reservoir.',
    voice: {
      q: 'To explore, enjoy, and render accessible the mountain regions of the Pacific Coast.',
      by: 'Original purpose of the Sierra Club, June 4, 1892',
      now: 'In 1892, the high country was difficult to reach, so the club championed new roads and trails. Today, park stewards often face the opposite challenge: how many visitors are too many?',
    },
    know: 'The Sierra Club preserved its records and published a bulletin starting in 1893. Its historical archives, National Park Service histories, and National Register of Historic Places files supply the remaining record.',
    sure: [
      ['Strong', 'The dates, historic buildings, and 1910 member vote.'],
      [
        'Limits',
        'Records list either 27 or 29 signers of the founding articles, and the National Park Service cites the 1910 vote as 581 to 161.',
      ],
      ['Interpretation', 'Why individual members voted as they did; only a few recorded their reasoning.'],
    ],
    src: from('clubten clubtah clubvote lodge leconte outings halfcables postpile club2020 greene bulletin colbyclub'),
  },

  {
    id: 'borders',
    nav: 'Moving borders',
    name: 'How the boundaries changed, 1864 to today',
    short: 'Ten maps from the 1864 grant to Ackerson Meadow, including the 1905 cuts and 1906 reunion.',
    s: [
      {
        k: 'border_steps',
        t: 'Boundary changes, step by step',
        b: ['1,512 square miles', 'in 1890, the park’s largest extent'],
        p: 'Move through the maps to watch the national park appear in 1890, lose more than a third of its land in 1905, and absorb Yosemite Valley in 1906.',
      },
      {
        k: 'border_places',
        t: 'Which places were inside, and when',
        b: ['11 places', 'across five dates: 1864, 1890, 1905, 1906, and today'],
        p: 'Select a place and trace its status across time. Some landmarks remained inside the park for less than 15 years, while Yosemite Valley joined last.',
      },
    ],
    hook: 'Devils Postpile once lay inside Yosemite National Park, and so did Mount Ritter.',
    door: 'Look closely at a park map. Which section of Yosemite’s boundary looks drawn with a straightedge?',
    arrive: 'You are standing near a boundary line that has shifted over time.',
    leave: 'Drawing a boundary on paper was only the first step. Troopers and rangers had to ride those lines to turn back grazing flocks.',
    voice: {
      q: 'Let the grant be inalienable.',
      by: 'Senator John Conness to the General Land Office, March 6, 1864',
      now: 'Conness meant no one should ever be able to sell this land. The 1864 boundary endured, while the 1890 boundary lasted less than 15 years.',
    },
    know: 'Each boundary change rests on a specific statute or presidential proclamation describing the line in words. These maps follow those legal descriptions and the Public Land Survey System.',
    sure: [
      ['Strong', 'The dates of each change and which landmarks fell inside the boundary.'],
      ['Probable', 'The plotted lines on these maps, accurate to about a mile and more approximate for 1864.'],
      ['Limits', 'Acreage totals. Historical and modern surveys differ by 1% or 2%, and more for the 1864 grant.'],
    ],
    src: from('enabling greene founding stats ackerson harriman colby1905 postpile'),
  },

  {
    id: 'mather',
    nav: 'Stephen Mather',
    name: 'Stephen Mather and the National Park Service',
    short: 'The businessman who bought the Tioga Road, funded the Rangers’ Club, and launched park nature walks.',
    s: [
      {
        k: 'mather_story',
        t: 'His life in photographs',
        b: ['$10', 'the price Mather charged the government for the Tioga Road'],
        p: 'From borax marketing to directing the national parks, Stephen Mather helped shape much of modern Yosemite: professional rangers, guided nature walks, Yosemite Village, and a public Tioga Road.',
      },
      {
        k: 'mather_law',
        t: 'The sentence behind every national park',
        b: ['“unimpaired”', 'the standard parks have navigated since 1916'],
        p: 'One sentence in the August 25, 1916, Organic Act defines the mission of every national park. Select any highlighted phrase to explore what it demands of park stewards.',
      },
      {
        k: 'mather_visits',
        t: 'Visitation during his tenure',
        b: ['490,430', 'visits in 1927, the first full year of the all-year highway'],
        p: 'Mather worked to bring visitors to the parks, and visitation surged. Select any bar to inspect the year, starting with 1906 on the left, when Yosemite Valley joined the national park.',
      },
    ],
    hook: 'One private citizen bought a road across Yosemite with his own funds and sold it to the federal government for $10.',
    door: 'If you took charge of all national parks today, what priority would you tackle first?',
    arrive: 'This building was a personal gift to Yosemite’s park rangers, funded by one man.',
    leave: 'Mather’s vision of rangers who interpret nature for visitors launched interpretive programs across the National Park Service.',
    voice: {
      q: 'There will never come an end to the good he has done.',
      by: 'Closing sentence on bronze memorial plaques honoring Mather, 1932',
      now: 'Mather also promoted heavy visitation, golf courses, and bear-feeding shows to build public support for parks. Rangers have worked to balance access and preservation ever since.',
    },
    know: 'National Park Service letters, official reports, historic photographs, and the memoirs of Horace Albright, who worked closely beside Mather.',
    sure: [
      ['Strong', 'The dates, statutes, funding amounts, and recorded visitation figures.'],
      [
        'Limits',
        'Visitation counts. Counting methods changed several times over the decades, so compare only closely spaced years.',
      ],
      ['Interpretation', 'Mather’s personal motives, inferred from his letters and accounts by close colleagues.'],
    ],
    src: from('mather director organic glamping tiogabook albright plaque npshistory landmarks visits oldvisits'),
  },
];
