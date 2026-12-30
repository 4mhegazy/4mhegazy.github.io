// The soft shadow under a floating product. It lies flat on a floor just below where the product rests:
// it never tilts, and stays down when the product bobs. It follows sideways, and height only changes its
// size and darkness (higher: wider and fainter; lower: tighter and darker).
import {el, ensureStyle} from '../../core/dom.js';

const GAP=.07;                   // floor below the resting product, as a share of its height

export function create(parent,before=null,cls=''){
  ensureStyle(new URL('shadow.css',import.meta.url).href);
  const node=el('div',{class:'shadow '+cls,'aria-hidden':'true'});
  parent.insertBefore(node,before);
  return node;
}

/** x = middle; bottom = the thing's lowest point at rest; w, h = its visible size; rise = how far it is
    above its resting place just now (negative when below); o = how visible the thing is. All in pixels. */
export function cast(node,{x,bottom,w,h,rise=0,o=1}){
  if(!(w>0&&h>0)){ node.style.opacity=0; return; }
  const floor=bottom+h*GAP, up=Math.max(0,GAP+rise/h), spread=1+.55*up;
  node.style.transform=`translate3d(${x-100}px,${floor-14}px,0) scale(${w*spread/200},${w*.14*spread/28})`;
  node.style.opacity=Math.max(0,o)*.46/(1+2*up);
}

/** the same for a product drawn on its 200 x 240 stage: y = the stage's middle at rest, height = its height */
export function under(node,product,{x,y,height,rise=0,o=1}){
  const [,top,w,h]=product.box, k=height/240;
  cast(node,{x,bottom:y+((top+h)/240-.5)*height,w:w*k,h:h*k,rise,o});
}
