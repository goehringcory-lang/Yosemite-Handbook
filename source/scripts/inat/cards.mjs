// The list of species cards that build_data.py reads:  node cards.mjs /path/to/working_files_v3 > cards.json
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const { FIELD } = await import(pathToFileURL(resolve(process.argv[2], 'app/src/field/index.js')));
const all = Object.entries(FIELD).flatMap(([page, f]) => f.groups.flatMap(g => g.cards.map(k => [page, k.n, k.s || '', k.t])));
console.log(JSON.stringify(all));
