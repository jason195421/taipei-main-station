// Offline KTX2 conformance audit using Khronos KTX-Software 4.4.2 `ktx validate`.
// The tool is a build-time CLI only; no KTX-Software code ships with the site.
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const version = '4.4.2';
const archive = `KTX-Software-${version}-Linux-x86_64.tar.bz2`;
const base = `https://github.com/KhronosGroup/KTX-Software/releases/download/v${version}`;
const sha1 = 'c6b08c817f8c8dd299deccae4f2fbb8d55e9acd2';
const cache = join(root, '.cache', 'ktx');
const bin = join(cache, `KTX-Software-${version}-Linux-x86_64`, 'bin', 'ktx');
const strict = process.argv.includes('--strict');
const known = JSON.parse(await readFile(join(import.meta.dirname, 'ktx-known-warnings.json'), 'utf8'));

async function ensureTool() {
  if (process.env.KTX_BIN) {
    if (!existsSync(process.env.KTX_BIN)) throw new Error('KTX_BIN does not exist: ' + process.env.KTX_BIN);
    return process.env.KTX_BIN;
  }
  if (existsSync(bin)) return bin;
  const found = spawnSync('which', ['ktx'], { encoding: 'utf8' });
  if (found.status === 0) return found.stdout.trim();
  if (process.platform !== 'linux' || process.arch !== 'x64') {
    throw new Error('No ktx CLI found; set KTX_BIN for this platform');
  }
  console.log(`Downloading official KTX-Software ${version} CLI…`);
  await mkdir(cache, { recursive: true });
  const response = await fetch(`${base}/${archive}`);
  if (!response.ok) throw new Error(`Download failed: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const got = createHash('sha1').update(bytes).digest('hex');
  if (got !== sha1) throw new Error(`SHA1 mismatch: ${got} != ${sha1}`);
  await writeFile(join(cache, archive), bytes);
  const tar = spawnSync('tar', ['-xjf', archive], { cwd: cache, encoding: 'utf8' });
  if (tar.status !== 0) throw new Error('Extract failed: ' + tar.stderr);
  return bin;
}

async function filesIn(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (['.git', 'dist', 'node_modules', '.cache'].includes(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await filesIn(path, out);
    else if (entry.name.endsWith('.ktx2')) out.push(path);
  }
  return out;
}

function validate(tool, file) {
  return new Promise(done => {
    const child = spawn(tool, ['validate', file], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
    let text = '';
    child.stdout.on('data', c => text += c);
    child.stderr.on('data', c => text += c);
    child.on('error', error => done({ file, code: -1, errors: ['process-error: ' + error.message], warnings: [] }));
    child.on('close', code => {
      const errors = [...text.matchAll(/\berror-\d+:/g)].map(m => m[0].slice(0, -1));
      const warnings = [...text.matchAll(/\bwarning-\d+:/g)].map(m => m[0].slice(0, -1));
      done({ file, code, errors, warnings, text });
    });
  });
}

const tool = await ensureTool();
const files = (await filesIn(root)).sort();
let errors = 0, knownWarnings = 0;
const start = Date.now();

for (let i = 0; i < files.length; i += 4) {
  const batch = await Promise.all(files.slice(i, i + 4).map(file => validate(tool, file)));
  for (const result of batch) {
    const name = relative(root, result.file).replaceAll('\\', '/');
    const allowed = known[name] || [];
    const unexpected = result.warnings.filter(w => !allowed.includes(w));
    if (result.code !== 0 || result.errors.length || (strict && result.warnings.length) || unexpected.length) {
      errors++;
      console.log(`FAIL ${name} (exit ${result.code}): ${[...result.errors, ...unexpected].join(', ') || result.text.trim()}`);
      continue;
    }
    if (result.warnings.length) knownWarnings++;
  }
}

console.log(`ktx validate ${version}: ${files.length} textures, ${errors} failed, ${knownWarnings} with known warnings, ${((Date.now() - start) / 1000).toFixed(1)}s`);
if (errors) {
  console.error('KTX2 conformance audit failed');
  process.exitCode = 1;
}
