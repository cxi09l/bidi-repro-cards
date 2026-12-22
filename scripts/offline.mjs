import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';

const file = (path, enc) => readFile(new URL(`../${path}`, import.meta.url), enc);
const out = resolve(process.argv[2] ?? 'preview/Bidi-Repro-Cards.html');
const [markup, core, app, css, mark, ...licenses] = await Promise.all([file('index.html','utf8'), file('core.js','utf8'), file('app.js','utf8'), file('style.css','utf8'), file('assets/mark.svg'), ...['OFL-Manrope.txt','OFL-IBM-Plex.txt'].map(name => file('assets/'+name,'utf8'))]);
let inlinedCss = css;
for (const match of css.matchAll(/url\('\.\/(assets\/[-.\w]+\.woff2)'\)/g)) {
  inlinedCss = inlinedCss.replace(match[0], `url('data:font/woff2;base64,${(await file(match[1])).toString('base64')}')`);
}
const js = core.replace(/^export /gm,'') + '\n' + app.replace(/^import .* from '\.\/core\.js';\n/,'');
if (/<\/script/i.test(js) || /<\/style/i.test(inlinedCss)) throw new Error('Unexpected inline closing tag');
const hash = content => `'sha256-${createHash('sha256').update(content).digest('base64')}'`;
const output = markup
  .replace("script-src 'self'", `script-src ${hash(js)}`)
  .replace("style-src 'self'", `style-src ${hash(inlinedCss)}`)
  .replaceAll('./assets/mark.svg', `data:image/svg+xml;base64,${mark.toString('base64')}`)
  .replace('<link rel="stylesheet" href="./style.css">', () => `<style>${inlinedCss}</style>`)
  .replace('<script type="module" src="./app.js"></script>', () => `<script type="module">${js}</script>`)
  .replace('</body>', () => `<!-- Bundled font licenses\n${licenses.join('\n\n').replaceAll('--','- -')}\n-->\n</body>`);
await mkdir(dirname(out),{recursive:true});
await writeFile(out,output);
console.log(out);
