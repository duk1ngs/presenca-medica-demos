const motion = matchMedia("(prefers-reduced-motion: reduce)");
let playerLoaded = false;
const events = ["wheel", "touchstart", "pointerdown", "keydown", "scroll"];
function loadFilm() {
  if (motion.matches || playerLoaded) return;
  playerLoaded = true;
  events.forEach(event => removeEventListener(event, loadFilm));
  import("./remotion-player.js").catch(() => {
    document.body.classList.remove("film-armed");
    document.querySelector(".immersive")?.classList.remove("film-ready");
    playerLoaded = false;
  });
}
function armFilm() {
  document.body.classList.toggle("film-armed", !motion.matches);
  events.forEach(event => removeEventListener(event, loadFilm));
  if (!motion.matches && !playerLoaded) {
    events.forEach(event => addEventListener(event, loadFilm, {passive:true}));
  }
}
motion.addEventListener("change", armFilm);
armFilm();
