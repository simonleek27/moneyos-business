import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

export const root = new URL('../', import.meta.url);
export const publicFiles = [
  'index.html', 'portfolio.html', 'intake.html', 'privacy.html', 'forgeline.html',
  'inquiry-demo.html', 'styles.css', 'script.js', 'inquiry-demo.js', 'forgeline.js',
  'assets/forgeline.webp', 'assets/inquiry.webp'
];

export const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp'
};

const escapeHTML = (text) => text.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

export async function readPublicFile(file, source = root) {
  if (!publicFiles.includes(file)) throw new Error('File is outside the public allowlist');
  const contents = await readFile(new URL(file, source));
  if (extname(file) !== '.html') return contents;
  const { brand } = JSON.parse(await readFile(new URL('site.config.json', source), 'utf8'));
  if (typeof brand !== 'string' || !brand.trim() || brand.length > 80) {
    throw new Error('site.config.json must contain a short public brand string');
  }
  return contents.toString('utf8').replaceAll('{{brand}}', () => escapeHTML(brand.trim()));
}

export async function readHeaders() {
  const rules = await readFile(new URL('deploy/_headers', root), 'utf8');
  return Object.fromEntries(rules.trimEnd().split('\n').slice(1).map((line) => {
    const [name, ...value] = line.trim().split(': ');
    return [name, value.join(': ')];
  }));
}
