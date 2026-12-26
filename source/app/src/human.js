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
    theme: 'Indigenous peoples have lived with and cared for this land for thousands of years, and they are still here today.',
    short: 'A seasonal year in Yosemite Valley, trade over the crest, cultural burning, and 1851 to today.',
    s: [
      {
        k: 'first_year',
        t: 'A year in Yosemite Valley',
        b: ['Every season', 'brought its own harvest, and many traditions continue today'],
        p: 'Before grocery stores, this entire mountain landscape served as a seasonal pantry where every food had its time. Choose a season to see what grew ready and how Miwok and Paiute families prepared it, drawn from the park’s public plant-use pages.',
      },
      {
        k: 'first_trade',
        t: 'Over the crest',
        b: ['2,000 pounds', 'of acorns could be stored by one family'],
        p: 'Each summer, Native American traders crossed the Sierra Nevada. Acorns traveled east, while obsidian, salt, and pine nuts traveled west. Every piece of obsidian in Yosemite’s historic caches came from east of the crest. Choose an item to watch it travel; routes are drawn broadly on purpose.',
      },
      {
        k: 'pollen',
        t: 'Fire with a purpose',
        b: ['Centuries', 'of cultural burning preserved in mud'],
        p: 'Sediment at the bottom of ponds and meadows traps pollen and charcoal in chronological layers, year after year. At three sites in the park, the plants that grew are better explained by Indigenous burning than by climate alone. Two of those three signals end around 1850, when Native people were attacked and forced from their homes; the third fades around 1880.',
      },
      {
        k: 'first_now',
        t: '1851 to today',
        b: ['Seven Tribes', 'are formally associated with Yosemite today'],
        p: 'Many histories of Yosemite stop mentioning Native American people in 1851. This timeline does not: step through the years from the 1851 military campaign to the cultural fire lit in December 2025.',
      },
    ],
    tell: {
      hook: 'When the first tourists arrived, they marveled that Yosemite Valley looked like a tended park. Almost none of them asked who the gardeners were.',
      say: 'The open meadows and wide-spaced oaks visitors admired were no accident. Native American people burned this ground purposefully for food, basket materials, clear sightlines, and easier travel. In 1851, a state battalion drove them out and burned their homes and acorn stores. Yet families returned, worked here, raised children here, and carried their knowledge forward. Today, seven sovereign Tribes remain tied to this park. In December 2025, a new cultural burning program lit its first fire, and about 900 acres of nearby homeland were returned.',
      act: 'Stack all backpacks in one pile and estimate their combined weight. A single family might store about 2,000 pounds of acorns for winter. How many of these piles would that equal? Discuss who gathers it, who carries it, and what happens if the oaks have a lean year.',
      ask: 'As you look at the trees, open meadows, and rocks around us, what signs of human care might you be seeing, and how could you tell?',
      door: 'The best next step is not another fact from this handbook, but hearing directly from the people whose home this is. Visit the Indian Village of Ahwahnee and look for programs led by Tribal members.',
    },
    voice: {
      q: 'I tell the story of a people very much alive and present.',
      by: 'Emily Dayhoff, park ranger and cultural demonstrator, Southern Sierra Miwuk and Chukchansi, 2023',
      now: 'Members of all seven traditionally associated Tribes live in and around Yosemite today. Their stories belong to them, and the Tribes themselves are the authorities to ask.',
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
      H('p', {}, s, 'Seven Tribes are formally associated with Yosemite National Park. Each speaks for itself:');
      const u = H('ul', {}, s);
      TRIBES.forEach(([n, h]) => link(H('li', {}, u), n, h));
    },
    know: 'Tribal elders and families hold most of this knowledge, and it is theirs to share. What appears here draws from Yosemite’s public pages, public statements of Tribal leaders, and pollen and charcoal counted in sediment cores. Most written accounts from the 1850s come from the men who arrived to remove Native residents.',
    sure: [
      [
        'Strong',
        'Indigenous peoples have lived here for thousands of years. The park cites as long as 8,000 years, while several Tribes affirm they have been here since time immemorial.',
      ],
      ['Probable', 'Human burning shaped vegetation at the three pollen-core sites, though sediment dating carries an error of decades.'],
      ['Limits', 'Accounts of 1851 were mostly written down by soldiers; read them with that perspective in mind.'],
      ['Limits', 'Sediment cores cannot reveal who burned or why. That knowledge belongs to the Tribes and should come from them.'],
    ],
    deep: [
      'Place names: linguists read “Yosemite” as “those who kill,” a name used by neighbors. Residents of the valley called their home Ahwahnee, often explained as “mouth” for the shape of the opening, though older books give other readings.',
      'Around 1891, Native residents sent a petition to the president and Congress: “this valley was not given to us by our fathers for a day, or a year, but for all time.” Artist Charles Robinson likely helped put it on paper.',
      'Ancestors of six of today’s seven traditionally associated Tribes signed federal treaties that the US Senate never ratified.',
      'The Southern Sierra Miwuk Nation petitioned for federal recognition in 1982. In 2018, the federal government proposed to deny it; in 2026, the petition remained open. The Mono Lake Kootzaduka’a Tribe is also not federally recognized.',
      'The Wahhoga village site was in use as early as 1200 to 650 BC, and a Native village stood there again from 1930 until 1969.',
      'Burning signals by site: Woski Pond from about 1290 to the 1850s, Wawona Meadow from about 1590 to 1850, and Swamp Lake from about 1300 to 1500 and from 1610 to 1880 (Klimaszewski-Patterson 2023).',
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
    arrive: 'People tended this ground long before anyone drew a park boundary around it.',
    leave: 'Indigenous stewardship shaped the valley that newcomers arrived to photograph. What did those early cameras choose to leave out of the frame?',
  },

  {
    id: 'pictures',
    nav: 'Pictures',
    theme: 'Most lawmakers who voted to protect Yosemite in 1864 had seen the valley only in photographs.',
    short: 'Look through an 1868 stereo viewer and learn how to read an early Yosemite photograph.',
    s: [
      {
        k: 'pic_stereo',
        t: 'Look with both eyes',
        b: ['1859', 'year of the first Yosemite photographs'],
        p: 'Before postcards, parlors featured stereo cards: two photographs taken a few inches apart that your brain merges into a single deep scene. Explore three real cards brought back to life by moving across the image or putting on red-and-blue glasses.',
      },
      {
        k: 'pic_gallery',
        t: 'Read the photograph',
        b: ['18 by 22 inches', 'glass plates Carleton Watkins packed into Yosemite by mule'],
        p: 'Every photograph reflects deliberate choices: where to stand, what light to wait for, and what to leave outside the frame. Each historic image here holds details to uncover. Select a photograph to inspect it closely.',
      },
      {
        k: 'pic_law',
        t: 'From sketch to federal law',
        b: ['9 years', 'from the first tourist’s drawing to a law signed by Lincoln'],
        p: 'Follow early images as they traveled east. In 1855, few people outside California had heard of Yosemite Valley; by 1864, the US Senate was ready to set it aside, even though few senators had ever visited.',
      },
    ],
    tell: {
      hook: 'Close one eye, then switch to the other. Each eye sees a slightly different picture, and in the 1860s people paid eagerly for photographs that captured that depth.',
      say: 'In 1861, photographer Carleton Watkins arrived with mules hauling a crate-sized camera and glass plates as large as windowpanes. He had to coat, expose, and develop every plate inside a dark tent on the spot before it dried. Prints traveled east. A businessman sent a set to a senator, and later accounts say they passed from hand to hand in Washington. In 1864, amid the Civil War, President Lincoln signed a law protecting a valley he never saw in person. Photographs hold immense power, yet they also edit reality. Look for the Native people who lived here and notice how rarely they appear.',
      act: 'Have everyone frame a view with two hands, choosing one image of this place to send someone who will never visit. Then ask each person to tell a neighbor what they chose to leave out.',
      ask: 'If a single photograph had to persuade a stranger to protect Yosemite, what would you put inside the frame?',
      door: 'The next photograph you take here becomes a historical record of today’s Yosemite. What do you want it to show a century from now?',
    },
    voice: {
      q: '… rapidly passing away.',
      by: 'Albert Bierstadt, painter, describing Native American life in a letter of July 1859',
      now: 'He was wrong. Bierstadt painted a California gathering as if it were one of the last, yet descendants of this region’s Indigenous peoples live and work in Yosemite today, including rangers wearing the National Park Service uniform.',
    },
    know: 'Museum records document each maker and date, marking uncertain curator estimates with “about.” Depth in the interactive stereo viewer is computed by comparing the left and right photographs.',
    sure: [
      [
        'Strong',
        'Weed photographed Yosemite Valley in 1859 and Watkins followed in 1861. Watkins exhibited his prints in New York in 1862, and Congress passed the protection law in 1864.',
      ],
      [
        'Probable',
        'Watkins’s photographs likely helped the law pass. Later reports note that prints circulated in Washington, though no record documents exactly who saw them.',
      ],
      [
        'Illustration',
        'Motion in the stereo viewer is generated by a computer from the two photographs and contains small depth errors.',
      ],
    ],
    deep: [
      'The New York Times praised Watkins’s 1862 exhibition: “As specimens of the photographic art they are unequaled.” Painter Albert Bierstadt saw the show and traveled to Yosemite the next summer.',
      'Watkins lost his glass negatives in the 1870s when his gallery failed. Their new owner, I. W. Taber, reprinted them under his own name; two photographs in this gallery carry the Taber label.',
      'Eadweard Muybridge signed his early Yosemite photographs “Helios.” Museum curators note that he felled trees blocking his view and climbed to “points where his packers refused to follow him.”',
      'Steamship company agent Israel Raymond sent Senator John Conness a letter and a set of Watkins’s large prints. Conness introduced the bill in March 1864; both men now have mountains named for them.',
      'George Fiske lived in Yosemite Valley through the winters, capturing winter storms and snowscapes that summer photographers missed.',
      'All photographs on this page come from Smithsonian museums, which released them free of rights.',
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
    arrive: 'Stand still and study this view as if you had to describe it in a letter to someone far away.',
    leave: 'Photographs drew travelers from across the country. Once they decided to come, how did they reach Yosemite?',
  },

  {
    id: 'roads',
    nav: 'Roads',
    theme: 'Every smooth mile into Yosemite rests on the hard labor of the workers who built it.',
    short: 'Race a mule against a car and trace how crews built the Tioga Road in 130 days.',
    s: [
      {
        k: 'road_race',
        t: 'Sixty miles to go',
        b: ['19 hours', 'for the final 60 miles in one day by mule'],
        p: 'Five travelers depart 60 miles from Yosemite Valley at 6 am. The rider on the mule is Horace Greeley, a famed newspaper editor who had not sat in a saddle for 30 years. Start the clock to see who arrives in time for supper, using speeds from real trips.',
      },
      {
        k: 'road_tioga',
        t: 'A road in 130 days',
        b: ['56½ miles', 'built by hand across the Sierra Nevada in the summer of 1883'],
        p: 'A silver mining company wanted a wagon route to its mine, so about 250 Chinese and 90 European American workers carved this road in 130 days. Select Play to follow the crews over the mountains. The mine closed the next summer, yet the road remains.',
      },
      {
        k: 'road_who',
        t: 'Who built it, who cooked, who endured',
        b: ['23 miles', 'of the Wawona Road built in four and a half months'],
        p: 'Chinese workers built Yosemite’s early wagon roads, while Chinese cooks and laundry workers kept its hotels running. Discriminatory laws and employers later pushed them out, and guidebooks left them out for decades. Step through their story.',
      },
    ],
    tell: {
      hook: 'How long did it take you to drive here today? In 1859, a famous traveler covered the final 60 miles in one day on a mule and had to be lifted off.',
      say: 'Newspaper editor Horace Greeley had not sat in a saddle for 30 years when he left at 6 am and reached Yosemite Valley at 1 am, going straight to bed without supper. Sixteen years later, visitors could ride up from Wawona in a stagecoach because crews of mostly Chinese laborers had cut that road by hand in four and a half months. In 1883, about 250 Chinese men and 90 European American workers built a road straight across the Sierra Nevada in 130 days. Every time you drive here, you travel on their work.',
      act: 'Measure seven feet along the ground. On average, that span represents one worker’s daily share of finished mountain road cut through rock and roots with hand tools. Stand inside it and estimate how many of those spans stretch between you and your car.',
      ask: 'Who built the road you drove in on today, and how would you find out?',
      door: 'Stop at the historic laundry building in Wawona, where this story is interpreted, then find Sing Peak on a map, a mountain named for a Yosemite cook.',
    },
    voice: {
      q: 'I am confident no greenhorn ever did.',
      by: 'Horace Greeley, on riding from Bear Valley to Yosemite in one day, August 1859',
      now: 'Greeley stayed one day and rode back out covered in boils, yet he still called Yosemite the continent’s greatest marvel and urged California to protect the giant sequoias.',
    },
    know: 'Travel times come from letters, guidebooks, and park reports. The 1883 construction dates come from the road engineer’s report to the company; the day-by-day pace on the map assumes steady progress that no real mountain road ever experienced.',
    sure: [
      [
        'Strong',
        'Construction on the Tioga Road began April 27 and finished September 4, 1883, built predominantly by Chinese workers.',
      ],
      ['Probable', 'Race speeds represent averages drawn from single trips or published timetables.'],
      ['Limits', 'The map follows today’s Tioga Road alignment; the 1883 road followed a different route in places.'],
    ],
    deep: [
      'The first stagecoach traveled the Wawona Road before construction finished: workers dismantled the coach, carried it across an unfinished 300-yard gap, and reassembled it while passengers walked.',
      'The first two wagon roads into Yosemite Valley opened a month apart in June and July 1874. Advertisements promised “36 hours from San Francisco to Yosemite, avoiding any horseback riding.”',
      'Starting in 1907, a train ran from Merced to El Portal in about four hours, leaving 14 miles by horse stage taking roughly four more hours. In 1913, a motor stage cut that stretch to an hour and 35 minutes by one account, though a park page cites about three hours.',
      'After the All-Year Highway opened in July 1926, visits climbed from 274,000 in 1926 to 490,000 in 1927. Railroad service ended in 1945.',
      'In 1915, Stephen Mather, later the first director of the National Park Service, bought the abandoned Tioga Road for $15,500 and sold it to the federal government for $10.',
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
    arrive: 'Notice how the road clings to the granite slope. Workers once stood along that ledge with hammers.',
    leave: 'New roads brought visitors, livestock, and conflict. Who stepped in to keep order in the young national park?',
  },

  {
    id: 'army',
    nav: 'Soldiers',
    theme: 'Before Yosemite had park rangers, US Army soldiers patrolled its backcountry, and during three summers many of them were Black.',
    short: 'The Buffalo Soldiers, a clever tactic against illegal grazing, and the names patrols left on Yosemite’s map.',
    s: [
      {
        k: 'army_stereo',
        t: 'Look at their faces',
        b: ['About 500', 'Black soldiers served in Yosemite and Sequoia national parks'],
        p: 'This stereograph shows Troop D of the 9th Cavalry gathered on and beside the Fallen Monarch in the Mariposa Grove, a tree still standing today. Soldiers of the Black US Army regiments came to be called Buffalo Soldiers, and they guarded Yosemite in 1899, 1903, and 1904. Move across the image to explore the scene.',
      },
      {
        k: 'army_sheep',
        t: 'The trick with the sheep',
        b: ['189,000', 'sheep driven out of the park in one summer, 1898'],
        p: 'The 1890 act established Yosemite National Park without setting any penalty for breaking its rules. Patrols found a clever deterrent: driving a herder’s flock out one side of the park and walking the herder out the opposite side. Slide through one illustrative patrol.',
      },
      {
        k: 'army_names',
        t: 'The names they left',
        b: ['18', 'place names in this handbook came from US Army patrols'],
        p: 'Officers named alpine lakes for fellow officers and mountain passes for the soldiers who found them. One name even landed on the wrong peak. Select any point to read its story.',
      },
    ],
    tell: {
      hook: 'Before Yosemite had park rangers, US Army cavalry guarded these trails, and during three of those summers many of the soldiers were Black.',
      say: 'When Congress established Yosemite National Park in 1890, it set no legal penalty for breaking park rules. Each May, US Army troops rode 250 miles from San Francisco in two weeks under orders to halt illegal sheep grazing. Unable to fine or arrest violators, patrols drove a herder’s flock out one side of the park and walked the herder out the other. In 1899, 1903, and 1904, soldiers from Black regiments carried out that mission, with privates earning about $13 a month. During the Jim Crow era, ordering stockmen to leave park lands required extraordinary resolve.',
      act: 'Split the group into pairs as herder and sheep, and send all sheep to the far end of a clearing with their backs turned. Have each herder locate their own sheep without shouting. What took us one minute took herders days across rugged mountain country.',
      ask: 'How do you protect public lands when the law gives you no formal way to penalize rule-breakers?',
      door: 'Most of the soldiers in that Fallen Monarch photograph remain unnamed, while several of their officers have lakes or peaks on the map. Who decides whose name goes on a mountain?',
    },
    know: 'Each summer, the commanding officer filed an official report to Washington. Researchers traced many military map names in the 1920s while some of those soldiers were still alive to ask.',
    sure: [
      ['Strong', 'Black US Army regiments served in Yosemite in 1899, 1903, and 1904.'],
      ['Strong', 'Multiple accounts document patrols separating herders from their flocks at opposite boundaries.'],
      [
        'Limits',
        'The figure of 189,000 sheep comes from the agents’ own count during the summer of 1898, when 11 civilian agents stood in for the US Army.',
      ],
      ['Illustration', 'The patrol on the map is made up to illustrate how the boundary tactic worked rather than one specific event.'],
    ],
    deep: [
      'The US Army protected Yosemite each summer from 1891 to 1913. When troops left in 1898 for the war with Spain, local civilians filled in; two of them, Archie Leonard and Charles Leidig, stayed on as the first park rangers.',
      'In June 1891, Captain Abram Wood estimated that nearly 90,000 sheep waited just outside the park boundary.',
      'In 1904, 9th Cavalry soldiers under Major John Bigelow laid out an arboretum near the South Fork of the Merced River, which one scholar calls the first marked nature trail in a national park.',
      'Captain Charles Young, one of very few Black officers in the US Army, was in charge of Sequoia National Park during the summer of 1903.',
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
    arrive: 'Listen for hoofbeats along the trail. For more than 20 summers, that was what the law sounded like in Yosemite.',
    leave: 'Army patrols left their names across Yosemite’s map. Who else named these landmarks, and whose names came first?',
  },

  {
    id: 'names',
    nav: 'Names',
    theme: 'Every place name on a Yosemite map reflects a human decision, and often an older Indigenous name came before it.',
    short: 'Explore 59 place-name stories on the map, test your knowledge in a guessing game, and read what people wrote about 43 places.',
    s: [
      {
        k: 'names_map',
        t: 'Ask any name',
        b: ['59', 'stories behind names on the map'],
        p: 'Select a point on the map or choose from the list. Colors group names by origin: Native words recorded by outsiders, US Army soldiers, scientists, working people, and others. When you stand at the landmark itself, you will carry its story.',
      },
      {
        k: 'names_game',
        t: 'Guess the reason',
        b: ['Ten names', 'with three stories apiece, and only one true'],
        p: 'Good preparation before a season starts: read each name, choose the origin story you believe, and locate the feature on the map.',
      },
      {
        k: 'notes_map',
        t: 'Written on the spot',
        b: ['73 notes', 'about 43 places, 1851 to 1958'],
        p: 'Long before cameras were common, people carried Yosemite home in words. Each light marks a cliff, a lake, a fall, or a grove that someone described in a letter, a book, or Yosemite Nature Notes. Select a light to fly there and read the note, or press Play to follow the writers from the oldest to the newest. Half Dome alone has seven notes: in 1863 William Brewer calls it entirely inaccessible, and later writers tell of the first climb, a campfire on top, and lightning on the cables. Where the park has changed, a line says what is true today.',
      },
    ],
    tell: {
      hook: 'Point to a peak on the skyline. Who do you think named it, and who had already named it long before?',
      say: 'In the spring of 1851, soldiers captured Chief Tenaya’s people along the shore of a high lake. One soldier informed the chief that the lake would now carry his name. Tenaya pointed toward the shining peaks at its head. “It already has a name,” he said. “We call it Py-we-ack.” The soldier wrote that the chief’s face fell. Today’s map honors an officer’s daughters, a mule driver, a cook, a senator, and even a lost sheepdog. Every name reflects someone’s choice, and often an older name came first.',
      act: 'Have everyone give this exact spot a new name drawn from something tangible they can see, hear, or smell right now. Share three aloud. Then step forward and announce that starting today it is called Sergeant Bob’s Flat. Ask how that sudden renaming feels.',
      ask: 'What makes a worthy, respectful name for a mountain?',
      door: 'Tonight, look up one older Indigenous name for a place you love at home. Who would you need to ask to learn it accurately?',
    },
    voice: {
      q: 'It already has a name; we call it Py-we-ack.',
      by: 'Chief Tenaya, 1851, as recorded by Lafayette Bunnell, one of the soldiers',
      now: 'Bunnell admitted that Tenaya saw the honor as “no equivalent for the loss of his territory.” Older guidebooks explain Py-we-ack as shining or glistening rocks, referring to the glacier-polished granite at the head of the lake.',
    },
    know: 'Most of these stories come from Francis Farquhar, who gathered letters, reports, and memories in the 1920s and published them with his sources.',
    sure: [
      ['Strong', 'Names assigned by the US Army and geological surveys are well documented because the people who chose them often recorded why.'],
      [
        'Limits',
        'Outsiders transcribed Native names and meanings and often disagreed. Yosemite’s associated Tribes are the right authorities to ask.',
      ],
      ['Limits', 'Historic Native village sites are never mapped here or anywhere in this handbook to protect cultural sites.'],
    ],
    deep: [
      'Regulation Peak sits on the wrong mountain: the tree bearing nailed park rules actually stood on the next summit north, now called Volunteer Peak.',
      'Tioga is an Iroquois word brought west by miners from New York.',
      'Dorothy Lake, Evelyn Lake, and Polly Dome honor three daughters of one superintendent, Major William Forsyth.',
      'The meaning of Wawona remains unsettled: Galen Clark translated it as “big tree,” whereas linguist Alfred Kroeber doubted the word was local at all.',
    ],
    src: [
      ['F. P. Farquhar, Place Names of the High Sierra (1926)', LIB + 'place_names_of_the_high_sierra/'],
      ['L. H. Bunnell, Discovery of the Yosemite (1880)', LIB + 'discovery_of_the_yosemite/'],
      [
        'Place locations: USGS Geographic Names Information System',
        'https://www.usgs.gov/tools/geographic-names-information-system-gnis',
      ],
    ],
    arrive: 'Read the trailhead sign carefully. Someone chose every word carved into it.',
    leave: 'One high-country name belongs to a glacier. How would you prove that a field of ice is alive and moving?',
  },

  {
    id: 'muir',
    nav: 'John Muir',
    theme: 'With five wooden stakes, John Muir proved the experts wrong about Sierra Nevada glaciers, though he overstated what ice alone had carved.',
    short: 'His life, his 1869 sketchbook, five stakes in a glacier, and a famous geological debate.',
    s: [
      {
        k: 'muir_life',
        t: 'His life in 14 images',
        b: ['1838 to 1914', 'from Scotland to the Sierra Nevada'],
        p: 'Follow Muir’s path past a flock of sheep, a valley sawmill, a celebrated visitor, a president camped in snow, and a bitter conservation loss. The final image examines his troubling early writings honestly.',
      },
      {
        k: 'muir_sketch',
        t: 'His sketchbook from summer 1869',
        b: ['17 drawings', 'from the foothills to Tuolumne Meadows and Mono Lake'],
        p: 'Muir sketched the mountains while tending sheep in the meadows. Turn the pages to pair each drawing with entries he wrote in his journal on or near the same day.',
      },
      {
        k: 'muir_stakes',
        t: 'Five stakes, 46 days',
        b: ['47 inches', 'farthest distance a wooden stake moved'],
        p: 'In August 1872, John Muir drove five wooden stakes into the glacier below Mount Maclure, placing four in a straight line. When he returned in October, the line had bowed downhill. Move through the days to watch the curve form, proving the ice flowed.',
      },
      {
        k: 'muir_case',
        t: 'Weigh the evidence',
        b: ['Two theories', 'and neither told the complete story'],
        p: 'State Geologist Josiah Whitney argued that Yosemite Valley’s floor had collapsed downward, while Muir credited glaciers with nearly all the carving. Examine each clue in turn and decide which argument it supports before reading today’s geological verdict.',
      },
    ],
    tell: {
      hook: 'How would you prove something is moving if it advances only an inch a day?',
      say: 'In the 1860s, California’s state geologist insisted that Yosemite Valley’s floor had dropped suddenly like a trapdoor. A former sheepherder and sawmill operator disagreed, arguing that flowing ice had sculpted the valley and that living glaciers still clung to the high peaks. Dismissed by the expert as a “mere sheepherder,” John Muir tested his claim in August 1872 by driving stakes into the glacier below Mount Maclure, four of them in a straight line. Forty-six days later, the line had curved downhill, with the center shifting 47 inches. The ice was flowing. Yet Muir pushed his theory too far by claiming glaciers did nearly everything; modern geology shows rivers had carved a deep canyon long before ice arrived.',
      act: 'Stretch a string taut between two trees with five volunteers holding it at even intervals. On cue, have them step forward 11, 18, 34, 47, and 40 inches. Look at the arc of the string: that curve is Muir’s proof.',
      ask: 'What kind of evidence would persuade you to change your mind about something you feel certain of?',
      door: 'In 2012, scientists drove stakes into the same Maclure Glacier and measured it still moving about an inch a day. Ten years later, warming had slowed it to three-quarters of an inch, and neighboring Lyell Glacier had stopped moving altogether. How many summers of inches remain?',
    },
    voice: {
      q: 'These ice-masses are seen to possess the true glacial motion.',
      by: 'John Muir, Overland Monthly, December 1872',
      now: 'Glaciologists Greg Stock and Robert Anderson repeated Muir’s experiment in 2012 during the same point in the melt season. Although much smaller, the Maclure Glacier was moving at the same pace Muir measured in 1872.',
    },
    know: 'Muir published his stake measurements openly so anyone could test his claim. That transparency made his field work repeatable, and scientists verified it 140 years later.',
    sure: [
      ['Strong', 'The Maclure Glacier flowed in both 1872 and 2012 at roughly the same rate.'],
      ['Strong', 'Glaciers widened and shaped Yosemite Valley, but rivers had cut a deep canyon there first.'],
      ['Illustration', 'The smooth curve between the stakes is drawn for illustration; only the five individual stake distances were measured.'],
    ],
    deep: [
      'From the east margin inward, Muir’s stakes moved 11, 18, 34, and 47 inches; a fifth stake higher on the glacier moved 40 inches. Galen Clark assisted with the measurement.',
      'Geologist François Matthes mapped Yosemite’s landforms for years and published the synthesis in 1930 that largely stands today: rivers carved first, followed by multiple glaciations.',
      'The most recent glacier did not fill Yosemite Valley to its rim, whereas an older, larger ice sheet did.',
      'Beneath Yosemite Valley’s flat floor lie up to about 2,000 feet of sediment.',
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
    arrive: 'Look around for clues that something here moved without leaving a written record.',
    leave: 'Muir won his argument about Sierra Nevada glaciers. Next came a national battle he would lose.',
  },

  {
    id: 'hetch',
    nav: 'Hetch Hetchy',
    theme: 'A growing city sought reliable water, a cherished valley lay inside a national park, and the entire nation debated what public lands are for.',
    short: 'The valley before the dam, a 31-year battle, letters from across the nation, and your own vote.',
    s: [
      {
        k: 'hetch_before',
        t: 'The valley before the dam',
        b: ['9 photographs', 'captured between 1907 and 1910'],
        p: 'Follow the pre-dam valley from its western entrance to the meadow beneath Kolana Rock. Nearly everything pictured now lies underwater. Select any image to examine it closely.',
      },
      {
        k: 'hetch_fight',
        t: 'The first national battle over a park',
        b: ['1882 to 1913', '31 years from the first proposal to Congress’s vote'],
        p: 'Trace 16 turning points across five Secretaries of the Interior and three presidents. Watch federal decisions swing from denial to approval and back to review until Congress makes the final call.',
      },
      {
        k: 'hetch_map',
        t: 'The valley beneath the water',
        b: ['312 feet', 'height of the dam above the river since 1938'],
        p: 'Surveyors mapped Hetch Hetchy in the 1890s before construction began. Slide across the map to lift the reservoir away and reveal a river winding across a flat valley floor.',
      },
      {
        k: 'hetch_letters',
        t: 'Letters from across the nation',
        b: ['13 letters', 'selected from hundreds sent to Congress'],
        p: 'Each envelope holds an authentic letter or petition from the debate. Open any envelope to see who wrote it, how far away they lived, and what they urged Congress to do.',
      },
      {
        k: 'hetch_vote',
        t: 'Cast your vote first',
        b: ['43 to 25', 'US Senate vote on December 6, 1913'],
        p: 'Read the strongest arguments each side presented in 1913 and cast your own vote. Then compare your choice with how Congress voted and what unfolded afterward.',
      },
    ],
    tell: {
      hook: 'This reservoir reaches about 300 feet deep, and an entire glacially carved valley lies beneath the water.',
      say: 'In 1906, an earthquake and fire devastated San Francisco. Determined to secure its own water supply, city engineers pointed to Hetch Hetchy Valley inside Yosemite National Park. John Muir called the valley “one of Nature’s rarest and most precious mountain temples.” Former US Forest Service chief Gifford Pinchot countered that a reservoir served the greatest good for the greatest number. Citizens nationwide wrote letters to Congress about a valley most had never seen. In December 1913, the US Senate voted 43 to 25 to authorize the dam. Less than three years later, Congress established the National Park Service, and many historians view the loss of Hetch Hetchy as a major catalyst.',
      act: 'Draw a line on the ground with “build the dam” at one end and “never build it” at the other, and invite visitors to stand where their opinion falls. Read four historical facts aloud, one at a time, and invite anyone whose perspective shifts to step along the line.',
      ask: 'Whose voices shaped this decision in 1913, and whose voices were left out?',
      door: 'Water from Hetch Hetchy still flows from taps for about 2.7 million people, while some advocates call to restore the valley. What information would you need before deciding what should happen next?',
    },
    voice: {
      q: 'One of Nature’s rarest and most precious mountain temples.',
      by: 'John Muir, on Hetch Hetchy',
      now: 'Pro-dam newspapers labeled defenders like Muir “a crowd of nature lovers and fakers.” Both sides claimed to speak for the public interest, a pattern worth listening for in conservation debates today.',
    },
    know: 'Congressional vote tallies come from the Congressional Record. Our picture of the valley before flooding draws from the 1890s topographic survey, historic photographs, and accounts of people who lived and grazed livestock there.',
    sure: [
      ['Strong', 'The congressional votes, key dates, and dimensions of the dam.'],
      ['Debated', 'Whether Hetch Hetchy Valley should be restored and how much alternative water storage would cost.'],
      ['Limits', 'The 1890s survey map was drawn at a small scale, so the historic trail and river channel shown are approximate.'],
    ],
    deep: [
      'The US House approved the dam on September 3, 1913, by a vote of 183 to 43, with 194 members not voting. President Wilson signed the Raker Act on December 19.',
      'Crews began clearing timber from the valley in 1915, signed the dam contract in August 1919, and finished construction in 1923. Sixty-seven men and one woman died during the project. Workers raised the dam by about 85 feet between 1935 and 1938.',
      'The first Hetch Hetchy water reached San Francisco in 1934. The reservoir holds 360,400 acre-feet.',
      'Hetch Hetchy takes its name from a Central Miwok word for an edible seed-bearing plant that grew in the valley.',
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
    arrive: 'Notice the pale mineral band along the granite cliffs above the reservoir. High water once stood at that line.',
    leave: 'After the Hetch Hetchy vote, Congress decided national parks needed a dedicated agency and full-time stewards.',
  },

  {
    id: 'rangers',
    nav: 'Rangers',
    theme: 'For more than a century, Yosemite’s rangers and naturalists have observed the landscape closely and shared its stories with visitors.',
    short: 'Pioneering stewards who wore the badge and an interactive field notebook spanning decades.',
    s: [
      {
        k: 'rang_line',
        t: 'The first to wear the badge',
        b: ['$50 a month', 'pay for Yosemite’s first two civilian rangers in 1898'],
        p: 'Step through a century of Yosemite milestones: the first guardian, the first civilian rangers, the first woman ranger on patrol, and the first free nature walk. Modern rangers carry that legacy forward.',
      },
      {
        k: 'rang_notes',
        t: 'Explore the field notebook',
        b: ['189 entries', 'with a date, 1851 to 1980'],
        p: 'Each dot marks something that a scientist, a traveler, or a park naturalist saw in Yosemite and wrote down, plotted by calendar date from left to right and by year from bottom to top. The strip at the foot holds the 1800s. Zoologists from the University of California follow in the 1910s, and Yosemite Nature Notes begins in 1922. Colors separate mammals, birds, small life, plants, and the land and its people. Select any dot to read the entry, starting with one from this month.',
      },
    ],
    tell: {
      hook: 'Imagine your job is to notice ordinary details outdoors and record them for someone who will not be born for a hundred years.',
      say: 'In July 1922, Yosemite’s naturalists launched a modest publication called Yosemite Nature Notes. They walked the trails, paid close attention, and documented what they witnessed: a chipmunk eating bark, an American dipper in a garden brook, nine bears gathered in one evening. None of those notes seemed historic at the time. A century later, those daily observations provide a baseline that helps scientists recognize how Yosemite is changing.',
      act: 'Share two minutes of quiet observation, then invite each person to write one sentence about something visible right now that a visitor in 2126 might want to know. Read several aloud and add today’s date and location.',
      ask: 'What feels so ordinary in Yosemite today that almost nobody bothers to record it?',
      door: 'Keep your observation, or contribute to community science: a dated photograph with a location adds a new entry to that same living notebook.',
    },
    voice: {
      q: 'I didn’t join the Park Service for money; I get paid in gasps.',
      by: 'Ranger Shelton Johnson, High Country News, 2016',
      now: 'While researching Yosemite’s archives, Johnson found a faded 1899 photograph of five Black soldiers in the high country and has spent years sharing their history. One photograph, noticed closely, reshaped how Yosemite tells its story.',
    },
    know: 'Yosemite Nature Notes published from 1922 to 1961 and was later revived. The entries featured here were selected by hand from scanned issues and old books, and every quotation was compared with the scanned page.',
    sure: [
      ['Strong', 'Dates and names recorded in Yosemite Nature Notes and published ranger histories.'],
      ['Limits', 'A single field sighting is an anecdote; it becomes scientific data when many observers record consistently over decades.'],
      ['Limits', 'Some historic entries describe feeding or handling wildlife, practices that were common then but are prohibited today.'],
    ],
    deep: [
      'Galen Clark became the first guardian of the Yosemite Grant in 1866, decades before park rangers existed anywhere.',
      'Clare Marie Hodges rode horseback patrol during the summer of 1918 while many men served in the war. She was the first woman ranger hired at Yosemite and the third in the National Park Service.',
      'Enid Michael served as a Yosemite ranger-naturalist for about 20 summers beginning in 1921, authoring 537 articles and collecting roughly 1,000 plant specimens by 1929.',
      'Maggie Howard, whose Paiute name was recorded as Ta-bu-ce, demonstrated acorn preparation and basket weaving at the Yosemite Museum from 1929 to 1942.',
      'The Yosemite Field School trained park naturalists from 1925 into the early 1950s, pausing for five years during World War II.',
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
    arrive: 'Before we begin, spend one quiet minute noticing a single detail around you.',
    leave: 'Observing carefully is only half of stewardship. The harder half is deciding how to act on what you see.',
  },

  {
    id: 'minds',
    nav: 'Changing minds',
    theme: 'Every generation of Yosemite stewards acted on what seemed right at the time, until new evidence led them to change course.',
    short: 'Step into the superintendent’s chair to weigh eight real management decisions.',
    s: [
      {
        k: 'minds_game',
        t: 'Your turn in the chair',
        b: ['Eight decisions', 'drawn from Yosemite’s actual history'],
        p: 'Each scenario puts the year and the available knowledge of that era on your desk. Make your decision, then learn what park managers actually chose and how it turned out. The final question remains open today.',
      },
      {
        k: 'minds_bars',
        t: 'How long each practice lasted',
        b: ['96 years', 'from the first Firefall to the last'],
        p: 'Each bar traces a past park practice from the year it began to the year managers ended it. Notice how many overlapped at the same time, and consider which current practices might appear on a future chart.',
      },
    ],
    tell: {
      hook: 'At 9 pm on summer nights, workers pushed a glowing bonfire off that cliff while crowds sang below and some visitors wept. Would you have ended it?',
      say: 'Known as the Firefall, the spectacle ran with a few pauses from about 1872 until 1968. The National Park Service director who ended it said it fit Yosemite Valley like “horns on a rabbit.” Yosemite’s history holds many turnarounds like this. Managers once fed garbage to bears under lights, the state paid bounties for dead mountain lions, and crews extinguished every wildfire they could reach. Those people cared deeply about Yosemite and relied on the best ideas of their era. Change came when observers followed the evidence and had the courage to stop.',
      act: 'Read one historical management dilemma aloud, pausing before the outcome. Have visitors vote by moving to one side of the path or the other, then share what park leaders chose and what followed.',
      ask: 'What common practice in national parks today might make visitors shake their heads 50 years from now?',
      door: 'Write down your prediction and keep it. Learning when to revise old habits is a vital stewardship skill, and Yosemite depends on people willing to practice it.',
    },
    know: 'Each decision is documented in park management reports, period journals, or published Yosemite histories. The scores in the interactive scenario are strictly for engagement.',
    sure: [
      ['Strong', 'What practices occurred in Yosemite and approximately when they started and ended.'],
      ['Debated', 'Some ecological conclusions remain under study, including how strongly mountain lions regulate deer populations.'],
      [
        'Limits',
        'Judging past choices with a century of hindsight is easy; this scenario aims to show the limited information leaders held at the time.',
      ],
    ],
    deep: [
      'Park officials halted the Firefall from 1913 to 1917 as a penalty against its operator, yet the spectacle continued through World War II.',
      'In 1933, managers relocated the final 27 tule elk from their Yosemite Valley enclosure to the Owens Valley, where descendants still live.',
      'Lodgepole needleminer moths turned high-country forests gray from 1903 to 1921, 1933 to 1941, and 1947 to 1963. Crews tested DDT on 20 acres in 1949 and sprayed 11,000 acres by air in 1953 with little effect; other chemical sprays continued into the 1980s.',
      'Crews dredged Mirror Lake for decades to preserve its open water until dredging ended in 1971. Today the lake is gradually filling with sediment and transitioning into a meadow, resuming its natural cycle.',
    ],
    src: [
      ['The Firefall', 'https://www.history.com/articles/firefall-yosemite-national-park'],
      ['NPS: Horsetail Fall', N + 'planyourvisit/horsetailfall.htm'],
      ['NPS: Fire history', N + 'learn/nature/firehistory.htm'],
      ['F. L. Olmsted’s report of 1865', LIB + 'olmsted/'],
      [
        'J. Grinnell and T. I. Storer, Animal Life in the Yosemite (1924)',
        'https://npshistory.com/publications/yose/grinnell-storer/contents.htm',
      ],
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
    arrive: 'Look up toward the rim of Glacier Point and picture glowing embers cascading down the granite cliff every summer evening.',
    leave: 'Today, the people shaping Yosemite’s future include every visitor who arrives.',
  },

  {
    id: 'people',
    nav: 'Visitors',
    theme: 'In 1865, Frederick Law Olmsted foresaw that millions of visitors would come to Yosemite and warned that small individual impacts would multiply.',
    short: 'From 653 tourists in ten years to more than four million visits in a single year.',
    s: [
      {
        k: 'visit_dots',
        t: 'From hundreds to millions',
        b: ['653', 'tourists during Yosemite’s entire first decade of tourism'],
        p: 'Slide from Yosemite’s earliest tourist decade to today and watch visitation surge. In 2025, an average of 653 visits arrived roughly every 80 minutes, day and night.',
      },
      {
        k: 'visits',
        t: 'History written in a single curve',
        b: ['5.0 million', 'visits in 2016, Yosemite’s busiest year on record'],
        p: 'In 1906, about 5,400 people visited Yosemite. Follow the graph to see national history reflected in park attendance: early automobiles, the Great Depression, World War II, the 1997 flood, and the pandemic. Hover over any point to read the annual total.',
      },
      {
        k: 'campers',
        t: 'Most campers are neighbors',
        b: ['3 of 4', 'campsite reservations with a US home ZIP code come from California'],
        p: 'Each light marks a ZIP code where someone has reserved a Yosemite campsite since 2007. Half of the reservations on the map come from within about 250 miles; the San Francisco Bay Area alone accounts for about 29%, and Los Angeles for 21%. Press Play to move through the years. California’s share has declined from about 81% in 2007 to about 70% in 2025, while more campers travel from over 800 miles away. One in five reservations carries no US ZIP code, because the camper lives abroad or left it blank, and does not appear on the map. Enter your own town, or the hometown of the visitor in front of you.',
      },
      {
        k: 'months',
        t: 'A stretching visitor season',
        b: ['136,000', 'visits in January 2025, double January 1980'],
        p: 'Slide across the decades to watch monthly visitation reshape itself. Summer still brings the peak, but spring, autumn, and winter have filled in. Rangers experience a busy season that rarely ends, and so do bears, meadows, and roads.',
      },
      {
        k: 'rules',
        t: 'One night in the wilderness',
        b: ['58%', 'of the park allows overnight camping with a permit and campfires in existing rings'],
        p: 'Nearly all of Yosemite is designated wilderness, yet regulations vary by elevation and setting. Overnight backcountry camping is prohibited near roads and Yosemite Valley. At higher elevations, you may camp with a permit, but campfires are prohibited because wood regrows slowly in short alpine seasons. Throughout the wilderness, store all food in an approved bear-resistant canister. Rotate the map to see where overnight camping and campfires are allowed.',
      },
    ],
    tell: {
      hook: 'During Yosemite’s entire first ten years of tourism, 653 visitors arrived. Today, that many visits occur about every 80 minutes.',
      say: 'In 1865, landscape architect Frederick Law Olmsted, codesigner of New York’s Central Park, was asked how California should care for Yosemite. Only a few hundred travelers came that year, yet Olmsted predicted that within a century visitors would be counted by the millions and warned that tiny harms would accumulate. He proposed thoughtful rules, careful road design, and a public park accessible to everyone rather than reserved for the wealthy. Fellow commissioners shelved his report, leaving it unprinted until 1952. In 1965, exactly a century after he wrote it, more than 1.6 million visits were recorded.',
      act: 'Ask each person to place one small pebble on a boulder. One pebble barely registers. Now imagine the pile by tonight if every one of today’s 12,000 visitors added a single pebble.',
      ask: 'What small habit would you give up here knowing that four million other visitors might repeat it?',
      door: 'Olmsted believed wild places like Yosemite belong to everyone. How do we keep the park welcoming while keeping its ecosystems intact?',
    },
    voice: {
      q: 'The slight harm which the few hundred visitors of this year might do, if no care were taken to prevent it, would not be slight, if it should be repeated by millions.',
      by: 'Frederick Law Olmsted, 1865',
      now: 'Entrance-station counts confirmed his prediction: Yosemite passed one million annual visits in 1954 and four million in 1996.',
    },
    know: 'Early visitor counts come from Valley hotelkeeper James Hutchings, who published annual tallies in his book. Modern figures come from the National Park Service’s monthly visitation statistics.',
    sure: [
      ['Strong', 'The long-term climb from hundreds of early visitors to millions of annual visits.'],
      ['Limits', 'A visit is not a unique person: someone who enters the park twice counts as two visits.'],
      [
        'Limits',
        'Pre-1979 totals draw from compiled historical lists whose counting methods shifted over time, and no records are included here for 1887 to 1905.',
      ],
    ],
    deep: [
      'Hutchings’s early tallies recorded 147 visitors in 1864, 1,122 in 1869 when the transcontinental railroad opened, and 2,711 in 1874 when the first wagon roads reached Yosemite Valley.',
      'Olmsted stated the public purpose of parks clearly: “It is the will of the Nation… that this scenery shall never be private property.”',
      'From 1943 to 1945, the US Navy operated the Ahwahnee Hotel as a hospital, and annual park visits fell to 116,682 in 1943.',
      'January 2025 recorded twice as many visits as January 1980.',
    ],
    src: [
      ['F. L. Olmsted, Yosemite and the Mariposa Grove: A Preliminary Report, 1865', LIB + 'olmsted/'],
      ['J. M. Hutchings, In the Heart of the Sierras (1886)', LIB + 'in_the_heart_of_the_sierras/'],
      ['Data: NPS visitor use statistics 1979–2025', 'https://irma.nps.gov/Stats/'],
      ['Visits 1906–1978, compiled list', 'https://nationalparked.com/yosemite/visitation-statistics'],
      ['Yosemite National Park map data: no-camping areas, no-campfire zone', 'https://yose-nps.opendata.arcgis.com/'],
      ['NPS: Wilderness regulations', 'https://www.nps.gov/yose/planyourvisit/wildregs.htm'],
      ['Data: Recreation.gov, campsite reservations 2007 to 2025', 'https://ridb.recreation.gov/'],
    ],
    arrive: 'Take a moment to count the people visible from where you stand, and hold that number in mind.',
    leave: 'Millions of visitors arrive each year, each carrying questions of their own. Let us prepare to answer them well.',
  },
];
