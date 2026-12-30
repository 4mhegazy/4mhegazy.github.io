// The one big product that travels between the scenes of a story.
import {el, reduce, ensureStyle} from '../../core/dom.js';
import {view, has, need} from '../../core/painter.js';
import * as shadow from '../shadow/shadow.js';

const BIG=matchMedia('(pointer:coarse)').matches?4:5;      // render size
let node, floor, item;

export function create(stage){
  ensureStyle(new URL('view.css', import.meta.url).href);
  floor=shadow.create(stage,null,'of-hero');
  node=el('div',{id:'hero','aria-hidden':'true'},'',stage);
}
export const show = p => { item=p; };
/** draw it as the state says; a new design wipes across */
export function draw(state,repaint){
  const p=state.product, look=state.look;
  if(!has(p,look)) return void need(p,look).then(()=>{ if(state.product===p&&has(p,state.look)) repaint(); },()=>{});
  const next=view(p,look,BIG), old=node.querySelector('canvas'), swapped=old&&node.dataset.id===p.id&&node.dataset.art!==look.a&&!reduce;
  node.dataset.id=p.id; node.dataset.art=look.a;
  if(!swapped) node.replaceChildren(next);
  else { node.replaceChildren(old,next); Object.assign(next.style,{position:'absolute',left:0,top:0});
    next.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:520,easing:'cubic-bezier(.7,0,.2,1)'}).finished.then(()=>{ next.style.position=''; old.remove(); },()=>{}); }
}
/** at = centre x, resting y and height in pixels, tilt, opacity, and how far it has bobbed just now */
export function move(at,state){
  const x=at.x+state.spin*state.W*.3, o=at.o*(1-Math.abs(state.spin)*.8);
  node.style.transform=`translate3d(${x}px,${at.y+at.bob}px,0) scale(${at.h/1200}) rotate(${at.r+state.spin*22}deg)`;
  node.style.opacity=o;
  shadow.under(floor,item,{x,y:at.y,height:at.h,rise:-at.bob,o});
}
