const body = document.body;
const header = document.querySelector('[data-header]');
const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('#site-nav');
const form = document.querySelector('#project-form');
const output = document.querySelector('#brief-output');
const briefText = document.querySelector('#brief-text');
const formError = document.querySelector('#form-error');
const copyStatus = document.querySelector('#copy-status');

document.querySelector('#year').textContent = new Date().getFullYear();

const closeMenu = () => {
  body.classList.remove('nav-open');
  menuButton.setAttribute('aria-expanded', 'false');
};

menuButton.addEventListener('click', () => {
  const isOpen = body.classList.toggle('nav-open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
  : null;

document.querySelectorAll('.reveal').forEach((element) => {
  if (revealObserver) revealObserver.observe(element);
  else element.classList.add('is-visible');
});

const makeBrief = (data) => {
  const services = data.getAll('service');
  return [
    'MONEYOS — PROJECT INTAKE PREVIEW',
    'Demo mode: generated locally; not submitted or saved.',
    '',
    'CONTACT',
    `Business: ${data.get('business')}`,
    `Name: ${data.get('name')}`,
    `Email: ${data.get('email')}`,
    `Current website: ${data.get('website') || 'Not provided'}`,
    '',
    'PROJECT NEED',
    `Service(s): ${services.join(', ')}`,
    `Problem to solve: ${data.get('problem')}`,
    `Successful result: ${data.get('success')}`,
    '',
    'CONSTRAINTS',
    `Working budget: ${data.get('budget')}`,
    `Preferred timeline: ${data.get('timeline')}`,
    `Materials / constraints: ${data.get('materials') || 'Not provided'}`,
    '',
    'NEXT STEP',
    'Review this brief. No message has been sent; a secure business contact channel still needs to be configured.'
  ].join('\n');
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  formError.hidden = true;
  const data = new FormData(form);

  if (!data.getAll('service').length) {
    formError.textContent = 'Choose at least one service so the brief has a clear starting point.';
    formError.hidden = false;
    form.querySelector('input[name="service"]').focus();
    return;
  }

  briefText.textContent = makeBrief(data);
  output.hidden = false;
  copyStatus.textContent = '';
  output.scrollIntoView({ behavior: 'smooth', block: 'center' });
  output.querySelector('button').focus({ preventScroll: true });
});

document.querySelector('#copy-brief').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(briefText.textContent);
    copyStatus.textContent = 'Project brief copied to your clipboard.';
  } catch {
    copyStatus.textContent = 'Clipboard access is unavailable. Select and copy the summary above manually.';
  }
});

const hideBrief = (focusForm = false) => {
  output.hidden = true;
  copyStatus.textContent = '';
  if (focusForm) form.querySelector('input').focus();
};

document.querySelector('#close-brief').addEventListener('click', () => hideBrief());
document.querySelector('#edit-brief').addEventListener('click', () => hideBrief(true));
