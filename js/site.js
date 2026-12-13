"use strict";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- hero: one whole photo that splits into six canvases on hover / tap ---------- */
{
  const wall = document.getElementById("wall");
  const svg = wall.querySelector(".overlay");
  const NS = "http://www.w3.org/2000/svg";
  const W = 640, H = 715;
  // [side, tilt, apart: x y w h, together: x y w h] on a 640 x 715 wall
  const pieces = [
    ["art", "-1.2deg", [0, 30, 296, 200],   [0, 0, 320, 237]],
    ["art", "1deg",    [22, 244, 274, 232], [0, 237, 320, 246]],
    ["art", "-.8deg",  [0, 490, 296, 225],  [0, 483, 320, 232]],
    ["eng", "0deg",    [314, 0, 300, 258],  [320, 0, 320, 265]],
    ["eng", "0deg",    [314, 272, 326, 192],[320, 265, 320, 206]],
    ["eng", "0deg",    [314, 478, 282, 237],[320, 471, 320, 244]],
  ];
  const whole = document.createElement("img");
  whole.className = "whole";
  whole.src = "assets/img/me.jpg";
  whole.alt = "";
  wall.insertBefore(whole, svg);
  const inset = ([x, y, w, h]) =>
    `inset(${(y / H * 100).toFixed(3)}% ${((W - x - w) / W * 100).toFixed(3)}% ${((H - y - h) / H * 100).toFixed(3)}% ${(x / W * 100).toFixed(3)}%)`;
  for (const [side, tilt, apart, together] of pieces) {
    const c = document.createElement("div");
    c.className = "cv " + side;
    const [x, y, w, h] = apart;
    c.style.cssText = `--tilt:${tilt};--apart:${inset(apart)};--together:${inset(together)};transform-origin:${(x + w / 2) / W * 100}% ${(y + h / 2) / H * 100}%`;
    const clip = document.createElement("div");
    clip.className = "clip";
    const img = document.createElement("img");
    img.src = "assets/img/me.jpg";
    img.alt = "";
    img.decoding = "async";
    clip.appendChild(img);
    c.appendChild(clip);
    wall.insertBefore(c, svg);
    const r = document.createElementNS(NS, "rect");
    for (const [k, v] of Object.entries({ x, y, width: w, height: h })) r.setAttribute(k, v);
    svg.querySelector(side === "art" ? "#clipL" : "#clipR").appendChild(r);
  }

  const buttons = document.querySelectorAll(".side");
  let mode = "";
  const set = m => {
    if (m === mode) return;
    mode = m;
    wall.dataset.mode = "";
    void wall.offsetWidth; // restart the drawing animation
    wall.dataset.mode = m;
    wall.classList.toggle("open", !!m);
    buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.side === m)));
  };
  const sideAt = e => {
    const r = wall.getBoundingClientRect();
    return e.clientX - r.left < r.width / 2 ? "art" : "eng";
  };
  wall.addEventListener("pointermove", e => { if (e.pointerType === "mouse") set(sideAt(e)); });
  wall.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") set(""); });
  wall.addEventListener("click", e => {
    if (e.pointerType === "mouse") return; // mouse already handled by hover
    const s = sideAt(e);
    set(mode === s ? "" : s);
  });
  buttons.forEach(b => {
    b.addEventListener("click", () => set(mode === b.dataset.side ? "" : b.dataset.side));
    b.addEventListener("mouseenter", () => set(b.dataset.side));
    b.addEventListener("mouseleave", () => set(""));
  });

  // on its own, the photo keeps splitting and reassembling: artist, whole, engineer, whole.
  // It pauses while someone hovers or has tapped it, and when the hero is off screen.
  if (!calm) {
    const seq = ["art", "", "eng", ""];
    let k = 0, busy = false, seen = true, resume = 0;
    const tick = () => {
      if (busy || !seen) return;
      set(seq[k]);
      k = (k + 1) % seq.length;
    };
    setTimeout(tick, 1400);
    setInterval(tick, 2300);
    const hold = () => { busy = true; clearTimeout(resume); };
    const release = () => { clearTimeout(resume); resume = setTimeout(() => { busy = false; }, 2500); };
    wall.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hold(); });
    wall.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") release(); });
    wall.addEventListener("pointerdown", () => { hold(); release(); clearTimeout(resume); resume = setTimeout(() => { busy = false; }, 6000); });
    buttons.forEach(b => {
      b.addEventListener("mouseenter", hold);
      b.addEventListener("mouseleave", release);
      b.addEventListener("click", () => { hold(); clearTimeout(resume); resume = setTimeout(() => { busy = false; }, 6000); });
    });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) set(""); }).observe(wall);
  }
}

/* ---------- wins wall: drag the post-its around (mouse and pen only) ---------- */
{
  const board = document.getElementById("board");
  const notes = board ? [...board.querySelectorAll(".note")] : [];
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let z = 5;

  for (const n of notes) {
    n.addEventListener("pointerdown", e => {
      if (!fine.matches || e.button !== 0) return;
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY;
      const ox = parseFloat(n.style.getPropertyValue("--x")) || 0;
      const oy = parseFloat(n.style.getPropertyValue("--y")) || 0;
      const b = board.getBoundingClientRect(), r = n.getBoundingClientRect();
      // keep at least half the note on the board
      const minX = b.left - r.left + ox - r.width / 2, maxX = b.right - r.right + ox + r.width / 2;
      const minY = b.top - r.top + oy - r.height / 2, maxY = b.bottom - r.bottom + oy + r.height / 2;
      n.setPointerCapture(e.pointerId);
      n.classList.add("dragging");
      n.style.zIndex = ++z;
      const move = ev => {
        const x = Math.min(maxX, Math.max(minX, ox + ev.clientX - sx));
        const y = Math.min(maxY, Math.max(minY, oy + ev.clientY - sy));
        n.style.setProperty("--x", x + "px");
        n.style.setProperty("--y", y + "px");
      };
      const up = () => {
        n.classList.remove("dragging");
        n.removeEventListener("pointermove", move);
        n.removeEventListener("pointerup", up);
        n.removeEventListener("pointercancel", up);
      };
      n.addEventListener("pointermove", move);
      n.addEventListener("pointerup", up);
      n.addEventListener("pointercancel", up);
    });
  }

  document.getElementById("tidy")?.addEventListener("click", () => {
    for (const n of notes) {
      n.style.removeProperty("--x");
      n.style.removeProperty("--y");
      n.style.zIndex = "";
    }
  });
}

/* ---------- intro curtain: the signature draws, then the curtain lifts ---------- */
{
  const c = document.querySelector(".curtain");
  if (c) {
    if (calm || sessionStorage.getItem("seen")) c.remove();
    else {
      sessionStorage.setItem("seen", "1");
      // wait for the handwriting font (at most 700 ms), write the name, then lift the curtain
      const start = () => {
        if (c.classList.contains("go")) return;
        c.classList.add("go");
        setTimeout(() => c.classList.add("up"), 2100);
        setTimeout(() => c.remove(), 3300);
      };
      (document.fonts ? document.fonts.load('160px "Gochi Hand"', "Youssef Feki") : Promise.resolve()).then(start, start);
      setTimeout(start, 700);
    }
  }
}

/* ---------- marquees: repeat the run so the loop is seamless ---------- */
for (const t of document.querySelectorAll(".marquee .track")) {
  const run = t.querySelector(".run");
  while (t.scrollWidth < innerWidth * 2.2) t.appendChild(run.cloneNode(true));
  if (t.children.length % 2) t.appendChild(run.cloneNode(true));
}

/* ---------- binary strip: the name in ASCII, bits flicker ---------- */
for (const el of document.querySelectorAll(".binary")) {
  const word = el.dataset.word || "";
  const bits = [...word].map(ch => ch.charCodeAt(0).toString(2).padStart(8, "0")).join("");
  const rows = 3;
  const draw = () => {
    const cols = Math.ceil(el.clientWidth / 14);
    let html = "";
    for (let r = 0; r < rows; r++) {
      let line = "";
      for (let i = 0; i < cols; i++) {
        const k = r * cols + i;
        if (r === 1 && i >= 2 && i - 2 < bits.length) line += "<i>" + bits[i - 2] + "</i>";
        else line += Math.random() < 0.08 ? "<b>" + (Math.random() < .5 ? 0 : 1) + "</b>" : (Math.random() < .5 ? "0" : "1");
      }
      html += line + (r < rows - 1 ? "\n" : "");
    }
    el.innerHTML = html;
  };
  draw();
  if (!calm) {
    let id = 0;
    new IntersectionObserver(([e]) => {
      clearInterval(id);
      if (e.isIntersecting) id = setInterval(draw, 140);
    }).observe(el);
  }
  addEventListener("resize", draw);
}

/* ---------- headings rise letter by letter; blocks slide in ---------- */
{
  for (const h of document.querySelectorAll("h2")) {
    const words = h.textContent.trim().split(/\s+/);
    let i = 0;
    h.setAttribute("aria-label", h.textContent.trim());
    h.innerHTML = words.map(w => '<span class="wd" aria-hidden="true">' +
      [...w].map(ch => `<span class="ch" style="--i:${i++}">${ch}</span>`).join("") + "</span>").join(" ");
  }
  const groups = [".door", ".card", ".tile", ".stop", ".poster", ".sk", ".head p", ".also", ".links-big li", ".cre-sec > .wrap > .btn"];
  for (const sel of groups) {
    document.querySelectorAll(sel).forEach((el, k) => {
      el.dataset.reveal = "";
      el.style.setProperty("--rd", (k % 4) * 0.08 + "s");
      el.style.setProperty("--rr", (k % 2 ? -1.5 : 1.5) + "deg");
    });
  }
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("[data-reveal], h2").forEach(el => io.observe(el));
}

/* ---------- floating stickers drift with scroll ---------- */
if (!calm) {
  const floats = [...document.querySelectorAll(".float")];
  let ticking = false;
  const update = () => {
    for (const f of floats) {
      const r = f.parentElement.getBoundingClientRect();
      const mid = r.top + r.height / 2 - innerHeight / 2;
      const py = Math.max(-140, Math.min(140, -mid * parseFloat(f.dataset.speed)));
      f.style.setProperty("--py", py.toFixed(1) + "px");
    }
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* ---------- crayon cursor trail (mouse only) ---------- */
if (!calm && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const trail = document.querySelector(".trail");
  const colours = ["#C62C3E", "#0A66AF", "#E88A2E", "#3E8E4F", "#E8707A", "#44B1D8"];
  let last = 0, n = 0;
  addEventListener("pointermove", e => {
    const now = performance.now();
    if (now - last < 24) return;
    last = now;
    const d = document.createElement("i");
    d.style.left = e.clientX + "px";
    d.style.top = e.clientY + "px";
    d.style.background = colours[(n++ >> 3) % colours.length];
    trail.appendChild(d);
    d.addEventListener("animationend", () => d.remove());
  }, { passive: true });
}

/* ---------- contact letter: copy the email, sign when it comes into view ---------- */
for (const b of document.querySelectorAll(".copy")) {
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch { return; }
    b.textContent = "Copied ✓";
    b.dataset.done = "";
    setTimeout(() => { b.textContent = "Copy"; delete b.dataset.done; }, 1800);
  });
}
{
  const a = document.querySelector(".autograph");
  if (a) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { a.classList.add("in"); o.disconnect(); } }, { threshold: .6 }).observe(a);
}

/* ---------- easter egg: the old sketchbook (click the little book, or type "paint") ---------- */
{
  const dlg = document.getElementById("sketchbook");
  const peek = document.querySelector(".sb-peek");
  if (dlg && peek) {
    const L = dlg.querySelector(".pg-l"), Rp = dlg.querySelector(".pg-r");
    const prev = dlg.querySelector(".sb-prev"), next = dlg.querySelector(".sb-next"), count = dlg.querySelector(".sb-count");
    const N = 18;
    const pages = [{ cover: true }];
    for (let i = 1; i <= N; i++) pages.push({ src: `assets/img/sketchbook/p${String(i).padStart(2, "0")}.jpg`, n: i });
    pages.push({ end: true });
    const narrow = matchMedia("(max-width: 700px)");
    let at = 0, busy = false;
    const per = () => (narrow.matches ? 1 : 2);
    const last = () => Math.ceil(pages.length / per()) - 1;
    const fill = (el, p) => {
      el.innerHTML = "";
      if (!p) return;
      if (p.cover) el.innerHTML = '<div class="cover"><div class="doodle-sun"></div><b>My old sketchbook</b><p>Gouache and crayons, a long time ago.</p><p>Flip through →</p></div>';
      else if (p.end) el.innerHTML = '<div class="cover"><p>…then came origami,</p><p>then posters,</p><b>then Photoshop.</b><p>The colours stayed.</p></div>';
      else {
        const r = ((p.n * 37) % 7) - 3;
        el.innerHTML = `<figure style="--r:${r}deg"><img src="${p.src}" alt="One of my childhood gouache paintings, page ${p.n}" loading="lazy"></figure><span class="pno">${p.n}</span>`;
      }
    };
    const show = () => {
      const k = per();
      if (k === 1) fill(Rp, pages[at]);
      else { fill(L, pages[at * 2]); fill(Rp, pages[at * 2 + 1]); }
      prev.disabled = at === 0;
      next.disabled = at === last();
      count.textContent = `${at + 1} / ${last() + 1}`;
    };
    const flip = dir => {
      const to = at + dir;
      if (busy || to < 0 || to > last()) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { at = to; show(); return; }
      busy = true;
      const single = per() === 1;
      const outEl = single ? Rp : dir > 0 ? Rp : L;
      const inEl = single ? Rp : dir > 0 ? L : Rp;
      outEl.classList.add(dir > 0 ? "out-l" : "out-r");
      setTimeout(() => {
        at = to; show();
        outEl.classList.remove("out-l", "out-r");
        inEl.classList.add(dir > 0 ? "in-l" : "in-r");
        void inEl.offsetWidth;
        inEl.classList.add("in-go");
        setTimeout(() => { inEl.classList.remove("in-l", "in-r", "in-go"); busy = false; }, 340);
      }, 330);
    };
    const open = () => { if (!dlg.open) { at = 0; show(); dlg.showModal(); next.focus(); } };
    peek.addEventListener("click", open);
    prev.addEventListener("click", () => flip(-1));
    next.addEventListener("click", () => flip(1));
    dlg.querySelector(".sb-close").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") { e.preventDefault(); flip(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); flip(-1); }
    });
    let sx = null;
    dlg.addEventListener("pointerdown", e => { sx = e.clientX; });
    dlg.addEventListener("pointerup", e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) flip(e.clientX < sx ? 1 : -1); sx = null; });
    narrow.addEventListener("change", () => { at = 0; if (dlg.open) show(); });
    let typed = "";
    addEventListener("keydown", e => {
      if (e.target.closest?.("input, textarea") || e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-5);
      if (typed === "paint") open();
    });
  }
}

/* ---------- pause decorative animations while their block is off screen ---------- */
{
  const blocks = document.querySelectorAll(".hero, .marquee, .sec, .doors, .binary");
  const io = new IntersectionObserver(es => {
    for (const e of es) e.target.classList.toggle("anim-off", !e.isIntersecting);
  }, { rootMargin: "120px 0px" });
  blocks.forEach(b => io.observe(b));
}

/* ---------- a few twinkling sparkles per section (cheap: small elements, paused off screen) ---------- */
{
  const zones = document.querySelectorAll(".hero, .doors, .sec, .foot");
  zones.forEach(z => {
    const n = z.classList.contains("hero") ? 6 : 5;
    for (let i = 0; i < n; i++) {
      const t = document.createElement("i");
      t.className = "twk"; t.setAttribute("aria-hidden", "true");
      // on the landing page keep them on the side borders
      const x = z.classList.contains("hero") ? (i % 2 ? 93 + Math.random() * 5 : 1 + Math.random() * 5) : Math.random() * 96 + 2;
      t.style.cssText = `left:${x.toFixed(1)}%;top:${(Math.random() * 90 + 5).toFixed(1)}%;--s:${(7 + Math.random() * 7).toFixed(1)}px;--t:${(2.6 + Math.random() * 2.4).toFixed(2)}s;--d:-${(Math.random() * 4).toFixed(2)}s`;
      z.appendChild(t);
    }
  });
}

/* ---------- school notes: small card with photo when clicking IPEIS / SUP'COM ---------- */
{
  const SCHOOLS = {
    supcom: {
      name: "SUP'COM",
      full: "Higher School of Communications of Tunis",
      img: "assets/img/schools/supcom.jpg",
      credit: "photo: Vivaystn, CC BY-SA 3.0",
      text: "Tunisia's leading public engineering school for information and communication technologies, part of the University of Carthage. Students join after prépa, through the national entrance exam, for a three-year engineering degree.",
      tags: ["Telecommunications", "Networks", "Signal processing", "Computer science", "Cybersecurity"],
      url: "https://www.supcom.tn"
    },
    ipeis: {
      name: "IPEIS",
      full: "Preparatory Institute for Engineering Studies of Sfax",
      img: "assets/img/schools/ipeis.svg",
      credit: "",
      text: "Two years of intensive preparatory classes, the Tunisian version of the French “classes prépas”, at the University of Sfax. In the MP track (maths and physics), everything leads to one national exam that ranks students for every engineering school in the country.",
      tags: ["Mathematics", "Physics", "Engineering sciences", "Computer science"],
      url: "https://ipeis.rnu.tn"
    }
  };
  const pop = document.createElement("div");
  pop.className = "school-pop"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-modal", "false");
  document.body.appendChild(pop);
  let current = null;
  const close = () => { pop.classList.remove("open"); if (current) { current.setAttribute("aria-expanded", "false"); current = null; } };
  const open = btn => {
    const d = SCHOOLS[btn.dataset.school]; if (!d) return;
    pop.innerHTML = `<button class="x" type="button" aria-label="Close">×</button>
      <div class="ph"><img src="${d.img}" alt="${d.name} campus" loading="lazy">${d.credit ? `<span class="credit">${d.credit}</span>` : ""}</div>
      <div class="bd"><h4>${d.name}</h4><div class="full">${d.full}</div><p>${d.text}</p>
      <ul>${d.tags.map(t => `<li>${t}</li>`).join("")}</ul><a href="${d.url}" target="_blank" rel="noopener">Official website ↗</a></div>`;
    pop.setAttribute("aria-label", d.full);
    pop.querySelector(".x").addEventListener("click", () => { const b = current; close(); b && b.focus(); });
    const r = btn.getBoundingClientRect(), w = Math.min(340, innerWidth - 24);
    let left = r.left + scrollX + r.width / 2 - w / 2;
    left = Math.max(12 + scrollX, Math.min(left, scrollX + innerWidth - w - 12));
    pop.style.left = left + "px"; pop.style.top = (r.bottom + scrollY + 14) + "px";
    if (current) current.setAttribute("aria-expanded", "false");
    current = btn; btn.setAttribute("aria-expanded", "true");
    pop.classList.add("open");
    // keep the whole card on screen
    requestAnimationFrame(() => { const pr = pop.getBoundingClientRect(); if (innerWidth > 600 && pr.bottom > innerHeight) scrollBy({ top: pr.bottom - innerHeight + 16, behavior: "smooth" }); });
  };
  document.querySelectorAll(".school").forEach(b => {
    b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", e => { e.stopPropagation(); current === b ? close() : open(b); });
  });
  document.addEventListener("click", e => { if (current && !pop.contains(e.target)) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && current) { const b = current; close(); b.focus(); } });
  addEventListener("resize", close);
}
