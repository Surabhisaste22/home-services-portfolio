# Surabhi Web Design: landing page

A one-page static site built as one continuous scroll journey. It uses plain HTML, CSS and JS, with GSAP, ScrollTrigger and Lenis loaded from a CDN. There is no build step and no framework.

```
index.html          the page (all copy, SEO tags, JSON-LD schema, the glass house SVG)
styles.css          design system (colors and fonts are at the top in :root)
main.js             scroll journey, drifting specks, menu, slider, FAQ, quote form
assets/work/        *-hero-1440.webp: 1440x900 screenshots used by the portfolio and slider
assets/fonts/       self-hosted General Sans (400/500/600) and Fraunces Italic (WOFF2)
favicon.svg, apple-touch-icon.png, og-image.png, site.webmanifest
robots.txt, sitemap.xml
_headers            security and cache headers (Netlify and Cloudflare Pages both read this)
netlify.toml        tells Netlify to publish the folder as-is
```

## The scenes

1. **Hero:** a blueprint of a two-storey house draws itself in behind the headline. As you scroll, the house builds: walls rise, the roof drops in, the glass appears, and then the lights come on.
2. **Fly-through** (same pinned scene): the headline fades out, the camera zooms into the glowing front door, the screen floods with color, then a dark void opens.
3. **Statement**
4. **Portfolio** (pinned): the 5 sites float in 3D space, and scrolling glides to the next one.
5. **Template vs. custom** slider
6. **What's included**
7. **How it works:** the line draws as you scroll.
8. **Pricing**
9. **FAQ**
10. **Contact** and footer

## Preview locally

```powershell
python -m http.server 5173
```

Then open http://localhost:5173.

## Deploy

### Netlify (drag and drop, about 2 minutes)
1. Go to https://app.netlify.com/drop.
2. Drag this whole folder onto the page.
3. Under **Site configuration → Change site name**, pick a name (for example `surabhi-web-design`).
4. Optional: **Domain management → Add a domain** to connect your own domain.

### Netlify (from GitHub, for automatic updates)
Push the folder to a GitHub repo, then go to **Add new site → Import an existing project**. Leave the build command empty and set the publish directory to `.`.

### Cloudflare Pages
1. Go to **Workers & Pages → Create → Pages → Upload assets** (or connect a GitHub repo).
2. Upload this folder. Leave the build command empty and set the output directory to `/`.

**After deploying**, update the site URL (see CHECKLIST.md), then submit `https://YOUR-URL/sitemap.xml` in Google Search Console.

## Where to change things

| What | Where |
|---|---|
| **Form endpoint** | `index.html`: find `YOUR_WEB3FORMS_ACCESS_KEY`. Get a free key at https://web3forms.com by entering `surabhisaste22@gmail.com`. The key is emailed to you. Until a key is set, the form shows its "email me instead" fallback (with the visitor's answers pre-filled), so no lead is lost. |
| Switch to Formspree instead | Change the form's `action` to `https://formspree.io/f/YOUR_ID` and delete the `access_key` hidden input. In `main.js`, remove the line `if (!key \|\| key.startsWith('YOUR_'))`. |
| **Booking link** | `index.html`: search `BOOKING LINK`, paste your URL and uncomment the `<a>` tag. |
| Site URL / canonical | Replace `https://surabhi-web-design.netlify.app` in `index.html`, `robots.txt` and `sitemap.xml`. |
| **Price ($697)** | Plain text in `index.html` (hero paragraph, pricing card, `data-to="697"` for the count-up). It also appears in the `<title>`, meta description, OG tags, the schema (`priceRange`, `makesOffer`) and `og-image.png`. |
| Colors | `styles.css` → `:root` (`--bg`, `--cyan`, `--lav`, `--peri`, `--teal`, `--cream`). The house gradients live in the `<defs>` at the top of `index.html`. |
| House drawing | `index.html` → `<symbol id="house">`. It is built from layers (`h-walls`, `h-glass`, `h-lights`, `h-trim`, `h-roof`, `h-door`, `h-frame`). The hero animates a live copy of it, and the Pricing and Contact scenes show the finished version. The build timing is in `main.js` (look for `heroTl`). |
| Fonts | `@font-face` rules at the top of `styles.css`. Files are in `assets/fonts/`. |
| Portfolio | `index.html` → section `#work`. Each `.pcard` holds its screenshot, trade and city, name (the italic word goes in `<em>`), tags and live link. The pinned scene reads those values. |
| Scroll lengths | `main.js`: the hero pin (build + fly-through) is `innerHeight * 2.45` (1.5 on mobile). The portfolio pin is `innerHeight * 0.85` per card (0.55 on mobile). |
| Speck count | `main.js` → `const N = mobile ? 45 : 80`. |

### Re-taking screenshots
Capture each site at a 1440x900 viewport (top of page, no scrolling), and export it as WebP at about quality 80. Name it `<slug>-hero-1440.webp`.

## How it degrades
- **JavaScript off or the CDN fails:** `html.fx` is never added, so every scene is a normal stacked page with the same styling. Nothing is pinned or hidden.
- **Reduced motion:** there is no pinning, fly-through, smooth scroll, twinkle or cycling. Specks are drawn once and stay still. The "Built for" card lists every trade.
- **Scroll reveals** only hide content after the observer is running, and a safety check shows anything already on screen.
- Nothing reacts to the cursor. Only the normal hover states on buttons and links change.

## Notes
- **No phone number** appears on this page. The only phone field is the optional one in the form, for the visitor's own number.
- Run Lighthouse on the deployed URL in an incognito window. It has not been measured yet.
