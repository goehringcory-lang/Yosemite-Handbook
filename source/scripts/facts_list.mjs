// Writes every fact in the handbook, with links to its sources, to one Markdown file.
//
//     node scripts/facts_list.mjs facts_and_sources.md
//
// The facts themselves are in app/src/facts/. Change them there, then run this again.
import { readFileSync, writeFileSync } from 'node:fs';
import { FACTS, factsOf, LIST } from '../app/src/facts/index.js';
import { PAGE_NAMES } from './page_names.mjs';

const { name } = JSON.parse(readFileSync(new URL('../app/src/name.json', import.meta.url)));
const out = [
  `# Every fact in ${name}, with its sources`,
  '',
  `${LIST.length.toLocaleString('en-US')} facts on ${Object.keys(FACTS).length} pages. This list is made by \`scripts/facts_list.mjs\`.`,
  'A source that says “our count” or “our calculation” is this project’s own arithmetic on public data. It has not been published.',
  '',
];
for (const [page, content] of Object.entries(FACTS)) {
  const facts = factsOf(page);
  if (!facts.length) continue;
  out.push(`## ${PAGE_NAMES[page] || page}`, '', content.what, '');
  let heading = '';
  for (const fact of facts) {
    if (fact.heading !== heading) out.push(`### ${(heading = fact.heading)}`, '');
    const sources = fact.sources.map(([name, address]) => (address ? `[${name}](${address})` : name)).join('; ');
    out.push(`- **${fact.text}** ${fact.more} (${sources})`);
    if (facts[facts.indexOf(fact) + 1]?.heading !== heading) out.push('');
  }
}
writeFileSync(process.argv[2], out.join('\n').replace(/  +/g, ' '));
console.log(`${LIST.length} facts written to ${process.argv[2]}`);
