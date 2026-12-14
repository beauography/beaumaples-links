// Pre-publish check for beaumaples.com.
//   node tools/check.mjs          → verify everything, exit 1 on a problem
//   node tools/check.mjs --write  → also regenerate the search-engine blocks in index.html from content.js
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const write = process.argv.includes("--write");
const problems = [];
const bad = (m) => problems.push(m);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// 1. content.js must load and have the basics
const sandbox = { window: {} };
try { vm.runInNewContext(read("content.js"), sandbox, { filename: "content.js" }); }
catch (e) { console.error("content.js has a syntax error:\n  " + e.message); process.exit(1); }
const S = sandbox.window.SITE;
if (!S) { console.error("content.js did not define window.SITE"); process.exit(1); }
const on = (list) => (list || []).filter((x) => x && !x.hidden);
if (!S.profile?.name) bad("profile.name is missing");

// 2. every image exists, every link is a real address
const fileOk = (p) => fs.existsSync(path.join(root, String(p).split("?")[0]));
const img = (p, where) => { if (p && !/^https?:/.test(p) && !fileOk(p)) bad(`${where}: image not found → ${p}`); };
const url = (u, where, optional) => {
  if (!u) { if (!optional) bad(`${where}: url is empty`); return; }
  if (!/^(https:\/\/|mailto:|tel:)/.test(u)) bad(`${where}: url should start with https:// (or mailto:) → ${u}`);
};
img(S.profile?.photo, "profile.photo");
on(S.socials).forEach((s) => { url(s.url, `social "${s.label || s.icon}"`); if (!s.icon) bad("a social entry has no icon"); });
on(S.businesses).forEach((b) => { if (!b.name) bad("a business has no name"); url(b.url, `business "${b.name}"`, true); img(b.image, `business "${b.name}"`); });
on(S.links).forEach((l) => {
  if (!l.title) bad("a link has no title");
  url(l.url, `link "${l.title}"`); img(l.image, `link "${l.title}"`);
  (l.images || []).forEach((p) => img(p, `link "${l.title}"`));
});
if (on(S.links).some((l) => /affiliate/i.test(l.tag || "") || /amazon\./i.test(l.url || "")) && !S.disclosure)
  bad("the page has affiliate links but `disclosure` is empty (FTC / Amazon require it)");

// 3. the other files the page needs
["index.html", "app.js", "styles.css", "privacy.html", "404.html", "robots.txt", "sitemap.xml", "CNAME", "favicon.png", "apple-touch-icon.png", "fonts/manrope.woff2", "fonts/instrument-serif.woff2"]
  .forEach((f) => { if (!fileOk(f)) bad(`missing file → ${f}`); });
try { new vm.Script(read("app.js"), { filename: "app.js" }); } catch (e) { bad("app.js has a syntax error: " + e.message); }
let html = read("index.html");
const vers = [...html.matchAll(/(?:styles\.css|content\.js|app\.js)\?v=(\d+)/g)].map((m) => m[1]);
if (vers.length !== 3 || new Set(vers).size !== 1) bad("index.html: styles.css, content.js and app.js should all carry the same ?v= number");

// 4. search-engine blocks: plain HTML + structured data that crawlers without JavaScript can read
const p = S.profile, roles = (p.roles?.length ? p.roles : [p.role]).filter(Boolean);
const li = (href, text, extra = "") => `        <li><a href="${esc(href)}">${esc(text)}</a>${extra ? " — " + esc(extra) : ""}</li>`;
const staticBlock = [
  `    <div id="static">`,
  `      <h1>${esc(p.name)}</h1>`,
  roles.length ? `      <p>${esc(roles.join(", "))}</p>` : "",
  on(S.businesses).length ? `      <h2>My businesses</h2>\n      <ul>\n${on(S.businesses).map((b) => b.url ? li(b.url, b.name, [b.kind, b.blurb].filter(Boolean).join(". ")) : `        <li>${esc(b.name)} — ${esc([b.kind, b.blurb].filter(Boolean).join(". "))}</li>`).join("\n")}\n      </ul>` : "",
  on(S.links).length ? `      <h2>Links</h2>\n      <ul>\n${on(S.links).map((l) => li(l.url, l.title, l.text)).join("\n")}\n      </ul>` : "",
  on(S.socials).length ? `      <h2>Find me</h2>\n      <ul>\n${on(S.socials).map((s) => li(s.url, s.label || s.icon)).join("\n")}\n      </ul>` : "",
  S.disclosure ? `      <p>${esc(S.disclosure)}</p>` : "",
  `    </div>`,
].filter(Boolean).join("\n");
const ld = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": "https://beaumaples.com/#site", url: "https://beaumaples.com/", name: p.name },
    {
      "@type": "ProfilePage", "@id": "https://beaumaples.com/#page", url: "https://beaumaples.com/", name: p.name,
      isPartOf: { "@id": "https://beaumaples.com/#site" }, mainEntity: { "@id": "https://beaumaples.com/#person" },
    },
    {
      "@type": "Person", "@id": "https://beaumaples.com/#person", name: p.name, url: "https://beaumaples.com/",
      image: "https://beaumaples.com/images/beau-profile.jpg", jobTitle: roles[0] || undefined,
      description: roles.join(", "),
      sameAs: on(S.socials).map((s) => s.url).filter((u) => /^https:/.test(u)),
    },
  ],
};
const ldBlock = `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>`;
const swap = (name, body) => {
  const re = new RegExp(`(<!-- ${name}:start[^>]*-->)[\\s\\S]*?(\\s*<!-- ${name}:end -->)`);
  if (!re.test(html)) { bad(`index.html: the ${name} markers are missing`); return; }
  const next = html.replace(re, (_, a, b) => `${a}\n${body}${b.startsWith("\n") ? b : "\n" + b.trimStart()}`);
  if (next !== html) {
    if (write) html = next;
    else bad(`index.html: the ${name} block is out of date with content.js — run: node tools/check.mjs --write`);
  }
};
swap("static", staticBlock);
swap("structured", ldBlock);
if (write) fs.writeFileSync(path.join(root, "index.html"), html);

if (problems.length) { console.error("Problems found:\n" + problems.map((m) => "  ✗ " + m).join("\n")); process.exit(1); }
console.log(`OK — ${on(S.businesses).length} businesses, ${on(S.links).length} links, ${on(S.socials).length} socials${write ? " (index.html blocks refreshed)" : ""}`);
