# D Holmes Consulting

The website for dholmes-consulting.co.uk: a fast, accessible static site with no build step.

## What's here

| File | What it is |
| --- | --- |
| `index.html` | The home page: services, selected work, approach, about and the enquiry form |
| `privacy.html` | Privacy notice (no cookies, no tracking) |
| `404.html` | Page-not-found page |
| `styles.css`, `script.js` | Design, and the mobile menu, enquiry form and copy buttons |
| `fonts/` | Manrope and DM Sans, served from the site itself (SIL Open Font License) |
| `assets/og-image.png` | The picture shown when the link is shared |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Browser and phone icons |
| `_headers` | Security headers for Cloudflare Pages |
| `robots.txt`, `sitemap.xml` | For search engines |

The enquiry form opens the visitor's own email app with their message filled in, so it needs no server or third-party service. Enquiries go to the address in `CONTACT_EMAIL` at the top of `script.js` (also in `index.html`).

Every page passes automated WCAG 2.2 AA accessibility checks (axe) on desktop and phone sizes.

## Publishing on Cloudflare Pages

1. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git** and pick this repository.
2. Framework preset **None**, build command blank, build output directory **/**. Save and deploy.
3. In the new project, open **Custom domains → Set up a custom domain** and enter `dholmes-consulting.co.uk` (then `www.dholmes-consulting.co.uk`).

After that, every change merged into `main` goes live by itself.

## Before launch

Check the business statements (the approach steps, the accessibility claim and the project descriptions) still match how you work.
