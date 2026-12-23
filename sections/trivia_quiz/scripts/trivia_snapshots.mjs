// Writes app/src/trivia_snapshots.js: a copy of each fact that the trivia questions name and that is not in the
// handbook's facts, taken from the species research files with its sources. It also reports questions that
// match no fact at all. Run it after facts change:
//   node scripts/trivia_snapshots.mjs [folder of species research files]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { LIST } = await import(join(root, 'app/src/facts/index.js'));
const { SOURCES } = await import(join(root, 'app/src/facts/sources.js'));
const { TRIVIA } = await import(join(root, 'app/src/trivia_questions.js'));
const out = join(root, 'app/src/trivia_snapshots.js');
const old = await import(out).then(m => m.SNAP).catch(() => ({}));
const research = process.argv[2] || join(root, '../species_research');

// the facts and the new source keys in the research files
const facts = [];
const keys = {};
const Y = 'https://www.nps.gov/yose/';
const bases = {
  Y,
  NAT: Y + 'learn/nature/',
  HIS: Y + 'learn/historyculture/',
  VIS: Y + 'planyourvisit/',
  LIB: 'https://www.yosemite.ca.us/library/',
  DOI: 'https://doi.org/',
  BIRD: 'https://www.allaboutbirds.org/guide/',
};
const read = js => new Function(...Object.keys(bases), `return ${js}`)(...Object.values(bases));
let files = [];
try {
  files = readdirSync(research).filter(f => f.endsWith('.md'));
} catch {
  console.log('No species research folder at', research, '- keeping the copies already made.');
}
for (const file of files) {
  for (const line of readFileSync(join(research, file), 'utf8').split('\n')) {
    const t = line.trim();
    const key = t.match(/^'?([a-z0-9_]+)'?:\s*(\[.*\]),?\s*(\/\/.*)?$/i);
    if (key) {
      try {
        keys[key[1]] = read(key[2]);
      } catch {}
      continue;
    }
    if (/^\[\s*['"].*\],?\s*(\/\/.*)?$/.test(t)) {
      try {
        const a = read(t.replace(/\s*\/\/[^'"\]]*$/, '').replace(/,$/, ''));
        if (a.length === 3 && a.every(x => typeof x === 'string')) facts.push(a);
      } catch {}
    }
  }
}

const snap = {};
let live = 0,
  bad = 0;
for (const [, , list] of TRIVIA)
  for (const [q, , , ref] of list) {
    const [page, start] = ref.split('|');
    if (LIST.some(f => f.page === page && f.text.startsWith(start))) {
      live++;
      continue;
    }
    const elsewhere = LIST.filter(f => f.text.startsWith(start));
    if (elsewhere.length === 1) {
      console.log('MOVED', ref, '-> now on page', elsewhere[0].page);
      live++;
      continue;
    }
    const hit = facts.filter(f => f[0].startsWith(start));
    if (hit.length === 1) {
      const [text, more, k] = hit[0];
      const sources = k.split(' ').filter(Boolean).map(id => SOURCES[id] || keys[id]);
      if (sources.length && sources.every(Boolean)) snap[ref] = [text, more, sources];
      else (bad++, console.log('NO SOURCE', ref, k));
    } else if (old[ref]) snap[ref] = old[ref];
    else (bad++, console.log(hit.length ? 'MORE THAN ONE FACT' : 'NO FACT', ref, '::', q));
  }
for (const ref of Object.keys(snap)) console.log('COPY', ref);
writeFileSync(
  out,
  '// Made by scripts/trivia_snapshots.mjs. Do not edit. Facts that the trivia quiz names and that the handbook did not\n' +
    '// hold yet, copied from the species research with their sources. Once a fact is in the handbook, the quiz uses it.\n' +
    `export const SNAP = ${JSON.stringify(snap, null, 1)};\n`,
);
console.log(`${live} questions use a handbook fact, ${Object.keys(snap).length} use a copy, ${bad} problems`);
