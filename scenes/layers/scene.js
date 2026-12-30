// The picture taken apart: light and scene, blank product, artwork, print.
import {el, rich, fill, clamp, ease, WORDS, sideways} from '../../core/dom.js';

const words = WORDS.layers, REACH=.4;            // the pieces are out for this much scroll either side of the middle
const BACKDROP = new URL('backdrop.webp', import.meta.url).href;

export default {
  id: 'layers',
  styles: new URL('scene.css', import.meta.url).href,
  header: 'var(--bone)',
  arrive: REACH, leave: REACH,
  hidesProduct: true,                            // the pieces stand in for the travelling product
  pictures: [BACKDROP],

  create(ctx){
    const {section, state, painter, overlay} = ctx;
    section.setAttribute('aria-label',words.label);
    section.innerHTML=`<h2><span class="h h1">${rich(words.first)}</span><span class="h h2"></span></h2>`;
    const second=section.querySelector('.h2');
    const stackEl=overlay('div',{id:'layers','aria-hidden':'true'}), tags=overlay('div',{id:'tags','aria-hidden':'true'});
    const layers=words.pieces.map(([name,sub],k)=>({
      box: el('div',{class:'layer'},'',stackEl),
      tag: el('div',{class:'cap tag'+(k?'':' ai')},`<span>${name}</span><br><b>${sub}</b>`,tags),
      name,
    }));
    let later;

    return {
      position: ({narrow}) => narrow ? {x:.34,y:.525,h:.18,r:0} : {x:.5,y:.44,h:.38,r:0},
      showProduct(p){
        second.innerHTML=rich(words.second,{noun:p.noun});
        layers.forEach(o=>{ o.tag.querySelector('span').textContent=fill(o.name,{print:p.printName}); });
      },
      paint(){
        const p=state.product, look={...state.look};
        if(!painter.has(p,look)) return;                  // painted again once the pictures arrive
        if(!layers[0].box.firstChild){
          layers[0].box.innerHTML=`<div class="set"><img alt=""></div>`;
          const set=layers[0].box.firstChild, light=set.firstChild;
          light.onerror=()=>painter.fetchImage(BACKDROP).then(got=>{ light.src=got.src; },()=>{ light.remove(); set.classList.add('missing'); });
          light.src=painter.src(BACKDROP);
        }
        clearTimeout(later);
        const paintParts=()=>['body','art','wrap'].forEach((part,k)=>layers[k+1].box.replaceChildren(painter.view(p,look,2.5,part)));
        const sheet=()=>layers[2].box.classList.toggle('paper',!!p.clearArt);
        layers[1].box.firstChild ? later=setTimeout(()=>{ paintParts(); sheet(); },400) : (paintParts(), sheet());   /* out of sight, so it can wait for the swipe to finish */
      },
      frame({local,sec}){
        const {W,H}=state, side=sideways();
        const on=local>=-REACH&&local<=REACH;
        const e=ease(clamp((local+REACH)/.4))*ease(clamp((REACH-local)/.4));
        stackEl.style.visibility=tags.style.visibility=on?'visible':'hidden';
        if(!on) return;
        const stack=!side&&(W<760||H>W), lh=H*(stack?.16:side?.36:.38), sc=lh/240;
        layers.forEach((o,k)=>{
          const off=k-1.5;
          const x=stack?W*.34:W*.5+off*e*W*.215;
          const y=stack?H*.525+off*e*H*.15:H*(side?.41:.44)-off*e*H*.03;
          o.box.style.transform=`translate3d(${x}px,${y+Math.sin(sec*1.2+k)*5*e}px,0) scale(${sc}) skewY(${-5*e}deg)`;
          o.tag.style.opacity=clamp((e-.6)*2.5);
          o.box.style.opacity=k===0?e:1;
          o.tag.style.left=(stack?W*.6:x)+'px'; o.tag.style.top=(stack?y:y+lh*.56)+'px';
        });
      },
    };
  },
};
