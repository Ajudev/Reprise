// `npm run stamp` writes a fingerprint of the app's files into sw.js, so phones notice an update.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const at = (file) => new URL(file, import.meta.url);
const sw = readFileSync(at('sw.js'), 'utf8');
const files = [...sw.match(/FILES = \[(.*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => (m[1] === './' ? 'index.html' : m[1]));
const hash = createHash('sha256').update(sw.replace(/VERSION = '.*'/, ''));
for (const file of files) hash.update(readFileSync(at(file)));

export const current = sw.match(/VERSION = '(.*)'/)[1];
export const expected = `workout-${hash.digest('hex').slice(0, 10)}`;
if (import.meta.filename === process.argv[1]) writeFileSync(at('sw.js'), sw.replace(/VERSION = '.*'/, `VERSION = '${expected}'`));
