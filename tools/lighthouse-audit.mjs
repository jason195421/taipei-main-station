// Lighthouse 13 removed built-in budget.json / --budget-path support.
// Run the official CLI for the measurements, then enforce the thresholds in
// lighthouse-budget.json here so a CI regression still fails the build.
//
// Headless Chrome cannot initialize SwiftShader WebGL2 without a usable X
// display on Linux, so it would silently load the "無法啟動 3D 畫面" error screen
// instead of the real scene. Re-exec under xvfb-run, then assert that the page
// actually reaches body.ready before trusting any measurements.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = resolve(import.meta.dirname, '..');
const budget = JSON.parse(await readFile(join(root, 'lighthouse-budget.json'), 'utf8'));
const url = new URL(process.argv.find(a => a.startsWith('--url='))?.slice(6) || budget.url);
const cli = join(root, 'node_modules', 'lighthouse', 'cli', 'index.js');
const chrome = process.env.CHROME_PATH
  || ['/usr/bin/google-chrome', '/opt/google/chrome/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']
    .find(existsSync);

// SwiftShader/ANGLE requires an X display to create a WebGL2 context here;
// these flags make the software renderer work consistently in CI and locally.
const chromeFlags = [
  '--headless',
  '--no-sandbox',
  '--disable-dev-shm-usage',
  '--enable-unsafe-swiftshader',
  '--use-angle=swiftshader',
  '--ozone-platform=headless',
];

function which(name) {
  const found = spawnSync('sh', ['-c', `command -v ${name}`], { encoding: 'utf8' });
  return found.status === 0 ? found.stdout.trim() : undefined;
}

// Always use a dedicated virtual display when xvfb-run is available: DISPLAY
// may be set but stale (e.g. DISPLAY=:0 with no running X server), and a fresh
// Xvfb makes SwiftShader initialization reproducible across local and CI runs.
if (!process.env.BL12_AUDIT_XVFB) {
  const xvfb = which('xvfb-run');
  if (xvfb) {
    const child = spawnSync(xvfb, [
      '-a', '-s', '-screen 0 1280x1024x24',
      process.execPath, fileURLToPath(import.meta.url), ...process.argv.slice(2),
    ], {
      cwd: root,
      stdio: 'inherit',
      env: { ...process.env, BL12_AUDIT_XVFB: '1' },
    });
    process.exit(child.status ?? 1);
  }
  if (!process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) {
    console.warn('No DISPLAY and no xvfb-run found; headless WebGL2 may fail.');
  }
}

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

async function assertRenderable() {
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: chromeFlags.slice(1), // puppeteer supplies --headless itself
    timeout: 60000,
  });
  try {
    const page = await browser.newPage();
    // Match Lighthouse's default mobile emulation so the same asset branch runs.
    await page.setViewport({ width: 412, height: 823, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
    page.on('pageerror', e => errors.push(`pageerror: ${e.message.slice(0, 200)}`));

    const started = Date.now();
    await page.goto(url.href, { waitUntil: 'load', timeout: 60000 });
    const timeout = budget.renderCheck?.timeoutMs || 120000;
    let state;
    while (Date.now() - started < timeout) {
      state = await page.evaluate(() => {
        const gl = document.querySelector('canvas')?.getContext('webgl2');
        return {
          ready: document.body.classList.contains('ready'),
          loaderError: document.getElementById('loader')?.classList.contains('error') || false,
          status: document.getElementById('loadStatus')?.textContent || '',
          detail: document.getElementById('loadDetail')?.textContent || '',
          renderer: gl ? gl.getParameter(gl.RENDERER) : null,
        };
      });
      if (state.ready || state.loaderError) break;
      await new Promise(r => setTimeout(r, 500));
    }
    const failedText = /無法啟動|載入失敗|下載中斷/;
    const ok = state?.ready && !state.loaderError && !failedText.test(state.status);
    const secs = ((Date.now() - started) / 1000).toFixed(1);
    console.log(`  ${ok ? 'PASS' : 'FAIL'}  renderable (body.ready)      ${secs}s · ${state?.renderer || 'no WebGL2 context'}`);
    if (ok) return;

    console.error(`  page state: ${JSON.stringify(state)}`);
    for (const e of errors.slice(0, 8)) console.error(`    console.error: ${e}`);
    throw new Error('The page never reached body.ready (or showed an error screen); Lighthouse would measure the wrong page');
  } finally {
    await browser.close();
  }
}

const work = await mkdtemp(join(tmpdir(), 'bl12-lh-'));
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

  console.log(`Lighthouse 3D render check · ${url.href}`);
  await assertRenderable();

  const report = join(work, 'report.json');
  await run(process.execPath, [
    cli, url.href,
    '--only-categories=performance',
    '--output=json',
    `--output-path=${report}`,
    `--chrome-flags=${chromeFlags.join(' ')}`,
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
