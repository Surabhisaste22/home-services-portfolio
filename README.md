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
google-apps-script/Code.gs   the script that saves quote requests to a Google Sheet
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
| **Form endpoint** | `index.html`: the quote form's `action="YOUR_APPS_SCRIPT_URL"`. Replace it with your Google Apps Script web app URL (see **Quote form → Google Sheet** below). Until it is set, the form shows its "email me instead" fallback, with the visitor's answers pre-filled, so no lead is lost. |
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

## Quote form → Google Sheet

Each form submission adds a row to a Google Sheet. The Sheet's owner also gets an email alert, which you can turn off. This takes about 5 minutes, and it's free.

1. **Create the Sheet.** Go to https://sheets.new while signed in to the Google account that should own the leads. Give it a name, for example "Website quote requests".
2. **Add the script.** In the Sheet, open **Extensions → Apps Script**. Delete what's in `Code.gs`, paste in the whole of `google-apps-script/Code.gs` from this repo, then click **Save**.
3. **Deploy it.** Click **Deploy → New deployment**, then the gear icon → **Web app**, and set:
   - **Execute as:** Me
   - **Who has access:** Anyone. This lets the website send to it. Visitors can only add rows; they can't read the Sheet.
4. Click **Deploy**, then **Authorize access**. Google warns that it "hasn't verified this app", because the script is yours and unpublished. Click **Advanced → Go to (project name)** and allow it. It asks for access to the spreadsheet and to send email as you, for the alert.
5. **Copy the Web app URL.** It ends in `/exec`. In `index.html`, replace `YOUR_APPS_SCRIPT_URL` with it. Commit and push, or redeploy.
6. **Test it.** Submit the form on the live site. A "Quote requests" tab appears with a header row and your test entry, and an alert email arrives.

Notes:
- **Editing the script later:** after changing `Code.gs`, use **Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy**. That keeps the same URL. Choosing "New deployment" again creates a new URL, which you would have to paste into `index.html` again.
- **Turning off the email alert:** set `SEND_EMAIL_ALERT = false` at the top of the script, then redeploy as above.
- **Spam protection:** the form has a hidden honeypot field. The script quietly drops anything that fills it in, and rejects requests that don't include a name and a valid email.
- **Checking the endpoint is live:** opening the `/exec` URL in a browser should show `{"result":"ok", ...}`.

## How it degrades
- **JavaScript off or the CDN fails:** `html.fx` is never added, so every scene is a normal stacked page with the same styling. Nothing is pinned or hidden.
- **Reduced motion:** there is no pinning, fly-through, smooth scroll, twinkle or cycling. Specks are drawn once and stay still. The "Built for" card lists every trade.
- **Scroll reveals** only hide content after the observer is running, and a safety check shows anything already on screen.
- Nothing reacts to the cursor. Only the normal hover states on buttons and links change.

## Notes
- **No phone number** appears on this page. The only phone field is the optional one in the form, for the visitor's own number.
- Run Lighthouse on the deployed URL in an incognito window. It has not been measured yet.
