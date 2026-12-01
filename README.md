# Digital services website

This private repository contains a static business website, fictional portfolio demos, and internal delivery templates. The site uses the temporary display name **Digital Services**. Live inquiries are disabled.

## Run locally

Use Node.js 22 or later. No dependencies or credentials are required.

```sh
npm run preview
# Open http://127.0.0.1:4173
npm run build
npm test
```

Set `PORT=4181` before the preview command if port 4173 is in use. Edit the public display name in [site.config.json](site.config.json). The preview server renders it on each request. Rebuild before packaging a release.

The homepage links to services and discovery, [the portfolio](portfolio.html), and [project intake](intake.html). The portfolio includes ForgeLine’s searchable catalog and quote builder, a synthetic inquiry workflow with staged human approval, and an illustrative supplier comparison. The AI demo simulates drafting and routing through browser-side rules. It makes no model calls. The browser does not transmit intake records, quote requests, or demo replies.

## Responding to an interested customer

1. Use the existing conversation channel you already control. Copy [Customer requirements](templates/customer-requirements.md) to record the problem, users, dependencies, and desired outcome.
2. Confirm one bounded package and send the agreed scope and acceptance criteria with the fixed-price proposal. Keep a dated approved copy.
3. Use the milestone and acceptance records during reviews. Finish with the delivery checklist and handover document.

See the [delivery templates index](templates/README.md) for all seven files. Keep completed customer records in an approved restricted location.

## Hosting options

Reviewed December 1, 2026. Recheck terms before connecting an account.

| Option | Cost and fit | Prepared configuration |
| --- | --- | --- |
| Cloudflare Workers Static Assets | Recommended for the static launch. Static asset requests and storage are free. Future backend requests follow separate Workers pricing. [Cloudflare billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) | `wrangler.jsonc` points at `dist/`. The default Worker URL and preview URLs are disabled. `dist/_headers` supplies response headers. [Cloudflare headers](https://developers.cloudflare.com/workers/static-assets/headers/) |
| Netlify Free | $0/month, 300 credits/month with a hard cap. Deploys, requests, and bandwidth draw from the allowance. Hitting the limit can pause service. [Netlify credit plans](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) | `netlify.toml` runs the static build and publishes `dist/`. |
| GitHub Pages | Excluded for this commercial site given GitHub’s usage limits. Use GitHub for the private source repository. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | Pages remains disabled. |

`npm run build` packages only allowlisted assets in `dist/`. The build rejects unexpected files already present there. Both hosting configurations are dormant until an operator creates or connects a hosting project. A private GitHub repository does not make a hosted URL private.

## Before launch

- Approve the public name, the final introductory scope and pricing, and public contact details. Review every page with the replacement name.
- Choose and approve a host and public URL. Use Node 22+, build with `npm run build`, and publish only `dist/`. For a private preview, use an authenticated host configuration and verify signed-out access is denied. `noindex` controls indexing only.
- Confirm HTTPS, security headers, direct links, mobile/keyboard flows, and portfolio images on the selected host. Keep `X-Robots-Tag: noindex, nofollow` until the owners approve indexing. Keep a copy of the previous passing build for rollback.
- Keep intake in preview mode until both the business inbox and backend are approved. Follow the [intake activation plan](deploy/intake.md).

## QA

`npm test` verifies the built output, local links, internal branding exclusions, intake safeguards, and asset budgets. The HTTP checks require loopback permission. Browser QA should cover keyboard tab/skip links, small screens and zoom, the catalog-to-RFQ flow, intake validation and preview, and inquiry approval, revisions, and staging.
