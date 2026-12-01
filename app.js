/* Builds the page from content.js. You shouldn't need to edit this file. */
(function () {
  const S = window.SITE || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const visible = (list) => (list || []).filter((x) => x && !x.hidden);
  const ext = (url) => (/^(mailto:|tel:)/.test(url) ? "" : ' target="_blank" rel="noopener"');
  let n = 0;
  const rv = () => `class="reveal" style="--i:${n++}"`;

  const MAIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3z"/><path d="m3 6 9 7 9-7"/></svg>';
  const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2h4v6h6v4h-6v10h-4V12H4V8h6z"/></svg>';

  /* ---------- hero ---------- */
  const p = S.profile || {};
  document.title = p.name || document.title;
  $("hero").innerHTML = `
    <div class="hero-top">
      ${p.photo ? `<img class="hero-photo reveal" style="--i:${n++}" src="${esc(p.photo)}" alt="${esc(p.name)}">` : "<span></span>"}
      <div ${rv()}>
        ${p.role ? `<p class="hero-role">${esc(p.role)}</p>` : ""}
        <h1 class="hero-name">${esc(p.name)}</h1>
      </div>
    </div>
    <div class="hero-lines reveal" style="--i:${n++}">${(p.lines || []).map((l) => `<p>${esc(l)}</p>`).join("")}</div>
    ${visible(S.hobbies).length ? `<ul class="hobbies reveal" style="--i:${n++}" aria-label="Hobbies">${visible(S.hobbies).map((h) => `<li><span class="e">${esc(h.emoji)}</span>${esc(h.label)}</li>`).join("")}</ul>` : ""}
    <nav class="socials reveal" style="--i:${n++}" aria-label="Social links">
      ${visible(S.socials).map((s) => `
        <a href="${esc(s.url)}"${ext(s.url)} aria-label="${esc(s.label || s.icon)}" title="${esc(s.label || s.icon)}">
          ${s.icon === "email" ? MAIL : `<img src="https://cdn.simpleicons.org/${encodeURIComponent(s.icon)}/f1efea" alt="" data-label="${esc(s.label || s.icon)}">`}
        </a>`).join("")}
    </nav>`;
  // If an icon can't load, show the name instead.
  document.querySelectorAll(".socials img").forEach((img) => {
    img.addEventListener("error", () => {
      const span = document.createElement("span");
      span.className = "fallback";
      span.textContent = img.dataset.label.slice(0, 4);
      img.replaceWith(span);
    });
  });

  /* ---------- ticker ---------- */
  const words = (S.ticker || []).filter(Boolean);
  if (words.length) {
    const run = Array(6).fill(words).flat().map((w) => `<span>${esc(w)}</span>`).join("");
    $("ticker").innerHTML = `<div class="ticker-track">${run}${run}</div>`;
  } else {
    $("ticker").remove();
  }

  /* ---------- businesses ---------- */
  const biz = visible(S.businesses);
  if (biz.length) {
    $("businesses").innerHTML = `
      <h2 class="block-head"><b>01</b> Businesses</h2>
      <div class="biz">
        ${biz.map((b) => `
          <a class="biz-card reveal" style="--i:${n++}" href="${esc(b.url)}"${ext(b.url)}>
            <div class="biz-body">
              <span class="biz-kind">${esc(b.kind)}</span>
              <h3 class="biz-name">${esc(b.name)}</h3>
              ${b.blurb ? `<p class="biz-blurb">${esc(b.blurb)}</p>` : ""}
              <span class="biz-cta">${esc(b.cta || "Visit")} <i>→</i></span>
            </div>
            <div class="biz-art">
              ${b.image ? `<img src="${esc(b.image)}" alt="" loading="lazy">` : `<span class="biz-mark">${esc(b.mark || (b.name || "?")[0])}</span>`}
            </div>
          </a>`).join("")}
      </div>`;
  } else {
    $("businesses").remove();
  }

  /* ---------- links ---------- */
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const thumb = (l) => {
    if (l.date) {
      const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(l.date);
      if (m) return `<div class="link-date"><span class="m">${MONTHS[+m[2] - 1] || ""}</span><span class="d">${+m[3]}</span></div>`;
    }
    if (l.video) return `<img src="https://i.ytimg.com/vi/${encodeURIComponent(l.video)}/hqdefault.jpg" alt="" loading="lazy"><span class="play"></span>`;
    if (l.image) return `<img src="${esc(l.image)}" alt="" loading="lazy">`;
    return `<div class="link-nothumb">${esc((l.title || "•")[0])}</div>`;
  };
  const links = visible(S.links);
  if (links.length) {
    $("links").innerHTML = `
      <h2 class="block-head"><b>${biz.length ? "02" : "01"}</b> Links</h2>
      <div class="links">
        ${links.map((l) => `
          <a class="link reveal${l.featured ? " featured" : ""}" style="--i:${n++}" href="${esc(l.url)}"${ext(l.url)}>
            <div class="link-thumb">${thumb(l)}</div>
            <div class="link-body">
              ${l.tag ? `<span class="link-tag">${esc(l.tag)}</span>` : ""}
              <h3 class="link-title">${esc(l.title)}</h3>
              ${l.text ? `<p class="link-text">${esc(l.text)}</p>` : ""}
            </div>
            <span class="link-arrow" aria-hidden="true">↗</span>
          </a>`).join("")}
      </div>`;
  } else {
    $("links").remove();
  }

  /* ---------- footer ---------- */
  $("foot").innerHTML = `${CROSS}<p>${esc(S.footer || "")}</p><p>© ${new Date().getFullYear()} ${esc(p.name || "")}</p>`;

  /* ---------- verse pop-up ---------- */
  const V = S.verse || {};
  const dlg = $("verse");
  const verses = (V.verses || []).filter((v) => v && v.text);
  let last = -1;
  const showVerse = () => {
    if (!verses.length) return;
    let i = Math.floor(Math.random() * verses.length);
    if (verses.length > 1 && i === last) i = (i + 1) % verses.length;
    last = i;
    $("verseHeading").textContent = V.heading || "";
    $("verseText").textContent = "“" + verses[i].text + "”";
    $("verseRef").textContent = verses[i].ref || "";
    if (!dlg.open) dlg.showModal();
  };
  const seen = () => { try { return sessionStorage.getItem("verseSeen") === "1"; } catch (e) { return false; } };
  const markSeen = () => { try { sessionStorage.setItem("verseSeen", "1"); } catch (e) {} };

  if (V.enabled !== false && verses.length) {
    $("crossBtn").addEventListener("click", showVerse);
    $("verseNext").addEventListener("click", showVerse);
    $("verseAmen").addEventListener("click", () => dlg.close());
    $("verseClose").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    if (!seen()) setTimeout(() => { showVerse(); markSeen(); }, (V.delaySeconds == null ? 3 : V.delaySeconds) * 1000);
  } else {
    $("crossBtn").style.visibility = "hidden";
  }

  /* ---------- share ---------- */
  const toast = (msg) => {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 1800);
  };
  $("shareBtn").addEventListener("click", async () => {
    const data = { title: p.name || document.title, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(location.href); toast("Link copied"); }
    } catch (e) { /* share sheet dismissed */ }
  });
})();
