// An endless corridor whose walls are versions of the product.
import {el, rich, clamp, reduce, WORDS} from '../../core/dom.js';

const words = WORDS.walls, RINGS=9;

export default {
  id: 'walls',
  styles: new URL('scene.css', import.meta.url).href,
  header: 'var(--ink)',

  create(ctx){
    const {section, state, crowd, painter} = ctx;
    section.setAttribute('aria-label',words.label);
    section.innerHTML=`<svg id="lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M0 0L50 50L100 0M0 100L50 50L100 100M0 33L50 50L100 33M0 66L50 50L100 66M25 0L50 50L75 0M25 100L50 50L75 100M22 22H78V78H22ZM35 35H65V65H35ZM8 8H92V92H8Z"/></svg>
      <div id="tunnel" aria-hidden="true"></div>
      <div class="veil"></div>
      <p class="head small">${rich(words.small)}</p>
      <h2 class="big">${rich(words.big)}</h2>
      <p class="cap" id="tally"><b id="num">001</b>${words.tally}</p>`;
    const tunnel=section.querySelector('#tunnel'), num=section.querySelector('#num');

    const cells=[];
    for(let k=0;k<RINGS;k++) ['l','r','t','b'].forEach((side,j)=>[-1,1].forEach((u,m)=>{
      if((k+j+m)%5===0) return;
      const cell=el('i',{},'',tunnel); cell.style.setProperty('--k',crowd[(k*3+j*2+m)%crowd.length].bg);
      cells.push({cell,k,side,u});
    }));
    function dress(){
      const p=state.product, designs=painter.designsReady(p), finishes=painter.finishesReady(p);
      cells.forEach((c,n)=>c.cell.replaceChildren(painter.view(p,{c:crowd[(n*5+2)%crowd.length].jar, g:finishes[(n*3+1)%finishes.length], a:designs[(n*2+(n>>2))%designs.length].id},1.2)));
    }
    let drift=0;                                   // the corridor also creeps forward on its own

    return {
      position: ({narrow,side}) => side ? {x:.55,y:.48,h:.42,r:6} : narrow ? {x:.5,y:.46,h:.24,r:6} : {x:.53,y:.5,h:.32,r:6},
      showProduct: dress,
      refresh: dress,
      frame({local,dt}){
        num.textContent=String(1+Math.round(clamp((local+1-.55)/.9)*99)).padStart(3,'0');
        if(!(local>-.95&&local<1)) return;
        if(!reduce) drift+=dt*150;
        const phase=state.travel*900+drift, {W,H}=state;
        const D=Math.max(W,H)*.34, total=D*RINGS, hw=Math.max(W*.56,H*.5), hh=H*.56, size=Math.min(W,H)*.38;
        cells.forEach(c=>{
          const z=((c.k*D+phase)%total+total)%total-total+420;
          let x,y,r;
          if(c.side==='l'||c.side==='r'){ x=(c.side==='l'?-hw:hw); y=c.u*hh*.45; r=c.side==='l'?'rotateY(90deg)':'rotateY(-90deg)'; }
          else { y=(c.side==='t'?-hh:hh); x=c.u*hw*.45; r=c.side==='t'?'rotateX(-90deg)':'rotateX(90deg)'; }
          const s=c.cell.style;
          s.width=s.height=size+'px';
          s.margin=`${-size/2}px 0 0 ${-size/2}px`;
          s.transform=`translate3d(${x}px,${y}px,${z}px) ${r}`;
          s.opacity=clamp((z+total-420)/(total*.22));
        });
      },
    };
  },
};
