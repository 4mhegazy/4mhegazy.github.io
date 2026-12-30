// The big product: swipe, arrows or dots to change colourway, with objects floating around it.
import {el, rich, fill, reduce, mode, WORDS} from '../../core/dom.js';
import * as objects from '../../parts/floating-objects/objects.js';

const words = WORDS.swipe;

export default {
  id: 'swipe',
  styles: new URL('scene.css', import.meta.url).href,
  header: 'product',

  create(ctx){
    const {section, state, colours, select, overlay} = ctx, N=colours.length;
    section.innerHTML=`<div id="wash"></div><div id="glow"></div>
      <div class="giant" id="word" aria-hidden="true"></div>
      <h1 class="head lead"></h1>
      <p class="cap count"><span id="ver">001</span> / &infin;<br>${words.count}</p>`;
    const [wash,word,lead,ver] = ['#wash','#word','.lead','#ver'].map(q=>section.querySelector(q));

    // controls that sit above the product
    const drag=overlay('div',{id:'drag','aria-hidden':'true'});
    const prev=overlay('button',{class:'arrow',id:'prev','aria-label':words.previous},'&#8592;');
    const next=overlay('button',{class:'arrow',id:'next','aria-label':words.next},'&#8594;');
    const rail=overlay('div',{id:'rail',role:'group','aria-label':words.colours});
    const floating=objects.create(overlay('div',{id:'pieces','aria-hidden':'true'}));
    const dots=colours.map((v,k)=>{ const b=el('button',{'aria-label':v.name,'aria-pressed':k===0},'',rail);
      b.style.setProperty('--k',v.bg); b.onclick=()=>select(k,k>state.index?1:-1); return b; });
    const controls=[drag,prev,next,rail];
    [prev,next].forEach(b=>b.style.setProperty('--n',N));

    prev.onclick=()=>select(state.index-1,-1);
    next.onclick=()=>select(state.index+1,1);
    addEventListener('keydown',e=>{ if(ctx.contactOpen()||mode()!=='product'||!ctx.isHere(.15)) return;
      if(e.key==='ArrowRight') select(state.index+1,1); if(e.key==='ArrowLeft') select(state.index-1,-1); });
    let down=null;
    drag.addEventListener('pointerdown',e=>{ down=e.clientX; drag.setPointerCapture(e.pointerId); });
    drag.addEventListener('pointerup',e=>{ if(down===null) return; const d=e.clientX-down; down=null; if(Math.abs(d)>40) select(state.index+(d<0?1:-1),d<0?1:-1); });
    drag.addEventListener('pointercancel',()=>down=null);

    /* the colourway's name, as big as the screen allows */
    function fitWord(){
      const {W,H,narrow,side}=ctx.size();
      word.style.fontSize='100px';
      word.style.fontSize=Math.min(100*W*(side?.5:.94)/word.offsetWidth, H*(side?.44:narrow?.24:.6))+'px';
    }
    function mark(n){
      word.textContent=colours[n].name; ver.textContent=String(n+1).padStart(3,'0');
      dots.forEach((b,k)=>b.setAttribute('aria-pressed',k===n));
    }

    return {
      position: ({narrow,side,H}) => side ? {x:.66,y:.5,h:.74,r:-4} : narrow ? {x:.5,y:.49,h:.46,r:-4} : {x:.5,y:H<720?.52:.555,h:H<720?.58:.64,r:-4},
      showProduct(p){
        mark(state.index);
        lead.innerHTML=rich(words.title,{noun:p.noun});
        section.setAttribute('aria-label',fill(words.label,{noun:p.noun}));
        floating.dress(p,ctx.painter.fileURL);
      },
      measure: fitWord,
      /* a wash of the new colour grows out from the middle */
      colourStart(v){
        wash.getAnimations().forEach(a=>a.cancel());
        if(!reduce){ wash.style.background=v.bg; wash.animate([{clipPath:'circle(0 at 50% 52%)'},{clipPath:'circle(120% at 50% 52%)'}],{duration:620,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'}); }
        return 630;
      },
      colourSettled: () => wash.getAnimations().forEach(a=>a.cancel()),
      colour(v,dir,n){
        mark(n); fitWord();
        if(!reduce) word.animate([{transform:`translate(${-50+(dir||1)*28}%,-50%)`,opacity:0},{transform:'translate(-50%,-50%)',opacity:1}],{duration:700,easing:'cubic-bezier(.16,1,.3,1)'});
      },
      frame({local,sec}){
        floating.frame(sec,Math.abs(local),state);
        const here=Math.abs(local)<.15;
        controls.forEach(c=>{ c.style.visibility=here?'visible':'hidden'; });
      },
    };
  },
};
