'use strict';
const $=sel=>document.querySelector(sel), all=sel=>[...document.querySelectorAll(sel)];
const brand=document.documentElement.dataset.brand, model=$('#model');
const reduced=matchMedia('(prefers-reduced-motion:reduce)'), tabs=all('.tabs button'), parts=all('.descriptions article');
const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>(x=clamp(x),x*x*(3-2*x));
const url=$('.service').href;
let active=-1,progress=0,angle=0,manual=null,raf=0,paint,last='',tween,loaded=false;
function request(){if(!raf)raf=requestAnimationFrame(update)}
function fraction(el){return clamp(-el.getBoundingClientRect().top/Math.max(1,el.offsetHeight-el.firstElementChild.offsetHeight))}
function select(i){
  if(active===i)return;
  if(active!==-1&&paint&&!reduced.matches){
    // Redraw before copying. WebGL releases its back buffer after the frame.
    const canvas=model.querySelector('canvas');
    const ghost=document.createElement('canvas');
    ghost.width=canvas.width;ghost.height=canvas.height;
    paint(active/2,angle,.62);
    ghost.getContext('2d').drawImage(canvas,0,0);
    ghost.className='ghost';model.append(ghost);
    const dir=i>active?1:-1;
    ghost.animate([{opacity:1},{opacity:0,transform:'translateX('+(-dir*10)+'%) scale(.9)'}],{duration:280,fill:'forwards'}).onfinish=()=>ghost.remove();
    canvas.animate([{opacity:0,transform:'translateX('+(dir*10)+'%) scale(.9)'},{opacity:1,transform:'none'}],{duration:330,easing:'ease-out'});
    last='';
  }
  active=i;
  tabs.forEach((button,j)=>{button.setAttribute('aria-pressed',i===j);parts[j].hidden=i!==j});
  $('#shot').textContent='0'+(i+1)+' / 03';$('#obj').textContent=tabs[i].dataset.model;
  const label=parts[i].querySelector('h3').textContent;
  if(url.startsWith('https://wa.me/'))$('.service').href=url+'?text='+encodeURIComponent('Olá! Gostaria de saber mais sobre '+label+'.');
  if(paint)model.setAttribute('aria-label',tabs[i].dataset.model+' em 3D. Use as setas para girar e Home para voltar.');
  if(!reduced.matches)parts[i].animate([{opacity:.25,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:350});
}
function update(now){
  raf=0;
  const hero=reduced.matches?0:fraction($('#topo')),r=.62;
  if($('#topo').getBoundingClientRect().bottom>=0){
    const f=Math.round(283+211*hero);
    if(walk&&f!==previousFrame){walk.draw(f);previousFrame=f}
    $('.intro').style.opacity=1-smooth(hero/.46);
    $('.intro').style.transform='translateY('+(-hero*70)+'px)';
    $('.interior').style.setProperty('--shade',.45-.29*smooth(hero/.46));
  }
  if(manual!==null && $('#servicos').offsetHeight>$('#servicos').firstElementChild.offsetHeight+1)manual=null;
  const target=manual!==null?manual.value:reduced.matches?0:fraction($('#servicos'));
  if(tween && !reduced.matches){
    const p=smooth((now-tween.time)/590);
    progress=tween.from+(target-tween.from)*p;angle=tween.angle*(1-p);
    if(p<1)request();else tween=null;
  }else progress=target;
  const i=Math.round(progress*2);
  select(i);$('.view').style.setProperty('--p',progress*100+'%');
  const fade=smooth((Math.abs(progress*2-i)-.29)/.21);
  model.style.opacity=reduced.matches?1:1-.20*fade;
  const rect=model.getBoundingClientRect(),id=[progress,angle,r].join(':');
  if(paint&&rect.top<innerHeight&&rect.bottom>0&&id!==last){paint(progress,angle,r);last=id}
}
tabs.forEach((tab,i)=>tab.onclick=()=>{
  const section=$('#servicos'),distance=section.offsetHeight-section.firstElementChild.offsetHeight;
  if(distance>1&&!reduced.matches){
    manual=null;window.scrollTo({top:section.offsetTop+distance*i/2,behavior:'instant'});
  }else manual={y:scrollY,value:i/2};
  if(!reduced.matches)tween={time:performance.now(),from:progress,angle:Math.atan2(Math.sin(angle),Math.cos(angle))};
  else angle=0;
  request();
});
addEventListener('scroll',request,{passive:true});addEventListener('resize',request);
reduced.onchange=()=>{manual=tween=null;request()};select(0);request();
function fallback(){
  paint=null;model.classList.remove('live');model.removeAttribute('aria-label');model.removeAttribute('tabindex');model.removeAttribute('role');
  $('.hint').textContent='Imagem ilustrativa';
}
let walk,previousFrame;
const bundle=()=>import('./showroom.js');
const hall=$('#walk');
async function enter(){
 if(reduced.matches||navigator.connection?.saveData)return;
 try{
   walk=await (await bundle()).mountStudio(hall,brand);
   if(!walk)return;
   walk.draw(283);request();
   hall.querySelector('canvas').addEventListener('webglcontextlost',()=>hall.classList.remove('ready'));
   hall.querySelector('canvas').addEventListener('webglcontextrestored',()=>hall.classList.add('ready'));
   requestAnimationFrame(()=>hall.classList.add('ready'));
 }catch{hall.classList.remove('ready')}
}
enter();
const io=new IntersectionObserver(async entries=>{
  if(!entries[0].isIntersecting||loaded)return;
  loaded=true;io.disconnect();
  try{
    paint=(await bundle()).exhibit(model,brand);
    if(!paint)return fallback();
    model.classList.add('live');model.tabIndex=0;model.setAttribute('role','group');
    model.querySelector('canvas').addEventListener('webglcontextlost',fallback);
    $('.hint').textContent='Arraste para girar 360°';active=-1;request();
    let x;
    model.onpointerdown=e=>{x=e.clientX;tween=null;model.setPointerCapture(e.pointerId)};
    model.onpointermove=e=>{if(model.hasPointerCapture(e.pointerId)){angle+=(e.clientX-x)*Math.PI*2/model.clientWidth;x=e.clientX;request()}};
    model.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();tween=null;angle=e.key==='Home'?0:angle+(e.key==='ArrowLeft'?-.28:.28);request()}};
  }catch{fallback()}
},{rootMargin:'500px'});io.observe(model);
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
async function tour(start){
  openViewer('<div class="tour"><div class="room"></div><span class="loading" role="status">Preparando o passeio 3D…</span><div class="transport"><button id="toggle">Reproduzir</button><input type="range" min="0" max="1000" aria-label="Posição no passeio"><output></output></div></div>');
  let stopped=false,studio,handle,playing=false,previous=0,t=start;
  const room=$('.room'),range=$('.transport input'),button=$('#toggle'),status=$('.loading'),counter=$('output');
  dispose=()=>{stopped=true;cancelAnimationFrame(handle);studio?.destroy()};
  function draw(){
    const frame=Math.round(164+t*330);
    if(studio)studio.draw(frame);
    else room.style.backgroundImage='url(../assets/'+brand+'-'+[120,308,408,508][Math.round(t*3)]+'.jpg)';
    range.value=Math.round(t*1000);counter.textContent=Math.floor(t*16)+' / 16 s';
  }
  function tick(now){
    if(!playing||stopped)return;
    t=clamp(t+Math.min(140,now-previous)/16000);previous=now;draw();
    if(t<1)handle=requestAnimationFrame(tick);else play(false);
  }
  function play(next){
    cancelAnimationFrame(handle);playing=next;
    button.textContent=playing?'Pausar':t>=1?'Rever':'Reproduzir';
    if(playing){if(t>=1)t=0;previous=performance.now();handle=requestAnimationFrame(tick)}
  }
  range.value=Math.round(t*1000);button.disabled=range.disabled=true;
  try{
    const api=await bundle();if(stopped)return;
    studio=await api.mountStudio(room,brand);
  }catch{}
  if(stopped){studio?.destroy();return}
  if(studio)status.remove();else status.textContent='Prévia em fotos · 3D indisponível';
  button.disabled=range.disabled=false;
  range.oninput=()=>{t=+range.value/1000;play(false);draw()};
  button.onclick=()=>play(!playing);draw();play(!reduced.matches);
}
$('#matchfilm').onclick=()=>tour([.38,.68,.93][active]);

