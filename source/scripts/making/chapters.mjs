// Writes the headline of every quarter second, for the film with titles:  node chapters.mjs STORY.js OUT.json
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const { CHAPTERS, LENGTH, time, ageInWords } = await import(resolve(process.argv[2]));
const age = [];
for (let i = 0; i <= LENGTH * 24; i++) age.push(ageInWords(time(i / 24)));
const parts = CHAPTERS.map(({ id, from, to, title }) => ({ id, from, to, title }));
writeFileSync(process.argv[3], JSON.stringify({ age, parts }));
