/* Builds the page from content.js. You shouldn't need to edit this file. */
(function () {
  const S = window.SITE || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const visible = (list) => (list || []).filter((x) => x && !x.hidden);
  const ext = (url) => (/^(mailto:|tel:)/.test(url) ? "" : ' target="_blank" rel="noopener"');

  /* ---------- anonymous usage counting (what's described on privacy.html) ----------
     No cookies, no names, no IP addresses. A random id that lasts for one page load ties a
     visit's events together. Add ?notrack to the address once on your own devices to leave
     your own visits out (?track turns it back on).                                         */
  const log = (() => {
    const url = S.analytics && S.analytics.url;
    let off = !url || navigator.webdriver;
    let params = new URLSearchParams();
    try {
      params = new URLSearchParams(location.search);
      if (params.has("notrack")) localStorage.setItem("notrack", "1");
      if (params.has("track")) localStorage.removeItem("notrack");
      if (localStorage.getItem("notrack") === "1") off = true;
    } catch (e) {}
    const two = (n) => String(n).padStart(2, "0");
    const stamp = () => { const d = new Date(); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
    let source = "direct";
    try { if (document.referrer) source = new URL(document.referrer).hostname.replace(/^www\./, ""); } catch (e) {}
    if (params.get("utm_source")) source = params.get("utm_source");
    let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    const base = {
      site: "beaumaples.com", visit: Math.random().toString(36).slice(2, 10),
      device: innerWidth < 700 ? "phone" : innerWidth < 1100 ? "tablet" : "desktop",
      source, tz, width: innerWidth, lang: navigator.language || "", page: location.pathname,
    };
    const started = Date.now();
    let queue = [], deepest = 0;
    const push = (e, name, detail, secs) => { if (!off) queue.push({ t: stamp(), e, name: name || "", detail: detail || "", secs: secs == null ? "" : secs }); };
    const flush = () => {
      if (off || !queue.length) return;
      const body = JSON.stringify(Object.assign({}, base, { events: queue.splice(0, 40) }));
      try {
        const sent = navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: "text/plain;charset=utf-8" }));
        if (!sent) fetch(url, { method: "POST", mode: "no-cors", keepalive: true, body });
      } catch (e) {}
    };
    if (!off) {
      addEventListener("scroll", () => {
        const room = document.documentElement.scrollHeight - innerHeight;
        deepest = Math.max(deepest, room > 0 ? Math.round((scrollY / room) * 100) : 100);
      }, { passive: true });
      const leaving = () => { push("leave", "", "scrolled " + Math.min(100, deepest) + "%", Math.round((Date.now() - started) / 1000)); flush(); };
      document.addEventListener("visibilitychange", () => { if (document.hidden) leaving(); });
      addEventListener("pagehide", flush);
      setInterval(flush, 4000);
      push("visit", source, base.device);
    }
    const fn = (e, name, detail, secs) => { push(e, name, detail, secs); if (queue.length >= 20) flush(); };
    fn.flush = flush;
    return fn;
  })();

  /* ---------- "Pause motion" (footer button): stops everything that moves by itself ---------- */
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try { if (localStorage.getItem("still") === "1") root.classList.add("still"); } catch (e) {}
  const still = () => reduced || root.classList.contains("still");

  const MAIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>';
  const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 2h3v6.5H20v3h-6.5V22h-3V11.5H4v-3h6.5z"/></svg>';

  /* ---------- hero ---------- */
  const p = S.profile || {};
  const hobbies = visible(S.hobbies);
  const roles = (p.roles && p.roles.length ? p.roles : [p.role]).filter(Boolean);
  $("hero").innerHTML = `
    ${p.photo ? `<div class="avatar reveal"><img src="${esc(p.photo)}" alt="${esc(p.name)}" width="112" height="112"></div>` : ""}
    <h1 class="hero-name reveal">${esc(p.name)}</h1>
    ${roles.length ? `<p class="reveal"><span class="sr-only">${esc(roles.join(", "))}</span><span class="hero-role glass" id="role" aria-hidden="true"><span>${esc(roles[0])}</span></span></p>` : ""}
    ${(p.lines || []).length ? `<div class="hero-lines reveal">${p.lines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>` : ""}
    ${hobbies.length ? `<ul class="hobbies reveal" aria-label="Hobbies">${hobbies.map((h, k) => `<li><button class="glass" style="--k:${k}" data-label="${esc(h.label)}" aria-label="${esc(h.label)}" title="${esc(h.label)}">${esc(h.emoji)}</button></li>`).join("")}</ul>` : ""}
    <nav class="socials reveal" aria-label="Social links">
      ${visible(S.socials).map((s) => `
        <a class="glass" href="${esc(s.url)}"${ext(s.url)} aria-label="${esc(s.label || s.icon)}" title="${esc(s.label || s.icon)}">
          ${s.icon === "email" ? MAIL : `<img src="icons/${encodeURIComponent(s.icon)}.svg" alt="" width="20" height="20" data-icon="${esc(s.icon)}" data-label="${esc(s.label || s.icon)}">`}
        </a>`).join("")}
    </nav>`;
  // Icons load from /icons; a name that isn't there falls back to simpleicons.org, then to text.
  document.querySelectorAll(".socials img").forEach((img) => {
    img.addEventListener("error", () => {
      if (!img.dataset.tried) {
        img.dataset.tried = "1";
        img.src = "https://cdn.simpleicons.org/" + encodeURIComponent(img.dataset.icon) + "/f5f5f7";
        return;
      }
      const span = document.createElement("span");
      span.className = "fallback";
      span.textContent = img.dataset.label.slice(0, 2);
      img.replaceWith(span);
    });
  });

  /* ---------- cycling tag under the name ---------- */
  const pill = $("role");
  if (pill) {
    const word = pill.firstElementChild;
    const fit = () => { pill.style.width = word.offsetWidth + 30 + "px"; };
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    if (roles.length > 1 && !reduced) {
      let at = 0;
      setInterval(() => {
        if (still()) return;
        word.classList.add("out");
        setTimeout(() => {
          at = (at + 1) % roles.length;
          word.textContent = roles[at];
          fit();
          word.classList.remove("out");
        }, 380);
      }, 2400);
    }
  }

  /* ---------- values strip ---------- */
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
      <h2 class="block-head reveal">My businesses</h2>
      <div class="biz reveal"><div class="biz-track">
        ${biz.map((b) => `
          <${b.url ? `a href="${esc(b.url)}"${ext(b.url)}` : "div"} class="biz-card glass">
            <div class="biz-art${b.image ? "" : " plain"}">
              ${b.image ? `<img src="${esc(b.image)}" alt="" loading="lazy">` : `<span class="biz-mark">${esc(b.mark || (b.name || "?")[0])}</span>`}
            </div>
            <div class="biz-body">
              <span class="biz-kind">${esc(b.kind)}</span>
              <h3 class="biz-name">${esc(b.name)}</h3>
              ${b.blurb ? `<p class="biz-blurb">${esc(b.blurb)}</p>` : ""}
              ${b.url ? `<span class="biz-cta">${esc(b.cta || "Visit")} <i>→</i></span>` : `<span class="biz-cta soon">Coming soon</span>`}
            </div>
          </${b.url ? "a" : "div"}>`).join("")}
      </div></div>
      ${biz.length > 1 ? `<div class="dots">${biz.map((b, i) => `<button type="button" aria-label="Show ${esc(b.name)}"${i ? "" : ' class="on"'}></button>`).join("")}</div>` : ""}`;

    /* Carousel: one card in focus, the others soft and blurred; slides with weight. */
    const rail = document.querySelector(".biz"), track = rail.firstElementChild;
    const cards = [...track.children], dots = [...document.querySelectorAll(".dots button")];
    let at = 0, restX = 0;
    const place = (px, instant) => {
      track.style.transition = instant ? "none" : "";
      track.style.transform = `translate3d(${px}px,0,0)`;
    };
    let byHand = false;
    const go = (i, instant) => {
      const was = at;
      at = Math.max(0, Math.min(cards.length - 1, i));
      if (!instant && byHand && was !== at) log("business_view", biz[at].name, "moved by visitor");
      byHand = false;
      restX = rail.clientWidth / 2 - (cards[at].offsetLeft + cards[at].offsetWidth / 2);
      place(restX, instant);
      cards.forEach((c, k) => { c.classList.toggle("on", k === at); c.inert = k !== at; });
      dots.forEach((d, k) => { d.classList.toggle("on", k === at); d.setAttribute("aria-pressed", k === at ? "true" : "false"); });
    };
    go(0, true);
    addEventListener("resize", () => go(at, true));
    cards.forEach((c) => { c.draggable = false; c.querySelectorAll("img").forEach((im) => (im.draggable = false)); });

    // drag / swipe
    let down = null, dragging = false, justDragged = false;
    rail.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      down = { x: e.clientX, y: e.clientY, id: e.pointerId }; dragging = false;
    });
    rail.addEventListener("pointermove", (e) => {
      if (!down || e.pointerId !== down.id) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!dragging) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        dragging = true; rail.classList.add("dragging");
        try { rail.setPointerCapture(down.id); } catch (err) {}
      }
      const atEdge = (at === 0 && dx > 0) || (at === cards.length - 1 && dx < 0);
      place(restX + dx * (atEdge ? 0.25 : 0.75), true);
    });
    const release = (e) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (dragging) {
        justDragged = true; setTimeout(() => (justDragged = false), 60);
        rail.classList.remove("dragging");
        byHand = true;
        go(Math.abs(dx) > 45 ? at + (dx < 0 ? 1 : -1) : at);
      }
      down = null; dragging = false;
    };
    rail.addEventListener("pointerup", release);
    rail.addEventListener("pointercancel", release);

    // tap a side card to bring it forward; only the card in focus opens its link
    rail.addEventListener("click", (e) => {
      if (justDragged) { e.preventDefault(); return; }
      // side cards are inert, so a tap on one arrives here on the rail: find it by position
      const i = cards.findIndex((c) => { const r = c.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right; });
      if (i > -1 && i !== at) { e.preventDefault(); byHand = true; go(i); }
    }, true);
    dots.forEach((d, k) => d.addEventListener("click", () => { byHand = true; go(k); }));

    // trackpad / horizontal wheel: one card per gesture
    let acc = 0, locked = false;
    rail.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (locked) return;
      acc += e.deltaX;
      if (Math.abs(acc) > 60) {
        byHand = true;
        go(at + (acc > 0 ? 1 : -1));
        acc = 0; locked = true; setTimeout(() => (locked = false), 1100);
      }
    }, { passive: false });

    // revolves on its own; pauses while you touch, hover or tab through it, then picks back up
    const every = (S.carouselSeconds == null ? 5 : S.carouselSeconds) * 1000;
    if (every > 0 && cards.length > 1 && !reduced) {
      let lastMove = Date.now(), lastUser = 0, hovering = false, inView = true;
      const touched = () => { lastUser = Date.now(); };
      ["pointerdown", "pointermove", "wheel", "click", "focusin"].forEach((t) => rail.addEventListener(t, (e) => {
        if (t === "pointermove" && e.pointerType === "mouse" && !down) return;
        touched();
      }, { passive: true }));
      dots.forEach((d) => d.addEventListener("click", touched));
      rail.addEventListener("mouseenter", () => (hovering = true));
      rail.addEventListener("mouseleave", () => (hovering = false));
      if ("IntersectionObserver" in window) new IntersectionObserver((en) => { inView = en[0].isIntersecting; }, { threshold: 0.4 }).observe(rail);
      let seenAt = at;
      setInterval(() => {
        const now = Date.now();
        if (seenAt !== at) { seenAt = at; lastMove = now; }
        if (still() || document.hidden || !inView || hovering || down || rail.contains(document.activeElement)) return;
        if (now - lastUser < 7000 || now - lastMove < every) return;
        go((at + 1) % cards.length);
        seenAt = at; lastMove = now;
      }, 400);
    }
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
    if (l.images && l.images.length > 1) return `<div class="slides" data-every="${+l.flashSeconds || 3}">${l.images.map((src, i) => `<img class="slide${i ? "" : " show"}" ${i ? "data-src" : "src"}="${esc(src)}" alt="">`).join("")}</div>`;
    if (l.images && l.images.length) return `<img src="${esc(l.images[0])}" alt="" loading="lazy">`;
    if (l.image) return `<img src="${esc(l.image)}" alt="" loading="lazy">`;
    return `<div class="link-nothumb">${esc((l.title || "•")[0])}</div>`;
  };
  const links = visible(S.links);
  if (links.length) {
    $("links").innerHTML = `
      <h2 class="block-head reveal">Links</h2>
      <div class="links">
        ${links.map((l) => `
          <a class="link glass reveal${l.featured ? " featured" : ""}" href="${esc(l.url)}"${ext(l.url)}>
            <div class="link-thumb">${thumb(l)}</div>
            <div class="link-body">
              ${l.tag ? `<span class="link-tag">${esc(l.tag)}</span>` : ""}
              <h3 class="link-title">${esc(l.title)}</h3>
              ${l.text ? `<p class="link-text">${esc(l.text)}</p>` : ""}
            </div>
            <span class="link-arrow" aria-hidden="true">→</span>
          </a>`).join("")}
      </div>`;
  } else {
    $("links").remove();
  }

  /* ---------- rotating photos inside a link card ---------- */
  document.querySelectorAll(".slides").forEach((box) => {
    const shots = [...box.children];
    const fetchShot = (img) => { if (img && !img.getAttribute("src") && img.dataset.src) img.src = img.dataset.src; };
    let n = 0;
    if (reduced) return;
    addEventListener("load", () => fetchShot(shots[1]));
    setInterval(() => {
      if (document.hidden || still()) return;
      const next = shots[(n + 1) % shots.length];
      fetchShot(next);
      if (!next.complete || !next.naturalWidth) return;   // wait until the next photo has loaded
      shots[n].classList.remove("show");
      n = (n + 1) % shots.length;
      next.classList.add("show");
      fetchShot(shots[(n + 1) % shots.length]);
    }, (+box.dataset.every || 3) * 1000);
  });

  /* ---------- footer ---------- */
  $("foot").innerHTML = `${S.footer ? `<p>${esc(S.footer)}</p>` : ""}${S.disclosure ? `<p class="fine">${esc(S.disclosure)}</p>` : ""}<p>© ${new Date().getFullYear()} ${esc(p.name || "")} · <a href="privacy.html">Privacy</a>${reduced ? "" : ` · <button type="button" id="motionBtn" aria-pressed="false">Pause motion</button>`}</p>`;
  const motionBtn = $("motionBtn");
  if (motionBtn) {
    const paint = () => { const on = root.classList.contains("still"); motionBtn.textContent = on ? "Play motion" : "Pause motion"; motionBtn.setAttribute("aria-pressed", on ? "true" : "false"); };
    paint();
    motionBtn.addEventListener("click", () => {
      const on = root.classList.toggle("still");
      try { on ? localStorage.setItem("still", "1") : localStorage.removeItem("still"); } catch (e) {}
      paint();
      log("motion_" + (on ? "paused" : "resumed"));
    });
  }
  const stat = $("static"); if (stat) stat.remove();

  /* ---------- motion: reveal on scroll, light follows your finger ---------- */
  const reveals = [...document.querySelectorAll(".reveal")];
  const show = (el, i) => {
    el.style.setProperty("--i", i);
    el.classList.add("in");
    setTimeout(() => el.classList.add("done"), 1200 + i * 70);
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e, i) => { show(e.target, i); io.unobserve(e.target); });
    }, { rootMargin: "0px 0px -6% 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach(show);
  }
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest && e.target.closest(".link");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - r.left + "px");
    card.style.setProperty("--my", e.clientY - r.top + "px");
  }, { passive: true });

  /* ---------- toast ---------- */
  let toastTimer;
  const toast = (msg) => {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1600);
  };
  document.querySelectorAll(".hobbies button").forEach((b) => b.addEventListener("click", () => toast(b.textContent + "  " + b.dataset.label)));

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
    const text = $("verseText");
    $("verseHeading").textContent = V.heading || "";
    text.textContent = "“" + verses[i].text + "”";
    $("verseRef").textContent = verses[i].ref || "";
    text.classList.remove("swap");
    void text.offsetWidth;
    text.classList.add("swap");
    if (!dlg.open) {
      dlg.showModal();
      verseOpenedAt = Date.now(); verseClosedBy = "escape key";
      log("verse_open", verses[i].ref, verseHow);
    } else {
      log("verse_another", verses[i].ref);
    }
    verseHow = "tapped cross";
  };
  let verseOpenedAt = 0, verseClosedBy = "escape key", verseHow = "tapped cross";
  dlg.addEventListener("close", () => {
    if (verseOpenedAt) log("verse_close", $("verseRef").textContent, verseClosedBy, Math.round((Date.now() - verseOpenedAt) / 100) / 10);
    verseOpenedAt = 0;
  });
  const seen = () => { try { return sessionStorage.getItem("verseSeen") === "1"; } catch (e) { return false; } };
  const markSeen = () => { try { sessionStorage.setItem("verseSeen", "1"); } catch (e) {} };

  if (V.enabled !== false && verses.length) {
    $("crossBtn").addEventListener("click", showVerse);
    $("verseNext").addEventListener("click", showVerse);
    $("verseAmen").addEventListener("click", () => { verseClosedBy = "Amen"; dlg.close(); });
    $("verseClose").addEventListener("click", () => { verseClosedBy = "X button"; dlg.close(); });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) { verseClosedBy = "tapped outside"; dlg.close(); } });
    if (!seen()) setTimeout(() => { verseHow = "automatic"; showVerse(); markSeen(); }, (V.delaySeconds == null ? 3 : V.delaySeconds) * 1000);
  } else {
    $("crossBtn").style.visibility = "hidden";
  }

  /* ---------- what gets tapped, and which sections get seen ---------- */
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || !e.target.closest) return;
    const link = e.target.closest(".link");
    if (link) {
      const shot = link.querySelector(".slide.show");
      const title = link.querySelector(".link-title");
      const tag = link.querySelector(".link-tag");
      log("link_click", title ? title.textContent : "", (tag ? tag.textContent : "") + (shot ? " | photo " + shot.src.split("/").pop().split("?")[0] : ""));
      return log.flush();
    }
    const card = e.target.closest("a.biz-card");
    if (card) { log("business_click", card.querySelector(".biz-name").textContent); return log.flush(); }
    const social = e.target.closest(".socials a");
    if (social) { log("social_click", social.getAttribute("aria-label")); return log.flush(); }
    if (e.target.closest("#shareBtn")) return log("share_click");
    if (e.target.closest("#foot a")) { log("footer_click", "Privacy"); return log.flush(); }
  });
  if ("IntersectionObserver" in window) {
    const seenSections = new IntersectionObserver((entries) => {
      entries.filter((en) => en.isIntersecting).forEach((en) => { log("section_view", en.target.dataset.section); seenSections.unobserve(en.target); });
    }, { threshold: 0.25 });
    [["businesses", "My businesses"], ["links", "Links"], ["foot", "Bottom of page"]].forEach(([id, name]) => {
      const el = $(id); if (el) { el.dataset.section = name; seenSections.observe(el); }
    });
    document.querySelectorAll(".link").forEach((el) => {
      const t = el.querySelector(".link-title");
      el.dataset.section = "Link: " + (t ? t.textContent : "");
      seenSections.observe(el);
    });
  }

  /* ---------- share ---------- */
  $("shareBtn").addEventListener("click", async () => {
    const data = { title: p.name || document.title, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(location.href); toast("Link copied"); }
    } catch (e) { /* share sheet dismissed */ }
  });
})();
