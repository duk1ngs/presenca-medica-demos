const motion = matchMedia("(prefers-reduced-motion: reduce)");
let playerLoaded = false;
let openingTimer;
const events = ["wheel", "touchstart", "pointerdown", "keydown", "scroll"];

function loadFilm() {
  if (motion.matches || playerLoaded) return;
  clearTimeout(openingTimer);
  playerLoaded = true;
  events.forEach(event => removeEventListener(event, loadFilm));
  import("./remotion-player.js").catch(() => {
    document.body.classList.remove("film-armed");
    document.querySelector(".immersive")?.classList.remove("film-ready");
    playerLoaded = false;
  });
}

function armFilm() {
  clearTimeout(openingTimer);
  document.body.classList.toggle("film-armed", !motion.matches);
  events.forEach(event => removeEventListener(event, loadFilm));
  if (!motion.matches && !playerLoaded) {
    events.forEach(event => addEventListener(event, loadFilm, {passive:true}));
    openingTimer = setTimeout(loadFilm, 1400);
  }
}
motion.addEventListener("change", armFilm);
armFilm();

const intro = document.querySelector(".site-intro");
if (intro && !motion.matches && !location.hash && window.scrollY < 2) {
  const skip = intro.querySelector(".intro-skip");
  const events = ["wheel","touchmove","scroll"];
  function finishIntro() {
    intro.hidden = true;
    events.forEach(type => removeEventListener(type,finishIntro));
    motion.removeEventListener("change",finishIntro);
  }
  document.body.prepend(intro);
  intro.hidden = false;
  events.forEach(type => addEventListener(type,finishIntro,{once:true,passive:true}));
  skip.addEventListener("click",() => {
    finishIntro();
    document.querySelector(".header .brand")?.focus({preventScroll:true});
  },{once:true});
  motion.addEventListener("change",finishIntro);
  intro.addEventListener("animationend",event => {
    if(event.target === intro) finishIntro();
  });
  setTimeout(finishIntro,2450);
}

const theater = document.querySelector(".video-theater");
if (theater) {
  const slot = theater.querySelector(".video-slot");
  const title = theater.querySelector("#video-title");
  const description = theater.querySelector(".video-description");
  const source = theater.querySelector(".video-source");
  const close = theater.querySelector("[data-stop-video]");
  let opener;
  for (const button of document.querySelectorAll('[data-media="reel"]')) {
    button.hidden = false;
    button.setAttribute("aria-controls", theater.id);
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", () => {
      opener?.setAttribute("aria-expanded", "false");
      opener = button;
      opener.setAttribute("aria-expanded", "true");
      const tile = button.closest(".social-tile");
      title.textContent = tile.querySelector("h3").textContent;
      description.textContent = tile.querySelector(".media-description")?.textContent || "";
      description.hidden = !description.textContent;
      source.href = tile.querySelector(".media-source").href;
      const player = document.createElement("iframe");
      player.title = "Vídeo do Instagram · " + title.textContent;
      player.src = new URL("embed/", source.href).href;
      player.referrerPolicy = "strict-origin-when-cross-origin";
      player.allowFullscreen = true;
      slot.replaceChildren(player);
      theater.hidden = false;
      title.focus({preventScroll:true});
      theater.scrollIntoView({block:"start",behavior:motion.matches ? "instant" : "smooth"});
    });
  }
  function dismissVideo() {
    theater.hidden = true;
    slot.replaceChildren();
    opener?.setAttribute("aria-expanded", "false");
    opener?.focus();
    opener = undefined;
  }
  close.addEventListener("click", dismissVideo);
  theater.addEventListener("keydown", event => {
    if (event.key === "Escape") dismissVideo();
  });
}

const dialog = document.querySelector(".media-dialog");
if (dialog && typeof dialog.showModal === "function") {
  const content = dialog.querySelector(".media-content");
  const title = dialog.querySelector("#media-title");
  const source = dialog.querySelector(".dialog-source");
  const close = dialog.querySelector("[data-close-media]");
  let opener;
  for (const button of document.querySelectorAll('[data-media="photo"]')) {
    button.hidden = false;
    button.addEventListener("click", () => {
      const tile = button.closest(".social-tile");
      const photo = tile.querySelector("img").cloneNode();
      const original = tile.querySelector(".media-source");
      opener = button;
      title.textContent = tile.querySelector("h3").textContent;
      source.href = original.href;
      source.textContent = original.textContent;
      photo.removeAttribute("loading");
      content.replaceChildren(photo);
      dialog.showModal();
      close.focus();
    });
  }
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    content.replaceChildren();
    opener?.focus({preventScroll:true});
  });
}
