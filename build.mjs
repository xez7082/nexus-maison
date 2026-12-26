// Assemble src/ + polices dans dist/nexus-maison.js : node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const font = (f) => 'data:font/woff2;base64,' + readFileSync(new URL('./src/fonts/' + f, import.meta.url)).toString('base64');
const fonts = {
  'NM Atkinson|400': font('atkinson-hyperlegible-latin-400-normal.woff2'),
  'NM Atkinson|700': font('atkinson-hyperlegible-latin-700-normal.woff2'),
  'NM Chakra|700': font('chakra-petch-latin-700-normal.woff2'),
  'NM Zilla|700': font('zilla-slab-latin-700-normal.woff2'),
};
const src = readFileSync(new URL('./src/nexus-maison.js', import.meta.url), 'utf8');
if (!src.includes('/*__FONTS__*/ {}')) throw new Error('Repère des polices introuvable');
writeFileSync(new URL('./dist/nexus-maison.js', import.meta.url), src.replace('/*__FONTS__*/ {}', () => JSON.stringify(fonts)));
console.log('dist/nexus-maison.js créé');
