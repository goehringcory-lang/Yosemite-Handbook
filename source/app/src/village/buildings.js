// The Old Village, the village that took its place, and what happened to both of them, year by year.
// The shapes of the buildings are in d_village.json under the same keys. Source, unless a text says otherwise:
// Linda W. Greene, Yosemite: The Park and Its Resources (National Park Service, 1987).

// key: [name, first year, last year or null, what it was, what became of it]
export const OLD = {
  cedar: [
    'Cedar Cottage',
    1857,
    1941,
    'The village’s first hotel began as a canvas-covered timber frame in 1857 and gained wood-board walls two years later. James Hutchings took over in 1864 and built the kitchen around a living incense cedar.',
    'Demolished in 1941, when it stood as the oldest building in the park.',
  ],
  cosmo: [
    'The Cosmopolitan',
    1871,
    1932,
    'Opened as a bathhouse and saloon with two billiard tables. Later it housed the state park office, post office, barbershop, and hotel company headquarters.',
    'Destroyed by fire on December 8, 1932.',
  ],
  rock: [
    'Rock Cottage',
    1873,
    1935,
    'Built for hotel guest rooms, it later served as a print shop, photography studio, cafeteria, office, and staff dormitory.',
    'Demolished in 1935.',
  ],
  sentinel: [
    'Sentinel Hotel',
    1876,
    1938,
    'A two-story hotel extending partially out over the Merced River, connected by porches and stairs to River Cottage next door.',
    'Demolished in December 1938.',
  ],
  oak: ['Oak Cottage', 1882, 1941, 'A two-story annex adding more hotel rooms.', 'Demolished in 1941 alongside Cedar Cottage.'],
  foley: [
    'Foley’s Studio',
    1891,
    1951,
    'D. J. Foley sold park photographs here and printed a souvenir newspaper, “The Yosemite Tourist.”',
    'His widow continued operating the shop into the 1940s; it was torn down in 1951.',
  ],
  ivy: [
    'Ivy Cottage',
    1896,
    1938,
    'Combined hotel rooms with a bar occupying one-third of the structure until the US Army closed the saloon in 1906.',
    'Demolished in December 1938.',
  ],
  degnan: [
    'The Degnans’ house',
    1898,
    1959,
    'Irish immigrants John and Bridget Degnan arrived in 1884, raised eight children here, and served meals in their family dining room.',
    'Expanded into a store and restaurant; removed by February 1959.',
  ],
  office: [
    'The park office',
    1899,
    1925,
    'Built for the Guardian of the California state grant, it later served as headquarters for the US Army and the National Park Service. Yosemite’s first museum opened inside in 1920.',
    'Dismantled in 1925; its lumber became a small employee residence.',
  ],
  store: [
    'The village store',
    1900,
    1959,
    'Stocked groceries, clothing, and camping supplies, and also housed the post office from 1914 to 1920.',
    'Removed by February 1959, replaced by today’s Village Store.',
  ],
  boysen: [
    'Boysen’s Studio',
    1900,
    1926,
    'Photographer Julius Boysen documented the Mariposa Grove and Native Americans of Yosemite Valley. He worked from a tent for two years until tents were banned along Main Street.',
    'Demolished in 1926 after Boysen opened a new studio across the river.',
  ],
  bakery: [
    'Degnan’s Bakery',
    1900,
    1985,
    'Housed a brick oven baking 100 loaves at a time behind the Degnans’ home.',
    'Relocated to the Yosemite History Center in Wawona in the 1980s, where visitors can still see it.',
  ],
  jorgensen: [
    'Jorgensen’s Studio',
    1900,
    1962,
    'Painter Chris Jorgensen worked here for about 20 seasons, tucked across the river from the rest of the village.',
    'Torn down in 1962; his nearby log bungalow was moved to Wawona.',
  ],
  pavilion: [
    'The pavilion',
    1901,
    1963,
    'Started as an open-air dance floor strung with electric lights before gaining walls to become a movie theater.',
    'Severely damaged by fire, then burned down and cleared in 1963.',
  ],
  chapel: [
    'The chapel',
    1901,
    null,
    'Constructed in 1879 farther down Yosemite Valley and moved to this site in 1901.',
    'Still standing today as the oldest building in Yosemite Valley.',
  ],
  pillsbury: [
    'Studio of the Three Arrows',
    1902,
    1926,
    'Opened as a photography shop; Arthur Pillsbury purchased it in 1907 and renamed it after himself.',
    'Demolished in 1926 after Pillsbury moved to a new studio across the river.',
  ],
  best: [
    'Best’s Studio',
    1902,
    1926,
    'Painter Harry Best and his wife began in a tent before building a wooden studio clad in roofing paper painted to imitate stone.',
    'Crushed by heavy snow in 1921 and rebuilt, the business moved across the river in 1926 and continues today as the Ansel Adams Gallery.',
  ],
  wells: [
    'The transportation office',
    1910,
    1959,
    'Handled tickets, telegrams, and express parcels in a rustic building of pine poles and cedar bark built by the railroad company.',
    'Moved to Wawona in 1959, where it still stands.',
  ],
  butcher: ['The meat market', 1911, 1959, 'Operated as a butcher shop complete with an ice room.', 'Removed by 1959.'],
};
export const NEW = {
  club: [
    'Rangers’ Club',
    1920,
    null,
    'Funded personally by NPS Director Stephen Mather to model how national park architecture should harmonize with nature.',
  ],
  admin: ['Administration Building', 1924, null, 'Park headquarters, which opened in November 1924.'],
  post: ['Post Office', 1925, null, 'Built on the site of an earlier campground.'],
  museum: ['Museum', 1926, null, 'The first building constructed specifically as a museum in any national park.'],
  adams: ['Ansel Adams Gallery', 1926, null, 'Harry Best’s studio, relocated here from the Old Village.'],
  pohono: ['Boysen’s new studio', 1926, null, 'Now home to the Yosemite Wilderness Center.'],
  clinic: ['Hospital', 1930, null, 'Opened as Lewis Memorial Hospital; serves as the Yosemite Medical Clinic today.'],
  school: ['School', 1956, null, 'Elementary school serving children who live in the park.'],
  degnans: ['Degnan’s', 1958, null, 'Built by Bridget Degnan’s children with a steep roofline sweeping nearly to the ground.'],
  newstore: ['Village Store', 1959, null, 'Replaced the historic general store in the Old Village.'],
  visitors: ['Visitor Center', 1966, null, 'Opened in the 1960s; serves today as the Exploration Center.'],
};
// the first hotel had other names before it was called Cedar Cottage
const FORMER = {
  cedar: [
    [1864, 'Upper Hotel'],
    [1890, 'Hutchings House'],
  ],
}; // [until, name]
export const nameOf = (key, year) => {
  const old = (FORMER[key] || []).find(([until]) => year < until);
  return old ? old[1] : (OLD[key] || NEW[key])[0];
};
export const stands = ([, from, to], year) => year >= from && (to === null || year < to);

// [year, title, words]. The map shows the buildings that stood at the end of that year.
export const MOMENTS = [
  [
    1857,
    'A hotel of canvas',
    'Buck Beardsley and Gustavus Hite raise a timber frame draped in canvas and name it the Upper Hotel. A wood-board building replaces it in 1859.',
  ],
  [
    1864,
    'James Hutchings takes over',
    'Women sleep upstairs in one large room, men and boys downstairs, separated by cotton-cloth curtains. That same year, Congress grants Yosemite Valley to California as a public park.',
  ],
  [
    1871,
    'Hot baths and billiards',
    'The Cosmopolitan opens. Pack mules haul its heavy billiard tables and large mirrors about 20 miles into the valley without breaking a single piece.',
  ],
  [
    1876,
    'The Sentinel Hotel',
    'Built partly out over the river. One visitor counts roughly 100 people in Yosemite Valley alongside three hotels, two stores, and “two or three drinking saloons.”',
  ],
  [1882, 'More beds', 'Oak Cottage and River Cottage open as stagecoaches now bring travelers into the valley over three mountain roads.'],
  [
    1891,
    'A newspaper of its own',
    'D. J. Foley opens a photography studio and prints “The Yosemite Tourist.” One year earlier, Congress protected the high country surrounding Yosemite Valley as a national park.',
  ],
  [
    1900,
    'Main Street fills up',
    'Seven buildings rise in five years: a general store, park office, two studios, bakery, family home, and hotel cottage. The first automobile drives into Yosemite Valley.',
  ],
  [
    1902,
    'A chapel, a dance floor, and a street of studios',
    'Workers move the chapel here in 1901, and the dance pavilion opens. Five competing studios now sell paintings and photographs.',
  ],
  [
    1906,
    '“Coney Island”',
    'California recedes Yosemite Valley to federal management. Acting Superintendent Major Harry Benson takes charge and writes: “The place has, during the last few years, come to resemble Coney Island.”',
  ],
  [
    1911,
    'Tickets and telegrams',
    'With a railroad now reaching the park boundary, the company opens a rustic ticket office here. Private automobiles gain admission to Yosemite Valley in 1913.',
  ],
  [
    1920,
    'First building on the sunny side',
    'The Rangers’ Club opens across the Merced River. Every camper must still register on Old Village Main Street, creating daily congestion.',
  ],
  [
    1924,
    'A new village takes shape',
    'In November, the National Park Service dedicates the new Administration Building and lays foundations for a museum and post office.',
  ],
  [1926, 'The studios cross the river', 'Yosemite Museum opens, while crews dismantle the old park office and demolish three historic studios.'],
  [1932, 'Fire on Main Street', 'Fire destroys the Cosmopolitan in December. Its foot-thick historic guest register survives in the park museum.'],
  [
    1938,
    'The old hotels come down',
    'Following Rock Cottage’s removal in 1935, crews demolish the Sentinel Hotel, River Cottage, and Ivy Cottage.',
  ],
  [
    1941,
    'The oldest hotel falls',
    'Crews tear down Cedar Cottage and Oak Cottage despite preservation pleas. Bronze plaques set on boulders mark where they stood.',
  ],
  [
    1959,
    'The stores cross the river',
    'With a school, Degnan’s, and a modern store open across the river, the Old Village store and restaurant come down by February.',
  ],
  [
    1963,
    'The last commercial building',
    'After a fire damages the pavilion, crews burn and clear it, removing the last commercial building in the Old Village.',
  ],
  [
    2026,
    'Only the chapel remains',
    'Main Street now forms a quiet stretch of Southside Drive bordered by meadow and forest. Gray outlines show the newer village standing across the river today.',
  ],
];
