// The page “People of Yosemite”: cards of people, and two stories in pictures. Facts and tips are in facts.js.
import { sourceOf } from '../facts/sources.js';
import { LZ } from '../data.js';
import { A, btn, para } from '../tool.js';
import { album } from '../history/album.js';
import { FACES, TALES } from './stories.js';
import { PEOPLE } from './people.js';
import { people } from './cards.js';

const count = PEOPLE.flatMap(g => g.cards).length;

export const LIVES_PAGE = {
  id: 'lives',
  nav: 'People',
  name: 'People of Yosemite',
  short: `${count} lives on cards: first peoples, drivers, cooks, rangers, and artists.`,
  words: 'biography biographies portraits famous influential person history cards',
  s: [
    {
      k: 'lives_faces',
      t: 'Faces of Yosemite',
      b: [`${count} cards`, 'one for each person or group'],
      p: 'Go through these pictures and open the card of anyone you want to meet. All of the people are on cards below, also those without a picture.',
    },
    {
      k: 'lives_tales',
      t: 'Stories from old books',
      b: [`${TALES.length} short stories`, 'to borrow for a campfire'],
      p: 'These stories come from the Yosemite Online Library. Some are in old newspapers and diaries. Others were told by stage drivers, who were proud of their lies. The words beside each picture say where it comes from.',
    },
  ],
  hook: 'Someone built the road under your feet, and someone was here before the road. What do you know about them?',
  door: 'Which story from this place will people tell about us?',
  arrive: 'Look for one thing within sight that a person made. Somebody’s hands did that.',
  leave: 'Take one name with you today, and tell someone about that person tonight.',
  know: 'National Park Service pages, and the books, diaries, and Yosemite Nature Notes in the Yosemite Online Library. For Native people we used published history, park pages, and what tribal members have said in public.',
  sure: [
    ['Strong', 'Names, jobs, and most dates after 1860. They come from park records and from people who were there.'],
    ['Differs', 'Birth years of Native people, and some first years. We give both dates where the sources disagree.'],
    ['Legend', 'Tales of the stage drivers, and the start of the Firefall. We say so when a story is one.'],
    ['Missing', 'Many Native, Chinese, and Mexican people who worked here were not named in writing. No tribe has reviewed this page.'],
  ],
  src: 'women chinese guardians lv_cem lv_yarns lv_ahw'.split(' ').map(sourceOf),
  // the cards stand between the overview and the facts (page.js)
  cards: (p, c) => {
    people(p, {
      page: c.id,
      title: `${count} people to meet`,
      lede: 'Select a card to read a life, why it matters, where to find it in the park today, and how to use it with a group. Search for a name, a job, or a place.',
      groups: PEOPLE,
      portraits: LZ('lives'),
    });
    const more = document.getElementById('people');
    para(more, 'Climbers have cards of their own on the page about climbing.', 'pp-lede').style.marginTop = '20px';
    btn(more, 'Go to the climbers', () => A.go('climbing'));
  },
  cardCount: count,
};

const TAP = 'Tap a picture to look closer.';
export const LIVES_SCENES = {
  lives_faces() {
    // the small pictures of the portraits, for the strip
    for (const { show } of FACES)
      if (show[0] === 'lives') LZ('thumb')[`lives.${show[1]}`] = LZ('lives')[show[1]].th;
    return album(FACES, { note: TAP, next: 'Next person' });
  },
  lives_tales: () => album(TALES, { note: TAP + ' The sources are linked beside each story.', next: 'Next story' }),
};
