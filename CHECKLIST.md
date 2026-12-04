# Before you go live: fill-in checklist

## Required
- [ ] **Form key:** in `index.html`, replace `YOUR_WEB3FORMS_ACCESS_KEY` with your free key from web3forms.com, registered to surabhisaste22@gmail.com. Send one test submission and check that it reaches your inbox.
- [ ] **Site URL:** replace `https://surabhi-web-design.netlify.app` with your real URL in `index.html` (use Find & Replace), `robots.txt` and `sitemap.xml`.
- [ ] **Harbor & Hale tags:** the brief says `[CONFIRM]`. The card currently says "TWO TRADES, ONE SITE • CONCEPT PROJECT". Replace that with the confirmed feature tags (look for the `TODO` comment in `index.html`).

## Optional
- [ ] **Booking link:** paste it and uncomment the button (search `BOOKING LINK` in `index.html`).
- [ ] **Clean up unused files** left over from the earlier design. They are no longer referenced and are kept out of the GitHub repo by `.gitignore`, but they are still in your local folder (and would be included in a drag-and-drop upload):
  - `assets/fonts/`: `geist-latin.woff2`, `inter-latin.woff2`, `instrument-serif-italic-latin.woff2`
  - `assets/work/`: every `*-desktop.webp` and `*-mobile.webp`
- [ ] **Custom domain:** connect it in Netlify or Cloudflare, then redo the Site URL step.
- [ ] **Google Search Console:** verify the site and submit `/sitemap.xml`.
- [ ] **Lighthouse:** run it on the live URL in an incognito window (target: mobile Performance 90+).
- [ ] **Screenshot content:** some of the concept sites' own screenshots show ratings and stats from those concept designs (for example "4.9 from 340+ homeowners" and "Call us" on Fernhill). You chose to keep them as they are.

## Already handled (no action needed)
- No phone number, "Call" button or `tel:` link anywhere on this page.
- "Concept project" tag on every portfolio card. No testimonials, client names or stats in this page's own copy.
- ProfessionalService, WebSite and FAQPage schema, with no telephone or address fields.
- Works with JavaScript off and with reduced motion. Nothing follows the cursor.
