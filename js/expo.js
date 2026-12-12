"use strict";

/* ---------- the hall scrolls sideways on large screens ---------- */
{
  const hall = document.querySelector(".hall");
  const track = hall.querySelector(".track");
  const bar = document.querySelector(".progress");
  const wide = matchMedia("(min-width: 861px)");
  let dist = 0;

  const layout = () => {
    if (wide.matches) {
      hall.classList.add("sideways");
      dist = Math.max(0, track.scrollWidth - innerWidth);
      hall.style.height = dist + innerHeight + "px";
    } else {
      hall.classList.remove("sideways");
      hall.style.height = "";
      track.style.removeProperty("--x");
      dist = 0;
    }
    onScroll();
  };
  const onScroll = () => {
    const top = hall.offsetTop;
    const p = dist ? Math.min(1, Math.max(0, (scrollY - top) / dist)) : 0;
    if (dist) track.style.setProperty("--x", (-p * dist).toFixed(1) + "px");
    const total = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--p", total > 0 ? (scrollY / total).toFixed(3) : 0);
  };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
  addEventListener("resize", layout);
  wide.addEventListener("change", layout);
  // images change the track width as they load
  for (const img of track.querySelectorAll("img")) if (!img.complete) img.addEventListener("load", layout, { once: true });
  layout();

  // keyboard: moving focus to a piece scrolls it into view along the hall
  track.addEventListener("focusin", e => {
    if (!dist) return;
    const r = e.target.getBoundingClientRect();
    if (r.left < 0 || r.right > innerWidth) {
      const cur = -parseFloat(track.style.getPropertyValue("--x") || 0);
      const want = Math.min(dist, Math.max(0, cur + r.left - innerWidth * 0.3));
      scrollTo({ top: hall.offsetTop + want });
    }
  });
}

/* ---------- videos play only while visible ---------- */
for (const v of document.querySelectorAll(".piece video")) {
  new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: 0.4 }).observe(v);
}

/* ---------- click a photo to see it large ---------- */
{
  const lb = document.getElementById("lightbox");
  const img = lb.querySelector("img");
  const cap = lb.querySelector(".lb-cap");
  for (const b of document.querySelectorAll(".art")) {
    b.addEventListener("click", () => {
      const src = b.querySelector("img");
      img.src = src.src;
      img.alt = src.alt;
      cap.textContent = b.closest(".piece, .hero-piece")?.querySelector(".label b")?.textContent || "";
      lb.showModal();
    });
  }
  lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
}

/* ---------- 3D model: the .glb file online, an embedded copy when opened from disk ---------- */
for (const mv of document.querySelectorAll("model-viewer.mv")) {
  if (location.protocol === "file:") {
    const sc = document.createElement("script");
    sc.src = "assets/3d/captair-unit.data.js";
    sc.onload = () => { mv.src = window.CAPTAIR_GLB; };
    document.head.appendChild(sc);
  } else {
    mv.src = "assets/3d/captair-unit.glb";
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) mv.removeAttribute("auto-rotate");
  // the model can change the hall width once it has loaded
  mv.addEventListener("load", () => dispatchEvent(new Event("resize")));
}
