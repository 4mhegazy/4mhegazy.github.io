// The say-hello pop-up. GitHub Pages has no server, so a mail relay sends the message.
import {$, el, fill, rich, ensureStyle, WORDS} from '../../core/dom.js';
import {CONTACT} from '../../config.js';

const words = WORDS.contact;
let say, form, done, stat, copies, send, from=null, pressed=null;
const behind=on=>['#home','#track'].forEach(q=>$(q).inert=on);   /* keyboard and screen readers stay in the pop-up */

export const isOpen = () => !!say && !say.hidden;
export function open(){ from=document.activeElement; form.hidden=false; done.hidden=true; stat.textContent=''; copies.hidden=true; document.documentElement.classList.add('locked'); behind(true); say.hidden=false; form.elements.name.focus({preventScroll:true}); }
function close(){ if(!isOpen()) return; say.hidden=true; behind(false); document.documentElement.classList.remove('locked'); from?.focus?.({preventScroll:true}); }

/* copying, with the older way for browsers that refuse the newer one */
async function copy(text){
  try{ await navigator.clipboard.writeText(text); return true; }catch(_){}
  const pad=el('textarea',{class:'hp',readonly:'',tabindex:'-1','aria-hidden':'true'},'',form);
  pad.value=text; pad.select();
  let ok=false; try{ ok=document.execCommand('copy'); }catch(_){}
  pad.remove(); return ok;
}
/* text() is read at the moment of the tap; if copying is refused, select() marks the words to copy by hand */
function copyButton(label,text,select){
  const b=el('button',{type:'button'},'',copies); b.textContent=label;
  let timer;
  b.onclick=async()=>{
    const ok=await copy(text());
    b.focus({preventScroll:true}); if(!ok) select();
    b.textContent=ok?words.copied:words.copyByHand;
    clearTimeout(timer); timer=setTimeout(()=>b.textContent=label,2500);
  };
}

async function submit(e){
  e.preventDefault();
  if(!form.reportValidity()) return;
  const d=Object.fromEntries(new FormData(form));
  const sent=()=>{ form.reset(); form.hidden=true; done.hidden=false; };
  if(d._honey){ sent(); return; }                               // a robot filled the hidden field
  send.disabled=true; send.textContent=words.sending; stat.textContent=''; copies.hidden=true;
  try{
    const r=await fetch(CONTACT.service,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},signal:AbortSignal.timeout?.(15000),
      body:JSON.stringify({access_key:CONTACT.key,name:d.name,email:d.email,message:d.message,subject:fill(words.subject,{name:d.name}),from_name:d.name})});
    const j=await r.json(); if(!r.ok||String(j.success)!=='true') throw Error(j.message);
    sent();
  }catch(err){
    const a=el('a',{},''); a.textContent=CONTACT.email;
    a.href='mailto:'+CONTACT.email+'?subject='+encodeURIComponent(fill(words.greeting,{name:d.name}))+'&body='+encodeURIComponent(d.message+'\n\n'+d.name+' <'+d.email+'>');
    stat.replaceChildren(words.failed,a,'.');
    copies.hidden=false; copies.scrollIntoView({block:'nearest'});
  }
  send.disabled=false; send.textContent=words.send;
}

export function create(){
  ensureStyle(new URL('contact.css', import.meta.url).href);
  say=el('div',{id:'say'},`<div class="card" role="dialog" aria-modal="true" aria-labelledby="say-title">
    <button type="button" class="x" aria-label="${words.close}">&#10005;</button>
    <form id="sayform">
      <h2 id="say-title">${rich(words.title)}</h2>
      <label>${words.name}<input name="name" required maxlength="80" autocomplete="name"></label>
      <label>${words.email}<input name="email" type="email" required maxlength="120" autocomplete="email"></label>
      <label>${words.message}<textarea name="message" required rows="4" maxlength="4000"></textarea></label>
      <input class="hp" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="send">${words.send}</button>
      <p class="stat" role="status"></p>
      <div class="copies" aria-live="polite" hidden></div>
    </form>
    <div class="done" hidden><h2>${rich(words.sent)}</h2><p>${words.reply}</p></div>
  </div>`,document.body);
  say.hidden=true;
  form=say.querySelector('form'); done=say.querySelector('.done'); stat=form.querySelector('.stat'); send=form.querySelector('.send');
  copies=form.querySelector('.copies');
  copyButton(words.copyEmail, ()=>CONTACT.email, ()=>getSelection().selectAllChildren(stat.querySelector('a')));
  copyButton(words.copyMessage, ()=>form.elements.message.value, ()=>form.elements.message.select());
  say.querySelector('.x').onclick=close;
  addEventListener('keydown',e=>{ if(e.key==='Escape') close(); });
  /* a tap on the dimmed backdrop closes; a text selection dragged outside does not */
  say.addEventListener('pointerdown',e=>pressed=e.target);
  say.addEventListener('click',e=>{ if(e.target===say&&pressed===say) close(); });
  send.addEventListener('click',submit);
}
