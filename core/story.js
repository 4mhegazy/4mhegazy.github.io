// The product story engine. It turns scrolling into a position (0 = first scene, 1 = second ...),
// wipes the scenes in, moves the one product between them and passes colour and design changes on.
// It knows no scene by name: everything comes from the list in config.js.
//
// A scene is an object:
//   id        used for its element (#scene-<id>)
//   styles    address of its stylesheet
//   header    colour of the header while it shows: 'product' (the colourway's), or any CSS colour
//   arrive, leave   how much scroll (in scenes) it keeps for itself before and after its middle
//   hidesProduct    true: the travelling product is hidden while the scene holds
//   pictures  addresses fetched ahead of time
//   create(ctx)     builds it inside ctx.section and returns any of these hooks:
//       position(size) -> {x, y, h, r}   where the product sits: centre, height (shares of the screen), tilt
//       showProduct(p)   a product was opened          paint()      the look changed
//       refresh()        more pictures arrived         measure(size)  the screen changed size
//       frame(t)         every animation frame: t = {s, local, sec, dt}
//       colourStart(v) -> ms   a colour change begins; return how long to hold the old colour
//       colourSettled()        the new colour is now in place
//       colour(v, dir, n)      the colourway is now n
import {$, $$, el, clamp, lerp, fill, reduce, mode, pointer, ensureStyle, NARROW, sideways, WORDS} from './dom.js';
import {S} from './state.js';
import {has, need, view, fileURL, designsReady, finishesReady} from './painter.js';
import {fetchImage, src} from './assets.js';
import {SCENES, SCROLL_PER_SCENE, HOLD_AT_SCENE, SPECS_ON} from '../config.js';
import {COLOURS, CROWD} from '../colours.js';
import * as product from '../parts/product-view/view.js';
import * as header from '../parts/header/header.js';
import * as notes from '../parts/design-notes/notes.js';

const stage=$('#stage'), track=$('#track');
const last=SCENES.length-1;
// scroll, in % of screen height: SCROLL_PER_SCENE moves on one scene, then a middle scene stays put for HOLD_AT_SCENE
const STRIDE=SCROLL_PER_SCENE+HOLD_AT_SCENE, LENGTH=last*SCROLL_PER_SCENE+Math.max(0,last-1)*HOLD_AT_SCENE;
let scenes=[], ticks=[], positions=[], colourTimer, onScreen=-1;

// how a scene's change follows the scroll: moving from the first pixel, a little faster through the middle
const glide = t => t*(.5+t*(1.5-t));

const each = (hook,...args) => scenes.map(x=>x.hooks[hook]?.(...args));
/* what scenes are told about the screen: narrow = an upright phone, side = a phone held sideways */
const shape = (W,H) => ({W, H, side:sideways(), narrow:W<NARROW&&!sideways()});
const size = () => shape(S.W,S.H);

export function paint(){ product.draw(S, paint); each('paint'); }

export function select(k,dir){
  const n=COLOURS.length, next=((k%n)+n)%n; if(next===S.index&&dir===0) return;
  const v=COLOURS[next], root=document.documentElement.style;
  clearTimeout(colourTimer);
  const hold=Math.max(0,...each('colourStart',v).map(ms=>ms||0));
  colourTimer=setTimeout(()=>{ root.setProperty('--v',v.bg); root.setProperty('--vfg',v.fg); each('colourSettled'); },reduce?0:hold);
  setTimeout(()=>{ root.setProperty('--vfg',v.fg); },reduce?0:250);
  S.index=next; S.spin=reduce?0:(dir||1)*.45; S.look.c=v.jar;
  each('colour',v,dir,next);
  paint();
}

let through=0;                                  // how far down the story the visitor is, 0 to 1
function read(){
  if(!last) return;
  through=clamp(scrollY/(track.offsetHeight-S.H));
  const u=through*LENGTH;
  const i=Math.min(last-1,Math.floor(u/STRIDE));
  const next=i+clamp((u-i*STRIDE)/SCROLL_PER_SCENE);
  if(!reduce) S.travel+=Math.abs(next-S.goal);
  S.goal=next;
}
export function measure(){
  S.W=stage.clientWidth; S.H=stage.clientHeight;
  each('measure',size());
  positions=scenes.map(x=>({x:.5,y:.5,h:.4,r:0,o:1,...x.hooks.position?.(size())}));
  read();
}
/** where the product will be when a story opens, for the front page's flight */
export function landing(W,H){
  return {x:.5,y:.5,h:.4,...scenes[0]?.hooks.position?.(shape(W,H))};
}

/** open a product: every scene is rebuilt for it */
export function show(p,k){
  S.product=p; S.index=k; S.spin=0; S.look={c:COLOURS[k].jar, g:'', a:p.designs[0].id};
  const root=document.documentElement.style, v=COLOURS[k];
  root.setProperty('--v',v.bg); root.setProperty('--vfg',v.fg);
  product.show(p);
  each('showProduct',p); notes.show(p,SCENES);
  onScreen=-1;
  paint();
  scrollTo(0,0); measure(); S.s=S.goal=0;
}
export const leave = () => notes.off();
/** more pictures have arrived */
export function refresh(){ if(mode()==='product'&&S.product){ each('refresh'); paint(); } }
export const pictures = () => SCENES.flatMap(def=>def.pictures||[]);

/** build the scenes. actions: {goHome, openContact, contactOpen} */
export function init(actions){
  track.style.height=(100+LENGTH)+'vh';
  const holder=el('div',{id:'scenes'},'',stage);
  const overlay=(tag,attrs,inside)=>el(tag,attrs,inside,stage);      // things that float above all scenes
  scenes=SCENES.map((def,i)=>{
    if(def.styles) ensureStyle(def.styles);
    const section=el('section',{id:'scene-'+def.id, class:i?'scene':'scene first', tabindex:'-1'},'',holder);
    section.style.zIndex=i+1;
    const hooks=def.create({
      section, overlay, state:S, index:i, size, select, paint, ...actions,
      colours:COLOURS, crowd:CROWD,
      painter:{view, has, need, fileURL, fetchImage, src, designsReady, finishesReady},
      isHere:(within)=>Math.abs(S.s-i)<within,
    })||{};
    return {def, section, hooks, i};
  });
  product.create(stage);
  header.create(stage);
  notes.create(stage);
  const dots=overlay('nav',{id:'ticks','aria-label':WORDS.story.dots});
  const go=n=>scrollTo({top:(track.offsetHeight-S.H)*(n<=0?0:n>=last?1:(n*STRIDE-HOLD_AT_SCENE/2)/LENGTH),behavior:reduce?'auto':'smooth'});
  ticks=SCENES.map((_,n)=>{ const b=el('button',{'aria-label':fill(WORDS.story.dot,{n:n+1})},'',dots);
    // from the keyboard (detail 0), focus follows into the scene so Tab carries on there
    b.onclick=e=>{ go(n); if(!e.detail){ scenes[n].section.inert=false; scenes[n].section.focus({preventScroll:true}); } }; return b; });

  stage.addEventListener('pointermove',e=>{ if(reduce||e.pointerType==='touch') return; pointer.x=e.clientX/S.W*2-1; pointer.y=e.clientY/S.H*2-1; });
  addEventListener('scroll',read,{passive:true});
  addEventListener('resize',()=>{
    if(!S.product) return;
    // turning the phone changes every scene's length, so keep the visitor at the same point of the story
    // (a change of height alone is the browser hiding its bars, and is left to the scroll)
    const turned=stage.clientWidth!==S.W;
    if(turned) scrollTo({top:through*(track.offsetHeight-stage.clientHeight),behavior:'instant'});
    measure();
    if(turned) S.s=S.goal;
  });
}

export function frame(now,dt){
  if(!S.product) return;
  S.s=reduce?Math.round(S.goal):lerp(S.s,S.goal,1-Math.pow(.0005,dt));
  S.spin=lerp(S.spin,0,1-Math.pow(.002,dt));
  const {W,H,s}=S, sec=now/1000;

  // the travelling product: from each scene's place to the next one's
  const i=last?Math.floor(Math.min(s,last-.001)):0, j=Math.min(i+1,last);
  const from=i+(SCENES[i].leave||0), to=j-(SCENES[j].arrive||0);
  const t=to>from?glide(clamp((s-from)/(to-from))):(s>=j-.5?1:0), a=positions[i], b=positions[j];
  let still=1, hidden=false;
  SCENES.forEach((def,n)=>{ if(!def.hidesProduct) return;
    still*=clamp((Math.abs(s-n)-(Math.max(def.arrive||0,def.leave||0)+.02))/.3);
    if(s>=n-(def.arrive||0)&&s<=n+(def.leave||0)) hidden=true; });
  const bob=reduce?0:Math.sin(sec*1.3)*H*.01*still;
  product.move({x:lerp(a.x,b.x,t)*W, y:lerp(a.y,b.y,t)*H, bob, h:lerp(a.h,b.h,t)*H, r:lerp(a.r,b.r,t), o:hidden?0:lerp(a.o,b.o,t)}, S);

  // each scene wipes up over the one before
  for(let n=1;n<=last;n++){ const q=glide(clamp(s-(n-1))); scenes[n].section.style.clipPath=`inset(${(1-q)*100}% 0 0 0 round ${(1-q)*56}px)`; }
  for(const x of scenes) x.hooks.frame?.({s, local:s-x.i, sec, dt, now});

  const tone=SCENES[Math.floor(clamp(s+.08,0,last))].header;
  document.documentElement.style.setProperty('--chrome',tone==='product'?COLOURS[S.index].fg:tone);
  const current=Math.round(s);
  // only the scene on screen can be tabbed into or read out
  if(current!==onScreen){ onScreen=current; scenes.forEach((x,n)=>{ x.section.inert=n!==current && !x.section.contains(document.activeElement); }); }
  if(SPECS_ON) notes.frame(current);
  ticks.forEach((b,n)=>b.setAttribute('aria-current',n===current));
}
