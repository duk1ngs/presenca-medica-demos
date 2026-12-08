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

const hero = document.querySelector(".hero");
const cinema = document.querySelector(".cinema");
const chapters = [...document.querySelectorAll(".chapter")];
const scenes = [...document.querySelectorAll(".scene-image")];
let cinemaFrame = 0;

function renderCinema() {
  cinemaFrame = 0;
  if (motion.matches) {
    hero.style.removeProperty("--portrait-y");
    hero.style.removeProperty("--name-y");
    scenes.forEach((scene, index) => {
      scene.style.opacity = index === 0 ? "1" : "0";
      scene.style.removeProperty("--scene-scale");
    });
    return;
  }
  const heroBox = hero.getBoundingClientRect();
  const progress = Math.min(1, Math.max(0, -heroBox.top / heroBox.height));
  hero.style.setProperty("--portrait-y", progress * 55 + "px");
  hero.style.setProperty("--name-y", progress * -70 + "px");
  if (!cinema || !scenes.length) return;
  let active = 0;
  chapters.forEach((chapter, index) => {
    if (chapter.getBoundingClientRect().top < innerHeight * .55) active = index;
  });
  const box = chapters[active].getBoundingClientRect();
  const fraction = Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height)));
  scenes.forEach((scene, index) => {
    scene.style.opacity = index === active ? "1" : "0";
    scene.style.setProperty("--scene-scale", String(1.03 + fraction * .13));
  });
}

function requestCinema() {
  if (!cinemaFrame) cinemaFrame = requestAnimationFrame(renderCinema);
}

addEventListener("scroll", requestCinema, { passive: true });
addEventListener("resize", requestCinema, { passive: true });
motion.addEventListener("change", requestCinema);
requestCinema();

