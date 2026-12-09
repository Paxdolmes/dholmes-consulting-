# D Holmes Consulting

The website for dholmes-consulting.co.uk: a fast, accessible static site with no build step.

## What's here

| File | What it is |
| --- | --- |
| `index.html` | The home page: services, selected work, approach, about and the enquiry form |
| `privacy.html` | Privacy notice (no cookies, no tracking) |
| `404.html` | Page-not-found page |
| `newbridge-demo/index.html` | Tender demo: Newbridge Memo heritage platform prototype (not in the sitemap; noindex; looser CSP set in `deploy/build-worker.mjs`) |
| `styles.css`, `script.js` | Design, and the mobile menu, enquiry form and copy buttons |
| `fonts/` | Manrope and DM Sans, served from the site itself (SIL Open Font License) |
| `assets/og-image.png` | The picture shown when the link is shared |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Browser and phone icons |
| `_headers` | Security headers for Cloudflare Pages |
| `robots.txt`, `sitemap.xml` | For search engines |

The enquiry form opens the visitor's own email app with their message filled in, so it needs no server or third-party service. Enquiries go to the address in `CONTACT_EMAIL` at the top of `script.js` (also in `index.html`).

Every page passes automated WCAG 2.2 AA accessibility checks (axe) on desktop and phone sizes.

## Publishing

The site runs on Cloudflare as a Worker called `dholmes-consulting`, attached to dholmes-consulting.co.uk and www (www redirects to the main address). `deploy/build-worker.mjs` bundles the files above into `deploy/worker.js`, which is uploaded with one API call:

```bash
node deploy/build-worker.mjs
curl -X PUT -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/workers/scripts/dholmes-consulting" \
  -F 'metadata={"main_module":"worker.js","compatibility_date":"2026-12-01"};type=application/json' \
  -F "worker.js=@deploy/worker.js;type=application/javascript+module"
```

The **Check the live site** workflow loads the live addresses from outside and reports what they return.

## Before launch

Check the business statements (the approach steps, the accessibility claim and the project descriptions) still match how you work.
