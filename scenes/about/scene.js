// The person: name, photo and the two ways on.
import {WORDS} from '../../core/dom.js';
import {figure} from '../../core/placeholder.js';
import {copyright} from '../../parts/copyright/copyright.js';

const words = WORDS.about;
const PHOTO = new URL('portrait.webp', import.meta.url).href;

export default {
  id: 'about',
  styles: new URL('scene.css', import.meta.url).href,
  header: 'var(--bone)',
  pictures: [PHOTO],

  create(ctx){
    const {section} = ctx;
    section.setAttribute('aria-label',words.label);
    section.innerHTML=`<div class="giant n1" aria-hidden="true">${words.first}</div>
      <div id="portrait"><img id="me" alt="${words.photo}" width="1192" height="1155"></div>
      <div class="giant serif n2" aria-hidden="true">${words.last}</div>
      <h2 class="head lead">${words.title}</h2>
      <div class="contact"><button class="ghost" id="again">${words.again}</button><button class="cta" id="hello">${words.hello}</button></div>`;
    copyright(section);
    const photo=section.querySelector('#me'), frame=section.querySelector('#portrait');
    photo.onerror=()=>ctx.painter.fetchImage(PHOTO).then(got=>{ photo.src=got.src; },()=>{
      if(frame.classList.contains('missing')) return;
      frame.classList.add('missing'); frame.insertAdjacentHTML('beforeend',figure()); });
    photo.onload=()=>{ frame.classList.remove('missing'); frame.querySelector('.stand-in')?.remove(); };
    section.querySelector('#portrait').onclick=e=>e.currentTarget.classList.toggle('on');     // tap for colour
    section.querySelector('#again').onclick=ctx.goHome;
    section.querySelector('#hello').onclick=ctx.openContact;

    return {
      position: ({W,H,narrow,side}) => side ? {x:.89,y:.58,h:.32,r:-9} : narrow ? {x:.83,y:.6,h:.135,r:-9} : {x:H>W?.84:Math.min(.86,.5+.35*H/W), y:.66, h:H>W?.19:.3, r:-9},
      showProduct(){ photo.src=ctx.painter.src(PHOTO); },
    };
  },
};
