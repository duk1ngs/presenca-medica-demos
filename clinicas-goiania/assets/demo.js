const motion = matchMedia("(prefers-reduced-motion: reduce)");
const visual = document.querySelector(".visual");
const guide = document.querySelector(".guide");
let frame = 0;

function updateJourney() {
  frame = 0;
  const box = visual.getBoundingClientRect();
  const visibleProgress = Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height)));
  visual.style.setProperty("--journey", String(visibleProgress));
}

function requestJourney() {
  if (!frame) frame = requestAnimationFrame(updateJourney);
}

function syncMotion() {
  document.documentElement.classList.toggle("motion", !motion.matches);
  if (motion.matches) {
    removeEventListener("scroll", requestJourney);
    removeEventListener("resize", requestJourney);
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    visual.style.removeProperty("--journey");
  } else {
    addEventListener("scroll", requestJourney, { passive: true });
    addEventListener("resize", requestJourney, { passive: true });
    requestJourney();
  }
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    guide.classList.toggle("in-view", entry.isIntersecting);
  }, { threshold: 0.25 });
  observer.observe(guide);
}

motion.addEventListener("change", syncMotion);
syncMotion();
