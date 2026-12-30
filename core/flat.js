// The painter's stand-by for a browser without the graphics card: the same artwork, placed by the
// product's recipe (`place`) in upright strips and shaded by the photograph. Plainer than the real
// thing (no folds or glass effects), but every product still shows its design.
import {canvas, rgb} from './dom.js';

const STRIPS=48, recoloured=new Map();

/** the artwork with its ground colour swapped, as the graphics card does it */
function ground(art,key,to){
  const id=art.src+to; if(recoloured.has(id)) return recoloured.get(id);
  const w=Math.min(512,art.width), c=canvas(w,w*art.height/art.width), g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(art,0,0,c.width,c.height);
  const img=g.getImageData(0,0,c.width,c.height), d=img.data, from=rgb(key).map(v=>v*255), add=rgb(to).map((v,i)=>v*255-from[i]);
  for(let i=0;i<d.length;i+=4){
    const far=Math.hypot(d[i]-from[0],d[i+1]-from[1],d[i+2]-from[2])/255, t=Math.min(1,Math.max(0,(far-.07)/.13)), k=1-t*t*(3-2*t);
    if(k) for(let n=0;n<3;n++) d[i+n]+=add[n]*k;
  }
  g.putImageData(img,0,0); recoloured.set(id,c); return c;
}
const layer = (w,h,draw) => { const c=canvas(w,h); draw(c.getContext('2d')); return c; };

/** base: the product photo without artwork (or with it, if `art` is null). tint: colour or null.
    print: {art, key, to, onGlass} or null. part: all, body, wrap (artwork on the shape), art (flat file). */
export function draw(g,p,S,{base,tint,print,part}){
  const W=g.canvas.width, H=g.canvas.height, [x,y,w,h]=p.box.map(v=>v*S);
  const art=print && (print.to && print.to!==print.key ? ground(print.art,print.key,print.to) : print.art);
  if(part==='art'){
    if(!art) return;
    let aw=194, ah=aw/p.artShape; if(ah>200){ ah=200; aw=ah*p.artShape; }
    g.drawImage(art,(100-aw/2)*S,(128-ah/2)*S,aw*S,ah*S); return;
  }
  const photo=c=>c.drawImage(base,x,y,w,h);
  if(part!=='wrap') g.drawImage(layer(W,H,c=>{ photo(c);
    if(tint){ c.globalCompositeOperation='multiply'; c.fillStyle=tint; c.fillRect(0,0,W,H); c.globalCompositeOperation='destination-in'; photo(c); } }),0,0);
  if(!art || part==='body' || !p.place) return;
  const [u0,u1]=p.span||[0,1];
  const placed=layer(W,H,c=>{
    for(let i=0;i<STRIPS;i++){
      const a=u0+(u1-u0)*i/STRIPS, b=u0+(u1-u0)*(i+1)/STRIPS, [xa]=p.place(a), [xb]=p.place(b), [,top,height]=p.place((a+b)/2);
      c.drawImage(art,a*art.width,0,(b-a)*art.width,art.height, x+xa*w,y+top*h,(xb-xa)*w+1,height*h);
    }
  });
  g.drawImage(layer(W,H,c=>{ c.drawImage(placed,0,0);
    if(!print.onGlass){ c.globalCompositeOperation='multiply'; photo(c); }
    c.globalCompositeOperation='destination-in'; c.drawImage(placed,0,0); photo(c); }),0,0);
}
