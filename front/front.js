// The front page: the products on a ring; moving or tapping throws off new versions.
import {$, $$, el, clamp, lerp, rnd, pick, fill, rich, reduce, mode, pointer, ensureStyle, NARROW, sideways, WORDS} from '../core/dom.js';
import {view, designsReady, finishesReady} from '../core/painter.js';
import {copyright} from '../parts/copyright/copyright.js';
import * as shadow from '../parts/shadow/shadow.js';
import {PRODUCTS} from '../config.js';
import {COLOURS, CROWD} from '../colours.js';
import {MARK} from '../parts/brand/mark.js';

const words=WORDS.front;
let home, ring, trail, cta;
const N=PRODUCTS.length, mod=n=>((n%N)+N)%N;
let pos=0, aim=0, front=-1, made=0, grab=null, dragged=false, last=null, idle=2.4, flip=0, busy=false;
let orbs=[], floors=[], names=[], turns=[], doors={}, reach=0, wordLow=0;
const ARROW='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 24h32"/><path d="M31 15l9 9-9 9"/></svg>';

const look = (p,plain,colour) => ({c:colour, g:plain?'':pick(finishesReady(p)), a:plain?p.designs[0].id:pick(designsReady(p)).id});

function dressOrb(i,plain){
  const p=PRODUCTS[i];
  orbs[i].firstChild.replaceChildren(view(p,look(p,plain,(plain?COLOURS[p.startColour]:CROWD[rnd(CROWD.length)]).jar),4));
}
function turnTo(i){ let d=mod(i-mod(Math.round(aim))); if(d>N/2) d-=N; aim=Math.round(aim)+d; idle=0; }

export function fit(){
  const w=$('#hword'), W0=home.clientWidth, H0=home.clientHeight; if(!W0) return;
  w.style.fontSize='100px';
  const side=sideways(), tallest=H0*(side?.4:W0<NARROW?.2:.44);      // sideways, the word sits behind the ring on the right
  w.style.fontSize=Math.min(100*W0*(side?.5:.92)/w.offsetWidth, tallest)+'px';
  wordLow=w.offsetTop+tallest*.4;            // the lowest any of the giant words can reach (its line is .8 high, centred)
}
function setFront(i,dir){
  const first=front<0; front=i; flip=0;
  const p=PRODUCTS[i], v=COLOURS[p.startColour], w=$('#hword');
  home.style.setProperty('--hb',v.bg); home.style.setProperty('--hf',v.fg);
  w.textContent=p.name; fit();
  cta.textContent=fill(words.openStory,{name:p.name.toLowerCase()});
  orbs.forEach((o,n)=>o.setAttribute('aria-label',fill(n===i?words.open:words.show,{name:PRODUCTS[n].name.toLowerCase()})));
  $$('#tabs button').forEach((t,n)=>t.setAttribute('aria-pressed',n===i));
  turns.forEach(t=>t.node.setAttribute('aria-label',fill(words.show,{name:PRODUCTS[mod(i+t.side)].name.toLowerCase()})));
  if(!first&&!reduce) w.animate([{transform:`translate(${-50+(dir||1)*30}%,-50%)`,opacity:0},{transform:'translate(-50%,-50%)',opacity:1}],{duration:700,easing:'cubic-bezier(.16,1,.3,1)'});
}
/** pictures turned up after the page had stopped waiting: draw the ring again */
export const redress = () => orbs.forEach((o,i)=>dressOrb(i,true));
/** coming back from a story */
export function reset(id,returning){
  trail.innerHTML=''; const i=PRODUCTS.findIndex(p=>p.id===id);
  pos=aim=i; front=-1; idle=2.4; grab=null;
  if(returning){ setFront(i,1); cta.focus({preventScroll:true}); }
}

/* a version: the front product in a random colour, design and finish */
function version(){
  const p=PRODUCTS[front], colours=COLOURS.map(v=>v.bg).filter(c=>c!==COLOURS[p.startColour].bg).concat(CROWD.slice(1).map(v=>v.jar));
  return view(p,look(p,false,pick(colours)),1.2);
}
function spawn(x,y,dx,dy,mine){
  if(reduce||front<0||trail.childElementCount>44) return;
  const small=home.clientWidth<NARROW, s=(small?46:68)+rnd(small?34:58), r=rnd(50)-25;
  const node=document.createElement('div'); node.className='v'; node.appendChild(version());
  node.style.width=s+'px'; node.style.height=s*1.2+'px'; trail.appendChild(node);
  const at=(px,py,k,a)=>`translate(${px-s/2}px,${py-s*.6}px) scale(${k}) rotate(${a}deg)`;
  node.animate([
    {transform:at(x,y,.2,r*2),opacity:0},
    {transform:at(x+dx*.55,y+dy*.55,1,r),opacity:1,offset:.22},
    {transform:at(x+dx*.9,y+dy*.9,1,r*.5),opacity:1,offset:.7},
    {transform:at(x+dx,y+dy+70,.6,-r*.5),opacity:0}],
    {duration:1600,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'}).finished.then(()=>node.remove(),()=>{});
  if(mine){ made++; $('#made').textContent=String(made).padStart(3,'0'); }
}
function burst(x,y,n,mine){
  const reach=Math.min(home.clientWidth,home.clientHeight);
  for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+Math.random()*.5, d=reach*(.16+Math.random()*.26); spawn(x,y,Math.cos(a)*d*1.25,Math.sin(a)*d*.8,mine); }
}

export function frame(now,dt){
  const W0=home.clientWidth, H0=home.clientHeight, side=sideways(), small=W0<NARROW&&!side, sec=now/1000;
  const mid=W0*(side?.7:.5);                             // sideways, the words have the left of the screen
  pos=reduce?aim:lerp(pos,aim,1-Math.pow(grab&&dragged?.00001:.004,dt));
  const near=mod(Math.round(pos));
  if(near!==front) setFront(near,Math.sign(aim-pos)||1);
  const oh=side?Math.min(H0*.66,W0*.3):Math.min(H0*(small?.41:.55), W0*(small?.9:.62)), ow=oh*200/240;
  // the two waiting products sit low enough that they and their names clear the giant word, and stay on screen
  const far=oh*.36, above=Math.max(...PRODUCTS.map(p=>.5-p.box[1]/240))*far, below=Math.max(...PRODUCTS.map(p=>(p.box[1]+p.box[3])/240-.5))*far;
  const back=side?H0*.8:clamp(wordLow+above+(small?20:26), H0*.72, H0-below-8);
  // and sideways between the buttons and the corner text: further out on a phone held sideways, further in on a short wide window
  const spread=side?.22:small?.47:H0<500?.41:H0<700&&W0>1100?.345:.385;
  orbs.forEach((o,i)=>{
    const a=(i-pos)*Math.PI*2/N, d=clamp((Math.cos(a)+.5)/1.5), k=Math.pow(d,1.5);
    const x=mid+Math.sin(a)*W0*spread;
    const rest=lerp(back,H0*(side?.57:small?.565:.575),k),bob=(reduce?0:Math.sin(sec*1.3+i*2.1)*9)+(i===front?pointer.y*9:0), y=rest+bob;
    const tilt=Math.sin(a)*11+(reduce?0:Math.sin(sec*.8+i)*2.5)+(i===front?pointer.x*5:0);
    o.style.height=oh+'px'; o.style.width=ow+'px';
    o.style.transform=`translate(${x-ow/2}px,${y-oh/2}px) scale(${lerp(.36,1,k)}) rotate(${tilt}deg)`;
    o.style.zIndex=2+Math.round(d*10);                     // thrown versions sit at 1, so always behind
    const blur=`blur(${Math.round((1-k)*5)/2}px)`; if(o.style.filter!==blur) o.style.filter=blur;
    floors[i].style.zIndex=o.style.zIndex;                 // just before its product, so just behind it
    shadow.under(floors[i],PRODUCTS[i],{x,y:rest,height:oh*lerp(.36,1,k),rise:-bob,o:lerp(.6,1,k)});
    // its name sits on top of it, centred on what shows of it, tips with it, and fades as it comes to the front
    const [left,top,wide]=PRODUCTS[i].box, size=lerp(.36,1,k), turn=tilt*Math.PI/180;
    const dx=(left+wide/2-100)/200*ow*size, dy=(top/240-.5)*oh*size-(side?9:small?12:17);
    names[i].style.transform=`translate(${x+dx*Math.cos(turn)-dy*Math.sin(turn)}px,${y+dx*Math.sin(turn)+dy*Math.cos(turn)}px) translate(-50%,-50%) rotate(${tilt}deg)`;
    names[i].style.opacity=clamp(1-k*2.5);
    names[i].style.zIndex=o.style.zIndex;
  });
  // the arrows stand a little off the front product; on wide screens low enough to clear the giant word
  const size=turns[0].node.offsetWidth, edge=PRODUCTS[front].box[2]/200*ow/2+(side?24:small?28:43);
  reach=reach?lerp(reach,edge,1-Math.pow(.001,dt)):edge;
  turns.forEach(t=>{ const x=clamp(mid+t.side*reach,(small?16:20),W0-(small?16:20));
    t.node.style.transform=`translate(${x-size/2}px,${H0*(side?.74:small?.54:H0>W0?.575:.69)-size/2}px)`; });
  if(reduce||busy||front<0) return;
  flip+=dt; idle+=dt;
  if(flip>1.3){ flip=0; dressOrb(front); orbs[front].firstChild.animate([{transform:'scale(.9)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.2,1.8,.4,1)'}); }
  if(idle>3.2&&!grab){ idle=-1.6; burst(mid,H0*.56,9,false); }
}

/* open a story: the product flies to its place on the next screen */
function enter(i){
  if(busy) return;
  const p=PRODUCTS[i], k=p.startColour;
  if(reduce){ doors.open(p.id,k); return; }
  busy=true; grab=null; trail.innerHTML='';
  dressOrb(i,true);
  const a=orbs[i].querySelector('canvas').getBoundingClientRect(), W0=innerWidth, H0=$('#stage').clientHeight||innerHeight;
  const cover=$('#cover'), fly=document.createElement('div'); fly.id='fly';
  fly.appendChild(view(p,{c:COLOURS[k].jar,g:'',a:p.designs[0].id},4));
  Object.assign(fly.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});
  document.body.appendChild(fly); orbs[i].style.visibility='hidden';
  cover.style.background=COLOURS[k].bg;
  const shade=cover.animate([{clipPath:'inset(0)',opacity:0},{clipPath:'inset(0)',opacity:1}],{duration:420,fill:'forwards'});
  const to=doors.landing(W0,H0), th=to.h*H0, tw=th*200/240;
  const move=fly.animate([{transform:'none'},{transform:`translate(${to.x*W0-tw/2-a.left}px,${to.y*H0-th/2-a.top}px) scale(${th/a.height})`}],{duration:680,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'});
  Promise.all([shade.finished,move.finished]).then(()=>{
    doors.open(p.id,k);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const out=cover.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});
      fly.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'});
      out.finished.then(()=>{ shade.cancel(); out.cancel(); fly.remove(); orbs[i].style.visibility=''; busy=false; });
    }));
  });
}

/* "*accent*" and \n in the headline, one rising piece per word */
function headline(text){
  let n=0;
  return text.split('\n').map(line=>line.match(/\*[^*]+\*|[^ *]+/g).map(word=>{
    const delay=n?` style="animation-delay:${(n*.07).toFixed(2)}s"`:''; n++;
    return word[0]==='*'?`<em class="serif rise"${delay}>${word.slice(1,-1)}</em>`:`<span class="rise"${delay}>${word}</span>`;
  }).join(' ')).join(' <br>');
}

/** put the front page's words on screen (before any picture has arrived) */
export function render(){
  ensureStyle(new URL('front.css', import.meta.url).href);
  home=$('#home');
  home.innerHTML=`<div id="drift" aria-hidden="true"></div><div id="hglow" aria-hidden="true"></div>
    <div class="top"><b role="img" aria-label="${words.logo}">${MARK}</b><div class="right"><p class="cap tally"><strong id="made">000</strong> ${words.counter}</p><button id="greet" class="cap">${words.hello}</button></div></div>
    <div class="head1">
      <h1>${headline(words.headline)}</h1>
      <p>${words.intro}</p>
    </div>
    <div class="giant" id="hword" aria-hidden="true">${PRODUCTS[0].name}</div>
    <div id="ring"></div>
    <div id="trail" aria-hidden="true"></div>
    <ol class="steps cap">${words.steps.map(t=>`<li>${t}</li>`).join('')}</ol>
    <p class="hint cap"><span class="mouse">${rich(words.hintMouse)}</span><span class="touch">${words.hintTouch}</span></p>
    <div id="dock"><div id="tabs" role="group" aria-label="${words.tabs}"></div><button id="enter"></button></div>`;
  copyright(home);
  ring=$('#ring'); trail=$('#trail'); cta=$('#enter');
  el('div',{id:'cover','aria-hidden':'true'},'',document.body);
}

/** build the ring once the first pictures are in.
    open(productId, colourIndex) shows a story; landing(W,H) says where its product will sit;
    busyElsewhere() is true while something else (the pop-up) has the keyboard. */
export function init(actions){
  doors=actions;
  orbs=PRODUCTS.map(p=>{ const b=el('button',{class:'orb','data-id':p.id},`<span class="art"></span><svg class="hit" viewBox="0 0 200 240" aria-hidden="true"><path d="${p.outline}"/></svg>`,ring); return b; });
  floors=orbs.map(o=>shadow.create(ring,o));
  names=PRODUCTS.map(p=>el('span',{class:'peer','aria-hidden':'true'},p.name,ring));
  turns=[-1,1].map(side=>{ const node=el('button',{class:'turn '+(side<0?'prev':'next')},ARROW,home);
    node.onclick=e=>{ if(dragged&&e.detail) return; aim=Math.round(aim)+side; idle=0; };
    return {side,node}; });
  PRODUCTS.forEach((p,i)=>{
    dressOrb(i,true);
    orbs[i].onclick=e=>{ if(dragged&&e.detail) return; idle=0; if(i===front) enter(i); else turnTo(i); };
    const t=document.createElement('button'); t.textContent=p.name; t.onclick=()=>turnTo(i); $('#tabs').appendChild(t);
  });
  cta.onclick=()=>enter(Math.max(front,0));

  home.addEventListener('pointerdown',e=>{ if(busy) return; grab={x:e.clientX,y:e.clientY,pos:aim,at:Math.round(aim)}; dragged=false; last={x:e.clientX,y:e.clientY}; idle=0; });
  home.addEventListener('pointermove',e=>{
    if(busy) return; idle=0;
    const W0=home.clientWidth, H0=home.clientHeight, x=e.clientX, y=e.clientY;
    if(e.pointerType!=='touch'){ pointer.x=x/W0*2-1; pointer.y=y/H0*2-1; }
    if(grab){
      if(!dragged&&Math.hypot(x-grab.x,y-grab.y)>8){ dragged=true; try{ home.setPointerCapture(e.pointerId); }catch(_){} }
      if(dragged) aim=grab.pos-(x-grab.x)/(W0*.45);
    }
    if(!last) last={x,y};
    const gx=x-last.x, gy=y-last.y;
    if(Math.hypot(gx,gy)>(W0<NARROW?54:76)){ spawn(x,y,gx*.7+rnd(70)-35,gy*.7-30-rnd(60),true); last={x,y}; }
  });
  home.addEventListener('pointerup',e=>{
    if(!grab) return;
    if(dragged){
      const dx=e.clientX-grab.x; let t=Math.round(aim);
      if(t===grab.at&&Math.abs(dx)>40) t-=Math.sign(dx);
      aim=t;
    } else if(!e.target.closest('button')) burst(e.clientX,e.clientY,10,true);
    grab=null;
  });
  home.addEventListener('pointercancel',()=>{ grab=null; aim=Math.round(aim); });
  home.addEventListener('pointerleave',()=>{ last=null; });
  addEventListener('keydown',e=>{ if(doors.busyElsewhere()||mode()!=='home'||busy) return; if(e.key==='ArrowRight'){ aim=Math.round(aim)+1; idle=0; } if(e.key==='ArrowLeft'){ aim=Math.round(aim)-1; idle=0; } });

  // the faint outlines drifting behind everything
  const tile=`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 420 420" fill="none" stroke="#ffffff" stroke-width="2.5">`+
    [[30,30],[240,130],[90,260]].map(([x,y],i)=>`<path transform="translate(${x} ${y}) scale(.55)" d="${PRODUCTS[i%N].outline}"/>`).join('')+'</svg>';
  $('#drift').style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(tile)}")`;
}
