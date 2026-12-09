import { createServer } from 'node:https';
import { mkdir, readFile, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const directory = dirname(fileURLToPath(import.meta.url));
const local = join(directory, '.local');
const port = Number(process.env.GRID_PICKER_PORT || 9080);
const configURL = process.env.GRID_CONFIG_URL || 'https://main--gridblock--msagolj.aem.page/styles/grid.json';
const keyPath = join(local, 'localhost-key.pem');
const certPath = join(local, 'localhost-cert.pem');

if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Invalid GRID_PICKER_PORT.');
if (new URL(configURL).protocol !== 'https:') throw new Error('GRID_CONFIG_URL must use HTTPS.');
await mkdir(local, { recursive: true });
let certificatesExist = true;
try {
  await Promise.all([access(keyPath), access(certPath)]);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  certificatesExist = false;
}
if (!certificatesExist) {
  execFileSync('openssl', [
    'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
    '-keyout', keyPath, '-out', certPath, '-days', '7',
    '-subj', '/CN=localhost',
    '-addext', 'subjectAltName=DNS:localhost,IP:127.0.0.1',
  ], { stdio: 'pipe' });
}
await build({
  entryPoints: [join(directory, 'picker.js')],
  outfile: join(local, 'picker.js'),
  bundle: true,
  format: 'esm',
  platform: 'browser',
  sourcemap: true,
});

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/picker.css', ['picker.css', 'text/css']],
  ['/picker.js', ['.local/picker.js', 'text/javascript']],
  ['/picker.js.map', ['.local/picker.js.map', 'application/json']],
]);
const server = createServer({
  key: await readFile(keyPath),
  cert: await readFile(certPath),
}, (request, response) => {
  const serve = async () => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    if (request.method !== 'GET') {
      response.writeHead(405, { Allow: 'GET' });
      response.end('Only GET requests are supported.');
      return;
    }
    const { pathname } = new URL(request.url, 'https://localhost');
    if (pathname === '/api/layouts') {
      const upstream = await fetch(configURL, { signal: AbortSignal.timeout(15000), cache: 'no-store' });
      if (!upstream.ok) throw new Error(`Spreadsheet returned HTTP ${upstream.status}`);
      const payload = await upstream.json();
      response.writeHead(200, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify(payload));
      return;
    }
    const asset = assets.get(pathname);
    if (!asset) {
      response.writeHead(404);
      response.end('Not found.');
      return;
    }
    const [file, type] = asset;
    response.writeHead(200, { 'Content-Type': type });
    response.end(await readFile(resolve(directory, file)));
  };
  serve().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    if (!response.headersSent) response.writeHead(502, { 'Content-Type': 'text/plain' });
    response.end(`Local extension request failed: ${error.message}`);
  });
});
server.on('error', (error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  process.stdout.write(`Grid layout picker: https://localhost:${port}\nSpreadsheet: ${configURL}\n`);
});
