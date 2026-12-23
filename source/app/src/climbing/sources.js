// New source keys for the climbing page. Add them to facts/sources.js (the other keys used are there already:
// climbing, nose, adventurers, walls, elcap, halfdome, seasons, raptor, granite, huber, sheeting, women).
const AAJ = 'https://americanalpineclub.org/publications/aaj/',
  W = 'https://en.wikipedia.org/wiki/';

export const CLIMB_SOURCES = {
  climbhist: ['NPS: A history of climbing', 'https://www.nps.gov/subjects/climbing/history.htm'],
  stewardship: ['NPS: Climbing stewardship', 'https://home.nps.gov/yose/planyourvisit/climbingstewardship.htm'],
  elcapw: ['Wikipedia: El Capitan', W + 'El_Capitan'],
  anderson: ['NPS: George Anderson’s cabin', 'https://www.nps.gov/places/000/anderson-cabin.htm'],
  andersonw: ['Wikipedia: George Anderson', W + 'George_Anderson_(mountaineer)'],
  eichorn: ['Wikipedia: Jules Eichorn', W + 'Jules_Eichorn'],
  salathe: ['Wikipedia: John Salathé', W + 'John_Salath%C3%A9'],
  nwface: ['Wikipedia: Half Dome, the northwest face', W + 'Regular_Northwest_Face_of_Half_Dome'],
  harding59: ['W. Harding, “El Capitan,” American Alpine Journal, 1959', AAJ + 'el-capitan/'],
  hardingw: ['Wikipedia: Warren Harding', W + 'Warren_J_Harding'],
  robbinsw: ['Wikipedia: Royal Robbins', W + 'Royal_Robbins'],
  dawn71: ['American Alpine Journal, 1971: the second ascent', AAJ + 'el-capitan-wall-of-the-morning-light/'],
  dawn15: [
    'National Geographic, 2015: the Dawn Wall',
    'https://www.nationalgeographic.com/travel/article/150115-yosemite-climbers-caldwell-jorgeson-dawn-wall-adventure',
  ],
  hill94: ['Lynn Hill, American Alpine Journal: the Nose free in a day', AAJ + '1994-el-capitan-nose-route-free-in-a-day/'],
  hillw: ['Wikipedia: Lynn Hill', W + 'Lynn_Hill'],
  goes: ['Rob Neyer on where “It goes, boys” came from', 'https://robneyer.substack.com/p/why-yes-it-does-it-very-much-does'],
  honnoldw: ['Wikipedia: Alex Honnold', W + 'Alex_Honnold'],
  natgeo: [
    'National Geographic: Honnold’s free solo',
    'https://www.nationalgeographic.com/adventure/article/most-dangerous-free-solo-climb-yosemite-national-park-el-capitan',
  ],
  herson: ['Wikipedia: Connor Herson', W + 'Connor_Herson'],
  guinness: [
    'Guinness: fastest women on the Nose',
    'https://guinnessworldrecords.com/world-records/111867-fastest-time-to-climb-el-capitan-female',
  ],
  speeds: ['The Nose: history and records', 'https://home.cs.colorado.edu/~jrblack/histrec.html'],
  nutw: ['Wikipedia: Nut (climbing)', W + 'Nut_(climbing)'],
  cleanw: ['Wikipedia: Clean climbing', W + 'Clean_climbing'],
  camw: ['Wikipedia: Spring-loaded camming device', W + 'Spring-loaded_camming_device'],
  patent: ['R. Jardine, US patent 4,184,657', 'https://patents.google.com/patent/US4184657'],
  fall: ['Wikipedia: Fall factor', W + 'Fall_factor'],
  camp4: ['Wikipedia: Camp 4', W + 'Camp_4_(Yosemite)'],
  explore: ['U.S. law, 16 U.S.C. 8422 (EXPLORE Act)', 'https://www.law.cornell.edu/uscode/text/16/8422'],
  facelift: ['Yosemite Climbing Association: Facelift', 'https://www.yosemiteclimbing.org/facelift'],
  museum: ['Yosemite Climbing Museum', 'https://www.yosemiteclimbing.org/museum'],
  frostCommons: [
    'Tom Frost’s photographs on Wikimedia Commons',
    'https://commons.wikimedia.org/wiki/Category:Photographs_by_Tom_Frost',
  ],
  frostCollection: ['The Tom Frost Collection, with Frost’s notes', 'https://frostworksclimbing.com/ThumbnailsA.htm'],
  frostForum: [
    'Photographer’s Forum, 2018: Tom Frost',
    'https://pfmagazine.net/2018/magazine/tom-frost-reliving-the-golden-age',
  ],
  frostLife: ['American Alpine Journal: Tom Frost, a life', AAJ + 'tom-frost-1937-2018/'],
  naWall: ['R. Robbins, “The North America Wall,” American Alpine Journal, 1965', AAJ + 'the-north-america-wall/'],
  rurp: [
    'Alpinist: the Realized Ultimate Reality Piton',
    'https://alpinist.com/departments/tool-users-realized-ultimate-reality-piton/',
  ],
};

// the sources that the story cards link to and that are already in facts/sources.js
export const OLD = {
  climbing: ['NPS: A granite playground', 'https://www.nps.gov/yose/blogs/yosemite-a-granite-playground.htm'],
  adventurers: [
    'NPS: Women of Yosemite, the adventurers',
    'https://www.nps.gov/articles/000/women-of-yosemite-the-adventurers.htm',
  ],
  halfdome: ['NPS: Half Dome hike', 'https://www.nps.gov/yose/planyourvisit/halfdome.htm'],
};
