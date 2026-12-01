import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { extname, posix } from 'node:path';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { createPreviewServer } from '../scripts/serve.mjs';
import { publicFiles, root } from '../scripts/site.mjs';

execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: root, stdio: 'inherit' });
const dist = new URL('dist/', root);
const files = new Map(await Promise.all(
  publicFiles.map(async (name) => [name, await readFile(new URL(name, dist))])
));
const text = (name) => files.get(name).toString('utf8');

test('build contains only public files and keeps the initial page under 100 kB', async () => {
  const contents = await readdir(dist, { recursive: true, withFileTypes: true });
  const paths = contents.filter((entry) => entry.isFile()).map((entry) =>
    entry.parentPath.endsWith('/assets') ? 'assets/' + entry.name : entry.name);
  assert.deepEqual(paths.sort(), [...publicFiles, '_headers'].sort());
  const bytes = ['index.html', 'styles.css', 'assets/forgeline.webp']
    .reduce((total, name) => total + files.get(name).length, 0);
  assert.ok(bytes < 100_000, `Initial page is ${bytes} bytes`);
});

test('links and fragments resolve, static assets are local, and pages render the public brand', () => {
  for (const [page] of files) {
    if (extname(page) !== '.html') continue;
    const html = text(page);
    assert.doesNotMatch(html, /moneyos|relayworks|\{\{brand\}\}/i, page);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /name="viewport"/);
    assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, page);
    assert.match(html, /href="#main"/);
    for (const [, target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      assert.doesNotMatch(target, /^(\/\/|[a-z][a-z\d+.-]*:)/i, target);
      const [path, fragment] = target.split('#');
      const file = path ? posix.normalize(posix.join(posix.dirname(page), path)) : page;
      assert.ok(files.has(file), `${page} links to missing ${file}`);
      if (fragment) assert.ok(text(file).includes(`id="${fragment}"`), `Missing ${file}#${fragment}`);
    }
  }
});

test('intake and RFQ are safe even if their scripts fail to load', async () => {
  for (const name of ['intake.html', 'forgeline.html']) {
    const html = text(name);
    assert.match(html, /<form[^>]+method="dialog"/);
    assert.match(html, /<button type="submit" disabled>/);
    assert.doesNotMatch(html, /<form[^>]+\saction=/);
  }
  assert.match(text('intake.html'), /name="acknowledged" required/);
  for (const name of ['script.js', 'inquiry-demo.js', 'forgeline.js']) {
    assert.doesNotMatch(text(name), /\b(fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|innerHTML)\b/);
  }
  const headers = await readFile(new URL('_headers', dist), 'utf8');
  assert.match(headers, /connect-src 'none'; form-action 'none'/);
});

test('preview serves only allowlisted files and rejects submission', async () => {
  const server = await createPreviewServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const path of ['/', '/portfolio.html', '/intake.html', '/assets/forgeline.webp']) {
      const response = await fetch(base + path);
      assert.equal(response.status, 200, path);
      assert.match(response.headers.get('content-security-policy'), /frame-ancestors 'none'/);
      assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
      await response.arrayBuffer();
    }
    for (const path of ['/README.md', '/.git/config', '/.env', '/site.config.json', '/templates/README.md', '/%2e%2e%2f.git/config']) {
      const response = await fetch(base + path);
      assert.equal(response.status, 404, path);
      await response.text();
    }
    const response = await fetch(base + '/intake.html', { method: 'POST', body: 'synthetic=true' });
    assert.equal(response.status, 405);
    await response.text();
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('ForgeLine exports the preview as a local JSON download', async () => {
  const nodes = new Map();
  let download;
  let blob;
  let revoked;
  const document = {
    getElementById(id) {
      if (!nodes.has(id)) nodes.set(id, {
        value: '', handlers: {},
        addEventListener(event, callback) { this.handlers[event] = callback; },
        replaceChildren() {}, append() {}, setAttribute() {},
        querySelector() { return {}; }
      });
      return nodes.get(id);
    },
    createElement(tag) {
      if (tag === 'a') return { click() { download = this; } };
      return { append() {}, setAttribute() {}, addEventListener() {} };
    }
  };
  runInNewContext(text('forgeline.js'), {
    document, Blob,
    URL: {
      createObjectURL(value) { blob = value; return 'blob:local-quote-test'; },
      revokeObjectURL(value) { revoked = value; }
    },
    setTimeout(callback) { callback(); }
  });
  const expected = JSON.stringify({ demo: true, items: ['DEMO-TERM-06'], quantity: 40 });
  document.getElementById('quote-data').textContent = expected;
  document.getElementById('download-quote').handlers.click();
  assert.equal(download.download, 'forgeline-sample-rfq.json');
  assert.equal(download.href, revoked);
  assert.equal(blob.type, 'application/json');
  assert.equal(await blob.text(), expected);
});
