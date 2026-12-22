import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const allowed = new Set(['/index.html','/style.css','/app.js','/core.js','/assets/mark.svg','/assets/manrope-latin-wght-normal.woff2', ...[400,600,700].map(w => `/assets/ibm-plex-sans-arabic-arabic-${w}-normal.woff2`)]);
const mime = { html:'text/html; charset=utf-8', css:'text/css; charset=utf-8', mjs:'text/javascript; charset=utf-8', js:'text/javascript; charset=utf-8', svg:'image/svg+xml', woff2:'font/woff2' };
export function serve() {
  return createServer(async (req,res) => {
    const path = String(req.url ?? '').split('?')[0];
    const name = path === '/' ? '/index.html' : path;
    if (!allowed.has(name) || !['GET','HEAD'].includes(req.method)) return res.writeHead(404).end('Not found');
    try {
      const body = await readFile(new URL('..' + name, import.meta.url));
      res.writeHead(200, {'Content-Type':mime[name.split('.').at(-1)],'X-Content-Type-Options':'nosniff'});
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch { res.writeHead(404).end('Not found'); }
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const server = serve();
  server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => console.log(`Bidi Repro Cards: http://127.0.0.1:${server.address().port}/`));
}
