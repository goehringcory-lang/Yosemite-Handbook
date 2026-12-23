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
    short: 'How soldiers drove Native families out of the Valley, step by step on a map.',
    s: [
      {
        k: 'batt_march',
        t: 'The march of 1851, on a map',
        b: ['March 27, 1851', 'the soldiers enter the Valley'],
        p: 'Go through the steps. The orange line is the soldiers, the white line is Tenaya’s people. The map shows only routes that historians have published. No village is marked on it.',
      },
      {
        k: 'batt_behind',
        t: 'What was happening in California',
        b: ['150,000 to 30,000', 'Native people in California, 1846 and 1870'],
        p: 'This march was one of many. Look at what stood behind it: the Gold Rush, the laws of the new state, its militia, and treaties that the Senate kept secret for more than 50 years.',
      },
      {
        k: 'batt_words',
        t: 'Who told this story',
        b: ['29 years', 'until a soldier’s book about the march came out'],
        p: 'Almost everything that was written at the time came from the soldiers. Read their words here, and after them the words of Native people from 1929 to today.',
      },
    ],
    hook: 'The first outsiders known to have walked into this Valley were soldiers.',
    door: 'Families from this Valley live in the towns around the park today. What would you like to ask them?',
    arrive: 'Look at the meadow. In 1851 families had their homes in this Valley, and stores of acorns for the year.',
    leave:
      'Thirteen years later Congress protected this Valley. The law did not mention the people who had been driven out.',
    voice: {
      q: '… let us remain in the mountains where we were born …',
      by: 'Tenaya in March 1851, as Lafayette Bunnell wrote it down 29 years later',
      now: 'These words went through an interpreter and then through the memory of a soldier. They are the closest that we can get to what Tenaya said.',
    },
    know: 'A diary that a soldier kept on the march, printed in 1957. A book by another soldier, written 29 years later. What Native people told visitors and scholars, among them To-tu-ya in 1929. Papers of the state and of the treaty commissioners.',
    sure: [
      [
        'Strong',
        'The months of the marches, the burning of homes and food, and the end of the battalion on July 1, 1851.',
      ],
      ['Probable', 'The day: March 27, after the diary. Bunnell wrote March 25.'],
      ['Debated', 'How Tenaya died, and what the word “Yosemite” meant to the people who used it first.'],
      ['Missing', 'The names of the families, and how many people were driven out or died.'],
    ],
    src: from('bunnell greene disrupt madley act1850 treaties relations'),
  },

  {
    id: 'grant',
    nav: 'Yosemite Grant',
    name: 'The Yosemite Grant, 1864',
    short: 'Lincoln’s signature, the photographs that helped, and the law to read word by word.',
    s: [
      {
        k: 'grant_story',
        t: 'How it came about',
        b: ['131 days', 'from the first letter to Lincoln’s signature'],
        p: 'A newspaper editor, a preacher, a photographer, a man from a steamship company and a senator. Go through 13 pictures, from the first famous visitors to the day when California gave the land back.',
      },
      {
        k: 'grant_law',
        t: 'Read the law of 1864',
        b: ['“for all time”', 'the three words that made it different'],
        p: 'This is the law, almost complete. Tap a marked phrase to see what it meant, and what came of it.',
      },
      {
        k: 'grant_watkins',
        t: 'What Carleton Watkins photographed',
        b: ['18 by 22 inches', 'the size of each glass plate'],
        p: 'These are the kind of pictures that people in the East saw. Watkins carried his camera into the Valley on mules. Tap a picture and look for the small things: a cabin, a person, a road.',
      },
    ],
    hook: 'In the fourth summer of the Civil War, Abraham Lincoln signed a law about a valley that he had never seen.',
    door: 'You own this place together with everybody else in the country. What do you want to do with your share?',
    arrive: 'Look around. Everything between the two rims was given to the public in 1864.',
    leave: 'The law stopped at the rim. The water in these falls comes from far beyond it.',
    voice: {
      q: 'The establishment by government of great public grounds for the free enjoyment of the people under certain circumstances, is thus justified and enforced as a political duty.',
      by: 'Frederick Law Olmsted, in his report of 1865',
      now: 'His report was put aside and not printed in full until 1952. Today it is read as one of the first texts that say what a public park is for.',
    },
    know: 'The law, the letters and the debate in the Senate have been kept. Reports of the state commissioners tell about the years after it. Photographs by Watkins show the Valley as it looked in the 1860s.',
    sure: [
      ['Strong', 'The dates, the words of the law and the names of the people who worked for it.'],
      ['Not known', 'Who had the idea first. Several people claimed it, or were given the credit later.'],
      ['Limits', 'The size of the grant. The first surveys were rough, and published numbers differ.'],
    ],
    src: from('grantact archives64 senate huth law1864 olmsted greene court watkins nga'),
  },

  {
    id: 'park',
    nav: 'National park, 1890',
    name: 'Yosemite becomes a national park, 1890',
    short: 'A campfire, two articles, a railroad, and a law that passed in one day.',
    s: [
      {
        k: 'park_story',
        t: 'How it came about',
        b: ['16 months', 'from a campfire at Tuolumne Meadows to the law'],
        p: 'Sheep, a mountaineer, an editor, a railroad and a very quick vote. Go through the pictures, and tap the ones that you want to see up close.',
      },
      {
        k: 'park_law',
        t: 'Read the law of 1890',
        b: ['No name', 'The law never says “Yosemite National Park”'],
        p: 'These are the main parts of the law. Tap a marked phrase to see what it meant. The same law made a park around the General Grant tree, which is in Kings Canyon National Park today.',
      },
    ],
    hook: 'Yosemite Valley was not in the national park when the park was made.',
    door: 'Look up at the rim. The line of 1864 ran one mile behind it. What would have become of these falls without the land beyond?',
    arrive: 'Find the highest point that you can see. In 1890 the park reached far beyond it.',
    leave: 'Less than 15 years later Congress cut a third of it off again.',
    voice: {
      q: 'The preservation by the Government in all its original beauty of a region like this seems to the committee to be a duty to the present and to future generations.',
      by: 'Committee on Public Lands of the House of Representatives, 1890',
      now: 'The words “future generations” came back in 1916, in the law that made the National Park Service.',
    },
    know: 'The bills, the reports of the committees and the law are kept in Washington. Muir and Johnson wrote letters to each other about their plan, and both told the story later.',
    sure: [
      ['Strong', 'The dates, the size and the words of the law.'],
      ['Probable', 'How much the railroad helped. It worked mostly behind the scenes.'],
      ['Debated', 'How much damage the sheep did.'],
    ],
    src: from('enabling greene treasures features handbook taylor36 snyder'),
  },

  {
    id: 'club',
    nav: 'Sierra Club',
    name: 'The Sierra Club, from 1892',
    short: 'How 182 people began a club, and how one vote split it.',
    s: [
      {
        k: 'club_story',
        t: 'The first thirty years',
        b: ['May 28, 1892', 'in a law office in San Francisco'],
        p: 'Members from 11 to 78 years old, a stone lodge, a camp for a hundred people, cables on Half Dome, and a young caretaker named Ansel Adams.',
      },
      {
        k: 'club_vote',
        t: 'The vote that split the club',
        b: ['1910', 'a letter goes to every member'],
        p: 'Should there be a dam in Hetch Hetchy? Each dot is one member who answered. First guess how they voted. Then count.',
      },
    ],
    hook: 'One of the founders of the Sierra Club fought for the dam in Hetch Hetchy.',
    door: 'If one letter from you could protect one place, which one would it be?',
    arrive: 'People have met here for more than a hundred years to talk about how to keep these mountains.',
    leave: 'The club’s largest fight was over a valley that you cannot see from here. It is under water.',
    voice: {
      q: 'To explore, enjoy, and render accessible the mountain regions of the Pacific Coast.',
      by: 'First purpose of the Sierra Club, June 4, 1892',
      now: 'In 1892 the high country was hard to reach, and the club wanted roads and trails. Today the question is often the opposite: how many visitors are too many?',
    },
    know: 'The club kept its papers and printed a magazine from 1893 on. Its own history pages, the National Park Service and the National Register of Historic Places tell the rest.',
    sure: [
      ['Strong', 'The dates, the buildings and the vote of 1910.'],
      [
        'Limits',
        'Lists give 27 or 29 people who signed the first papers. The National Park Service gives the vote as 581 to 161.',
      ],
      ['Our words', 'Why members voted as they did. Only a few of them wrote down their reasons.'],
    ],
    src: from('clubten clubtah clubvote lodge leconte outings halfcables postpile club2020 greene bulletin colbyclub'),
  },

  {
    id: 'borders',
    nav: 'Moving borders',
    name: 'How the borders moved, 1864 to today',
    short: 'Ten maps from the first grant to Ackerson Meadow, with the cuts of 1905 and 1906.',
    s: [
      {
        k: 'border_steps',
        t: 'How the border moved, step by step',
        b: ['1,512 square miles', 'in 1890, the largest size ever'],
        p: 'Go through the maps. Watch the park appear in 1890, lose a third of its land in 1905, and take in the Valley in 1906.',
      },
      {
        k: 'border_places',
        t: 'What was inside, and when',
        b: ['11 places', 'in five years: 1864, 1890, 1905, 1906 and today'],
        p: 'Choose a place, and read across. Some were in the park for less than 15 years. The Valley itself came in last.',
      },
    ],
    hook: 'The Devils Postpile was once in Yosemite National Park. So was Mount Ritter.',
    door: 'Look at the park map in your hand. Which part of the border looks as if somebody had drawn it with a ruler?',
    arrive: 'You are standing next to a line that has moved.',
    leave: 'Borders on paper are one thing. Somebody had to ride along them and turn the sheep around.',
    voice: {
      q: 'Let the grant be inalienable.',
      by: 'Senator John Conness to the General Land Office, March 6, 1864',
      now: 'He meant that nobody should ever be able to sell this land. The border of 1864 held. The border of 1890 lasted for less than 15 years.',
    },
    know: 'Each change has its own law or proclamation, and each one describes the border in words. We drew the maps from these descriptions and from the public land survey.',
    sure: [
      ['Strong', 'The dates, and which places were inside.'],
      ['Probable', 'The lines on our maps. They are good to about a mile, and less exact for 1864.'],
      ['Limits', 'Sizes. Old and new measurements differ by one or two percent, and more for the grant of 1864.'],
    ],
    src: from('enabling greene founding stats ackerson harriman colby1905 postpile'),
  },

  {
    id: 'mather',
    nav: 'Stephen Mather',
    name: 'Stephen Mather and the National Park Service',
    short: 'A businessman who bought a road, built a home for rangers and started nature walks.',
    s: [
      {
        k: 'mather_story',
        t: 'His life, in pictures',
        b: ['$10', 'the price at which he sold the Tioga Road to the nation'],
        p: 'From soap powder to the national parks. Most of what a visitor finds in Yosemite today was begun in his years: rangers, nature walks, the village and the open Tioga Road.',
      },
      {
        k: 'mather_law',
        t: 'The sentence behind every national park',
        b: ['“unimpaired”', 'the word that parks have argued about since 1916'],
        p: 'One sentence of the law of August 25, 1916, says what national parks are for. Tap a marked phrase to see what it asks of the people who look after a park.',
      },
      {
        k: 'mather_visits',
        t: 'Visitors in his years',
        b: ['490,430', 'visits in 1927, the first full year of the new road'],
        p: 'He wanted people to come, and they came. Tap a bar to see the year. The year 1906 is on the left, when the Valley joined the park.',
      },
    ],
    hook: 'A man once bought a road through Yosemite with his own money and sold it to the government for ten dollars.',
    door: 'If you were in charge of all the parks, what would you do first?',
    arrive: 'This building was a present to the rangers of Yosemite. One man paid for it.',
    leave: 'His idea of a park ranger who explains things to people is why programs like this one exist.',
    voice: {
      q: 'There will never come an end to the good he has done.',
      by: 'Last sentence on the bronze plates in his memory, 1932',
      now: 'He also brought crowds, golf and bear shows to the parks, because he believed that the parks needed friends. Rangers have worked on the balance ever since.',
    },
    know: 'Letters, reports and photographs of the National Park Service, and the memories of Horace Albright, who worked beside him.',
    sure: [
      ['Strong', 'The dates, the laws, the money and the number of visits.'],
      [
        'Limits',
        'Visits. The way of counting them has changed several times, so compare only years that lie close together.',
      ],
      ['Our words', 'What he had in mind. We know it from his letters and from people who admired him.'],
    ],
    src: from('mather director organic glamping tiogabook albright plaque npshistory landmarks visits oldvisits'),
  },
];
