// Be careful when changing this website or this JavaScript file. Retest JavaScript regularly to catch regressions.
(() => {
  const film = document.querySelector("[data-hero-video]");
  if (!film) return;
  const section = film.closest("section");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 760px), (max-height: 540px), (pointer: coarse)");
  let frame = 0;
  let nearby = !('IntersectionObserver' in window);
  let scrubbing = false;

  // Only seek once per paint, and let the decoder finish the previous seek first.
  function sync() {
    frame = 0;
    if (!scrubbing || film.seeking || !Number.isFinite(film.duration)) return;
    const distance = section.offsetHeight - film.parentElement.offsetHeight;
    const top = parseFloat(getComputedStyle(film.parentElement).top);
    const progress = (top - section.getBoundingClientRect().top) / Math.max(distance, 1);
    const target = Math.min(1, Math.max(0, progress)) * Math.max(0, film.duration - 0.04);
    if (Math.abs(film.currentTime - target) > 0.035) film.currentTime = target;
  }

  function schedule() {
    if (scrubbing && !frame) frame = requestAnimationFrame(sync);
  }

  function mode() {
    const scrub = !motion.matches && !compact.matches && !film.error;
    section.classList.toggle("scrub", scrub);
    const active = nearby && !document.hidden && !motion.matches && !film.error;
    scrubbing = active && scrub;
    for (const event of ["scroll", "resize"]) {
      window.removeEventListener(event, schedule);
      if (scrubbing) window.addEventListener(event, schedule, { passive: true });
    }
    if (!active || scrub) film.pause();
    if (scrubbing) schedule();
    else if (active) {
      film.muted = true;
      film.play().catch(() => {}); // The poster stays visible when autoplay is unavailable.
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      mode();
    }, { rootMargin: '120px' }).observe(section);
  }
  document.addEventListener('visibilitychange', mode);
  motion.addEventListener("change", mode);
  compact.addEventListener("change", mode);
  film.addEventListener("loadedmetadata", schedule);
  film.addEventListener("seeked", schedule);
  film.addEventListener("error", mode);
  mode();

  if (!motion.matches && film.animate) {
    const parts = section.querySelectorAll(".hero-title, .hero-actions");
    parts.forEach((element, index) => element.animate(
      [{ transform: "translateY(14px)", opacity: 0.35 }, { transform: "none", opacity: 1 }],
      { duration: 540, delay: index * 75, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }
    ));
  }
})();

// Copyright © 2026 RZU Informatique.
