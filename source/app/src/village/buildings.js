// The Old Village, the village that took its place, and what happened to both of them, year by year.
// The shapes of the buildings are in d_village.json under the same keys. Source, unless a text says otherwise:
// Linda W. Greene, Yosemite: The Park and Its Resources (National Park Service, 1987).

// key: [name, first year, last year or null, what it was, what became of it]
export const OLD = {
  cedar: [
    'Cedar Cottage',
    1857,
    1941,
    'The first hotel of the village: a frame with canvas in 1857, a house of boards two years later. James Hutchings took it over in 1864 and built the kitchen around a living incense cedar.',
    'Torn down in 1941. It was the oldest house in the park.',
  ],
  cosmo: [
    'The Cosmopolitan',
    1871,
    1932,
    'A bathhouse and saloon with two billiard tables. Later it held the office of the state park, the post office, a barber and the office of the hotel company.',
    'Burned on December 8, 1932.',
  ],
  rock: [
    'Rock Cottage',
    1873,
    1935,
    'Hotel rooms at first. At other times it was a print shop, a photo shop, a cafeteria, an office and a dormitory.',
    'Torn down in 1935.',
  ],
  sentinel: [
    'Sentinel Hotel',
    1876,
    1938,
    'Two stories high, and a part of it hung over the river. Porches and stairs joined it to River Cottage next door.',
    'Torn down in December 1938.',
  ],
  oak: ['Oak Cottage', 1882, 1941, 'Two stories with more hotel rooms.', 'Torn down in 1941 with Cedar Cottage.'],
  foley: [
    'Foley’s Studio',
    1891,
    1951,
    'D. J. Foley sold photographs and printed a souvenir paper, “The Yosemite Tourist.”',
    'His widow ran it into the 1940s. Torn down in 1951.',
  ],
  ivy: [
    'Ivy Cottage',
    1896,
    1938,
    'Hotel rooms and, in one third of the house, a bar. The Army closed the bar in 1906.',
    'Torn down in December 1938.',
  ],
  degnan: [
    'The Degnans’ house',
    1898,
    1959,
    'John and Bridget Degnan came from Ireland in 1884. They raised eight children here and served meals in their dining room.',
    'It grew into a store and a restaurant. Gone by February 1959.',
  ],
  office: [
    'The park office',
    1899,
    1925,
    'Built for the Guardian of the state park. The Army ran the park from here, and then the Park Service. In 1920 the first museum was in it.',
    'Taken apart in 1925. The boards became a small house for employees.',
  ],
  store: [
    'The village store',
    1900,
    1959,
    'Food, clothes and camping goods. From 1914 to 1920 the post office was in it, too.',
    'Gone by February 1959. Today’s Village Store took its place.',
  ],
  boysen: [
    'Boysen’s Studio',
    1900,
    1926,
    'Julius Boysen photographed the Mariposa Grove and the Native people of the Valley. He worked in a tent for two years, until tents were forbidden on the main street.',
    'Torn down in 1926. He had a new studio across the river.',
  ],
  bakery: [
    'Degnan’s Bakery',
    1900,
    1985,
    'A brick oven for 100 loaves at a time, at the back of the Degnans’ house.',
    'Moved to Wawona in the 1980s. You can see it there.',
  ],
  jorgensen: [
    'Jorgensen’s Studio',
    1900,
    1962,
    'The painter Chris Jorgensen spent about 20 seasons here, across the river from everybody else.',
    'Torn down in 1962. His log bungalow was moved to Wawona.',
  ],
  pavilion: [
    'The pavilion',
    1901,
    1963,
    'An open dance floor with electric light. Later it got walls and became the movie house.',
    'Badly damaged by fire, then burned down and removed in 1963.',
  ],
  chapel: [
    'The chapel',
    1901,
    null,
    'Built in 1879 farther down the Valley and moved to this place in 1901.',
    'Still here. It is the oldest building in the Valley.',
  ],
  pillsbury: [
    'Studio of the Three Arrows',
    1902,
    1926,
    'A photo shop. Arthur Pillsbury bought it in 1907 and gave it his name.',
    'Torn down in 1926. He had a new studio across the river.',
  ],
  best: [
    'Best’s Studio',
    1902,
    1926,
    'The painter Harry Best and his wife started in a tent. The wooden studio that followed was covered with roofing paper and painted to look like stone.',
    'Snow crushed it in 1921, and they built it again. In 1926 the business moved across the river. Today it is the Ansel Adams Gallery.',
  ],
  wells: [
    'The transportation office',
    1910,
    1959,
    'Tickets, telegrams and parcels. The railroad company built it from pine poles and cedar bark.',
    'Moved to Wawona in 1959. You can see it there.',
  ],
  butcher: ['The meat market', 1911, 1959, 'A butcher shop with a room for ice.', 'Gone by 1959.'],
};
export const NEW = {
  club: [
    'Rangers’ Club',
    1920,
    null,
    'Stephen Mather paid for it with his own money. It shows how he wanted park buildings to look.',
  ],
  admin: ['Administration Building', 1924, null, 'The offices of the park. It opened in November 1924.'],
  post: ['Post Office', 1925, null, 'It stands on the ground of an old campground.'],
  museum: ['Museum', 1926, null, 'The first building in a national park that was built to be a museum.'],
  adams: ['Ansel Adams Gallery', 1926, null, 'Harry Best’s business, which moved here from the Old Village.'],
  pohono: ['Boysen’s new studio', 1926, null, 'It is the Wilderness Center today.'],
  clinic: ['Hospital', 1930, null, 'Lewis Memorial Hospital. It is the medical clinic today.'],
  school: ['School', 1956, null, 'The school for the children who live in the park.'],
  degnans: ['Degnan’s', 1958, null, 'Bridget Degnan’s children built it. The roof reaches almost to the ground.'],
  newstore: ['Village Store', 1959, null, 'It took over from the store in the Old Village.'],
  visitors: ['Visitor Center', 1966, null, 'Opened in the 1960s. It is called the Exploration Center today.'],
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
    'Buck Beardsley and Gustavus Hite put up a frame, covered it with canvas and called it the Upper Hotel. In 1859 a house of boards took its place.',
  ],
  [
    1864,
    'James Hutchings takes over',
    'Women slept upstairs in one big room, men and boys downstairs. The doors were cotton cloth. In the same year the Valley became a park.',
  ],
  [
    1871,
    'Hot baths and billiards',
    'The Cosmopolitan opens. Its billiard tables and mirrors came about 20 miles on the backs of mules, and nothing broke.',
  ],
  [
    1876,
    'The Sentinel Hotel',
    'It hangs over the river. A visitor counted about a hundred people in the whole Valley, with three hotels, two stores and “two or three drinking saloons.”',
  ],
  [1882, 'More beds', 'Oak Cottage and River Cottage are built. Guests now arrive by stagecoach on three roads.'],
  [
    1891,
    'A paper of its own',
    'D. J. Foley opens a studio and prints “The Yosemite Tourist.” A year earlier the mountains around the Valley became a national park.',
  ],
  [
    1900,
    'Main Street fills up',
    'Seven new buildings in five years: a store, an office for the park, two studios, a bakery, a house and a hotel cottage. The first car arrives.',
  ],
  [
    1902,
    'A chapel, a dance floor and a street of pictures',
    'The chapel is moved here in 1901, and the pavilion opens. Five studios now sell paintings and photographs.',
  ],
  [
    1906,
    '“Coney Island”',
    'California gives the Valley back to the nation. Major Harry Benson takes charge and writes: “The place has, during the last few years, come to resemble Coney Island.”',
  ],
  [
    1911,
    'Tickets and telegrams',
    'A railroad now ends at the edge of the park, and its company builds an office here. Cars are let into the Valley in 1913.',
  ],
  [
    1920,
    'The first house on the sunny side',
    'The Rangers’ Club opens across the river. Every camper still has to register on Main Street, and it is jammed.',
  ],
  [
    1924,
    'A new village',
    'In November the new Administration Building is dedicated, and the first stones are laid for a museum and a post office.',
  ],
  [1926, 'The studios cross the river', 'The museum opens. The old park office and three old studios are torn down.'],
  [1932, 'Fire', 'The Cosmopolitan burns in December. Its guest book, a foot thick, is in the park museum.'],
  [
    1938,
    'The hotels go',
    'Rock Cottage came down in 1935. Now the Sentinel Hotel, River Cottage and Ivy Cottage follow.',
  ],
  [
    1941,
    'The oldest house in the park',
    'Cedar Cottage and Oak Cottage are torn down. Some people had tried to save them. Bronze signs on boulders mark where they stood.',
  ],
  [
    1959,
    'The stores cross the river',
    'The new village now has a school, Degnan’s and a big store. By February the old store and the old restaurant are gone.',
  ],
  [
    1963,
    'The last shop',
    'The pavilion is burned down after a fire. It was the last commercial building in the Old Village.',
  ],
  [
    2026,
    'Only the chapel is left',
    'Main Street is a piece of Southside Drive now, with meadow and trees on both sides. The gray houses are all the others that stand here today.',
  ],
];
