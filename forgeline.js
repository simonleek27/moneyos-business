const products = [
  ['DEMO-ETH-02', 'Ethernet patch cable', 'Connectivity', 'Example Cat6 cable for stationary indoor equipment.'],
  ['DEMO-USB-01', 'USB interface cable', 'Connectivity', 'Example cable for controllers and peripherals.'],
  ['DEMO-PWR-24', 'DC power harness', 'Power', 'Example low-voltage wiring assembly.'],
  ['DEMO-TERM-06', 'Terminal block', 'Power', 'Example modular wiring component for control enclosures.'],
  ['DEMO-BKT-01', 'Mounting bracket', 'Mechanical', 'Example sheet-metal mounting family.'],
  ['DEMO-ENC-01', 'Equipment enclosure', 'Mechanical', 'Example enclosure family.']
];

const byId = (id) => document.getElementById(id);
const search = byId('search');
const category = byId('category');
const list = byId('products');
const selected = new Set();
const form = byId('quote-form');
const preview = byId('quote-preview');
const previewData = byId('quote-data');

function invalidatePreview() {
  preview.hidden = true;
  previewData.textContent = '';
  byId('quote-status').textContent = '';
}

function renderCatalog() {
  const term = search.value.trim().toLowerCase();
  const matches = products.filter(([sku, name, group, description]) =>
    (!category.value || group === category.value) &&
    `${sku} ${name} ${description}`.toLowerCase().includes(term));

  byId('catalog-status').textContent = matches.length
    ? `${matches.length} sample ${matches.length === 1 ? 'result' : 'results'}`
    : 'No sample products match your search.';
  list.replaceChildren();

  for (const [sku, name, group, description] of matches) {
    const card = document.createElement('article');
    card.className = 'card catalog-card';
    const mark = document.createElement('span');
    mark.className = 'category-mark';
    mark.setAttribute('aria-hidden', 'true');
    const label = document.createElement('p');
    label.className = 'eyebrow';
    label.textContent = `${sku} · ${group}`;
    const heading = document.createElement('h3');
    heading.textContent = name;
    const summary = document.createElement('p');
    summary.textContent = description;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary';
    button.textContent = 'Include in request';
    button.setAttribute('aria-label', `Include in request: ${name}`);
    button.setAttribute('aria-pressed', String(selected.has(sku)));
    button.addEventListener('click', () => {
      if (selected.has(sku)) selected.delete(sku);
      else selected.add(sku);
      button.setAttribute('aria-pressed', String(selected.has(sku)));
      const names = products.filter(([id]) => selected.has(id)).map(([, product]) => product);
      byId('selection').textContent = names.length ? `Selected: ${names.join(', ')}` : 'No components selected.';
      invalidatePreview();
    });
    card.append(mark, label, heading, summary, button);
    list.append(card);
  }
}

search.addEventListener('input', renderCatalog);
category.addEventListener('change', renderCatalog);
form.addEventListener('input', invalidatePreview);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!selected.size) {
    byId('quote-status').textContent = 'Include at least one product from the catalog.';
    return;
  }
  const data = Object.fromEntries(new FormData(form));
  data.quantity = Number(data.quantity);
  previewData.textContent = JSON.stringify({ demo: true, ...data, items: [...selected] }, null, 2);
  preview.hidden = false;
  byId('quote-heading').focus();
});

byId('download-quote').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([previewData.textContent], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'forgeline-sample-rfq.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

renderCatalog();
form.querySelector('button').disabled = false;
