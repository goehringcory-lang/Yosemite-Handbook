// Read a law together: the text on paper, with the parts that matter marked, and what each part means beside it.
// Text is a list of paragraphs. {key|words} marks words; notes[key] = [short name, what it means, (another text to compare)].
import { H } from '../chart.js';
import { calm } from '../kit.js';
import { A } from '../tool.js';

export function lawReader({ title, sub, text, notes, compare = 'Compare', end, note = '' }) {
  const keys = Object.keys(notes);
  let at = -1,
    paper,
    words;
  const say = H('span', { class: 'al-n', 'aria-live': 'polite' });
  A.pane(host => {
    const v = H('div', { class: 'v law' }, host);
    paper = H('div', { class: 'law-p', tabindex: 0, 'aria-label': title }, v);
    H('h3', {}, paper, title);
    H('p', { class: 'law-s' }, paper, sub);
    text.forEach(par => {
      const p = H('p', {}, paper);
      par.split(/(\{[^}]*\})/).forEach(s => {
        const m = s.match(/^\{(\w+)\|(.*)\}$/s);
        if (!m) return p.append(s);
        // a button would not wrap at the end of a line
        const b = H('span', { role: 'button', tabindex: 0, 'data-k': m[1] }, p, m[2]),
          open = () => set(keys.indexOf(m[1]));
        b.addEventListener('click', open);
        b.addEventListener('keydown', e => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          open();
        });
      });
    });
    words = H('div', { class: 't al-t' }, host);
  }, 'duo story');
  const back = A.btn('Back', () => set(at - 1)),
    on = A.btn('Next part', () => set(at + 1), true);
  on.after(say);
  A.note(note);
  A.keys(e => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by || !keys[at + by]) return false;
    e.preventDefault();
    set(at + by);
    return true;
  });
  function set(i) {
    if (!keys[i]) return;
    at = i;
    const [name, meaning, other] = notes[keys[i]];
    paper.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === keys[i]));
    const mark = paper.querySelector(`[data-k="${keys[i]}"]`),
      to = i ? mark.offsetTop - paper.clientHeight * 0.36 : 0;
    paper.scrollTo({ top: to, behavior: calm() ? 'auto' : 'smooth' });
    words.textContent = '';
    words.scrollTop = 0;
    H('h3', {}, words, name);
    H('p', {}, words, meaning);
    if (other) {
      const q = H('blockquote', {}, words);
      H('cite', {}, q, compare);
      H('p', {}, q, other);
    }
    if (end && i === keys.length - 1) H('p', { class: 'law-e' }, words, end);
    say.textContent = `${i + 1} of ${keys.length}`;
    back.disabled = !i;
    on.disabled = i === keys.length - 1;
  }
  set(0);
}

// ---------- the three laws
export const GRANT = {
  title:
    'An Act authorizing a Grant to the State of California of the “Yo-Semite Valley,” and of the Land embracing the “Mariposa Big Tree Grove.”',
  sub: 'Signed by Abraham Lincoln on June 30, 1864',
  compare: 'The letter that asked for the law, February 20, 1864',
  text: [
    'Be it enacted by the Senate and House of Representatives of the United States of America, in Congress assembled, That there shall be, and is hereby, {gift|granted to the State of California}, the {cleft|“Cleft,” or “Gorge”} in the Granite Peak of the Sierra Nevada Mountain, situated in the County of Mariposa, in the State aforesaid, and the head waters of the Merced River, and known as the Yosemite Valley, with its branches and spurs, in estimated length fifteen miles, and in average width {mile|one mile back from the main edge of the precipice}, on each side of the valley, with the stipulation, nevertheless, that the said State shall accept this grant upon the express conditions that the premises shall be held for {use|public use, resort and recreation}; shall be {time|inalienable for all time}; but {lease|leases not exceeding ten years} may be granted for portions of said premises. {money|All incomes derived from leases of privileges to be expended in the preservation and improvement of the property}, or the roads leading thereto; the boundaries to be established at the cost of said State by the United States Surveyor-General of California, […] the premises to be managed by the Governor of the State, with {unpaid|eight other Commissioners}, to be appointed by the Executive of California, and who shall receive no compensation for their services.',
    'Sec. 2. And be it further enacted, That there shall likewise be, and there is hereby, granted to the said State of California, the tracts embracing what is known as the {grove|Mariposa Big Tree Grove}, not to exceed the area of four sections, and to be taken in legal subdivisions of one-quarter section each, with the like stipulations as expressed in the first section of this Act as to the States’ acceptance, with like conditions as in the first section of this Act as to inalienability, yet with the same lease privileges; the income to be expended in the preservation, improvement and {protect|protection of the property}, the premises to be managed by Commissioners, as stipulated in the first section of this Act […].',
  ],
  notes: {
    gift: [
      'A gift to California',
      'The United States owned this land and gave it to the state. There was no National Park Service in 1864, and nobody in Washington whose job was to look after scenery.',
    ],
    cleft: [
      'The “cleft”',
      'The Valley had not been surveyed, so the law had to describe it in words. The words come from a letter that Israel Raymond, who worked for a steamship company, sent to Senator John Conness.',
      '“That cleft or Gorge in the granite peak of the Sierra Nevada Mountains”',
    ],
    mile: [
      'One mile back from the rim',
      'So the Valley was protected, but not the high country that its water comes from. That gap is the reason for the national park of 1890.',
      '“one mile back from the main edge of the precipice on each side of the valley”',
    ],
    use: [
      'For everyone',
      'Not for mining, not for farms, not for railroads. The land was set aside for people to come and enjoy. As far as we know, no national government had done that before.',
      '“The above are granted for public use, resort and recreation”',
    ],
    time: [
      'For all time',
      '“Inalienable” means that it can never be sold or given away. These are the four strongest words of the law.',
      '“and are inalienable forever”',
    ],
    lease: [
      'Ten years at a time',
      'Hotels were allowed, but nobody could own the ground under them. James Hutchings and James Lamon had claims in the Valley, and they fought this up to the Supreme Court. They lost in 1872.',
      '“but leases may be granted for portions not to exceed ten years.”',
    ],
    money: [
      'The money stays here',
      'Rent from hotels had to be spent on the place itself. It was never enough. The state gave $2,000 for the first two years.',
      '“All income derived from leases or privileges are to be expended in the preservation and improvement”',
    ],
    unpaid: [
      'Eight people without pay',
      'The first eight included Frederick Law Olmsted, who designed Central Park, and Galen Clark, who became the first guardian.',
      '“commissioners who shall not receive any payment for said services.”',
    ],
    grove: [
      'The trees too',
      'Four sections are four square miles. The sequoias stand too far apart to fit into one square, so the law lets the state choose pieces of a quarter of a square mile.',
      '“the grove of Gigantic trees known as the ‘Mariposa Big Trees’”',
    ],
    protect: [
      'What the law leaves out',
      'Read it once more from the top. The law says nothing about the Native people who had been driven out of this Valley thirteen years before. Some of them had come back, and lived and worked here.',
    ],
  },
  end: 'A steamship agent wrote much of this law, in a letter of about 600 words. It took a little over four months from the letter to the President’s signature.',
  note: 'Text as printed in J. D. Whitney, The Yosemite Book (1868). Two passages about surveys and maps are left out. The letter is in H. Huth, Yosemite: The Story of an Idea (1948).',
};
export const PARK = {
  title: 'An Act to set apart certain tracts of land in the State of California as forest reservations',
  sub: 'Signed by Benjamin Harrison on October 1, 1890',
  text: [
    'Be it enacted by the Senate and House of Representatives of the United States of America in Congress assembled, That the tracts of land in the State of California […]: {lines|Commencing at the northwest corner of township two north, range nineteen east Mount Diablo meridian, thence eastwardly on the line between townships two and three north}, […] the place of beginning, are hereby {closed|reserved and withdrawn from settlement, occupancy, or sale} under the laws of the United States, and set apart as {forest|reserved forest lands}; and all persons who shall locate or settle upon, or occupy the same or any part thereof, except as hereinafter provided, shall be considered {trespass|trespassers and removed therefrom}: Provided, however, That nothing in this act shall be construed as in anywise {state|affecting the grant of lands made to the State of California} […]; or as affecting any {claims|bona-fide entry of land made within the limits above described} […].',
    'Sec. 2. That said reservation shall be under {boss|the exclusive control of the Secretary of the Interior}, whose duty it shall be, as soon as practicable, to make and publish such rules and regulations as he may deem necessary or proper for the care and management of the same. Such regulations shall provide for the {keep|preservation from injury of all timber, mineral deposits, natural curiosities, or wonders within said reservation, and their retention in their natural condition}. […] He shall provide against the {animals|wanton destruction of the fish, and game} found within said reservation, and against their capture or destruction, for the purposes of merchandise or profit. […]',
  ],
  notes: {
    lines: [
      'A park drawn with a ruler',
      'The border follows the survey lines on a map, in squares of six miles. It does not follow ridges or rivers. The squares add up to 1,512 square miles.',
    ],
    closed: [
      'Closed to settlers',
      'In those years most public land in the West was open to anyone who wanted to farm, mine or cut trees on it. This land no longer was.',
    ],
    forest: [
      'Where is the word “park”?',
      'It is not there. The part of the law about Yosemite only speaks of “reserved forest lands” and a “reservation.” The committee that wrote it wanted “to preserve the wonders and beauties of our country from injury and destruction.”',
    ],
    trespass: [
      'No punishment',
      'People who broke the rules could be removed, and that was all. There was no fine and no prison. The Army had to invent its own answer: it drove a herder’s sheep out on one side of the park and the herder out on the other.',
    ],
    state: [
      'A hole in the middle',
      'The state kept the Valley and the Mariposa Grove. For the next 16 years a national park lay around a state park, with two sets of rules.',
    ],
    claims: [
      'Private land stays private',
      'More than 60,000 acres inside the new park already belonged to somebody: mines, ranches and timber. That became the argument for making the park smaller in 1905.',
    ],
    boss: [
      'Who is in charge?',
      'The Secretary of the Interior in Washington, on the other side of the country, with no staff here. From 1891 the Army did the work every summer.',
    ],
    keep: [
      '“In their natural condition”',
      'This goes further than the law of 1864. The land is there to be enjoyed, and it also has to stay as it is.',
    ],
    animals: [
      'Fish and game',
      'Hunting to sell the meat had to stop. It took much longer before the park protected every animal. For decades rangers still killed mountain lions and other meat-eaters.',
    ],
  },
  end: 'The first law here that says “Yosemite National Park” is the one of 1905, which made it smaller.',
  note: 'Text as printed in L. C. Greene, Yosemite: the Park and its Resources (1987). Longer passages, such as the full border, are left out where you see […].',
};
export const SERVICE = {
  title: 'The sentence that every park ranger knows',
  sub: 'From the law of August 25, 1916, which created the National Park Service',
  text: [
    'The service thus established shall promote and regulate the use of the Federal areas known as national parks, monuments, and reservations […] by such means and measures as conform to the {why|fundamental purpose} of the said parks, monuments, and reservations, which purpose is {one|to conserve the scenery and the natural and historic objects and the wild life therein} {and|and} {two|to provide for the enjoyment of the same} in {how|such manner and by such means as will leave them unimpaired} {who|for the enjoyment of future generations}.',
  ],
  notes: {
    why: [
      'One purpose',
      'The law says “purpose,” not “purposes.” The two halves that follow are meant to belong together.',
    ],
    one: [
      'First half: keep it',
      'Scenery comes first in the list, then natural and historic objects, then wildlife. In 1916 most people loved the parks for their views. Today the same words protect frogs, dark skies and old buildings.',
    ],
    and: [
      'The hardest word is “and”',
      'Can you do both at once? A road lets people enjoy a meadow, and it also cuts the meadow in two. Nearly every argument about Yosemite since 1916 hangs on this word.',
    ],
    two: [
      'Second half: enjoy it',
      'Stephen Mather believed that people protect what they have seen. The Park Service let cars in, built hotels and campgrounds, and asked everybody to come. In 1915 about 33,000 people visited Yosemite. In 1929 it was about 460,000.',
    ],
    how: [
      'The limit: “unimpaired”',
      'You may enjoy it only in ways that do not damage it. The law does not say how much damage is too much, or who decides. Courts and park managers have worked on that question ever since.',
    ],
    who: [
      'People who are not born yet',
      'The law gives a right to visitors who cannot speak up for themselves. In 1916 that meant us.',
    ],
  },
  end: 'Hetch Hetchy had been lost less than three years before this law was signed.',
  note: 'From 39 Stat. 535. The opening of the law, about salaries and staff, is left out. The director was to be paid $4,500 a year.',
};
