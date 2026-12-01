# MoneyOS business website

A dependency-free static website for a student-operated, engineering-oriented digital services business. The existing ForgeLine industrial supplier prototype is retained as a clearly labeled fictional portfolio demonstration.

## Local preview

Requirements: Node.js 18 or newer.

```bash
npm run preview
```

Open `http://127.0.0.1:4173`. To use another port:

```bash
PORT=8080 npm run preview
```

Run the local validation checks with:

```bash
npm test
```

## Structure

- `index.html` — business homepage, service copy, pricing, sample report, and demo-mode intake form
- `styles.css` — complete responsive visual system
- `script.js` — navigation, reveal behavior, and local project-brief generation
- `moneyos_industrial_demo.html` — fictional industrial supplier portfolio demonstration
- `tests/validate.mjs` — checks links, required disclosures, pricing, and accessibility/responsive hooks
- `scripts/serve.mjs` — small local static server using Node's standard library

No form data is transmitted or stored. The project intake form generates a local text preview only.

## Eventual deployment

1. Choose a static host such as Cloudflare Pages, GitHub Pages, Netlify, or an equivalent provider.
2. Upload the repository root as the static site. There is no build command and no output directory.
3. Configure the custom domain only after ownership, DNS, and recurring costs are approved.
4. Before enabling submissions, create a dedicated business inbox and add secure server-side form handling with validation, spam protection, rate limiting, and a privacy notice.
5. Replace the demo notice only after a real end-to-end submission test succeeds.
6. Add verified business contact details and review all pricing and legal copy before public launch.

Do not place inbox credentials or API keys in the browser-side JavaScript.
