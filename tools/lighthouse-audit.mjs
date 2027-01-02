// Lighthouse 13 removed built-in budget.json / --budget-path support.
// Run the official CLI for the measurements, then enforce the thresholds in
// lighthouse-budget.json here so a CI regression still fails the build.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const budget = JSON.parse(await readFile(join(root, 'lighthouse-budget.json'), 'utf8'));
const url = new URL(process.argv.find(a => a.startsWith('--url='))?.slice(6) || budget.url);
const cli = join(root, 'node_modules', 'lighthouse', 'cli', 'index.js');
const work = await mkdtemp(join(tmpdir(), 'bl12-lh-'));

function run(command, args, env = {}) {
  return new Promise((done, fail) => {
    const child = spawn(command, args, { cwd: root, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    child.stderr.on('data', c => err += c);
    child.on('error', fail);
    child.on('close', code => code === 0 ? done() : fail(new Error(`${command} exited ${code}\n${err}`)));
  });
}

async function reachable() {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(1500) });
    return r.ok;
  } catch { return false; }
}

let server;
try {
  if (!await reachable()) {
    server = spawn(process.execPath, ['server.mjs'], {
      cwd: root,
      env: { ...process.env, PORT: url.port || '4173' },
      stdio: 'ignore',
    });
    for (let i = 0; i < 50 && !await reachable(); i++) {
      await new Promise(r => setTimeout(r, 100));
    }
    if (!await reachable()) throw new Error('Local server did not start');
  }

  const report = join(work, 'report.json');
  const chrome = process.env.CHROME_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
  await run(process.execPath, [
    cli, url.href,
    '--only-categories=performance',
    '--output=json',
    `--output-path=${report}`,
    '--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage',
    '--quiet',
  ], chrome ? { CHROME_PATH: chrome } : {});

  const data = JSON.parse(await readFile(report, 'utf8'));
  const audits = data.audits;
  const requestItems = audits['network-requests']?.details?.items || [];
  const measurements = {
    ...Object.fromEntries(Object.keys(budget.thresholds).map(k => [k, audits[k]?.numericValue])),
    'network-requests': requestItems.length,
  };
  // total-byte-weight is already reported by Lighthouse; use the same number.
  const byExt = {};
  for (const item of requestItems) {
    const path = new URL(item.url).pathname;
    const name = path.slice(path.lastIndexOf('/') + 1);
    const ext = name.includes('.') ? name.split('.').pop() : '(none)';
    byExt[ext] = (byExt[ext] || 0) + (item.transferSize || 0);
  }

  const kib = n => n == null ? 'n/a' : `${(n / 1024).toFixed(1)} KiB`;
  let failed = 0;
  console.log(`Lighthouse ${data.lighthouseVersion} · performance ${Math.round((data.categories.performance.score || 0) * 100)} · ${url.href}`);
  for (const [key, max] of Object.entries(budget.thresholds)) {
    const value = measurements[key];
    const ok = value != null && value <= max;
    if (!ok) failed++;
    const unit = key === 'total-byte-weight' ? kib(value) + ' / ' + kib(max)
      : key === 'total-blocking-time' || key === 'first-contentful-paint' ? `${value} ms / ${max} ms`
        : `${value} / ${max}`;
    console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${key.padEnd(24)} ${unit}`);
  }
  for (const [ext, max] of Object.entries(budget.transferByExtBytes)) {
    const value = byExt[ext] || 0;
    const ok = value <= max;
    if (!ok) failed++;
    console.log(`  ${ok ? 'PASS' : 'FAIL'}  transfer:*.${ext}`.padEnd(38) + ` ${kib(value)} / ${kib(max)}`);
  }
  for (const key of budget.observed) {
    console.log(`  INFO  ${key.padEnd(24)} ${audits[key]?.displayValue || 'n/a'}`);
  }
  if (failed) {
    // Print the main-thread hotspots so a CI failure can be diagnosed from one log.
    for (const [audit, format] of [
      ['long-tasks', i => `${Math.round(i.duration)} ms @ ${Math.round(i.startTime)} ms — ${i.url || 'Unattributable'}`],
      ['bootup-time', i => `${Math.round(i.total)} ms (scripting ${Math.round(i.scripting || 0)} ms) — ${i.url || 'Unattributable'}`],
    ]) {
      const items = (audits[audit]?.details?.items || []).slice(0, 5);
      if (items.length) {
        console.error(`  ${audit}:`);
        for (const item of items) console.error(`    ${format(item)}`);
      }
    }
    console.error(`${failed} Lighthouse budget check(s) failed`);
    process.exitCode = 1;
  }
} finally {
  server?.kill();
  await rm(work, { recursive: true, force: true });
}
