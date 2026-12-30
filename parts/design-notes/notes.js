// Design-notes overlay (a Specs button that shows a grid and a note per scene).
// Off by default: set SPECS_ON in config.js. The notes are each scene's `designNote` in content.js.
import {$, el, fill, ensureStyle, WORDS} from '../../core/dom.js';
import {SPECS_ON} from '../../config.js';

let notes=[], sheet;

export function create(stage){
  if(!SPECS_ON) return;
  ensureStyle(new URL('notes.css', import.meta.url).href);
  const grid=el('div',{id:'grid','aria-hidden':'true'},'<i></i>'.repeat(12),stage);
  sheet=el('div',{id:'spec'},'',stage);
  const button=$('#specs'); button.hidden=false;
  button.onclick=()=>{ const on=document.body.classList.toggle('specs'); button.setAttribute('aria-pressed',on); button.textContent=on?WORDS.header.hideSpecs:WORDS.header.specs; };
}
export function show(product,scenes){
  notes=scenes.map(def=>fill(WORDS[def.id]?.designNote||'',{noun:product.noun,print:product.printName.toLowerCase()}));
}
export function frame(scene){ if(sheet&&sheet.textContent!==notes[scene]) sheet.textContent=notes[scene]; }
export function off(){ if(!sheet) return; document.body.classList.remove('specs'); $('#specs').textContent=WORDS.header.specs; }
