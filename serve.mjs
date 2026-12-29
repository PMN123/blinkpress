import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

const types = { html: 'text/html', mjs: 'text/javascript', css: 'text/css', svg: 'image/svg+xml' };
const files = new Map(['index.html', 'style.css', 'mark.svg', 'app.mjs', 'art.mjs', 'press.mjs'].map(name =>
  ['/' + name, { type: types[name.split('.').at(-1)], bytes: readFileSync(new URL('./public/' + name, import.meta.url)) }]
));

export function studio() {
  return createServer((req, res) => {
    res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const path = req.url.split('?')[0];
    const file = files.get(path === '/' ? '/index.html' : path);
    if (!file || !['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': file.type });
    res.end(req.method === 'GET' ? file.bytes : undefined);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = studio();
  app.listen(0, '127.0.0.1', () => {
    console.log('Blinkpress is ready at http://127.0.0.1:' + app.address().port + '/');
  });
}
