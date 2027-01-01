'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const stage=$('.stage'),topArea=$('#servicos'),panel=$('.chapter'),buttons=all('.tabs button'),parts=all('.descriptions article'),hall=$('#walk');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
let walk,raf,selected=0,prev=-1;
function choose(i){
 selected=i;parts.forEach((a,j)=>{a.hidden=i!==j;buttons[j].setAttribute('aria-pressed',i===j)});
}
const cover=$('.prints'),opening=$('#topo'),box=$('.interior'),signature=$('.signature'),explore=$('.deck');
function reveal(){
 const enabled=!reduce.matches && innerHeight>=480;
 document.body.classList.toggle('motion-photo',enabled);
 const t=enabled?clamp(scrollY/opening.offsetHeight):0;
 const shift=enabled&&t<1?Math.max(0,topArea.getBoundingClientRect().top):0;
 box.style.transform='translateY('+(-shift)+'px)';
 box.style.opacity=enabled?ease((t-.58)/.25):1;
 panel.style.opacity=enabled?ease((t-.76)/.24):1;
 cover.style.visibility=t===1?'hidden':'visible';
 if(t===1)return;
 const b=box.getBoundingClientRect();
 const y=box.offsetTop;
 const k=ease(t/.78);
 cover.style.clipPath='inset('+[y,b.left,opening.offsetHeight-y-b.height,document.documentElement.clientWidth-b.right].map(n=>Math.max(0,n*k)+'px').join(' ')+')';
 cover.style.opacity=1-ease((t-.72)/.28);
 signature.style.opacity=1-ease(t/.34);
 explore.style.opacity=1-ease(t/.22);
}
function draw(){
 raf=0;reveal();
 if(!document.body.classList.contains('rail'))return;
 const u=clamp(-topArea.getBoundingClientRect().top/(topArea.offsetHeight-stage.offsetHeight))*2+1;
 const frame=318+100*Math.min(2,u-1)-34*(1-ease((scrollY/opening.offsetHeight-.58)/.42));
 const i=Math.max(0,Math.min(2,Math.round(u-1)));
 if(i!==selected)choose(i);
 $('.reading').style.opacity=.26+.74*ease((.5-Math.abs(Math.min(3,u)-1-i))/.31);
 if(walk&&frame!==prev){walk.draw(frame);prev=frame}
}
function request(){if(!raf)raf=requestAnimationFrame(draw)}
function layout(){
 document.body.classList.toggle('rail',!reduce.matches&&innerHeight>=660);
 if(!document.body.classList.contains('rail')){
  panel.inert=$('.deck').inert=$('header').inert=false;
  $('.reading').style.opacity=1;stage.style.removeProperty('--read');stage.style.removeProperty('--start')
 }
 request()
}
buttons.forEach((b,i)=>b.onclick=()=>{
 if(!document.body.classList.contains('rail')){choose(i);walk?.draw(318+i*100);return;}
 scrollTo({top:topArea.offsetTop+(topArea.offsetHeight-stage.offsetHeight)*i/2,behavior:'smooth'})
});
explore.querySelector('a').onclick=e=>{
 if(reduce.matches)return;
 e.preventDefault();topArea.scrollIntoView({behavior:'smooth'});
};
choose(0);layout();addEventListener('scroll',request,{passive:true});addEventListener('resize',layout);reduce.onchange=layout;
const watch=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)return;watch.disconnect();if(!reduce.matches&&!navigator.connection?.saveData)import('./showroom.js?v=gallery3').then(async api=>{
 walk=await api.mountStudio(hall,document.documentElement.dataset.brand);
 if(!walk)return;
 walk.draw(318);request();hall.classList.add('ready');
 hall.querySelector('canvas').onwebglcontextlost=()=>hall.classList.remove('ready')
}).catch(()=>hall.classList.remove('ready'));
},{rootMargin:'0px 0px 48% 0px'});watch.observe(hall);
const dialog=$('dialog'),viewer=$('#viewer'),menu=$('.menu');
function navigation(isOpen){$('nav').classList.toggle('open',isOpen);menu.setAttribute('aria-expanded',isOpen)}
document.addEventListener('click',e=>navigation(menu.contains(e.target)&&!$('nav').classList.contains('open')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){navigation(false);menu.focus()}});
let dispose=()=>{};
function openViewer(markup,social=false){
  dialog.classList.toggle('social',social);viewer.innerHTML=markup;dialog.showModal()
}
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{dispose();dispose=()=>{};viewer.replaceChildren()};
for(const post of all('.post'))post.onclick=()=>{
  openViewer('<div class="preview"><img alt="" src="'+post.querySelector('img').src+'"><small>O vídeo será carregado pelo Instagram.</small><button class="primary embed">Carregar Reel</button><a target="_blank" rel="noopener noreferrer" href="'+post.nextElementSibling.href+'">Abrir no Instagram ↗</a></div>',true);
  $('.embed').onclick=()=>{
    $('.preview img').remove();$('.preview small').remove();
    $('.embed').outerHTML='<iframe title="Reel do Instagram" src="https://www.instagram.com/reel/'+post.dataset.id+'/embed/" allowfullscreen></iframe>';
  };
};

