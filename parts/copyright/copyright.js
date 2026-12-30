// The copyright line. The year is read from the visitor's clock each time the page opens, so it moves on by itself.
import {el, fill, ensureStyle, WORDS} from '../../core/dom.js';

export function copyright(parent){
  ensureStyle(new URL('copyright.css', import.meta.url).href);
  const line=el('p',{class:'legal'},'',parent);
  line.textContent=fill(WORDS.legal,{year:new Date().getFullYear()});
  return line;
}
