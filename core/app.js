// Start here. Puts the words up, loads the first pictures, and switches between the front page and a story
// (the address ends #candle, #shirt ... for a story).
import {$, mode, reduce} from './dom.js';
import {S} from './state.js';
import {loadCore, loadRest} from './painter.js';
import {onLate} from './assets.js';
import * as story from './story.js';
import {PRODUCTS} from '../config.js';
import * as front from '../front/front.js';
import * as contact from '../parts/contact/contact.js';

const product = id => PRODUCTS.find(p => p.id===id);
const push = h => { try{ history.pushState(null,'','#'+h); }catch(e){} };

function showProduct(id,k){
  document.body.dataset.mode='product';
  const p=product(id); story.show(p,k??p.startColour);
}
function showHome(){
  const returning=mode()==='product'; document.body.dataset.mode='home';
  story.leave(); scrollTo(0,0); front.reset(S.product?.id||PRODUCTS[0].id,returning);
}
function route(){
  const id=location.hash.slice(1);
  if(product(id)){ if(mode()!=='product'||S.product?.id!==id) showProduct(id); }
  else if(mode()!=='home') showHome();
}
const goHome = () => { push('home'); showHome(); };

contact.create();
front.render();                                   // words first, pictures after
$('#greet').onclick=contact.open;                 // works even before the pictures are in
await loadCore(PRODUCTS);
story.init({goHome, openContact:contact.open, contactOpen:contact.isOpen});
front.init({open:(id,k)=>{ push(id); showProduct(id,k); }, goHome, busyElsewhere:contact.isOpen, landing:story.landing});
$('#back').onclick=$('#logo').onclick=goHome;
$('#jump').onclick=contact.open;
addEventListener('popstate',route); addEventListener('hashchange',route);
addEventListener('resize',()=>{ if(mode()==='home') front.fit(); });
route();
onLate(()=>{ front.redress(); story.refresh(); });
/* big words are sized to the screen, so size them again whenever a font arrives */
const resize = () => { if(S.product) story.measure(); front.fit(); };
document.fonts?.ready.then(resize);
document.fonts?.addEventListener?.('loadingdone',resize);

let t0=performance.now();
requestAnimationFrame(function frame(now){
  const dt=Math.min(50,now-t0)/1000; t0=now;
  (mode()==='home'?front:story).frame(now,dt);
  requestAnimationFrame(frame);
});

// everything else arrives once the page is already showing
loadRest(PRODUCTS,story.pictures()).then(story.refresh);
