import { readFile } from 'node:fs/promises';
import { access } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
const script = await readFile(new URL('../script.js', import.meta.url), 'utf8');

const failures = [];
const requireText = (source, text, label = text) => {
  if (!source.includes(text)) failures.push(`Missing: ${label}`);
};

[
  ['id="services"', 'services section'],
  ['id="work"', 'portfolio section'],
  ['id="report"', 'supplier report section'],
  ['id="pricing"', 'pricing section'],
  ['id="intake"', 'project intake section'],
  ['moneyos_industrial_demo.html', 'industrial demo link'],
  ['Sample project · Fictional business', 'sample project disclosure'],
  ['Nothing will be submitted.', 'intake demo disclosure'],
  ['from</small> $350', '$350 website starting price'],
  ['from</small> $150', '$150 research starting price']
].forEach(([text, label]) => requireText(html, text, label));

requireText(css, '@media (max-width: 760px)', 'mobile breakpoint');
requireText(css, '@media (prefers-reduced-motion: reduce)', 'reduced-motion support');
requireText(script, "event.preventDefault()", 'local-only form handling');

const linkedFiles = [...html.matchAll(/(?:href|src)="([^"#]+)"/g)]
  .map((match) => match[1])
  .filter((path) => !/^(?:https?:|mailto:|tel:)/.test(path));

for (const path of new Set(linkedFiles)) {
  try {
    await access(new URL(`../${path}`, import.meta.url));
  } catch {
    failures.push(`Broken local asset link: ${path}`);
  }
}

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
for (const match of html.matchAll(/href="#([^"]+)"/g)) {
  if (!ids.has(match[1])) failures.push(`Broken in-page link: #${match[1]}`);
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log(`Validated ${linkedFiles.length} local references, ${ids.size} IDs, required disclosures, pricing, and responsive/accessibility hooks.`);
