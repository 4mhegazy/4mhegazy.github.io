// The bar over a product story: the MH mark, back to the products, say hello.
import {el, ensureStyle, WORDS} from '../../core/dom.js';
import {MARK} from '../brand/mark.js';

const words = WORDS.header;

export function create(stage){
  ensureStyle(new URL('header.css', import.meta.url).href);
  el('header',{},`<button class="logo" id="logo" aria-label="${words.logo}">${MARK}</button><div class="r"><button id="back" class="cap">${words.home}</button><button id="specs" class="cap" aria-pressed="false" hidden>${words.specs}</button><button id="jump" class="cap">${words.hello}</button></div>`,stage);
}
