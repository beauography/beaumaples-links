# beaumaples.com

Beau Maples' link page. Plain HTML, CSS and JavaScript — no build step, no database, no accounts.
Hosted free on GitHub Pages at <https://beaumaples.com>.

## Changing what's on the page

Everything you'd normally edit is in **`content.js`**: your name and rotating tags, social icons,
businesses, links, the Bible verses and the affiliate disclosure. Each item is a small `{ ... }` block;
copy one to add, delete one to remove, move one to reorder. Photos go in `images/`.

After editing, from this folder:

```bash
node tools/check.mjs --write
```

That checks every image exists and every link is a real address, and refreshes the plain-HTML copy of
the page that search engines and AI crawlers read. Then commit and push. If you bump nothing else,
bump the `?v=` number on the three files at the bottom/top of `index.html` so returning visitors get
the new version straight away.

## What's where

| File | What it is |
|---|---|
| `content.js` | All the words, links and photo names. **Edit this.** |
| `index.html` | The page shell, search/share tags and the generated plain-HTML copy |
| `app.js` | Builds the page from `content.js` (carousel, rotating tag, verse pop-up) |
| `styles.css` | The look. Colours and fonts are variables at the top |
| `privacy.html`, `404.html` | Privacy page and the "page not found" page |
| `robots.txt`, `sitemap.xml` | For search engines |
| `images/`, `icons/`, `fonts/` | Photos, social icons, and the two fonts (served from this site) |
| `tools/check.mjs` | The pre-publish check |
| `.github/workflows/deploy.yml` | Runs the check on every push, then publishes. A failed check publishes nothing |
| `.github/workflows/uptime.yml` | Loads the live site every 30 minutes; GitHub emails you if it fails |

## Publishing and rolling back

Pushing to `main` publishes within a minute or two (watch the **Actions** tab on GitHub).

To undo a bad change, revert the commit and push — the previous version goes back live:

```bash
git revert HEAD
```

```bash
git push
```

## Domain

`beaumaples.com` is registered at Squarespace. Its DNS points at GitHub Pages; HTTPS is issued and
renewed by GitHub automatically. The `CNAME` file in this folder must stay.

## Privacy promises to keep true

`privacy.html` says the page sets no cookies, loads no third-party scripts, and keeps only anonymous
usage counts (sent to a private Google Sheet through the address in `content.js` → `analytics`).
If you ever add an embedded video, a sign-up form, an ad or tracking pixel, or start recording anything
that identifies a person, update that page
(and you may then need a cookie banner for visitors in the EU/UK and some US states).

The footer disclosure in `content.js` is required while the page has affiliate links (FTC rule; the
Amazon sentence is required word-for-word by Amazon). `tools/check.mjs` fails if it goes missing.

## Notes

- GitHub pauses scheduled checks after 60 days with no commits to the repo; it emails you first, and one click re-enables them.
- Social icons in `icons/` are from Simple Icons (CC0). Fonts are Manrope and Instrument Serif (SIL Open Font License).
