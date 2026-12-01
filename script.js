const form = document.querySelector('#project-form');
const preview = document.querySelector('#brief-output');
const brief = document.querySelector('#brief-text');
const copyStatus = document.querySelector('#copy-status');
const submit = form.querySelector('button[type="submit"]');

function clearPreview() {
  preview.hidden = true;
  brief.textContent = '';
  copyStatus.textContent = '';
}

form.addEventListener('input', clearPreview);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const fields = [
    ['Name', 'name'],
    ['Business', 'business'],
    ['Email', 'email'],
    ['Phone', 'phone'],
    ['Service', 'service'],
    ['Requirements', 'requirements'],
    ['Existing website or software', 'existing'],
    ['Budget (USD)', 'budget'],
    ['Timeline', 'timeline']
  ];
  const lines = fields.map(([label, key]) => `${label}: ${data.get(key).trim() || 'Not provided'}`);
  brief.textContent = ['LOCAL PROJECT BRIEF — not submitted', '', ...lines].join('\n');
  copyStatus.textContent = '';
  preview.hidden = false;
  document.querySelector('#brief-heading').focus();
});

document.querySelector('#copy-brief').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(brief.textContent);
    copyStatus.textContent = 'Brief copied to your clipboard.';
  } catch {
    copyStatus.textContent = 'Copy is unavailable. You can select and copy the brief manually.';
  }
});

document.querySelector('#close-brief').addEventListener('click', () => {
  clearPreview();
  submit.focus();
});

submit.disabled = false;
