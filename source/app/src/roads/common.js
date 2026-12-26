// What the pictures of the North American Breeding Bird Survey share: the data, and the face of each bird.
// scripts/bird_survey/ makes data/d_bbs.json. Owls, hawks, falcons, eagles, and the other birds that the handbook gives no
// places for are not in it.
import { H } from '../chart.js';
import { LZ } from '../data.js';
import { photoOf } from '../field/cards.js';
import { credit } from '../meet.js';

export const survey = () => LZ('bbs');

// the scientific name on the bird's species card, which holds its photograph
const CARD = {
  'Acorn Woodpecker': 'Melanerpes formicivorus',
  'Spotted Towhee': 'Pipilo maculatus',
  'Black-headed Grosbeak': 'Pheucticus melanocephalus',
  'White-throated Swift': 'Aeronautes saxatalis',
  'California Scrub-Jay': 'Aphelocoma californica',
  Wrentit: 'Chamaea fasciata',
  'Dark-eyed Junco': 'Junco hyemalis',
  'Yellow-rumped Warbler': 'Setophaga coronata',
  'Western Tanager': 'Piranga ludoviciana',
  'Mountain Chickadee': 'Poecile gambeli',
  'American Robin': 'Turdus migratorius',
  'Western Wood-Pewee': 'Contopus sordidulus',
  'Steller’s Jay': 'Cyanocitta stelleri',
  'Red-breasted Nuthatch': 'Sitta canadensis',
  'Hermit Warbler': 'Setophaga occidentalis',
  'Cassin’s Vireo': 'Vireo cassinii',
  'MacGillivray’s Warbler': 'Geothlypis tolmiei',
  'Mountain Quail': 'Oreortyx pictus',
  'Lazuli Bunting': 'Passerina amoena',
  'Golden-crowned Kinglet': 'Regulus satrapa',
  'Fox Sparrow': 'Passerella iliaca',
  'Cassin’s Finch': 'Haemorhous cassinii',
  'Clark’s Nutcracker': 'Nucifraga columbiana',
  'White-crowned Sparrow': 'Zonotrichia leucophrys',
  'Mountain Bluebird': 'Sialia currucoides',
  'Green-tailed Towhee': 'Pipilo chlorurus',
  'Brewer’s Blackbird': 'Euphagus cyanocephalus',
  'Rock Wren': 'Salpinctes obsoletus',
  'Western Bluebird': 'Sialia mexicana',
  'Northern Flicker': 'Colaptes auratus',
};
// { src, credit } of a photograph, or null
export function face(name) {
  if (CARD[name]) return photoOf({ s: CARD[name] });
  const f = survey().faces?.[name];
  return f ? { src: f.p, credit: credit({ by: f.by, lic: f.l }, '', true) } : null;
}
// the photograph as a small round picture
export function portrait(name, host) {
  const f = face(name);
  return f ? H('img', { class: 'rd-face', src: f.src, alt: '' }, host) : H('i', { class: 'rd-face' }, host);
}

// and in the headline over the picture. Call it after A.read(), which empties the headline
export function headFace(name) {
  const f = face(name),
    at = document.getElementById('read');
  if (f) at.prepend(H('img', { class: 'rd-head', src: f.src, alt: '' }));
}

// “Lazuli Bunting” stands in lists. In a sentence only the names of people and places keep their capital
const PROPER = /^(American|California|Cassin’s|Clark’s|Steller’s|MacGillivray’s|Brewer’s|Townsend’s)$/;
export const inText = name =>
  name
    .split(' ')
    .map(w => (PROPER.test(w) ? w : w.toLowerCase()))
    .join(' ');
// more than one of them
export const many = name =>
  inText(name)
    .replace(/(ch|sh)$/, '$1es')
    .replace(/(?<!es)$/, 's')
    .replace('titmouses', 'titmice')
    .replace('quails', 'quail');
export const birds = (n, name) => `${n} ${n === 1 ? inText(name) : many(name)}`;
