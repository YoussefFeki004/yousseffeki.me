(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---------------- data ---------------- */
  var ENG = [
    { name: "LAN Scanner", kind: "Android app · mobile project", color: "#3E8E4F",
      text: "\"Who is on my network?\" Finds every device on the local network with ping, ARP and port checks, names them through mDNS, SSDP and reverse DNS, and warns you when a new one shows up.",
      tags: ["Flutter / Dart", "SQLite", "Networking"] },
    { name: "Huntini", kind: "Web platform · with Ahmed Chaabene", color: "#C62C3E",
      text: "A bug bounty platform for students. Companies publish programs, students hunt bugs and send reports, companies review and reward them.",
      tags: ["React + Vite", "Django REST", "PostgreSQL"] },
    { name: "RuSure", kind: "Security tool · internship, Axe Finance", color: "#0A66AF",
      text: "Burp Suite flags SQL injection and XSS, but many findings are false positives. RuSure parses the report, replays the requests and re-tests each finding with safe, active checks: five SQLi techniques, reflected, stored and DOM XSS, and a scan history.",
      tags: ["Python · Flask", "React", "Playwright"], link: "https://github.com/YoussefFeki004/RuSure" },
    { name: "still folding…", kind: "", soon: true, color: "#EEE34C" }
  ];
  var CRE = [
    ["tedx-lps-2022.jpg", "TEDxYouth@LPS", "Visual identity and 3D · 2022", "https://www.behance.net/yousseffeki"],
    ["lily.jpg", "Lily", "Short film, poster and pitch deck · 2026", "https://www.behance.net/yousseffeki"],
    ["posters-2020-2021.jpg", "Posters", "Series · 2020–21", "https://www.behance.net/yousseffeki"],
    ["nuit-blanche.mp4", "Nuit Blanche", "My t-shirt brand, Tunisian folklore · 2024", "https://www.instagram.com/nuitblanchetn/"],
    ["prepa-tour.jpg", "Prepa Tour", "Art direction, a tour of 4 prépa schools · 2026", "https://www.instagram.com/prepatour/"],
    ["video-edits-2020-2021.jpg", "Video edits", "Reel · 2020–21", "https://www.behance.net/yousseffeki"],
    ["prove-it-debate-club.jpg", "Prove It", "Debate club branding · 2021", "https://www.behance.net/yousseffeki"],
    ["logofolio.jpg", "Logofolio", "Logos · 2022", "https://www.behance.net/yousseffeki"],
    ["saboura-2019-2021.jpg", "Saboura", "Page visuals, where it started · 2019", "https://www.behance.net/yousseffeki"]
  ];

  /* ---------------- console ---------------- */
  var tp = $(".tp"), arm = $(".tp-arm"), go = $(".tp-go"), read = $(".tp-read b");
  function setDest(d) {
    tp.dataset.dest = d;
    arm.setAttribute("aria-checked", d === "cre" ? "true" : "false");
    read.textContent = d === "cre" ? "graffiti wall" : "paper galaxy";
  }
  arm.addEventListener("click", function () { setDest(tp.dataset.dest === "eng" ? "cre" : "eng"); });
  document.querySelectorAll(".tp-lab").forEach(function (b) { b.addEventListener("click", function () { setDest(b.dataset.set); }); });
  go.addEventListener("click", function () {
    go.classList.add("pressed"); tp.classList.add("shake");
    setTimeout(function () { go.classList.remove("pressed"); tp.classList.remove("shake"); }, 500);
    teleport(tp.dataset.dest, 260);
  });

  document.querySelectorAll(".tp-mini").forEach(function (b) {
    b.addEventListener("click", function () { setDest(b.dataset.to); teleport(b.dataset.to, 120); });
  });

  /* ---------------- teleport ---------------- */
  var warp = $(".warp"), ctrl = $(".w-ctrl"), current = null, lastFocus = null;
  var worlds = { eng: $("#w-eng"), cre: $("#w-cre") };
  function teleport(to, delay) {
    if (!current) lastFocus = document.activeElement;
    if (reduce) { swap(to); return; }
    setTimeout(function () {
      warp.classList.remove("on"); void warp.offsetWidth; warp.classList.add("on");
      setTimeout(function () { swap(to); }, 560);
      setTimeout(function () { warp.classList.remove("on"); }, 1250);
    }, delay || 0);
  }
  function swap(to) {
    Object.keys(worlds).forEach(function (k) { worlds[k].hidden = true; worlds[k].classList.remove("arrive", "shown"); });
    closeCard();
    current = to;
    if (!to) {
      document.body.classList.remove("in-world"); ctrl.hidden = true;
      if (lastFocus) lastFocus.focus();
      return;
    }
    var w = worlds[to];
    w.hidden = false; void w.offsetWidth; w.classList.add("arrive", "shown");
    document.body.classList.add("in-world"); ctrl.hidden = false;
    $(".w-swap .lbl").textContent = to === "eng" ? "jump to the wall" : "jump to the galaxy";
    $("h2", w).setAttribute("tabindex", "-1"); $("h2", w).focus({ preventScroll: true });
    if (to === "cre") $(".bwall-scroll").scrollTop = 0;
  }
  $(".w-home").addEventListener("click", function () { teleport(null); });
  $(".w-swap").addEventListener("click", function () { teleport(current === "eng" ? "cre" : "eng"); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !current) return;
    if (!$(".w-card").hidden) closeCard(); else teleport(null);
  });

  /* ---------------- WORLD 1: paper galaxy ---------------- */
  // origami stars: 4 points, 8 facets, light/dark
  var stars = $(".gx .stars");
  function ostar(x, y, s, a, b) {
    var g = el("g", { transform: "translate(" + x + " " + y + ")" }, stars);
    var inner = el("g", { "class": "ostar", style: "--tw:" + (2.4 + Math.random() * 3).toFixed(2) + "s;--td:-" + (Math.random() * 4).toFixed(2) + "s" }, g);
    for (var i = 0; i < 4; i++) {
      var t = i * Math.PI / 2, ti = t + Math.PI / 4, tj = t - Math.PI / 4, r = s, q = s * .32;
      var tip = [Math.cos(t) * r, Math.sin(t) * r], i1 = [Math.cos(ti) * q, Math.sin(ti) * q], i2 = [Math.cos(tj) * q, Math.sin(tj) * q];
      el("path", { d: "M0 0L" + tip + "L" + i1 + "Z", fill: a }, inner);
      el("path", { d: "M0 0L" + tip + "L" + i2 + "Z", fill: b }, inner);
    }
  }
  var pal = [["#EEE34C", "#C2B52A"], ["#F2EED8", "#C9C3A6"], ["#44B1D8", "#2A84A8"], ["#E8707A", "#B94B56"]];
  for (var i = 0; i < 46; i++) {
    var p = pal[i % 7 === 0 ? 2 + (i % 2) : (i % 3 === 0 ? 1 : 0)];
    ostar(Math.random() * 1600, Math.random() * 1000, 5 + Math.random() * (i % 6 === 0 ? 20 : 9), p[0], p[1]);
  }

  // low-poly paper planet
  (function () {
    var svg = $(".planet svg"), N = 14, R = 100, ax = -26, ay = -30, pts = [];
    for (var i = 0; i < N; i++) {
      var t = i / N * Math.PI * 2, r = R * (0.96 + Math.random() * .06);
      pts.push([Math.cos(t) * r, Math.sin(t) * r]);
    }
    el("ellipse", { rx: 168, ry: 34, transform: "rotate(-14)", fill: "none", stroke: "#C9C3A6", "stroke-width": 16 }, svg);
    var fac = el("g", { "class": "facets" }, svg);
    for (var j = 0; j < N; j++) {
      var a = pts[j], b = pts[(j + 1) % N];
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var lit = (-(mx) * 0.6 - my * 0.8) / R;               // light from top-left
      var L = Math.round(52 + lit * 16 + (j % 2 ? -4 : 3));
      el("path", { d: "M" + ax + " " + ay + "L" + a + "L" + b + "Z", fill: "hsl(24 78% " + L + "%)", stroke: "hsl(24 60% " + (L - 12) + "%)", "stroke-width": 1.2, "stroke-linejoin": "round" }, fac);
    }
    // ring front half (paper strip)
    el("path", { d: "M-168 0 A168 34 0 0 0 168 0", transform: "rotate(-14)", fill: "none", stroke: "#F2EED8", "stroke-width": 16 }, svg);
    el("path", { d: "M-168 0 A168 34 0 0 0 168 0", transform: "rotate(-14)", fill: "none", stroke: "#0E0F14", "stroke-opacity": .25, "stroke-width": 1.5, "stroke-dasharray": "3 10" }, svg);
  })();

  // paper satellite drawing
  function satSVG(c) {
    return '<svg viewBox="-80 -44 160 88" aria-hidden="true">' +
      '<path d="M-30 0H-14M14 0H30" stroke="#0E0F14" stroke-width="3"/>' +
      panel(-78, c) + panel(30, c) +
      '<path d="M-14 -16L0 -24L14 -16L0 -8Z" fill="#FFFDF3" stroke="#0E0F14" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M-14 -16L0 -8V22L-14 14Z" fill="#F2EED8" stroke="#0E0F14" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M14 -16L0 -8V22L14 14Z" fill="#C9C3A6" stroke="#0E0F14" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M0 -24V-34" stroke="#0E0F14" stroke-width="2"/><path d="M-9 -34Q0 -44 9 -34Z" fill="' + c + '" stroke="#0E0F14" stroke-width="2"/>' +
      '<circle cx="-7" cy="4" r="3" fill="' + c + '"/></svg>';
  }
  function panel(x, c) {
    var s = "", w = 48, h = 30, y = -15;
    s += '<path d="M' + x + ' ' + y + 'h' + w + 'l-4 ' + h + 'h-' + w + 'Z" fill="#0A66AF" stroke="#0E0F14" stroke-width="2" stroke-linejoin="round"/>';
    s += '<path d="M' + (x + w / 2) + ' ' + y + 'l-2 ' + h + '" stroke="#064493" stroke-width="10" opacity=".55"/>';
    s += '<path d="M' + (x + 12) + ' ' + y + 'l-1 ' + h + 'M' + (x + 24) + ' ' + y + 'l-2 ' + h + 'M' + (x + 36) + ' ' + y + 'l-3 ' + h + 'M' + (x - 1) + ' 0h' + w + '" stroke="#44B1D8" stroke-width="1.4"/>';
    return s;
  }

  var sys = $(".gx-sys"), orbits = $(".orbits"), sats = [];
  var ORB = [[230, 92, -10], [330, 132, 8], [420, 170, -6], [480, 200, 12]];
  ENG.forEach(function (p, i) {
    var o = ORB[i];
    el("ellipse", { rx: o[0], ry: o[1], transform: "rotate(" + o[2] + ")" }, orbits);
    var b = document.createElement("button");
    b.type = "button"; b.className = "sat" + (p.soon ? " sat-soon" : "");
    b.innerHTML = satSVG(p.color) + '<span class="tag">' + p.name + '</span>';
    b.setAttribute("aria-label", p.soon ? "More projects are being built" : "Open project: " + p.name);
    if (!p.soon) b.addEventListener("click", function () { openCard(i, b); });
    sys.appendChild(b);
    sats.push({ b: b, o: o, t: i * 1.9 + .4, sp: (0.11 - i * 0.018) * (i % 2 ? -1 : 1), hold: false });
    b.addEventListener("mouseenter", function () { sats[i].hold = true; });
    b.addEventListener("mouseleave", function () { sats[i].hold = false; });
    b.addEventListener("focus", function () { sats[i].hold = true; });
    b.addEventListener("blur", function () { sats[i].hold = false; });
  });

  var last = performance.now();
  function tick(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    if (current === "eng") {
      var size = sys.clientWidth / 1000;
      sats.forEach(function (s) {
        if (!s.hold && !reduce && !s.b.classList.contains("on")) s.t += s.sp * dt;
        var rot = s.o[2] * Math.PI / 180, x = Math.cos(s.t) * s.o[0], y = Math.sin(s.t) * s.o[1];
        var X = x * Math.cos(rot) - y * Math.sin(rot), Y = x * Math.sin(rot) + y * Math.cos(rot);
        s.b.style.left = (50 + X / 10) + "%"; s.b.style.top = (50 + Y / 10) + "%";
        s.b.style.zIndex = Math.sin(s.t) > 0 ? 8 : 2;
      });
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  var card = $(".w-card");
  function openCard(i, btn) {
    var p = ENG[i];
    sats.forEach(function (s) { s.b.classList.remove("on"); });
    btn.classList.add("on");
    card.innerHTML = '<button class="x" type="button" aria-label="Close">×</button><p class="kind">' + p.kind + '</p><h3>' + p.name + '</h3><p>' + p.text + '</p><ul>' +
      p.tags.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" +
      (p.link ? '<a href="' + p.link + '" target="_blank" rel="noopener">See the code →</a>' : "");
    card.hidden = false;
    $(".x", card).addEventListener("click", closeCard);
    $(".x", card).focus();
  }
  function closeCard() {
    if (card.hidden) return;
    card.hidden = true;
    var on = $(".sat.on"); if (on) { on.classList.remove("on"); if (current) on.focus(); }
  }

  /* ---------------- WORLD 2: graffiti wall ---------------- */
  var graf = $(".graf");
  // only a few tags: [left%, top%, font-size, rotate, colour, throw-up?, opacity, text]
  var TAGS = [
    [58, 2, "clamp(90px,12vw,190px)", -6, "#C62C3E", true, .42, "Blinta"],
    [-2, 40, "clamp(70px,9vw,140px)", 5, "#0A66AF", false, .3, "Blinta"],
    [66, 78, "clamp(54px,6vw,96px)", -4, "#3E8E4F", false, .34, "bl1nta"]
  ];
  TAGS.forEach(function (t, i) {
    var d = document.createElement("div");
    d.className = "gt" + (t[5] ? " throw" : "");
    d.style.cssText = "left:" + t[0] + "%;top:" + t[1] + "%;--fs:" + t[2] + ";--r:" + t[3] + "deg;--c:" + t[4] + ";--o:" + t[6] + ";--dl:" + (i * .35 + .3).toFixed(2) + "s";
    d.innerHTML = '<span class="haze"></span><span class="txt">' + t[7] + '</span>';
    for (var k = 0; k < 3; k++) {
      var dr = document.createElement("span");
      dr.className = "drip";
      dr.style.cssText = "--dx:" + (14 + k * 26 + Math.random() * 12).toFixed(1) + "%;--dt:" + (62 + Math.random() * 14).toFixed(1) + "%;--dh:" + (16 + Math.random() * 46).toFixed(0) + "px;--dw:" + (3 + Math.random() * 3).toFixed(1) + "px";
      d.appendChild(dr);
    }
    graf.appendChild(d);
  });
  // related bits: crown on the big tag, an arrow, a star, a paint splat, a name sticker
  var splat = "";
  for (var q = 0; q < 26; q++) {
    var ang = Math.random() * 6.28, rr = 8 + Math.random() * 60;
    splat += '<circle cx="' + (80 + Math.cos(ang) * rr).toFixed(1) + '" cy="' + (80 + Math.sin(ang) * rr).toFixed(1) + '" r="' + (1 + Math.random() * (rr < 25 ? 9 : 4)).toFixed(1) + '"/>';
  }
  graf.insertAdjacentHTML("beforeend",
    '<svg class="scr" style="left:61%;top:0.4%;width:84px;transform:rotate(-8deg)" viewBox="0 0 90 60" stroke="#0E0F14" stroke-width="5"><path d="M6 52L12 14L30 36L45 6L60 36L78 14L84 52Z"/></svg>' +
    '<svg class="scr" style="left:20%;top:47%;width:140px" viewBox="0 0 150 60" stroke="#C62C3E" stroke-width="6"><path d="M6 40Q60 4 128 30M112 14L130 30L110 44"/></svg>' +
    '<svg class="scr" style="left:88%;top:60%;width:64px" viewBox="0 0 70 70" stroke="#E88A2E" stroke-width="5"><path d="M35 4L44 26L66 28L48 42L54 64L35 51L16 64L22 42L4 28L26 26Z"/></svg>' +
    '<svg class="scr splat" style="left:9%;top:70%;width:150px" viewBox="0 0 160 160" fill="#44B1D8" stroke="none">' + splat + '</svg>' +
    '<div class="hello" style="right:1%;top:27%;--hr:6deg"><b>HELLO</b><i>my name is</i><span>Blinta</span></div>' +
    '<div class="hello h2" style="left:0.6%;top:58%;--hr:-8deg"><b>HELLO</b><i>my name is</i><span>Youssef</span></div>');
  // spray cans on the sidewalk
  function can(c, x, rot) {
    return '<svg class="can" style="left:' + x + ';transform:rotate(' + rot + 'deg)" viewBox="0 0 60 130" aria-hidden="true">' +
      '<rect x="22" y="4" width="16" height="12" rx="3" fill="#0E0F14"/><path d="M14 22Q30 10 46 22V30H14Z" fill="#C9C3A6" stroke="#0E0F14" stroke-width="3"/>' +
      '<rect x="10" y="28" width="40" height="96" rx="8" fill="' + c + '" stroke="#0E0F14" stroke-width="3"/>' +
      '<rect x="10" y="52" width="40" height="34" fill="#F2EED8" stroke="#0E0F14" stroke-width="3"/><path d="M18 66H42M18 74H34" stroke="#0E0F14" stroke-width="2.5"/>' +
      '<path d="M16 36V116" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/></svg>';
  }
  $(".sidewalk").innerHTML = can("#C62C3E", "12%", -8) + can("#0A66AF", "calc(12% + 52px)", 6) + can("#EEE34C", "52%", 90);

  var ul = $(".wps");
  CRE.forEach(function (c, i) {
    var li = document.createElement("li");
    li.className = "wp";
    li.style.cssText = "--pr:" + ([-3, 2.5, -1.5, 3, -2.5, 1.5, -3.5, 2, -1][i]) + "deg;--py:" + ([0, 26, 8, -6, 20, 2, 14, -4, 24][i]) + "px";
    var media = /\.mp4$/.test(c[0])
      ? '<video src="assets/img/covers/' + c[0] + '" poster="assets/img/covers/nuit-blanche.jpg" muted loop playsinline autoplay preload="metadata" aria-label="Nuit Blanche animated logo"></video>'
      : '<img src="assets/img/covers/' + c[0] + '" alt="' + c[1] + ' cover" loading="lazy">';
    li.innerHTML = '<a href="' + c[3] + '" target="_blank" rel="noopener"><span class="sheet"><span class="tape l"></span><span class="tape r"></span>' + media + '</span><span class="wcap"><b>' + c[1] + '</b>' + c[2] + '</span></a>';
    ul.appendChild(li);
  });

  // preview helper: teleport.html#eng or #cre opens a world directly
  function fromHash() { var h = location.hash.slice(1); if (h === "eng" || h === "cre") { setDest(h); swap(h); } }
  fromHash(); addEventListener("hashchange", fromHash);
})();
