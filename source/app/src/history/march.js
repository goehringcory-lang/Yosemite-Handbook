// The Mariposa Battalion of 1851: the march on the relief map, what lay behind it, and whose words we have.
// Every list here is a story for album.js.
//
// The routes follow the description in L. C. Greene, Yosemite: the Park and its Resources (1987). Nobody measured them at
// the time, so they are drawn as rough lines. No village is marked and no text says where one was.
import { calm, clamp } from '../kit.js';
import { relief, view, ground, placeAll, path } from './borders.js';

const SOLDIERS = '#ff8a5c',
  FAMILIES = '#ffffff';

// parts of the map: west, north, east, south in kilometers
const SOUTH = [-9, 44, 45, 80],
  HEART = [12, 38, 48, 62],
  EAST = [14, 20, 81, 64];
const PLACE = {
  post: [2.9, 59.7, 'Savage’s trading post'],
  mariposa: [-4.8, 78.2, 'Mariposa'],
  wawona: [22.8, 73.3, 'Wawona'],
  peregoy: [26.1, 58.8, 'Peregoy Meadow'],
  lookout: [21.7, 54.5, 'Old Inspiration Point'],
  valley: [28.5, 52.3, 'Yosemite Valley'],
  mirror: [32.9, 50, 'Mirror Lake'],
  little: [34.6, 52.6, 'Little Yosemite Valley'],
  tenaya: [41, 41, 'Tenaya Lake'],
  pass: [62.8, 39.1, 'Mono Pass'],
  mono: [79, 22.6, 'Mono Lake'],
};
const ROUTE = {
  toWawona: [-9, 79, -4.8, 78.2, 4, 76.6, 15.3, 73.9, 22.8, 73.3],
  overTheTop: [22.8, 73.3, 22.2, 69.3, 24.4, 64.4, 26.1, 58.8, 23.6, 56, 21.7, 54.5],
  partWay: [22.8, 73.3, 22.2, 69.3, 24.1, 65.4],
  comingOut: [28.5, 52.3, 24.2, 53, 22.2, 54.6, 23.6, 56, 26.1, 58.8, 25, 63.2],
  down: [21.7, 54.5, 22.6, 53.4, 24.6, 52.7, 28.5, 52.3],
  toMirror: [28.5, 52.3, 31.2, 51.3, 33.4, 49.6],
  toLittle: [28.5, 52.3, 31.9, 51.9, 33.2, 53, 34.8, 52.6],
  toLake: [28.5, 52.3, 31.4, 48, 36.4, 44.6, 41, 41],
  toRiver: [28.5, 52.3, 24.2, 53, 22.2, 54.6, 26.1, 58.8, 24.4, 64.4, 22.2, 69.3, 22.8, 73.3, 17, 77, 13, 80],
  toMono: [28.5, 52.3, 31.4, 48, 36.4, 44.6, 41, 41, 48.4, 37.4, 57, 39.6, 62.8, 39.1, 67.1, 36.7, 73, 29, 78, 24.4],
};

let picture;
const ready = async () => {
  picture = await relief();
};
// how much of a line is there after some seconds
const cut = (flat, k) => {
  if (k >= 1) return flat;
  const seg = [];
  let all = 0;
  for (let i = 2; i < flat.length; i += 2) {
    const d = Math.hypot(flat[i] - flat[i - 2], flat[i + 1] - flat[i - 1]);
    seg.push(d);
    all += d;
  }
  let left = all * k,
    out = flat.slice(0, 2);
  for (let i = 0; i < seg.length && left > 0; i++) {
    const a = clamp(left / seg[i], 0, 1),
      [x0, y0, x1, y1] = flat.slice(i * 2, i * 2 + 4);
    out.push(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a);
    left -= seg[i];
  }
  return out;
};
// lines: [name of the route, color, 'new' to draw it before your eyes]
const map = (box, lines, places, label) => ({
  ready,
  show: [
    'draw',
    (x, W, Hh, t, small) => {
      const v = view(W, Hh, box),
        k = small || calm() ? 1 : clamp((t - 0.25) / 1.8, 0, 1),
        thick = small ? 3 : 4.5;
      ground(x, v, picture, { year: 1851, dim: 0.16 });
      x.save();
      x.beginPath();
      x.rect(...v.frame);
      x.clip();
      x.lineCap = x.lineJoin = 'round';
      lines.forEach(([name, color, fresh]) => {
        const flat = fresh ? cut(ROUTE[name], k) : ROUTE[name],
          p = path([flat], v);
        x.lineWidth = thick + 4;
        x.strokeStyle = 'rgba(8,20,22,.62)';
        x.stroke(p);
        x.lineWidth = thick;
        x.strokeStyle = color;
        x.globalAlpha = fresh ? 1 : 0.62;
        x.stroke(p);
        x.globalAlpha = 1;
        if (!fresh) return;
        x.beginPath();
        x.arc(v.X(flat.at(-2)), v.Z(flat.at(-1)), small ? 5 : 8, 0, 7);
        x.fillStyle = color;
        x.fill();
        x.lineWidth = 3;
        x.strokeStyle = '#10201f';
        x.stroke();
      });
      x.restore();
      if (!small)
        placeAll(
          x,
          v,
          places.map(n => PLACE[n]),
          W < 460 ? 15 : 17,
        );
    },
    label,
    2.4,
  ],
});

export const MARCH = [
  {
    ...map(SOUTH, [], ['post', 'mariposa', 'valley'], 'Map: the mountains between Mariposa and Yosemite Valley'),
    when: 'May to December 1850',
    tab: '1850',
    t: 'Two trading posts are attacked',
    p: 'James Savage came for gold. Native American people mined it for him, and he paid them in goods. In May, his post on the Merced River was attacked. In December, another post on the Fresno River was destroyed and three clerks were killed. A park historian identifies the causes of the war:',
    q: '“dispossession, near-starvation, and exploitation”',
    by: 'L. C. Greene, 1987',
  },
  {
    show: ['num', '200', 'men on horseback, in a battalion funded by the State of California'],
    when: 'January 24, 1851',
    tab: 'January',
    t: 'California forms the Mariposa Battalion',
    p: 'The governor appoints James Savage as major. Many of the men have lost property or friends. The US Army had been asked first and replied that it had no authority to act.',
  },
  {
    ...map(
      SOUTH,
      [['toWawona', SOLDIERS, 'new']],
      ['mariposa', 'wawona', 'valley'],
      'Map: the soldiers ride to the South Fork',
    ),
    when: 'March 1851',
    tab: 'March',
    t: 'Tenaya’s people refuse to leave',
    p: 'Three men from Washington offer treaties and reservations. Some groups agree, but the people of Yosemite Valley do not come. The battalion crosses the Chowchilla Mountains on an old Native trail and camps near the South Fork of the Merced River.',
  },
  {
    ...map(
      SOUTH,
      [
        ['toWawona', SOLDIERS],
        ['partWay', FAMILIES],
      ],
      ['wawona', 'valley'],
      'Map: the camp near the South Fork',
    ),
    when: 'March 1851',
    tab: 'March',
    t: 'Tenaya comes alone, and says no',
    p: 'The leader of the Yosemite Valley people walks into the camp. His people would die on the plains, he says, and in the valley they can defend themselves. Savage answers that he will destroy them if they resist.',
  },
  {
    ...map(
      SOUTH,
      [
        ['toWawona', SOLDIERS],
        ['partWay', SOLDIERS, 'new'],
        ['comingOut', FAMILIES, 'new'],
      ],
      ['wawona', 'valley'],
      'Map: soldiers and families meet on the trail',
    ),
    when: 'March 1851',
    tab: 'March',
    t: '72 people in the snow',
    p: 'Halfway to Yosemite Valley, the soldiers meet families coming out. Most are old women, mothers, and children struggling through deep snow. No young men are with them. Savage sends the families to his camp and marches on.',
  },
  {
    show: ['pics', 'artist'],
    when: 'March 27, 1851',
    tab: 'March 27',
    t: 'The soldiers see Yosemite Valley',
    p: 'They look down from a clearing called Old Inspiration Point today. This photograph was made nearby, about fifty years later. One of the men remembered:',
    q: '“… a peculiar exalted sensation seemed to fill my whole being, and I found my eyes in tears with emotion.”',
    by: 'Lafayette Bunnell, in a book of 1880',
  },
  {
    ...map(
      HEART,
      [
        ['overTheTop', SOLDIERS],
        ['down', SOLDIERS],
        ['toMirror', SOLDIERS, 'new'],
        ['toLittle', SOLDIERS, 'new'],
      ],
      ['lookout', 'valley', 'mirror'],
      'Map: the soldiers search Yosemite Valley',
    ),
    when: 'March 28, 1851',
    tab: 'March 28',
    t: 'They burn homes and food stores',
    p: 'The soldiers search the entire valley and beyond. They find one elderly woman who could not keep up with the others. Then they burn homes and acorn stores, 400 to 600 bushels by one soldier’s estimate, intending for hunger to force the people onto a reservation.',
  },
  {
    ...map(
      SOUTH,
      [
        ['toWawona', SOLDIERS],
        ['toRiver', FAMILIES],
      ],
      ['wawona', 'valley'],
      'Map: the route to the reservation and back',
    ),
    when: 'Spring 1851',
    tab: 'Spring',
    t: 'Everyone escapes in the night',
    p: 'Before the soldiers reach the camp of the men from Washington, Tenaya and his people slip away in the dark. Some return and salvage what they can from the ashes.',
  },
  {
    show: [
      'words',
      '“Kill me, sir Captain! Yes, kill me, as you killed my son …”',
      'Tenaya, through an interpreter, as Lafayette Bunnell recorded it',
    ],
    when: 'May 1851',
    tab: 'May',
    t: 'A second march, and a death',
    p: 'On May 9, Captain John Boling leads a company into Yosemite Valley. His men capture five people and shoot two who try to run. One of them is Tenaya’s youngest son. Brought in as a prisoner, Tenaya sees his son’s body.',
  },
  {
    ...map(HEART, [['toLake', SOLDIERS, 'new']], ['valley', 'tenaya'], 'Map: from Yosemite Valley to Tenaya Lake'),
    when: 'May 22, 1851',
    tab: 'May 22',
    t: 'Captured at the lake',
    p: 'Soldiers surprise the remaining 35 people beside a high-country lake. They are hungry and exhausted. When the soldiers name the lake for Tenaya, he answers:',
    q: '“It already has a name; we call it Py-we-ack.”',
    by: 'Tenaya, as Bunnell recorded it. Bunnell remembered the date as June 5.',
  },
  {
    ...map(
      SOUTH,
      [['toRiver', FAMILIES, 'new']],
      ['wawona', 'valley'],
      'Map: from Yosemite Valley to the Fresno River',
    ),
    when: 'Summer 1851',
    tab: 'Summer',
    t: 'On the reservation',
    p: 'The soldiers march the people to the Fresno River, in the hot lowlands. They miss their traditional foods and must live beside old enemies. The battalion is dismissed on July 1. Tenaya repeatedly asks to go home until officials allow him to return.',
  },
  {
    ...map(
      EAST,
      [['toMono', FAMILIES, 'new']],
      ['valley', 'tenaya', 'pass', 'mono'],
      'Map: over the mountains to Mono Lake',
    ),
    when: '1852',
    t: 'Over the mountains to Mono Lake',
    p: 'In May, two gold seekers are killed in Yosemite Valley; no one knows for certain why. In June, US Army soldiers shoot five Native men. Tenaya’s people flee across the crest to stay with their neighbors at Mono Lake.',
  },
  {
    show: ['hist', 'w_mirror'],
    when: '1853 and after',
    tab: '1853',
    t: 'They return',
    p: 'The families return in 1853. Tenaya dies that year, though accounts disagree on how. His people remain close to Yosemite Valley. Forty years later, about 35 live in the valley, working in hotels, on the roads, and on the trails.',
    more: ['Read on: the first people', 'first'],
  },
];

export const BEHIND = [
  {
    show: ['people', 150, 30],
    when: '1846 to 1870',
    tab: '1846',
    t: 'Four out of five people were gone',
    p: 'New diseases, hunger, forced labor, and violence devastated California’s Native population. The numbers are estimates.',
    q: '“Between 1846 and 1870, California’s Indian population plunged from perhaps 150,000 to 30,000.”',
    by: 'Benjamin Madley, historian, UCLA',
  },
  {
    show: [
      'words',
      '“An Act for the Government and Protection of Indians”',
      'Title of a law California passed in 1850',
    ],
    when: 'April 1850',
    tab: '1850',
    t: 'A law that legalized forced labor',
    p: 'Any white person could accuse a Native person of loitering. A judge could then auction that person’s labor for up to four months without pay. California did not repeal the law until the 1900s.',
  },
  {
    show: [
      'words',
      '“… a war of extermination will continue to be waged … until the Indian race becomes extinct.”',
      'Governor Peter Burnett, addressing California lawmakers, January 1851',
    ],
    when: 'January 1851',
    tab: '1851',
    t: 'What the governor said that month',
    p: 'He declared that this “must be expected.” His successor authorized the Mariposa Battalion that same month.',
  },
  {
    show: ['num', '24', 'state militia expeditions against Native people, 1850 to 1861'],
    when: '1850 to 1861',
    tab: '1861',
    t: 'The Mariposa Battalion was one of many',
    p: 'A historian documented at least 1,340 Native people killed by these state expeditions. California raised up to $1.51 million to fund them.',
  },
  {
    show: ['pics', 'council'],
    when: '1851 to 1905',
    tab: '1852',
    t: '18 treaties never ratified',
    p: 'Leaders of more than a hundred Native groups in California signed treaties in 1851 and 1852 promising reserved land. In July 1852, the US Senate rejected all 18 treaties and kept the vote secret until 1905. Albert Bierstadt painted this scene about 1872; it does not depict a treaty council.',
  },
  {
    show: ['hist', 'w_valley'],
    when: '1864',
    t: 'Thirteen years later',
    p: 'Congress protected Yosemite Valley for “public use, resort and recreation.” The law never mentioned the people who had been driven out.',
    more: ['Read the law of 1864', 'grant.2'],
  },
];

export const WORDS = [
  {
    show: ['num', '29 years', 'between the march and the book that tells most of the story'],
    when: '1851 and 1880',
    tab: '1880',
    t: 'Most of the written record comes from the soldiers',
    p: 'Lafayette Bunnell joined the battalion and published his account in 1880. Private Robert Eccleston kept a diary during the march, printed in 1957. Bunnell gives March 25 as the day they entered Yosemite Valley. Eccleston’s diary records March 27, and historians trust the diary.',
  },
  {
    show: ['words', '“It already has a name; we call it Py-we-ack.”', 'Tenaya at the lake, 1851'],
    when: '1851',
    t: 'Tenaya’s words, through other people',
    p: 'His words passed through an interpreter and then through a soldier’s memory. Bunnell also noted Tenaya’s reaction:',
    q: '“His countenance as he left us indicated that he thought the naming of the lake no equivalent for the loss of his territory.”',
    by: 'Lafayette Bunnell, 1880',
  },
  {
    show: ['words', '“Too dirty; too much bushy.”', 'To-tu-ya, looking over the meadow in July 1929'],
    when: 'July 1929',
    t: 'A child who witnessed it returns',
    p: 'To-tu-ya, also called Maria Lebrado, was forced out as a girl. She returned 78 years later and shared what she remembered. She noticed at once that brush was crowding the open meadows her people had maintained with fire.',
    link: [
      'National Park Service: Destruction and disruption',
      'https://www.nps.gov/yose/learn/historyculture/destruction-and-disruption.htm',
    ],
  },
  {
    show: [
      'words',
      '“… everyone who was living there just dispersed and had to go out into the surrounding towns.”',
      'Deborah Tucker, on the last homes in Yosemite Valley',
    ],
    when: '1969',
    t: 'The last village is burned',
    p: 'From the 1930s onward, only people employed in the park could live in the village. When a family left, officials removed its house. In 1969, the National Park Service relocated the last family and burned the buildings.',
  },
  {
    show: [
      'words',
      '“This transfer reunites our people to this unique area of our homeland after 175 years of displacement.”',
      'Tara Fouch-Moore, Tribal Secretary, Southern Sierra Miwuk Nation',
    ],
    when: 'December 2025',
    tab: '2025',
    t: 'Nearly 900 acres come home',
    p: 'Land on Henness Ridge, beside the park, returned to the Southern Sierra Miwuk Nation.',
    q: '“It will be a sanctuary for our people.”',
    by: 'Sandra Chapman, Tribal Council Chair',
    more: ['Read on: the first people', 'first'],
  },
];
