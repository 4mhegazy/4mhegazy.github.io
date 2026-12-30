// Small helpers shared by everything.
import {WORDS} from '../content.js';

export const $ = s => document.querySelector(s);
export const $$ = s => [...document.querySelectorAll(s)];
export const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
export const lerp = (a,b,t) => a+(b-a)*t;
export const ease = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
export const rnd = n => Math.floor(Math.random()*n);
export const pick = a => a[rnd(a.length)];
export const canvas = (w,h) => { const c=document.createElement('canvas'); c.width=Math.round(w); c.height=Math.round(h); return c; };
export const rgb = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const NARROW = 760;                                     // screens narrower than this get the phone layout
const SIDEWAYS = matchMedia('(max-height:500px) and (min-aspect-ratio:3/2)');
export const sideways = () => SIDEWAYS.matches;                // a phone held sideways; the stylesheets ask the same question
export const mode = () => document.body.dataset.mode;          // 'home' or 'product'
export const pointer = {x:0, y:0};                             // -1..1 across the screen

/** fill {placeholders} */
export const fill = (s,vars={}) => s.replace(/\{(\w+)\}/g,(m,k)=>vars[k]??m);
/** words from content.js as HTML: *accent*, \n, {placeholders} */
export const rich = (s,vars) => fill(s,vars).replace(/\*([^*]+)\*/g,'<em class="serif">$1</em>').replace(/\n/g,' <br>');

/** make an element: el('div', {id:'x', class:'y'}, '<b>inside</b>'), optionally appended to parent */
export function el(tag,attrs={},inside='',parent){
  const node=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
  if(inside) node.innerHTML=inside;
  parent?.appendChild(node);
  return node;
}

/** add a stylesheet unless the page already has it (tools/sync.py lists them in index.html so they arrive early) */
export function ensureStyle(url){
  if([...document.styleSheets].some(s=>s.href===url) || [...document.querySelectorAll('link[rel="stylesheet"]')].some(l=>l.href===url)) return;
  el('link',{rel:'stylesheet',href:url},'',document.head);
}
export {WORDS};
