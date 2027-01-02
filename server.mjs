import { createReadStream } from 'node:fs';
import { readFileSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, relative, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

const preview = process.argv.includes('--dist');
const root = resolve(import.meta.dirname, preview ? 'dist' : '.');
const base = preview
  ? JSON.parse(await readFile(resolve(root, 'site.webmanifest'), 'utf8')).start_url
  : '/';
const port = Number(process.env.PORT || 4173);
const contentTypes = {
  '.bin': 'application/octet-stream',
  '.bytes': 'application/octet-stream',
  '.css': 'text/css; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.ktx2': 'image/ktx2',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
// Text formats shrink enough with gzip to make the wait worth it; media and
// models are already compressed and would only grow or stall the first hit.
const compressedTypes = new Set([
  'text/css; charset=utf-8',
  'text/html; charset=utf-8',
  'application/javascript; charset=utf-8',
  'application/json; charset=utf-8',
  'image/svg+xml',
  'application/manifest+json',
  'application/wasm',
]);
const cache = new Map();

function negotiate(request, file, details, type) {
  let entry = cache.get(file);
  if (!entry) cache.set(file, entry = {});
  // A rewritten file drops its stale compressed copy here.
  const key = `${details.size}-${details.mtimeMs}`;
  if (entry.key !== key) {
    entry.key = key;
    entry.etag = `W/"${key}"`;
    entry.gzip = undefined;
  }
  if (request.headers['if-none-match'] === entry.etag) return { notModified: true, entry };
  const wantsGzip = compressedTypes.has(type) && details.size > 1024 &&
    /\bgzip\b/.test(request.headers['accept-encoding'] || '');
  if (!wantsGzip) return { entry };
  if (entry.gzip === undefined) entry.gzip = gzipSync(readFileSync(file), { level: 6 });
  return { gzip: entry.gzip, entry };
}

createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  try {
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    if (!pathname.startsWith(base)) {
      response.writeHead(404).end();
      return;
    }
    const file = resolve(root, `./${pathname.slice(base.length) || 'index.html'}`);
    const segments = relative(root, file).split(sep);
    const type = contentTypes[extname(file)];
    if (!type || segments.some(segment => segment.startsWith('.'))) {
      response.writeHead(404).end();
      return;
    }

    const details = statSync(file);
    if (!details.isFile()) {
      response.writeHead(404).end();
      return;
    }

    // Pages, scripts and styles revalidate every visit so an edited file is
    // never served stale; the rest may live in the browser for an hour.
    const revalidate = ['.html', '.js', '.css'].includes(extname(file));
    const negotiated = negotiate(request, file, details, type);
    if (negotiated.notModified) {
      response.writeHead(304, {
        ETag: negotiated.entry.etag,
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      }).end();
      return;
    }

    const headers = {
      'Content-Type': type,
      'Cache-Control': revalidate ? 'no-cache' : 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    };
    if (revalidate) headers.ETag = negotiated.entry.etag;
    if (negotiated.gzip) {
      headers['Content-Encoding'] = 'gzip';
      headers['Content-Length'] = negotiated.gzip.length;
    } else {
      headers['Content-Length'] = details.size;
    }
    response.writeHead(200, headers);
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    if (negotiated.gzip) {
      response.end(negotiated.gzip);
      return;
    }
    createReadStream(file).on('error', () => response.destroy()).pipe(response);
  } catch (error) {
    const status = error instanceof URIError ? 400 : error.code === 'ENOENT' ? 404 : 500;
    response.writeHead(status).end();
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`台北車站 BL12 · http://127.0.0.1:${port}${base}`);
});
