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
      'A grant to California',
      'The federal government owned this land and transferred it to California. No National Park Service existed in 1864, and no federal agency was charged with protecting scenic landscapes.',
    ],
    cleft: [
      'The “cleft”',
      'Because Yosemite Valley had not yet been surveyed, Congress described it in words taken from a letter that steamship agent Israel Raymond sent to Senator John Conness.',
      '“That cleft or Gorge in the granite peak of the Sierra Nevada Mountains”',
    ],
    mile: [
      'One mile back from the rim',
      'This boundary protected Yosemite Valley but excluded the high country feeding its waterfalls. Closing that gap led to the creation of Yosemite National Park in 1890.',
      '“one mile back from the main edge of the precipice on each side of the valley”',
    ],
    use: [
      'For public use',
      'The land was reserved for public enjoyment rather than mining, farming, or railroads. As far as historians know, no national government had ever set aside wild land for public recreation before.',
      '“The above are granted for public use, resort and recreation”',
    ],
    time: [
      'For all time',
      '“Inalienable” means the land can never be sold or given away. These four words give the law its enduring force.',
      '“and are inalienable forever”',
    ],
    lease: [
      'Ten-year leases',
      'The law allowed hotels but barred private ownership of the land beneath them. James Hutchings and James Lamon fought to keep their valley land claims all the way to the US Supreme Court and lost in 1872.',
      '“but leases may be granted for portions not to exceed ten years.”',
    ],
    money: [
      'Reinvesting lease revenue',
      'Rent from hotel leases had to fund the preservation and care of the grant itself, though revenue never covered costs. California appropriated $2,000 for the first two years.',
      '“All income derived from leases or privileges are to be expended in the preservation and improvement”',
    ],
    unpaid: [
      'Eight unpaid commissioners',
      'The first eight commissioners included Frederick Law Olmsted, designer of Central Park, and Galen Clark, who became the grant’s first guardian.',
      '“commissioners who shall not receive any payment for said services.”',
    ],
    grove: [
      'The giant sequoias',
      'Four sections equal four square miles. Because the giant sequoias grow too far apart to fit within a single square, the law let California select quarter-square-mile parcels.',
      '“the grove of Gigantic trees known as the ‘Mariposa Big Trees’”',
    ],
    protect: [
      'What the law omits',
      'Read the act again from the start. The law makes no mention of the Native American people driven from Yosemite Valley 13 years earlier, some of whom had already returned to live and work in the valley.',
    ],
  },
  end: 'A steamship agent drafted much of this law in a letter of about 600 words. Just over four months passed between that letter and President Lincoln’s signature.',
  note: 'Text as printed in J. D. Whitney, The Yosemite Book (1868). Two passages about surveys and maps are omitted. Raymond’s letter appears in H. Huth, Yosemite: The Story of an Idea (1948).',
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
      'The boundary follows six-mile public land survey squares rather than ridges or rivers, enclosing 1,512 square miles.',
    ],
    closed: [
      'Closed to settlement',
      'At the time, most public land in the West remained open to farming, mining, and logging. This act withdrew Yosemite’s high country from those uses.',
    ],
    forest: [
      'Where is the word “park”?',
      'It never appears. The Yosemite sections speak only of “reserved forest lands” and a “reservation.” Yet the congressional committee that drafted the law sought “to preserve the wonders and beauties of our country from injury and destruction.”',
    ],
    trespass: [
      'No criminal penalties',
      'Officials could remove trespassers, but the law set no fines or prison terms. US Army troopers improvised their own deterrent: they escorted a herder out one side of the park and drove the sheep out the opposite side.',
    ],
    state: [
      'A state park in the middle',
      'California kept Yosemite Valley and the Mariposa Grove. For the next 16 years, a national park surrounded a state grant under two separate sets of rules.',
    ],
    claims: [
      'Private claims remain private',
      'More than 60,000 acres inside the new boundary were already privately owned for mines, ranches, and timber. Those holdings later drove the push to shrink the park in 1905.',
    ],
    boss: [
      'Who manages the land?',
      'Authority rested with the Secretary of the Interior in Washington, DC, with no local staff. Starting in 1891, the US Army patrolled the park each summer.',
    ],
    keep: [
      '“In their natural condition”',
      'This requirement goes further than the 1864 grant. Beyond welcoming visitors, managers must protect the land’s natural state.',
    ],
    animals: [
      'Fish and game',
      'Commercial hunting ended, but full wildlife protection took far longer. For decades, park rangers still killed mountain lions and other predators.',
    ],
  },
  end: 'The first federal law to use the name “Yosemite National Park” was the 1905 act that reduced its boundaries.',
  note: 'Text as printed in L. C. Greene, Yosemite: The Park and Its Resources (1987). Longer passages, such as the full boundary description, are omitted at […].',
};
export const SERVICE = {
  title: 'The sentence every park ranger knows',
  sub: 'From the law of August 25, 1916, which established the National Park Service',
  text: [
    'The service thus established shall promote and regulate the use of the Federal areas known as national parks, monuments, and reservations […] by such means and measures as conform to the {why|fundamental purpose} of the said parks, monuments, and reservations, which purpose is {one|to conserve the scenery and the natural and historic objects and the wild life therein} {and|and} {two|to provide for the enjoyment of the same} in {how|such manner and by such means as will leave them unimpaired} {who|for the enjoyment of future generations}.',
  ],
  notes: {
    why: [
      'One unified purpose',
      'The law specifies a single “purpose,” not separate “purposes.” The two clauses that follow are meant to work together.',
    ],
    one: [
      'First clause: conserve the park',
      'Scenery comes first, followed by natural and historic objects and wildlife. In 1916, most advocates valued parks primarily for their views. Today, the same words protect native frogs, dark night skies, and historic buildings.',
    ],
    and: [
      'The hardest word: “and”',
      'Can managers conserve a place and provide for public enjoyment at the same time? A road opens a meadow to visitors even as it divides that meadow in two. Nearly every debate over Yosemite since 1916 hinges on this word.',
    ],
    two: [
      'Second clause: provide for enjoyment',
      'Stephen Mather believed people protect places they experience firsthand. The National Park Service welcomed cars, built hotels and campgrounds, and invited the public in. Annual visits to Yosemite rose from about 33,000 in 1915 to about 460,000 in 1929.',
    ],
    how: [
      'The standard: “unimpaired”',
      'Public enjoyment must not damage park resources. Because the law does not define how much impact is too much, courts and park managers have worked to strike that balance ever since.',
    ],
    who: [
      'Future generations',
      'The law grants standing to visitors not yet born, who cannot speak for themselves. In 1916, that meant us.',
    ],
  },
  end: 'Congress had authorized the Hetch Hetchy dam less than three years before this law was signed.',
  note: 'From 39 Stat. 535. Opening provisions covering salaries and staff are omitted. The director’s salary was set at $4,500 a year.',
};
