// The objects floating around the big product, at three depths. Which pictures: the product's `floating` list.
import {el, ease, clamp, reduce, pointer, ensureStyle, NARROW, sideways} from '../../core/dom.js';
import {fetchImage, src} from '../../core/assets.js';
import {shape} from '../../core/placeholder.js';
import * as shadow from '../shadow/shadow.js';

/* x,y = share of screen; z = size; d = depth (front, mid, back; "side" ones are dropped on phones);
   k = which of the product's four objects; r = tilt; t = where on phones; s = where on a phone held sideways */
export const PLACES=[
  {x:.2,y:.68,z:22,d:'mid',k:0,r:-14,t:[.15,.73],s:[.47,.32]},
  {x:.8,y:.7,z:23,d:'mid',k:1,r:10,t:[.85,.17],s:[.85,.64]},
  {x:.76,y:.2,z:15,d:'mid side',k:2,r:22},
  {x:.22,y:.17,z:14,d:'back side',k:3,r:8},
  {x:.03,y:.64,z:24,d:'front side',k:3,r:-20},
  {x:1,y:.32,z:24,d:'front side',k:0,r:24},
  {x:.66,y:.12,z:8,d:'back side',k:1,r:-12}];

export function create(holder){
  ensureStyle(new URL('objects.css', import.meta.url).href);
  const pieces=PLACES.map(p=>el('div',{class:'piece '+p.d},'',holder));
  const floors=pieces.map((piece,k)=>shadow.create(holder,piece,PLACES[k].d));
  return {
    dress(product,fileURL){
      pieces.forEach((piece,k)=>{
        const im=new Image(), url=fileURL(product,product.floating[PLACES[k].k%product.floating.length]); im.alt='';
        im.onerror=()=>{ im.onerror=null; fetchImage(url).then(got=>{ im.src=got.src; },()=>{ if(im.parentNode===piece) piece.innerHTML=shape(PLACES[k].k); }); };
        im.src=src(url); piece.replaceChildren(im); });
    },
    /** away = how many scenes the page has moved past them */
    frame(sec,away,{W,H,spin}){
      const m=Math.min(W,H), side=sideways(), tall=W<NARROW&&!side, leave=ease(clamp(away*1.4)), gone=away>.9;
      pieces.forEach((piece,k)=>{
        const p=PLACES[k], sz=p.z*m/100*(tall?1.15:1), depth=p.d.startsWith('front')?2.2:p.d.startsWith('back')?.5:1;
        const [px,py]=side?(p.s||[p.x,p.y]):tall?(p.t||[p.x,p.y<.5?p.y*.6+.06:p.y*.55+.3]):[p.x,p.y];
        const fx=(px-.5), x=px*W+pointer.x*18*depth+fx*leave*W*.9+spin*W*.18*depth;
        const bob=pointer.y*14*depth+(reduce?0:Math.sin(sec*.9+k*1.7)*9*depth)-leave*H*.18*depth, y=py*H+bob;
        piece.style.width=piece.style.height=sz+'px';
        piece.style.transform=`translate3d(${x-sz/2}px,${y-sz/2}px,0) rotate(${p.r+leave*40*(fx<0?-1:1)+(reduce?0:Math.sin(sec*.5+k)*4)}deg)`;
        piece.style.visibility=floors[k].style.visibility=gone?'hidden':'visible';
        if(gone) return;
        const seen=(p.d.startsWith('back')?.7:1)*(1-leave);
        piece.style.opacity=seen;
        const im=piece.firstChild, wide=im?.naturalWidth?im.naturalWidth/im.naturalHeight:1;   // the picture inside its square
        const w=sz*Math.min(1,wide), h=sz*Math.min(1,1/wide);
        shadow.cast(floors[k],{x,bottom:py*H+h/2,w,h,rise:-bob,o:seen});
      });
    },
  };
}
