// The mockup painter: blank photo + flat artwork -> a finished product, live, on the graphics card.
// It knows nothing about particular products: each brings its pictures and a `paint` shader (see products/recipes.js).
// Pictures come in two waves, so the first view does not wait for everything.
import {canvas, rgb} from './dom.js';
import {fetchImage, loaded, gone} from './assets.js';
import * as placeholder from './placeholder.js';
import * as flat from './flat.js';
import {COLOURS} from '../colours.js';

/* ---------- pictures ---------- */
export const fileURL = (p,file) => new URL(file, p.folder).href;
const got = (p,file) => loaded(fileURL(p,file));
const designOf = (p,id) => p.designs.find(d=>d.id===id) || p.designs[0];
const finishOf = (p,id) => (p.finishes||[]).find(f=>f.id===id);

const settled = (p,file) => !!got(p,file) || gone(fileURL(p,file));      // arrived, or given up on
const coreFiles = p => [...Object.values(p.images), p.designs[0].image];
const restFiles = p => [...p.designs.slice(1).map(d=>d.image), ...(p.finishes||[]).flatMap(f=>[f.blank,f.top]), ...p.floating];
const white = {};                                   // how bright the lit white material is, so a tint lands on its true colour
function measureWhite(im){
  const c=canvas(120,120*im.height/im.width), g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(im,0,0,c.width,c.height);
  const d=g.getImageData(0,0,c.width,c.height).data, ch=[[],[],[]];
  for(let i=0;i<d.length;i+=4) if(d[i+3]>250) for(let k=0;k<3;k++) ch[k].push(d[i+k]);
  return ch.map(a=>a.sort((x,y)=>x-y)[Math.floor(a.length*.92)]/255);
}
const whiteOf = p => white[p.id] ||= measureWhite(got(p,p.images.blank));
/** wave 1: what the first view needs. A picture that cannot be had does not hold the page up. */
export const loadCore = products => Promise.allSettled(
  products.flatMap(p=>coreFiles(p).map(f=>fetchImage(fileURL(p,f)))));
/** wave 2: everything else; a picture that fails is simply not offered */
export const loadRest = (products,more=[]) => Promise.allSettled(
  [...products.flatMap(p=>restFiles(p).map(f=>fileURL(p,f))), ...more].map(fetchImage));

/* what can be shown right now */
export const designsReady = p => { const r=p.designs.filter(d=>got(p,d.image)); return r.length?r:[p.designs[0]]; };
export const finishesReady = p => ['', ...(p.finishes||[]).filter(f=>got(p,f.blank)&&got(p,f.top)).map(f=>f.id)];
const filesFor = (p,look) => { const f=finishOf(p,look.g); return [designOf(p,look.a).image, ...(f?[f.blank,f.top]:[])]; };
/** true once there is nothing left to wait for: draw it, with placeholders where needed */
export const has = (p,look) => filesFor(p,look).every(f=>settled(p,f));
const complete = (p,look) => [...Object.values(p.images), ...filesFor(p,look)].every(f=>got(p,f));
export const need = (p,look) => Promise.all(filesFor(p,look).map(f=>fetchImage(fileURL(p,f))));

/* ---------- graphics ---------- */
const GLW=1000, GLH=1200;
const stageGL=canvas(GLW,GLH);
let gl=null, sharp=null, none=null;
const programs=new Map(), textures=new Map();
const MADE=new Map();   /* small renders are repeated all over the page, so each is drawn once */

const VERT=`attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`;
// shared by every product; each product's own `paint` goes between HEAD and MAIN
const HEAD=`precision highp float;
uniform sampler2D uPhoto,uTop,uArt,uMask;
uniform vec4 uBox; uniform float uS,uH,uAspect; uniform int uSwap,uMode,uBareTop; uniform vec3 uWhite,uTint,uKey,uNew;
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
/* light falling on the blank product, 1 = fully lit. A high bias reads a blurred copy, used to bend artwork into folds */
float soft(vec2 p){ vec4 c=texture2D(uPhoto,p,3.2); return lum(c.rgb/max(c.a,.001)/uWhite); }
vec2 slope(vec2 p){ return vec2(soft(p+vec2(.014,0.))-soft(p-vec2(.014,0.)), soft(p+vec2(0.,.014))-soft(p-vec2(0.,.014))); }
/* the artwork, with its ground colour swapped for this colourway */
vec4 art(vec2 uv){ vec4 a=texture2D(uArt,uv,-.6); vec3 c=a.rgb/max(a.a,.001);
  float w=1.-smoothstep(.07,.2,distance(c,uKey)); return vec4(clamp(c+(uNew-uKey)*w,0.,1.),a.a); }
`;
const MAIN=`
void main(){
  vec2 f=vec2(gl_FragCoord.x,uH-gl_FragCoord.y)/uS;
  if(uMode==3){ /* the flat print file on its own */
    vec2 size=vec2(194.,194./uAspect); if(size.y>200.) size=vec2(200.*uAspect,200.);
    vec2 uv=(f-vec2(100.,128.))/size+.5;
    if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){ gl_FragColor=vec4(0.); return; }
    vec4 a=art(uv); gl_FragColor=vec4(a.rgb*a.a,a.a); return; }
  vec2 p=(f-uBox.xy)/uBox.zw, one=vec2(1.)/(uBox.zw*uS);
  if(p.x<0.||p.x>1.||p.y<0.||p.y>1.){ gl_FragColor=vec4(0.); return; }
  vec4 ph=texture2D(uPhoto,p,-.4); if(ph.a<.004){ gl_FragColor=vec4(0.); return; }
  vec3 n=ph.rgb/ph.a/uWhite; float light=lum(n);
  vec3 body=clamp(min(n,vec3(1.06))*uTint,0.,1.), ink=vec3(0.); float cov=0.;
  paint(p,one,ph,light,body,ink,cov);
  if(uMode==1) cov=0.;
  float alpha=ph.a; vec3 col=mix(body,clamp(ink,0.,1.),cov);
  if(uBareTop==1&&uMode==1) alpha=texture2D(uTop,p,-.4).a;   /* the bare jar keeps its own see-through */
  if(uMode==2){ alpha*=cov; col=clamp(ink,0.,1.); }
  gl_FragColor=vec4(col*alpha,alpha);
}`;
const UNIFORMS=['uPhoto','uTop','uArt','uMask','uBox','uS','uH','uAspect','uSwap','uMode','uBareTop','uWhite','uTint','uKey','uNew'];

function program(p){
  if(programs.has(p.id)) return programs.get(p.id);
  const shader=(type,src)=>{ const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(p.id+': '+gl.getShaderInfoLog(s)); return s; };
  let made=null;
  try{
    const prog=gl.createProgram();
    gl.attachShader(prog,shader(gl.VERTEX_SHADER,VERT)); gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,HEAD+p.shader+MAIN));
    gl.bindAttribLocation(prog,0,'a'); gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(p.id+': '+gl.getProgramInfoLog(prog));
    const at={}; for(const n of UNIFORMS) at[n]=gl.getUniformLocation(prog,n);
    gl.useProgram(prog);
    ['uPhoto','uTop','uArt','uMask'].forEach((n,k)=>gl.uniform1i(at[n],k)); gl.uniform1f(at.uH,GLH);
    made={prog,at};
  }catch(e){ console.error(e); }
  programs.set(p.id,made); return made;
}
function texture(im){
  const c=canvas(im?1024:2,im?1024:2); if(im) c.getContext('2d').drawImage(im,0,0,1024,1024);
  const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c); gl.generateMipmap(gl.TEXTURE_2D);
  for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D,k,v);
  if(sharp) gl.texParameterf(gl.TEXTURE_2D,sharp.TEXTURE_MAX_ANISOTROPY_EXT,4);
  return t;
}
const textureFor = (p,file) => { const key=fileURL(p,file); if(!loaded(key)) return none;     // missing: see-through, and tried again next time
  if(!textures.has(key)) textures.set(key,texture(loaded(key))); return textures.get(key); };

function setup(){
  gl=stageGL.getContext('webgl',{premultipliedAlpha:true,antialias:false}); if(!gl) return;
  programs.clear(); textures.clear(); MADE.clear();
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  sharp=gl.getExtension('EXT_texture_filter_anisotropic');
  none=texture(null);
}
stageGL.addEventListener('webglcontextlost',e=>e.preventDefault());
stageGL.addEventListener('webglcontextrestored',setup);
setup();

/** A canvas of one version. look = {c: colour, g: finish id or '', a: design id}.
    part: all, body (blank product), wrap (bent artwork alone), art (flat file). */
export function view(p,look,S,part='all'){
  if(S>2.5 || !complete(p,look)) return render(p,look,S,part);     // only finished pictures are kept
  const key=[p.id,look.c,look.g,look.a,S,part].join();
  let made=MADE.get(key); if(!made){ made=render(p,look,S,part); MADE.set(key,made); if(MADE.size>120) MADE.delete(MADE.keys().next().value); }
  const c=canvas(made.width,made.height); c.getContext('2d').drawImage(made,0,0); return c;
}
function render(p,look,S,part){
  const w=200*S, h=240*S, out=canvas(w,h), g=out.getContext('2d');
  let k=COLOURS.findIndex(v=>v.jar===look.c); if(k<0) k=Math.max(0,COLOURS.findIndex(v=>v.bg===look.c));
  if(!got(p,p.images.blank)){ if(part==='all'||part==='body') placeholder.product(g,p,S,COLOURS[k].fg); return out; }
  let d=designOf(p,look.a); if(!got(p,d.image)) d=p.designs[0];
  let fin=finishOf(p,look.g); if(fin && !(got(p,fin.blank)&&got(p,fin.top))) fin=null;
  const asPhotographed = p.keepsPhotoColour && (fin || look.c===COLOURS[p.startColour].jar);
  const whole = Object.values(p.images).every(f=>got(p,f));       // the graphics card needs every picture of the product
  const P=whole&&gl&&program(p);
  if(!P){
    const bare = p.images.top && (fin?fin.top:got(p,p.images.top)&&p.images.top);          // a jar is printed on its unlabelled photo
    const printable = got(p,d.image) && (!p.images.top || bare);
    flat.draw(g,p,S,{ part, base:got(p,bare&&printable?bare:fin?fin.blank:p.images.blank), tint:asPhotographed?null:look.c,
      print: printable?{art:got(p,d.image), key:d.ground, to:d.ways?.[k], onGlass:!!fin}:null });
    return out;
  }
  const blank=fin?fin.blank:p.images.blank, top=fin?fin.top:p.images.top;
  const bound=[textureFor(p,blank), top?textureFor(p,top):none, textureFor(p,d.image), p.images.mask?textureFor(p,p.images.mask):none];
  bound.forEach((tex,n)=>{ gl.activeTexture(gl.TEXTURE0+n); gl.bindTexture(gl.TEXTURE_2D,tex); });
  const {at}=P;
  gl.useProgram(P.prog);
  gl.viewport(0,GLH-h,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform4fv(at.uBox,p.box); gl.uniform1f(at.uS,S); gl.uniform1f(at.uAspect,p.artShape);
  gl.uniform3fv(at.uWhite,whiteOf(p)); gl.uniform3fv(at.uTint,rgb(asPhotographed?'#ffffff':look.c));
  gl.uniform3fv(at.uKey,rgb(d.ground)); gl.uniform3fv(at.uNew,rgb(d.ways?.[k]||d.ground));
  gl.uniform1i(at.uSwap,d.onPhoto?0:1); gl.uniform1i(at.uBareTop,p.bareFromTop?1:0);
  gl.uniform1i(at.uMode,{all:0,body:1,wrap:2,art:3}[part]);
  gl.drawArrays(gl.TRIANGLES,0,3);
  g.drawImage(stageGL,0,0,w,h,0,0,w,h); return out;
}
