const motion=window.matchMedia("(prefers-reduced-motion:reduce)");
const hero=document.querySelector(".hero");
if(hero && !motion.matches && !location.hash){
 hero.classList.add("play-intro");
 const stop=()=>hero.classList.remove("play-intro");
 addEventListener("wheel",stop,{once:true,passive:true});
 addEventListener("touchmove",stop,{once:true,passive:true});
}
let openButton;
function close(button){
 if(!button)return;
 document.getElementById(button.getAttribute("aria-controls")).replaceChildren();
 button.setAttribute("aria-expanded","false");
 button.textContent=button.dataset.label;
 if(openButton===button)openButton=undefined;
}
for(const button of document.querySelectorAll(".media-toggle")){
 button.hidden=false;
 button.dataset.label=button.textContent;
 button.addEventListener("click",()=>{
  if(openButton===button){close(button);return;}
  close(openButton);
  const frame=document.createElement("iframe");
  frame.src=button.dataset.embed;
  frame.title=button.closest("article").querySelector("h3").textContent+" no Instagram";
  frame.allowFullscreen=true;
  frame.referrerPolicy="strict-origin-when-cross-origin";
  document.getElementById(button.getAttribute("aria-controls")).append(frame);
  button.setAttribute("aria-expanded","true");
  button.textContent="Fechar publicação";
  openButton=button;
 });
}
