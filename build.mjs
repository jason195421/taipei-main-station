import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const site = new URL(process.argv[2] || 'http://127.0.0.1:4173/');
if (!['https:', 'http:'].includes(site.protocol) || site.search || site.hash ||
    site.username || site.password || !/^\/[\w./-]*$/.test(site.pathname)) {
  throw new Error('Expected a site URL such as https://example.org/taipai/');
}
if (!site.pathname.endsWith('/')) site.pathname += '/';

const base = site.pathname;
const source = import.meta.dirname;
const output = join(source, 'dist');
const directories = [
  'art', 'assets', 'basis', 'crowd', 'geo', 'memorial', 'motion', 'parade',
  'phone', 'player', 'show', 'small', 'snowball', 'sound', 'station', 'upper',
];
const files = [
  'index.html', 'station.js', 'posters.js', 'site.webmanifest',
  'apple-touch-icon.png', 'bl12-b3.jpg', 'favicon-32x32.png', 'favicon.ico',
  'favicon.svg', 'icon-192.png', 'icon-512.png',
];

// Only rewrite quoted site paths. Relative module imports resolve from their own files.
const assetRoot = new RegExp(`(["'\`])/(?=(?:${directories.join('|')})/)`, 'g');
function withBase(text) {
  return text.replace(assetRoot, '$1' + base);
}

await rm(output, { recursive: true, force: true });
await mkdir(output);
for (const name of [...directories, ...files]) {
  await cp(join(source, name), join(output, name), { recursive: true });
}

const index = join(output, 'index.html');
const page = await readFile(index, 'utf8');

// Merge the stylesheets the page links into one file, keeping their order.
// It lives in phone/ so the images and fonts those sheets name by hand still
// resolve; the Vite bundle (crossorigin, /assets/) stays a file of its own.
const block = /(?:[ \t]*<link rel="stylesheet" href="[^"/][^"]*">\n)+/.exec(page);
if (!block) throw new Error('No stylesheets to merge');
const sheets = [...block[0].matchAll(/href="([^"]+)"/g)].map(m => m[1]);
if (sheets.length < 2) throw new Error('Too few stylesheets to merge: ' + sheets);

// The boot sheet is inlined instead of requested: one fewer render-blocking
// fetch and one fewer revalidation on every visit. It names no url() paths,
// so the inline copy is byte-identical to the file.
const boot = 'station.css';
if (!sheets.includes(boot)) throw new Error('Missing boot stylesheet: ' + boot);
const bootCss = await readFile(join(source, boot), 'utf8');
if (bootCss.includes('</style')) throw new Error('Cannot inline ' + boot + ': it holds </style');

const merged = (await Promise.all(sheets.filter(name => name !== boot)
    .map(name => readFile(join(source, name), 'utf8')))).join('');
await writeFile(join(output, 'phone', 'bundle.css'), merged);

const html = withBase(page.replace(block[0],
    () => `<style>${bootCss}</style>\n<link rel="stylesheet" href="phone/bundle.css">\n`))
  .replaceAll('https://taipei-main-station-crx.pages.dev/', site.href)
  .replaceAll(/href="\/(?=[^/"]+")/g, 'href="' + base);
await writeFile(index, html);

const manifestPath = join(output, 'site.webmanifest');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
manifest.start_url = base;
for (const icon of manifest.icons) icon.src = base + icon.src.slice(1);
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

if (base !== '/') {
  for (const name of await readdir(join(output, 'assets'))) {
    if (!name.endsWith('.js')) continue;
    const file = join(output, 'assets', name);
    const original = await readFile(file, 'utf8');
    // Vite constructs preload URLs separately. The update check also fetches the page root.
    const script = withBase(original)
      .replace('return`/`+e', 'return`' + base + '`+e')
      .replace('fetch(`/`,', 'fetch(`' + base + '`,')
      .replace('/^\\/assets\\/index-', '/\\/assets\\/index-');
    // Fail the build rather than silently publishing broken subpath URLs if a
    // future Vite bundle changes the strings rewritten above.
    if (script.includes('return`/`+e') ||
        script.includes('fetch(`/`,') ||
        script.includes(String.raw`'/^\\/assets\\/index-'`)) {
      throw new Error('Unrewritten root path in assets/' + name);
    }
    if (script !== original) await writeFile(file, script);
  }
  assetRoot.lastIndex = 0;
  if (assetRoot.test(html)) throw new Error('Unrewritten root path in index.html');
}

// A real 404 lets the asset loader retry instead of decoding an HTML fallback.
await writeFile(join(output, '404.html'),
  `<!doctype html><meta charset="utf-8"><title>404</title><a href="${base}">回到台北車站 BL12</a>\n`);

// Cloudflare Pages reads _headers from the publish root. index.html's notes
// call for no-store on the document (Safari otherwise keeps two stations alive
// in memory); Vite's fingerprinted chunks can be cached indefinitely.
await writeFile(join(output, '_headers'), [
  `${base}*`,
  '  X-Content-Type-Options: nosniff',
  '  Cache-Control: public, max-age=3600',
  '',
  `${base}assets/*`,
  '  ! Cache-Control',
  '  Cache-Control: public, max-age=31536000, immutable',
  '',
  `${base}404.html`,
  '  ! Cache-Control',
  '  Cache-Control: no-store',
  '',
  base,
  '  ! Cache-Control',
  '  Cache-Control: no-store',
  '',
].join('\n'));

for (const path of ['geo/index.json', 'upper/index.json', 'upper/hall.json']) {
  const data = JSON.parse(await readFile(join(output, path), 'utf8'));
  for (const chunk of data.chunks ?? [data]) {
    const model = join(output, dirname(path), chunk.file);
    if ((await stat(model)).size !== chunk.bytes) throw new Error('Invalid model size: ' + model);
  }
}
for (let track = 1; track <= 10; track++) {
  const file = join(output, 'phone', 'sound', `song${track}.mp3`);
  if (!(await stat(file)).size) throw new Error('Empty track: ' + file);
}
console.log(`Built dist/ for ${site.href}`);
