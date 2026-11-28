// serve.ts — a tiny development server for the game in game/.
// Usage: node serve.ts [--port 8080]  →  http://localhost:8080
// It serves only files inside game/ and refuses anything that climbs out.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const flagAt = process.argv.indexOf('--port');
const port = flagAt >= 0 ? Number(process.argv[flagAt + 1]) || 8080 : 8080;

const MIME = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.svg', 'image/svg+xml'],
]);

const server = createServer((req, res) => {
  let pathname = '/';
  try {
    pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  } catch {
    res.writeHead(400).end('bad path');
    return;
  }
  const wanted = resolve(join(root, '.' + (pathname === '/' ? '/index.html' : pathname)));
  if (wanted !== root && !wanted.startsWith(root + sep)) {
    res.writeHead(403).end('forbidden');
    return;
  }
  let file = wanted;
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) {
    res.writeHead(404).end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': MIME.get(extname(file)) ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
server.listen(port, () => console.log(`Harvest Moon Breakout at http://localhost:${port}`));
