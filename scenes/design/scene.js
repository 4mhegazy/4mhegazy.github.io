// "Design it once": the colour, finish and design pickers beside a big view of the product.
import {el, canvas, rich, fill, WORDS} from '../../core/dom.js';
import {shape} from '../../core/placeholder.js';

const words = WORDS.design;

export default {
  id: 'design',
  styles: new URL('scene.css', import.meta.url).href,
  header: 'var(--ink)',

  create(ctx){
    const {section, state, colours, painter} = ctx;
    section.setAttribute('aria-label',words.label);
    section.innerHTML=`<div id="panel"><div class="giant" aria-hidden="true">${words.giant}</div><p class="cap"></p></div>
      <div id="controls">
        <h2>${rich(words.title)}</h2>
        <p class="sub">${words.sub}</p>
        <div class="group" data-k="c" role="group" aria-label="${words.colourGroup}"><span class="cap">${words.colour}</span></div>
        <div class="group" data-k="g" role="group"></div>
        <div class="group" data-k="a" role="group" aria-label="${words.artworkGroup}"></div>
      </div>`;
    const panel=section.querySelector('#panel'), note=panel.querySelector('.cap'), controls=section.querySelector('#controls');
    const group = k => section.querySelector(`.group[data-k="${k}"]`);
    const button=(cls,value,label)=>{ const b=el('button',{class:cls,'aria-label':label}); b.dataset.v=value; return b; };
    const heading=text=>el('span',{class:'cap'},text);

    colours.forEach((v,n)=>{ const b=button('sw',v.bg,v.name); b.style.setProperty('--k',v.bg); b.onclick=()=>ctx.select(n,n>state.index?1:-1); group('c').appendChild(b); });

    /* show the choice now; if its picture is missing, try for it again and redraw */
    function choose(p){ ctx.paint(); painter.need(p,state.look).then(()=>{ if(state.product===p) ctx.paint(); },()=>{}); }

    /* the finish and design pickers are redrawn for each product */
    function pickers(p){
      const label=p.finishLabel||words.finish, fin=group('g');
      fin.hidden=!p.finishes; fin.setAttribute('aria-label',label);
      fin.replaceChildren(heading(label));
      if(p.finishes) [{id:'',name:p.plainFinish},...p.finishes].forEach(f=>{
        const b=button('chip',f.id,fill(words.finishName,{name:f.name,what:label.toLowerCase()})); b.textContent=f.name;
        b.onclick=()=>{ state.look.g=f.id; choose(p); }; fin.appendChild(b); });
      const art=group('a');
      art.replaceChildren(heading(p.pickerName));
      p.designs.forEach(d=>{
        const c=canvas(96,96), b=button('thumb',d.id,fill(words.designName,{name:d.name})); b.title=d.name; b.appendChild(c);
        b.onclick=()=>{ state.look.a=d.id; choose(p); }; art.appendChild(b);
        painter.fetchImage(painter.fileURL(p,d.image)).then(im=>{ const x=c.getContext('2d'); x.fillStyle='#f4f0e8'; x.fillRect(0,0,96,96); x.drawImage(im,0,0,im.width,im.height,0,0,96,96); },
          ()=>{ b.innerHTML=shape(p.designs.indexOf(d)); });
      });
    }

    return {
      /* the product sits in the middle of the coloured panel, wherever the screen puts it */
      position({W,H,narrow}){
        panel.style.bottom=narrow?(section.clientHeight-controls.offsetTop+8)+'px':'';
        return {x:(panel.offsetLeft+panel.offsetWidth/2)/W, y:(panel.offsetTop+panel.offsetHeight*.54)/H,
                h:Math.min(panel.offsetHeight*.76,panel.offsetWidth*1.3)/H, r:0};
      },
      showProduct(p){ note.textContent=fill(words.note,{noun:p.noun}); pickers(p); },
      /* show which choices are on */
      paint(){
        section.querySelectorAll('.group').forEach(g=>g.querySelectorAll('button').forEach(b=>
          b.setAttribute('aria-pressed',b.dataset.v===(g.dataset.k==='g'?state.look.g:g.dataset.k==='a'?state.look.a:colours[state.index].bg))));
      },
      frame(){ panel.style.color=colours[state.index].fg; },
    };
  },
};
