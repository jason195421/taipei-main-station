import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, relative, resolve, sep } from 'node:path';
import { brotliCompress, constants, gzip } from 'node:zlib';
import { promisify } from 'node:util';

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
const compress = {
  br: promisify(brotliCompress),
  gzip: promisify(gzip),
};
// Compression runs on the libuv pool instead of the event loop: the 2.8 MB
// entry bundle takes ~90 ms to brotli-encode, which used to stall every other
// request (textures, audio, range probes) on the first hit of each file.
const cache = new Map();
const maxCacheBytes = 64 * 1024 * 1024;
let cacheBytes = 0;

function trim(keep) {
  for (const [name, entry] of cache) {
    if (cacheBytes <= maxCacheBytes) break;
    if (name === keep || entry.pending.size) continue;
    cacheBytes -= (entry.br?.length || 0) + (entry.gzip?.length || 0);
    cache.delete(name);
  }
}

function forget(entry) {
  cacheBytes -= (entry.br?.length || 0) + (entry.gzip?.length || 0);
  entry.br = entry.gzip = undefined;
  entry.pending.clear();
  // A compression already in flight must not land in the entry for a newer file.
  entry.gen = (entry.gen || 0) + 1;
}

async function encoded(file, encoding, size, entry) {
  if (entry[encoding] !== undefined) return entry[encoding];
  let job = entry.pending.get(encoding);
  if (!job) {
    const gen = entry.gen || 0;
    const options = encoding === 'br'
      ? { params: { [constants.BROTLI_PARAM_QUALITY]: 5, [constants.BROTLI_PARAM_SIZE_HINT]: size } }
      : { level: 6 };
    job = compress[encoding](await readFile(file), options).then(out => {
      if (entry.gen !== gen) return Buffer.alloc(0);
      const usable = out.length < size ? out : Buffer.alloc(0);
      entry[encoding] = usable;
      cacheBytes += usable.length;
      trim(file);
      return usable;
    }).finally(() => { if (entry.pending.get(encoding) === job) entry.pending.delete(encoding); });
    entry.pending.set(encoding, job);
  }
  return job;
}

async function negotiate(request, file, details, type) {
  let entry = cache.get(file);
  if (!entry) cache.set(file, entry = { pending: new Map() });
  // A rewritten file drops its stale compressed copy here.
  const key = `${details.size}-${details.mtimeMs}`;
  if (entry.key !== key) {
    entry.key = key;
    entry.etag = `W/"${key}"`;
    forget(entry);
  }
  if (request.headers['if-none-match'] === entry.etag) return { notModified: true, entry };
  const accept = request.headers['accept-encoding'] || '';
  if (!compressedTypes.has(type) || details.size <= 1024) return { entry };
  const encoding = /\bbr\b/.test(accept) ? 'br' : /\bgzip\b/.test(accept) ? 'gzip' : null;
  if (!encoding) return { entry };
  const out = await encoded(file, encoding, details.size, entry);
  if (out.length) return { compressed: out, encoding, entry };
  return { entry };
}

// A range asks for part of a file (Safari probes every video and audio with
// bytes=0-1, and seeking sends where it jumped to). Answer 206 from the plain
// bytes; a compressed body and a range do not mix.
function rangeOf(request, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range || '');
  if (!match || (match[1] === '' && match[2] === '')) return null;
  let start, end;
  if (match[1] === '') {
    const tail = Number(match[2]);
    if (!tail) return { invalid: true };
    start = Math.max(0, size - tail); end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
    if (start >= size || Number(match[2]) < start) return { invalid: true };
  }
  return { start, end };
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

    const details = await stat(file);
    if (!details.isFile()) {
      response.writeHead(404).end();
      return;
    }

    // Pages, scripts and styles revalidate every visit so an edited file is
    // never served stale; the rest may live in the browser for an hour.
    const revalidate = ['.html', '.js', '.css'].includes(extname(file));
    const cacheControl = revalidate ? 'no-cache' : 'public, max-age=3600';
    const negotiated = await negotiate(request, file, details, type);
    if (negotiated.notModified) {
      response.writeHead(304, {
        ETag: negotiated.entry.etag,
        'Cache-Control': cacheControl,
        'X-Content-Type-Options': 'nosniff',
      }).end();
      return;
    }

    const partial = negotiated.compressed ? null : rangeOf(request, details.size);
    if (partial?.invalid) {
      response.writeHead(416, { 'Content-Range': `bytes */${details.size}` }).end();
      return;
    }

    const headers = {
      'Content-Type': type,
      'Cache-Control': cacheControl,
      'Accept-Ranges': 'bytes',
      'X-Content-Type-Options': 'nosniff',
    };
    if (revalidate) headers.ETag = negotiated.entry.etag;
    if (negotiated.compressed) {
      headers['Content-Encoding'] = negotiated.encoding;
      headers['Content-Length'] = negotiated.compressed.length;
    } else if (partial) {
      headers['Content-Range'] = `bytes ${partial.start}-${partial.end}/${details.size}`;
      headers['Content-Length'] = partial.end - partial.start + 1;
    } else {
      headers['Content-Length'] = details.size;
    }
    response.writeHead(partial ? 206 : 200, headers);
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    if (negotiated.compressed) {
      response.end(negotiated.compressed);
      return;
    }
    const options = partial ? { start: partial.start, end: partial.end } : {};
    createReadStream(file, options).on('error', () => response.destroy()).pipe(response);
  } catch (error) {
    const status = error instanceof URIError ? 400 : error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 404 : 500;
    response.writeHead(status).end();
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`台北車站 BL12 · http://127.0.0.1:${port}${base}`);
});
