// The human story: words for ten pages. The scenes are in human2.js
import { H } from './chart.js';
export { HS } from './human2.js';
const N = 'https://www.nps.gov/yose/',
  NH = 'https://home.nps.gov/yose/',
  DOI = 'https://doi.org/',
  LIB = 'https://www.yosemite.ca.us/library/';
// the seven associated tribes, in the park's own order, with the address where each speaks for itself
export const TRIBES = [
  ['Bishop Paiute Tribe', 'https://www.bishoppaiute.net'],
  ['Bridgeport Indian Colony', 'https://www.bridgeportindiancolony.com'],
  ['Mono Lake Kootzaduka’a Tribe', 'https://www.monolaketribe.us'],
  ['North Fork Rancheria of Mono Indians of California', 'https://www.northforkrancheria-nsn.gov'],
  ['Picayune Rancheria of the Chukchansi Indians', 'https://www.chukchansi-nsn.gov'],
  [
    'Southern Sierra Miwuk Nation (American Indian Council of Mariposa County)',
    'https://www.southernsierramiwuknation.org',
  ],
  ['Tuolumne Band of Me-Wuk Indians', 'https://www.mewuk.com'],
];
const link = (p, t, u) => H('a', { href: u, target: '_blank', rel: 'noopener' }, p, t);
export const HUM = [
  {
    id: 'first',
    nav: 'First people',
    theme: 'People have lived with this land for thousands of years, and they are still here.',
    short: 'A year in the Valley, trade over the crest, careful fire, and 1851 to today.',
    s: [
      {
        k: 'first_year',
        t: 'A year in the Valley',
        b: ['Every season', 'had its own work, and much of it still goes on'],
        p: 'Before supermarkets this whole mountain was the pantry, and each food had its time. Choose a season to see what was ready and what people made from it. These are the ways of Miwok and Paiute families, as the park’s own plant pages describe them.',
      },
      {
        k: 'first_trade',
        t: 'Over the crest',
        b: ['2,000 pounds', 'of acorns might be stored by one family'],
        p: 'Each summer people crossed the Sierra to trade. Acorns went east. Obsidian, salt and pine nuts came west. Every piece of obsidian in the park’s old caches began on the east side. Choose something and watch it travel. The paths are drawn wide on purpose.',
      },
      {
        k: 'pollen',
        t: 'Fire with a purpose',
        b: ['Centuries', 'of human burning, recorded in mud'],
        p: 'Mud at the bottom of ponds and meadows traps pollen and charcoal in order, year on year. At three sites in the park, the plants that grew are better explained by people burning than by climate alone. Two of the three signals end around 1850, when Native people were attacked and driven from their homes. The third fades by about 1880.',
      },
      {
        k: 'first_now',
        t: '1851 to today',
        b: ['Seven tribes', 'are tied to this place now'],
        p: 'Many histories of Yosemite stop talking about Native people in 1851. This one does not. Step through the years, from the soldiers to the fire that was lit here in December 2025.',
      },
    ],
    tell: {
      hook: 'When the first tourists arrived, they said this valley looked like a park. They never asked who the gardeners were.',
      say: 'The open meadows and wide-spaced oaks they admired were no accident. Native people burned this ground for food, for basket materials, for clear sight and for travel. In 1851 a state battalion drove them out and burned their homes and their stores of acorns. They came back. They worked here, raised children here and kept what they knew. Today seven tribes are tied to this park. In December 2025 a new cultural burning program lit its first fire, and about 900 acres of homeland nearby were returned.',
      act: 'Put all the backpacks in one pile and guess the weight together. A family might store about 2,000 pounds of acorns. How many of these piles is that? Who gathers it, who carries it, and what happens if the oaks have a bad year?',
      ask: 'What do you see here that a person may have made? Look at the trees, the openings and the rocks. How could you tell?',
      door: 'The best next step is not another fact from me. It is to hear it from the people whose home this is. Visit the Indian Village of Ahwahnee, and look for programs led by tribal members.',
    },
    voice: {
      q: 'I tell the story of a people very much alive and present.',
      by: 'Emily Dayhoff, park ranger and cultural demonstrator, Southern Sierra Miwuk and Chukchansi, 2023',
      now: 'Members of all seven tribes live in and around the park today. Their stories are theirs to tell, and the tribes are the ones to ask.',
    },
    voices: s => {
      H('p', { class: 'say' }, s, '“It will be a sanctuary for our people.”');
      H(
        'p',
        { class: 'dim' },
        s,
        'Sandra Chapman, Council Chair, Southern Sierra Miwuk Nation, on the return of about 900 acres at Henness Ridge, December 2025',
      );
      H(
        'p',
        { class: 'say' },
        s,
        '“When visitors leave I want them to have a better understanding about the baskets and about the plants we have in Yosemite.”',
      );
      H(
        'p',
        { class: 'dim' },
        s,
        'Julia Parker, basket weaver, who began demonstrating at the Yosemite Museum in 1960',
      );
      H('p', {}, s, 'Seven tribes are formally associated with Yosemite. Each one speaks for itself:');
      const u = H('ul', {}, s);
      TRIBES.forEach(([n, h]) => link(H('li', {}, u), n, h));
    },
    know: 'Families and elders hold most of this knowledge, and it is theirs to share. What is printed here comes from the park’s public pages, from the public words of tribal leaders, and from pollen and charcoal counted in mud cores. Most papers from the 1850s were written by the men who came to remove people.',
    sure: [
      [
        'Strong',
        'People have lived here for thousands of years. The park says as long as 8,000. Several tribes say since time immemorial.',
      ],
      ['Probable', 'Human burning shaped the three sites in the pollen study. The timing carries an error of decades.'],
      ['Limits', 'Accounts of 1851 were mostly set down by soldiers. Read them with that in mind.'],
      ['Limits', 'Mud cannot say who burned or why. That knowledge belongs to the tribes and should come from them.'],
    ],
    deep: [
      'The names: linguists read “Yosemite” as “those who kill,” a name used by neighbors. The people of the Valley called their home Ahwahnee, often explained as “mouth,” for the shape of the opening. Older books give other readings.',
      'About 1891, Native residents sent a petition to the president and Congress: “this valley was not given to us by our fathers for a day, or a year, but for all time.” The artist Charles Robinson probably helped to put it on paper.',
      'Ancestors of six of today’s seven tribes signed treaties that the Senate never ratified.',
      'The Southern Sierra Miwuk Nation asked the federal government for recognition in 1982. In 2018 the government proposed to say no. In 2026 the petition was still open. The Mono Lake Kootzaduka’a Tribe is also not federally recognized.',
      'The Wahhoga site was in use as early as 1200 to 650 BC. A village stood there again from 1930 until 1969.',
      'Burning signal by site: Woski Pond about 1290 to the 1850s, Wawona Meadow about 1590 to 1850, Swamp Lake about 1300 to 1500 and 1610 to 1880 (Klimaszewski-Patterson 2023).',
    ],
    src: [
      ['NPS: Native American plant use', NH + 'learn/historyculture/plant-use.htm'],
      ['NPS: Tools and trade', N + 'learn/historyculture/tools-and-trade.htm'],
      ['NPS: Associated tribes and their resources', NH + 'learn/historyculture/triberesources.htm'],
      ['NPS: Tribal relations', NH + 'learn/historyculture/tribalrelations.htm'],
      ['NPS: Wahhoga village', N + 'learn/historyculture/wahhoga.htm'],
      ['NPS: Little Fires', N + 'learn/historyculture/littlefires.htm'],
      ['NPS: Emily Dayhoff', 'https://www.nps.gov/articles/000/emily-dayhoff.htm'],
      [
        'Return of land at Henness Ridge, December 2025',
        'https://www.pacificforest.org/wp-content/uploads/2025/12/Yosemite-PR-12.2.25.pdf',
      ],
      ['Klimaszewski-Patterson 2023, Frontiers in Environmental Archaeology', DOI + '10.3389/fearc.2023.1251149'],
      [
        'Southern Sierra Miwuk Nation: federal recognition',
        'https://www.southernsierramiwuknation.org/federal-recognition',
      ],
      ['Petition to the President and Congress, about 1891', ''],
      ['R. H. Taylor, The Last Survivor (1932)', ''],
    ],
    arrive: 'Somebody was looking after this ground long before there was a park.',
    leave:
      'People made this place, and then other people arrived with cameras. What did they choose to leave out of the picture?',
  },

  {
    id: 'pictures',
    nav: 'Pictures',
    theme: 'Most of the people who voted to protect Yosemite had only ever seen it in a picture.',
    short: 'Look through a stereo viewer from 1868, and learn to read an old photograph.',
    s: [
      {
        k: 'pic_stereo',
        t: 'Look with both eyes',
        b: ['1859', 'the first photographs of Yosemite'],
        p: 'Before postcards there were stereo cards: two photographs taken a few inches apart, for a viewer in the parlor. Your brain turns them into one deep scene. Here are three real cards, brought back to life. Move across the picture, or put on red and blue glasses.',
      },
      {
        k: 'pic_gallery',
        t: 'Read the picture',
        b: ['18 by 22 inches', 'the glass plates that Carleton Watkins packed in by mule'],
        p: 'Every picture is a decision. The artist chose where to stand, what to wait for and what to leave out. Each one here has something to find. Click the picture to look closer.',
      },
      {
        k: 'pic_law',
        t: 'From a sketch to a law',
        b: ['9 years', 'from the first tourist’s drawing to a law signed by Lincoln'],
        p: 'Follow the pictures as they travel east. In 1855 almost nobody outside California had heard of this valley. By 1864 the Senate was ready to set it aside, and few of the senators had ever been here.',
      },
    ],
    tell: {
      hook: 'Close one eye, then the other. Your two eyes see two different pictures. In the 1860s people paid good money for that.',
      say: 'In 1861 Carleton Watkins came here with mules carrying a camera the size of a crate and sheets of glass as big as a window pane. He had to prepare, expose and develop each one on the spot, in a dark tent, before it dried. The prints went east. A businessman sent a set to a senator, and it was said that they passed from hand to hand in Washington. In 1864, in the middle of the Civil War, President Lincoln signed a law to protect a valley that he never saw. A picture can do that. It can also leave things out. Look for the people who lived here, and notice how rarely they appear.',
      act: 'Everyone makes a frame with two hands and chooses one picture of this place to send to someone who will never come. Then the hard part: tell your neighbor what you left out.',
      ask: 'If one picture had to persuade a stranger to protect this place, what would be in it?',
      door: 'The next photograph you take here will be a record of how things looked today. What do you want it to show in a hundred years?',
    },
    voice: {
      q: '… rapidly passing away.',
      by: 'Albert Bierstadt, painter, on the lives of Native people, in a letter of July 1859',
      now: 'He was wrong. He painted a California gathering as if it were one of the last. The people of this region have descendants who live and work here today, and some of them wear the park’s uniform.',
    },
    know: 'Museum records give the maker and the date. Some dates are guesses by curators, so they say “about.” The depth in the stereo pictures is measured by comparing the left and right photographs.',
    sure: [
      [
        'Strong',
        'Weed photographed the Valley in 1859 and Watkins in 1861. Watkins’s pictures were shown in New York in 1862, and the law came in 1864.',
      ],
      [
        'Probable',
        'The pictures helped the law to pass. It was reported afterward that they had been shown around Washington. Nobody wrote down exactly who saw them.',
      ],
      [
        'Illustration',
        'The movement in the stereo viewer is made by a computer from the two photographs. The depth has small errors.',
      ],
    ],
    deep: [
      'The New York Times wrote of Watkins’s pictures in 1862: “As specimens of the photographic art they are unequaled.” The painter Albert Bierstadt saw the show and came to Yosemite the next summer.',
      'Watkins lost his negatives in the 1870s when his gallery failed. The new owner, I. W. Taber, printed them under his own name. Two of the pictures in the gallery carry the Taber label.',
      'Eadweard Muybridge signed his early Yosemite pictures “Helios.” Museum curators note that he cut down trees that blocked his view and went to “points where his packers refused to follow him.”',
      'Israel Raymond, a steamship company agent, sent Senator John Conness a letter and a set of Watkins’s large prints. Conness introduced the bill in March 1864. Both men now have a mountain.',
      'George Fiske lived in the Valley through the winters, so his pictures show weather that summer visitors missed.',
      'All the pictures on this page come from Smithsonian museums, which have released them free of rights.',
    ],
    src: [
      [
        'The Metropolitan Museum: Carleton Watkins and the West',
        'https://www.metmuseum.org/essays/carleton-watkins-1829-1916-and-the-west-1860s-1870s',
      ],
      ['National Gallery of Art: Carleton Watkins', 'https://www.nga.gov/features/slideshows/carleton-watkins.html'],
      ['NPS: Paintings of Yosemite', N + 'learn/historyculture/paintings-of-yosemite.htm'],
      ['Watkins, El Capitan', 'https://americanart.si.edu/collections/search/artwork/?id=33321'],
      [
        'Muybridge, Valley of the Yosemite from Union Point',
        'https://americanart.si.edu/collections/search/artwork/?id=34076',
      ],
      ['Bierstadt, Indians in Council', 'https://americanart.si.edu/collections/search/artwork/?id=36855'],
      ['Bierstadt, Gates of the Yosemite', 'https://americanart.si.edu/collections/search/artwork/?id=75432'],
      ['Stereo card: Troop D, 9th Cavalry', 'https://nmaahc.si.edu/object/nmaahc_2014.37.7.16'],
      ['Stereo card: The Flying Studio', 'https://n2t.net/ark:/65665/ng49ca746b2-ab95-704b-e053-15f76fa0b4fa'],
      ['Muybridge portrait', 'https://npg.si.edu/object/npg_NPG.2007.92'],
      ['Yosemite, a journal: vol. 61 no. 3, on the 1864 law', ''],
    ],
    arrive: 'Stand still and look at the view as if you had to describe it to someone in a letter.',
    leave: 'So people saw the pictures, and they wanted to come. How did they get here?',
  },

  {
    id: 'roads',
    nav: 'Roads',
    theme: 'Every easy mile into this park was somebody’s hard work.',
    short: 'Race a mule against a car, and build the Tioga Road in 130 days.',
    s: [
      {
        k: 'road_race',
        t: 'Sixty miles to go',
        b: ['19 hours', 'for the last sixty miles, in one day, by mule'],
        p: 'Five travelers start sixty miles from the Valley at six in the morning. The one on the mule is Horace Greeley, a famous newspaper editor who had not been in a saddle for thirty years. Start the clock and see who gets supper. The speeds come from real trips.',
      },
      {
        k: 'road_tioga',
        t: 'A road in 130 days',
        b: ['56½ miles', 'across the Sierra, by hand, in the summer of 1883'],
        p: 'A silver company wanted a road to its mine. About 250 Chinese and 90 European American workers built it in 130 days. Press Play and follow the crews over the mountains. The mine closed the next summer. The road is still here.',
      },
      {
        k: 'road_who',
        t: 'Who built it, who cooked, who stayed',
        b: ['23 miles', 'of the Wawona Road in four and a half months'],
        p: 'Chinese workers built these roads, and Chinese cooks and laundry workers ran the hotels. Then laws and employers pushed them out. For a long time the guidebooks left them out too. Step through the story.',
      },
    ],
    tell: {
      hook: 'How long did it take you to get here today? In 1859 a famous man did the last sixty miles in one day, on a mule. He had to be lifted off.',
      say: 'His name was Horace Greeley, and he had not been in a saddle for thirty years. He left at six in the morning and arrived at one in the morning. They put him to bed without supper. Sixteen years later you could ride up from Wawona in a stagecoach, because crews of mostly Chinese workers had cut that road by hand in four and a half months. In 1883 about 250 Chinese men and 90 others built a road right over the mountains in 130 days. When you drive here, you drive on their work.',
      act: 'Mark out seven feet on the ground. That was one worker’s share of finished mountain road for one day, on average, through rock and roots with hand tools. Stand inside it. How many of these fit between you and your car?',
      ask: 'Who built the road you came in on? How would you find out?',
      door: 'Stop at the old laundry building in Wawona, where this story is told. Then find Sing Peak on a map. A cook’s name is on a mountain.',
    },
    voice: {
      q: 'I am confident no greenhorn ever did.',
      by: 'Horace Greeley, on riding from Bear Valley to Yosemite in one day, August 1859',
      now: 'He stayed one day and rode out again, with boils. He still called Yosemite the greatest marvel of the continent, and asked California to protect the big trees.',
    },
    know: 'Travel times come from letters, guidebooks and park reports. The 1883 dates come from the road engineer’s own report to the company. The day-by-day pace on the map assumes steady progress, which no real road ever had.',
    sure: [
      [
        'Strong',
        'The Tioga Road was begun on April 27 and finished on September 4, 1883, and most of the workers were Chinese.',
      ],
      ['Probable', 'The speeds in the race. They are averages from single trips or published times.'],
      ['Limits', 'The map uses today’s Tioga Road. The 1883 road followed a different line in places.'],
    ],
    deep: [
      'The first stagecoach on the Wawona Road came before the road was done. Workers took the coach apart, carried it over a gap of about 300 yards and put it back together, while the passengers walked.',
      'The first two roads into the Valley opened a month apart, in June and July 1874. Advertisements promised “36 hours from San Francisco to Yosemite, avoiding any horseback riding.”',
      'From 1907 a train ran from Merced to El Portal in about four hours. The last 14 miles took about four more by horse stage. In 1913 a motor stage cut that to an hour and 35 minutes, by one account. The park’s own page says about three hours.',
      'The All-Year Highway opened in July 1926. Visits went from 274,000 in 1926 to 490,000 in 1927. The railroad ended in 1945.',
      'Stephen Mather, later the first director of the National Park Service, bought the abandoned Tioga Road in 1915 for $15,500 and sold it to the government for $10.',
    ],
    src: [
      ['NPS: Chinese history in Yosemite', N + 'learn/historyculture/chinesehistory.htm'],
      ['NPS: George Monroe', N + 'learn/historyculture/george-monroe.htm'],
      ['S. Sargent, Wawona’s Yesterdays (1961)', 'https://www.yosemite.ca.us/library/wawonas_yesterdays/stages.html'],
      ['NPS: Transportation', NH + 'learn/historyculture/encroaching-civilization-transportation.htm'],
      ['D. Hubbard, Ghost Mines of Yosemite (1958)', ''],
      ['J. M. Hutchings, In the Heart of the Sierras (1886)', ''],
      ['Yosemite, a journal: vol. 50 no. 1, vol. 57 no. 2', ''],
      ['L. C. Greene, Yosemite: the Park and its Resources (1987)', ''],
    ],
    arrive: 'Look at how the road clings to the slope. Somebody stood there with a hammer.',
    leave: 'The roads brought people, sheep and trouble. Who was going to keep order?',
  },

  {
    id: 'army',
    nav: 'Soldiers',
    theme: 'Before this park had rangers it had soldiers, and in three of those summers many of them were Black.',
    short: 'The Buffalo Soldiers, a clever trick with sheep, and names left on the map.',
    s: [
      {
        k: 'army_stereo',
        t: 'Look at their faces',
        b: ['About 500', 'Black soldiers served in Yosemite and Sequoia'],
        p: 'This is Troop D of the 9th Cavalry, on and around the Fallen Monarch in the Mariposa Grove. The tree is still there. Soldiers of the Black regiments came to be called Buffalo Soldiers. They guarded this park in 1899, 1903 and 1904. Move across the picture to look around them.',
      },
      {
        k: 'army_sheep',
        t: 'The trick with the sheep',
        b: ['189,000', 'sheep driven out in one summer, 1898'],
        p: 'The 1890 law made a national park and gave no penalty for breaking its rules. So the patrols found a clever answer. The sheep went out at one side of the park, and the herder was walked out at the other. Slide through one made-up patrol.',
      },
      {
        k: 'army_names',
        t: 'The names they left',
        b: ['18', 'of the names in this handbook came from Army patrols'],
        p: 'Officers named lakes for each other, and passes for the soldiers who found them. One name even landed on the wrong mountain. Choose a point to read its story.',
      },
    ],
    tell: {
      hook: 'Before there were park rangers here, there were soldiers. In three of those summers, many of them were Black.',
      say: 'When Congress made this a national park in 1890, it set no penalty for breaking the rules. The Army rode in from San Francisco each May, 250 miles in two weeks, with orders to stop the sheep. They could not punish anyone. So they drove a herder’s flock out one side of the park and walked the herder out the other. In 1899, 1903 and 1904 the soldiers here came from Black regiments, and a private earned about thirteen dollars a month. In the years of Jim Crow, it was their job to tell stockmen to leave. Think about what that took.',
      act: 'Split the group into pairs: one herder, one sheep. Send all the sheep to the far end of the clearing with their backs turned. Now each herder finds their own sheep without shouting. That took us a minute. In these mountains it took days.',
      ask: 'How do you protect a place when the law gives you no way to punish anyone?',
      door: 'Most of the soldiers in that photograph are not named. Several of their officers have a lake or a peak. Who decides whose name goes on a mountain?',
    },
    know: 'The officer in charge sent a report to Washington each summer. The names on the map were traced in the 1920s, while some of the men were still alive to ask.',
    sure: [
      ['Strong', 'Black regiments served in Yosemite in 1899, 1903 and 1904.'],
      ['Strong', 'Patrols separated herders from their flocks. Several accounts describe it.'],
      [
        'Limits',
        'The figure of 189,000 sheep is the agents’ own count for one summer. That year eleven civilian agents stood in for the Army.',
      ],
      ['Illustration', 'The patrol on the map is made up. It shows how the trick worked, not one real event.'],
    ],
    deep: [
      'The Army protected Yosemite each summer from 1891 to 1913. In 1898 the troops left for the war with Spain, and local men filled in. Two of them, Archie Leonard and Charles Leidig, stayed on as the first rangers.',
      'In June 1891 Captain Abram Wood estimated that nearly 90,000 sheep were waiting near the park boundary.',
      'In 1904 soldiers of the 9th Cavalry, under Major John Bigelow, laid out an arboretum near the South Fork of the Merced. One scholar calls it the first marked nature trail in a national park.',
      'Captain Charles Young, one of very few Black officers in the Army, was in charge of Sequoia National Park in the summer of 1903.',
    ],
    src: [
      ['NPS: Buffalo Soldiers in Yosemite', N + 'learn/historyculture/buffalo-soldiers.htm'],
      ['NPS: Buffalo Soldiers study', 'https://www.nps.gov/subjects/buffalosoldiers/upload/BUSO_SRS_508b.pdf'],
      ['On the Army hat and the ranger hat, History News Network', 'https://www.historynewsnetwork.org/article/136271'],
      [
        'Stereo card: Troop D, 9th Cavalry, H. C. White Company, 1905',
        'https://nmaahc.si.edu/object/nmaahc_2014.37.7.16',
      ],
      ['J. W. Bingaman, Guardians of the Yosemite (1961)', ''],
      ['L. C. Greene, Yosemite: the Park and its Resources (1987)', ''],
      ['A. F. Hall, Handbook of Yosemite National Park (1921)', ''],
      ['F. P. Farquhar, Place Names of the High Sierra (1926)', ''],
    ],
    arrive: 'Listen for hoofbeats. For more than twenty summers, that is what the law sounded like here.',
    leave: 'They left their names on this map. Who else did, and whose names were there first?',
  },

  {
    id: 'names',
    nav: 'Names',
    theme: 'Every name on this map was somebody’s decision, and often there was a name before it.',
    short: 'Fifty-nine stories behind the names, on the map, and a guessing game.',
    s: [
      {
        k: 'names_map',
        t: 'Ask any name',
        b: ['59', 'stories behind names on the map'],
        p: 'Choose a point, or pick from the list. The colors show where a name came from: Native words written down by outsiders, soldiers, scientists, working people, and others. When you stand at the place itself, you will have its story.',
      },
      {
        k: 'names_game',
        t: 'Guess the reason',
        b: ['Ten names', 'with three stories for each, and one of them is true'],
        p: 'Good practice before a season starts. Read the name, choose the story you believe, and then find it on the map.',
      },
    ],
    tell: {
      hook: 'Point to that peak. Who do you think named it? And who had already named it?',
      say: 'In the spring of 1851 soldiers captured Chief Tenaya’s people on the shore of a high lake. One of the soldiers told the chief that the lake would now carry his name. Tenaya pointed to the shining peaks at its head. “It already has a name,” he said. “We call it Py-we-ack.” The soldier wrote that the chief’s face fell. The names around us honor an officer’s daughters, a mule driver, a cook, a senator and a lost sheepdog. Every one of them was somebody’s choice, and often there was a name before it.',
      act: 'Everyone gives this spot a new name, taken from something true they can see, hear or smell right now. Share three out loud. Then I arrive and announce that from today it is called Sergeant Bob’s Flat. How does that feel?',
      ask: 'What makes a good name for a mountain?',
      door: 'Tonight, find out one older name for a place you love at home. Who would you have to ask?',
    },
    voice: {
      q: 'It already has a name; we call it Py-we-ack.',
      by: 'Chief Tenaya, 1851, as set down by Lafayette Bunnell, one of the soldiers',
      now: 'Bunnell admitted that Tenaya saw the honor as “no equivalent for the loss of his territory.” Old guidebooks explain the word as shining or glistening rocks, for the glacier-polished granite at the head of the lake.',
    },
    know: 'Most of these stories come from Francis Farquhar, who gathered letters, reports and memories in the 1920s and printed them with his sources.',
    sure: [
      ['Strong', 'Names given by the Army and the surveys. The people who chose them often wrote down why.'],
      [
        'Limits',
        'Native names and their meanings were written down by outsiders, who often disagreed. The tribes are the people to ask.',
      ],
      ['Limits', 'We do not map old village sites, here or anywhere in this handbook.'],
    ],
    deep: [
      'Regulation Peak is on the wrong mountain. The tree with the park rules nailed to it stood on the next summit north, now called Volunteer Peak.',
      'Tioga is an Iroquois word that came west with miners from New York.',
      'Dorothy Lake, Evelyn Lake and Polly Dome are named for three daughters of one superintendent, Major William Forsyth.',
      'The meaning of Wawona is unsettled. Galen Clark said “big tree.” The linguist Alfred Kroeber doubted that the word was local at all.',
    ],
    src: [
      ['F. P. Farquhar, Place Names of the High Sierra (1926)', LIB + 'place_names_of_the_high_sierra/'],
      ['L. H. Bunnell, Discovery of the Yosemite (1880)', LIB + 'discovery_of_the_yosemite/'],
      [
        'Place locations: USGS Geographic Names Information System',
        'https://www.usgs.gov/tools/geographic-names-information-system-gnis',
      ],
    ],
    arrive: 'Read the sign. Somebody chose those words.',
    leave: 'One name up there belongs to a glacier. How would you prove that a glacier is alive?',
  },

  {
    id: 'muir',
    nav: 'John Muir',
    theme: 'A man with five wooden stakes proved the experts wrong. Then he went too far himself.',
    short: 'His life, his sketchbook, five stakes in a glacier, and a famous argument.',
    s: [
      {
        k: 'muir_life',
        t: 'His life in 14 pictures',
        b: ['1838 to 1914', 'from Scotland to the Sierra Nevada'],
        p: 'A flock of sheep, a sawmill, a famous visitor, a president in the snow, and one lost fight. The last picture takes a harder look at what he wrote.',
      },
      {
        k: 'muir_sketch',
        t: 'His sketchbook from the summer of 1869',
        b: ['17 drawings', 'from the foothills to Tuolumne Meadows and Mono Lake'],
        p: 'Muir drew while the sheep were eating. Turn the pages, and read what he wrote in his diary on the same day or close to it.',
      },
      {
        k: 'muir_stakes',
        t: 'Five stakes, forty-six days',
        b: ['47 inches', 'was the farthest that a stake moved'],
        p: 'In August 1872 John Muir set five stakes in the glacier below Mount Maclure, four of them in a straight line. He came back in October. Slide through the days and watch the line bend. Only something that flows can do that.',
      },
      {
        k: 'muir_case',
        t: 'You be the judge',
        b: ['Two answers', 'and neither was completely right'],
        p: 'The state geologist, Josiah Whitney, said the floor of the Valley had dropped. Muir said ice had carved it all. Look at one piece of evidence at a time and decide who it helps. The verdict at the end is from today’s science.',
      },
    ],
    tell: {
      hook: 'How would you prove that something is moving, if it moves one inch a day?',
      say: 'In the 1860s the head of the state geological survey said that the floor of this valley had dropped, like a trapdoor. A man who had herded sheep and run a sawmill here said no: ice had carved it, and there was still living ice up there. The expert called him a “mere sheepherder.” So in August 1872 John Muir set stakes in the glacier below Mount Maclure, four of them in a straight line. Forty-six days later the line was bent. The middle had moved 47 inches. The ice was alive. Then Muir went too far. He said ice had done nearly everything. We now know that rivers had already cut deep before the ice came.',
      act: 'Stretch a string between two trees. Five people hold it, evenly spaced. On the word, they step forward 11, 18, 34, 47 and 40 inches. Now look at the string. That curve is the proof.',
      ask: 'What would you need to see before you changed your mind about something you were sure of?',
      door: 'In 2012 scientists put stakes in the same glacier. It was still moving about an inch a day. Ten years later it had slowed to three quarters of an inch, and the Lyell Glacier next to it had stopped. How many summers of inches are left?',
    },
    voice: {
      q: 'These ice-masses are seen to possess the true glacial motion.',
      by: 'John Muir, Overland Monthly, December 1872',
      now: 'Greg Stock and Robert Anderson repeated the test in 2012, in the same part of the melt season. The Maclure Glacier was moving at the same rate as in 1872, although it is much smaller.',
    },
    know: 'Muir published his numbers, so other people could repeat the test. That is the part of the story worth telling. Anyone could check him, and 140 years later somebody did.',
    sure: [
      ['Strong', 'The glacier moved in 1872 and in 2012, at about the same rate.'],
      ['Strong', 'Glaciers shaped the Valley, and rivers had cut deep into it first.'],
      ['Illustration', 'The curve between the stakes is our drawing. Only the five distances were measured.'],
    ],
    deep: [
      'The stakes, from the east bank inward: 11, 18, 34 and 47 inches. A fifth stake, farther up the ice, moved 40 inches. Galen Clark helped with the measurement.',
      'François Matthes mapped the evidence for years, and in 1930 he gave the answer that largely stands: rivers first, then several glaciations.',
      'The most recent glacier did not fill the Valley to the rim. An older and larger one did.',
      'Under the flat floor lie up to about 2,000 feet of sediment.',
    ],
    src: [
      [
        'J. Muir 1872, Living Glaciers of California',
        'https://www.walden.org/work/jmuir-living-glaciers-of-california-the-overland-monthly-dec1872/',
      ],
      ['NPS: Lyell and Maclure glaciers, 2013', N + 'learn/news/lyellglacier.htm'],
      ['NPS blog: The Lyell Glacier', NH + 'blogs/lyell-glacier.htm'],
      ['Yosemite, a journal: vol. 56 no. 2, on Whitney and Muir', ''],
      ['How old is Yosemite Valley? UC Berkeley', 'https://news.berkeley.edu/2022/10/20/how-old-is-yosemite-valley/'],
    ],
    arrive: 'Look for anything here that could have moved without leaving a note.',
    leave: 'Muir won his argument about ice. Then came one that he lost.',
  },

  {
    id: 'hetch',
    nav: 'Hetch Hetchy',
    theme: 'A city needed water, a valley was in a national park, and the whole country had to choose.',
    short: 'The valley before the dam, the long fight, letters from everywhere, and your own vote.',
    s: [
      {
        k: 'hetch_before',
        t: 'The valley before the dam',
        b: ['9 views', 'taken between 1907 and 1910'],
        p: 'Walk through the valley from the west end to the meadow under Kolana Rock. Most of what you see is under water today. Tap a picture to look closer.',
      },
      {
        k: 'hetch_fight',
        t: 'The first great fight over a national park',
        b: ['1882 to 1913', '31 years from the first plan to the vote'],
        p: 'Sixteen steps, with five Secretaries of the Interior and three presidents. Watch the answer change from no to yes to maybe, until Congress decides.',
      },
      {
        k: 'hetch_map',
        t: 'The valley under the water',
        b: ['312 feet', 'the height of the dam above the river, since 1938'],
        p: 'This map was surveyed in the 1890s, before the dam. Slide across to lift the water off. The river winds over a flat floor. The people who mapped it had no idea that this would be one of the last good looks.',
      },
      {
        k: 'hetch_letters',
        t: 'Letters from the whole country',
        b: ['13 letters', 'out of hundreds that reached Congress'],
        p: 'Each envelope is a real letter or petition. Choose one to see who wrote it, from how far away, and what they wanted.',
      },
      {
        k: 'hetch_vote',
        t: 'You vote first',
        b: ['43 to 25', 'in the Senate, December 6, 1913'],
        p: 'Here are the strongest reasons from each side, as people gave them at the time. Read them, then vote. After that you will see how Congress voted, and what happened next.',
      },
    ],
    tell: {
      hook: 'This lake is about 300 feet deep, and there is a valley under it.',
      say: 'In 1906 San Francisco shook, and then it burned. The city wanted its own water, and its engineers said the best place was here, inside a national park. John Muir called this valley “one of Nature’s rarest and most precious mountain temples.” Gifford Pinchot, who had led the Forest Service, said the greatest good for the greatest number was a reservoir. People all over the country wrote letters about a place that they had never seen. In December 1913 the Senate voted 43 to 25 for the dam. Three years later Congress created the National Park Service. Many historians think this loss is one of the reasons.',
      act: 'Draw a line on the ground. One end is “build it.” The other end is “never.” Everyone stands where they stand. Now I read four facts, one at a time. Move if your mind moves.',
      ask: 'Who got a vote here, and who was never asked?',
      door: 'Water from this valley still comes out of taps for about 2.7 million people. Some people want the valley back. What would you need to know before you decided?',
    },
    voice: {
      q: 'One of Nature’s rarest and most precious mountain temples.',
      by: 'John Muir, on Hetch Hetchy',
      now: 'Newspapers that wanted the dam called people like him “a crowd of nature lovers and fakers.” Both sides said they spoke for the public. Listen for that in the arguments you hear today.',
    },
    know: 'The votes are in the Congressional Record. The land before the dam is known from the 1890s survey, from photographs, and from the people who lived there and grazed animals there.',
    sure: [
      ['Strong', 'The votes, the dates and the size of the dam.'],
      ['Debated', 'Whether the valley should be restored, and what it would cost to store the water somewhere else.'],
      ['Limits', 'The old map was drawn at a small scale. The trail and the river are approximate.'],
    ],
    deep: [
      'The House voted for the dam on September 3, 1913, by 183 to 43, with 194 members not voting. President Wilson signed the Raker Act on December 19.',
      'Workers began to clear the valley in 1915. The contract for the dam was signed in August 1919, and the dam was finished in 1923. Sixty-seven men and one woman died. It was raised by about 85 feet between 1935 and 1938.',
      'The first water reached San Francisco in 1934. The reservoir holds 360,400 acre-feet.',
      'The valley’s name comes from a Central Miwok word for a plant with edible seeds that grew there.',
    ],
    src: [
      [
        'NPS blog: Remember Hetch Hetchy',
        N + 'blogs/Remember-Hetch-Hetchy-The-Raker-Act-and-the-Evolution-of-the-National-Park-Idea.htm',
      ],
      ['National Archives: Hetch Hetchy petitions', 'https://www.archives.gov/legislative/features/hetch-hetchy'],
      [
        'Library of Congress: How a dam paved the way for the National Park Service',
        'https://blogs.loc.gov/law/2022/12/how-a-dam-paved-the-way-for-the-national-park-service/',
      ],
      ['The 1913 hearings, in excerpts', 'https://historymatters.gmu.edu/d/5721'],
      ['Map: USGS, Yosemite sheet, surveyed in the 1890s', 'https://ngmdb.usgs.gov/topoview/'],
    ],
    arrive: 'Look at the pale band on the cliffs above the water. The lake has stood that high.',
    leave: 'After that vote, the country decided that parks needed people whose whole job was to look after them.',
  },

  {
    id: 'rangers',
    nav: 'Rangers',
    theme: 'For more than a century people here have been paid to notice things and to tell others.',
    short: 'The first to wear the badge, and a notebook you can walk through.',
    s: [
      {
        k: 'rang_line',
        t: 'The first to wear the badge',
        b: ['$50 a month', 'for the first two rangers, in 1898'],
        p: 'Step through a century of firsts: the first guardian, the first rangers, the first woman with a badge, the first free nature walk. Every ranger today stands in this line.',
      },
      {
        k: 'rang_notes',
        t: 'Walk through the notebook',
        b: ['33 days', 'from the rangers’ own magazine, 1922 to 1980'],
        p: 'Each dot is something that a ranger or naturalist saw and wrote down. Left to right is the time of year. Bottom to top is the year. Choose a dot to read it. Try to find one from this month.',
      },
    ],
    tell: {
      hook: 'What if your job was to notice things, and to write them down for somebody who is not born yet?',
      say: 'In July 1922 the naturalists here started a small magazine, Yosemite Nature Notes. They went out, looked hard, and wrote down what they saw. A chipmunk eating bark. A dipper in a garden brook. Nine bears in one evening. None of it looked important. Years later, notes like those are how we know what was normal, so that we can see what has changed.',
      act: 'Two minutes of silence, then one sentence. Everyone writes down one thing they see that somebody in 2126 might want to know. Read a few aloud. Put the date and the place on it.',
      ask: 'What is so ordinary here today that nobody is writing it down?',
      door: 'Keep your sentence. Or give it to science: a photo with a date and a place is a page in the same notebook.',
    },
    voice: {
      q: 'I didn’t join the Park Service for money; I get paid in gasps.',
      by: 'Ranger Shelton Johnson, High Country News, 2016',
      now: 'Johnson was looking through Yosemite’s archive when he found a faded 1899 photograph of five Black soldiers in the high country. He has spent years telling their story. One picture, and one person who noticed it, changed what this park says about itself.',
    },
    know: 'The rangers’ magazine ran from 1922 to 1961 and was revived later. The notes here were chosen by hand from scanned issues and checked against the page.',
    sure: [
      ['Strong', 'Dates and names, as printed in the magazine and in ranger histories.'],
      ['Limits', 'A single sighting is a story. It becomes data when many people do it for many years.'],
      ['Limits', 'Some old notes describe feeding or handling animals. That was normal then. It is not now.'],
    ],
    deep: [
      'Galen Clark became the first guardian of the Yosemite Grant in 1866. There were no park rangers yet anywhere.',
      'Clare Marie Hodges rode patrol in the summer of 1918, when men had gone to war. She is usually called the first woman ranger in the National Park Service.',
      'Enid Michael was a ranger-naturalist here from 1921, for about twenty summers. She wrote 537 articles and had collected about 1,000 plant specimens by 1929.',
      'Maggie Howard, whose Paiute name was written Ta-bu-ce, demonstrated acorn cooking and basket work for the museum from 1929 to 1942.',
      'The Yosemite Field School trained naturalists here from 1925 until the early 1950s, with five years off for the war.',
    ],
    src: [
      ['NPS: Women in Yosemite', N + 'learn/historyculture/women.htm'],
      ['NPS: Clare Marie Hodges', 'https://www.nps.gov/articles/000/clare-marie-hodges.htm'],
      ['National Endowment for the Arts: Julia Parker', 'https://www.arts.gov/honors/heritage/julia-parker'],
      ['J. W. Bingaman, Guardians of the Yosemite (1961)', LIB + 'guardians_of_the_yosemite/'],
      ['Yosemite Nature Notes', LIB + 'yosemite_nature_notes/'],
      [
        'High Country News 2016: From Detroit to Yosemite',
        'https://www.hcn.org/articles/from-detroit-to-yosemite-the-journey-of-shelton-johnson-champion-of-the-buffalo-soldiers',
      ],
    ],
    arrive: 'Before I say anything, take one minute and notice something.',
    leave: 'Noticing is half of the job. The other half is deciding what to do. Would you have decided well?',
  },

  {
    id: 'minds',
    nav: 'Changing minds',
    theme: 'Every generation here was sure it was doing the right thing.',
    short: 'Take the superintendent’s chair for eight real decisions.',
    s: [
      {
        k: 'minds_game',
        t: 'Your turn in the chair',
        b: ['Eight decisions', 'all of them real'],
        p: 'The year is on the desk, and so is what people knew at the time. Choose. Then find out what was done and how it turned out. The last decision has no answer yet.',
      },
      {
        k: 'minds_bars',
        t: 'How long it took',
        b: ['96 years', 'from the first Firefall to the last'],
        p: 'Each bar is something that people did here because it seemed right, from the year it started to the year it stopped. Look at how many were running at the same time. What would today’s bars be?',
      },
    ],
    tell: {
      hook: 'At nine o’clock on summer nights, men pushed a bonfire off that cliff. People sang. Some of them wept. Would you have stopped it?',
      say: 'It was called the Firefall. It ran, with a few breaks, from about 1872 to 1968. The director who ended it said it was as fitting here as “horns on a rabbit.” This park is full of stories like that. We fed garbage to bears as a show. The state paid hunters for dead mountain lions. Crews put out every fire they could. These were not bad people. They loved this place and used the best idea they had. Then somebody looked at the evidence and had the nerve to say stop.',
      act: 'Read one real decision aloud and stop before the ending. Everyone votes by walking to one side or the other. Then tell them what was done and what happened.',
      ask: 'What are we doing here today that people will shake their heads at in fifty years?',
      door: 'Write down your guess and keep it. Changing your mind in time is a skill, and this place needs people who have it.',
    },
    know: 'Each decision is in the park’s own reports, in journals of the time, or in later histories. The scores in the game are only for fun.',
    sure: [
      ['Strong', 'What was done, and roughly when.'],
      ['Debated', 'Some of the lessons. Scientists still argue about how strongly lions control deer.'],
      [
        'Limits',
        'It is easy to judge with a hundred years of hindsight. The game tries to show what people knew at the time.',
      ],
    ],
    deep: [
      'The Firefall was stopped from 1913 to 1917, as a punishment for the man who ran it. It went on through the Second World War.',
      'In 1933 the last 27 tule elk were moved from a pen in the Valley to the Owens Valley, where the herd has lived ever since.',
      'Needleminer moths turned lodgepole forests gray in 1903 to 1921, 1933 to 1941 and 1947 to 1963. DDT was tried on 20 acres in 1949, and airplanes spread it over 11,000 acres in 1953. It did little good. Other sprays went on into the 1980s.',
      'Mirror Lake was dredged for years to keep it a lake. The last digging was in 1971. It is slowly turning into a meadow, which is what it was doing before we arrived.',
    ],
    src: [
      ['The Firefall', 'https://www.history.com/articles/firefall-yosemite-national-park'],
      ['NPS: Horsetail Fall', N + 'planyourvisit/horsetailfall.htm'],
      ['NPS: Fire history', N + 'learn/nature/firehistory.htm'],
      ['F. L. Olmsted’s report of 1865', LIB + 'olmsted/'],
      ['J. Grinnell and T. I. Storer, Animal Life in the Yosemite (1924)', 'https://npshistory.com/publications/yose/grinnell-storer/contents.htm'],
      ['NPS blog: Yosemite’s ghost forests', N + 'blogs/yosemites-ghost-forests.htm'],
      ['M. E. Beatty 1943, Bears of Yosemite', ''],
      ['C. P. Russell, One Hundred Years in Yosemite (1947)', LIB + 'one_hundred_years_in_yosemite/'],
      ['Yosemite, a journal: vol. 50 no. 1, vol. 61 no. 2', ''],
      [
        'NPS: Restoring giant sequoia groves, 2024',
        'https://home.nps.gov/articles/000/restoring-giant-sequoia-groves-post-high-severity-wildfires-2024.htm',
      ],
      ['Yale E360: Groups sue over sequoia planting', 'https://e360.yale.edu/digest/sequoia-planting-lawsuit'],
    ],
    arrive: 'Look at the top of that cliff and picture a fire there, every summer night.',
    leave: 'Now the people making decisions here include you.',
  },

  {
    id: 'people',
    nav: 'Visitors',
    theme: 'In 1865 one man guessed that millions of people would come, and that small harms would add up.',
    short: 'From 653 visitors in ten years to more than four million in one.',
    s: [
      {
        k: 'visit_dots',
        t: 'From hundreds to millions',
        b: ['653', 'visitors in the first ten years together'],
        p: 'Slide from the first tourists to today and watch the crowd grow. In 2025 a crowd the size of those first ten years arrived about every 80 minutes, day and night, on average.',
      },
      {
        k: 'visits',
        t: 'Read history in one line',
        b: ['5.0 million', 'visits in 2016, the busiest year'],
        p: 'In 1906 about 5,400 people visited. Follow the line and read history in it: the first cars, the Depression, the Second World War, the 1997 flood, the pandemic. Hover to read any year.',
      },
      {
        k: 'months',
        t: 'The season is stretching',
        b: ['136,000', 'visits in January 2025, twice the January of 1980'],
        p: 'Slide through the years and watch the shape. Summer is still the peak, but spring and autumn have filled in. Rangers feel this as the season that no longer ends. So do bears, meadows and roads.',
      },
      {
        k: 'rules',
        t: 'One night in the wild',
        b: ['58%', 'of the park: sleep out with a permit, and a fire in an old ring'],
        p: 'Almost all of Yosemite is wilderness, but the rules are not the same everywhere. Close to roads and to the Valley nobody may camp in the wild. High up you may sleep, but not burn wood, because wood grows back so slowly up there. Everywhere in the wilderness, food goes into a bear canister. Turn the map and find a place where you could spend the night.',
      },
    ],
    tell: {
      hook: 'In its first ten years as a place for tourists, Yosemite had 653 visitors. That many now arrive about every 80 minutes.',
      say: 'In 1865 Frederick Law Olmsted, who designed Central Park, was asked how this place should be looked after. A few hundred people came that year. He wrote that in a century the visitors would be counted by millions, and that small harms would add up. He asked for rules, for a road, and for a park that would never belong only to the rich. Other commissioners put his report away, and it was not printed until 1952. In 1965, a century after he wrote it, more than 1.6 million people came.',
      act: 'Everyone sets one small pebble on this rock. It is nothing. Now picture the pile tonight, if every one of today’s 12,000 visitors did the same.',
      ask: 'What small thing would you not do here if you knew that four million other people would do it too?',
      door: 'Olmsted believed that places like this belong to everyone. How do we keep the door open and the place whole?',
    },
    voice: {
      q: 'The slight harm which the few hundred visitors of this year might do, if no care were taken to prevent it, would not be slight, if it should be repeated by millions.',
      by: 'Frederick Law Olmsted, 1865',
      now: 'The counts at the gates prove him right. The park passed one million visits in 1954 and four million in 1996.',
    },
    know: 'Early numbers come from James Hutchings, who ran a hotel in the Valley and printed the counts in his book. Later ones come from the park’s monthly counts.',
    sure: [
      ['Strong', 'The rise from hundreds to millions.'],
      ['Limits', 'A visit is not a person. Someone who comes twice counts twice.'],
      [
        'Limits',
        'Counts before 1979 come from compiled lists, and the method changed over time. We have no counts here for 1887 to 1905.',
      ],
    ],
    deep: [
      'Hutchings’s counts: 147 in 1864, 1,122 in 1869 when the railroad across the country opened, and 2,711 in 1874 when the first wagon roads opened.',
      'Olmsted on who parks are for: “It is the will of the Nation… that this scenery shall never be private property.”',
      'From 1943 to 1945 the Ahwahnee Hotel was a Navy hospital. Visits fell to 116,682 in 1943.',
      'January 2025 had twice the visits of January 1980.',
    ],
    src: [
      ['F. L. Olmsted, Yosemite and the Mariposa Grove: A Preliminary Report, 1865', LIB + 'olmsted/'],
      ['J. M. Hutchings, In the Heart of the Sierras (1886)', LIB + 'in_the_heart_of_the_sierras/'],
      ['Data: NPS visitor use statistics 1979–2025', 'https://irma.nps.gov/Stats/'],
      ['Visits 1906–1978, compiled list', 'https://nationalparked.com/yosemite/visitation-statistics'],
      ['Yosemite National Park map data: no-camping areas, no-campfire zone', 'https://yose-nps.opendata.arcgis.com/'],
      ['NPS: Wilderness regulations', 'https://www.nps.gov/yose/planyourvisit/wildregs.htm'],
    ],
    arrive: 'Count the people you can see from here. Then keep that number in your head.',
    leave: 'Millions of people, and each of them has a question. Let us get ready for them.',
  },
];
