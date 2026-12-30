// Ready-made ways of putting flat artwork onto a photographed shape. A product picks one and gives it numbers.
// All positions are fractions of the blank photograph: 0,0 top left, 1,1 bottom right.
// Each returns two things:
//   shader   a GLSL function `paint` that the graphics card runs for every pixel
//   place    for browsers without one: where the artwork's column u (0..1) lands, as [x, top, height]

const n = v => { const s=String(v); return /[.e]/.test(s) ? s : s+'.'; };     // a JS number as a GLSL float
const vec3 = hex => `vec3(${[1,3,5].map(i=>n(parseInt(hex.slice(i,i+2),16))).join(',')})/255.`;

/** A label on a round jar, photographed with a label already on it.
    top, bottom: the label's upper and lower edge as polynomials of x, highest power first
    left, right: [x at the top, how much x moves per unit of height]
    roundness: how much of the jar the label covers (0 flat .. 1 half way round)
    fitU, fitV: [shift, stretch] applied to the artwork
    paper: the photographed label's paper colour, so it can be recoloured
    Needs images.top (the unlabelled jar) and images.mask (red: label, green: highlights, blue: light on the label). */
export const jarLabel = ({top,bottom,left,right,roundness,fitU=[0,1],fitV=[0,1],paper}) => {
  const poly = c => c.slice(1).reduce((sum,k)=>`(${sum}*p.x+(${n(k)}))`, n(c[0]));
  const at = (c,x) => c.reduce((sum,k)=>sum*x+k, 0);
  const place = u => {
    const t=.5+.5*Math.sin((2*u-1)*Math.asin(roundness))/roundness, across=y=>{ const l=left[0]+left[1]*y; return l+t*(right[0]+right[1]*y-l); };
    const x=across((at(top,across(.5))+at(bottom,across(.5)))/2);
    return [x, at(top,x), at(bottom,x)-at(top,x)];
  };
  return {place, shader:`
vec2 wrap(vec2 p){ float yt=${poly(top)}, yb=${poly(bottom)};
  float xl=${n(left[0])}+(${n(left[1])})*p.y, xr=${n(right[0])}+(${n(right[1])})*p.y, t=(p.x-xl)/(xr-xl);
  float u=.5+.5*asin(clamp((2.*t-1.)*${n(roundness)},-1.,1.))/asin(${n(roundness)}), v=(p.y-yt)/(yb-yt);
  return vec2(${n(fitU[0])}+(${n(fitU[1])})*u, ${n(fitV[0])}+(${n(fitV[1])})*v); }
void paint(vec2 p, vec2 one, vec4 ph, float light, inout vec3 body, inout vec3 ink, inout float cov){
  vec3 paperColour=${vec3(paper)};
  vec3 src=ph.rgb/ph.a; vec4 bl=texture2D(uTop,p,-.4); vec3 clean=bl.rgb/max(bl.a,.001), m=texture2D(uMask,p,-.4).rgb;
  body=mix(clean*mix(uTint,vec3(1.),.75*smoothstep(.94,.995,lum(clean))), src, m.g);   /* speculars stay white */
  float l=max(lum(src),.001);
  float paper=(1.-smoothstep(.03,.075,distance(src/l,paperColour/lum(paperColour))))*smoothstep(.55,.72,l);
  ink=src*mix(vec3(1.),uNew/uKey,paper); cov=m.r;
  if(uSwap==1){ vec4 a=art(wrap(p)); ink=a.rgb*min(texture2D(uMask,p,-.4).b*1.2,1.04); }   /* another label, same light */
}`};
};

/** A print on cloth that follows the body and sinks into the folds. The artwork has a transparent background.
    centre: middle of the print      turn: half the width of the body, for the curve
    width, height, top: size and place of the print      sag: how much it droops at the sides
    folds: how strongly creases bend it      light: how much of the cloth's shading it takes */
export const clothPrint = ({centre,turn,width,top,height,sag,folds,light}) => ({
  place: u => { const dx=turn*Math.sin((u-.5)*width/turn); return [centre+dx, top-sag*dx*dx, height]; },
  shader: `
void paint(vec2 p, vec2 one, vec4 ph, float light, inout vec3 body, inout vec3 ink, inout float cov){
  vec2 q=p+slope(p)*${n(folds)};
  float dx=q.x-${n(centre)}, x=asin(clamp(dx/${n(turn)},-1.,1.))*${n(turn)};
  vec2 uv=vec2(.5+x/${n(width)}, (q.y-${n(top)}+${n(sag)}*dx*dx)/${n(height)});
  if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){ vec4 a=art(uv); cov=a.a; ink=a.rgb*min(mix(1.,light,${n(light)}),1.03); }
}`});

/** The printed front of a standing pouch or box; the side folds stay plain.
    left, right: where each fold sits, {top, bottom, from, to} = its x above height `from` and below height `to`
    bulge: {by, at, spread} a small outward kink in the left fold
    curve: how rounded the front is      edge: artwork left outside each fold
    bend: [sideways, up-down] how strongly creases bend the print      base: {height, tilt, from} the lower edge */
export const frontFace = ({left,right,bulge,curve,edge,bend,base}) => ({
  span: [edge,1-edge],
  place: u => { const a0=(left.top+left.bottom)/2, a1=(right.top+right.bottom)/2,
    t=.5+.5*Math.sin((2*(u-edge)/(1-2*edge)-1)*Math.asin(curve))/curve, x=a0+t*(a1-a0);
    return [x, 0, base.height-base.tilt*Math.max(x-base.from,0)]; },
  shader: `
void paint(vec2 p, vec2 one, vec4 ph, float light, inout vec3 body, inout vec3 ink, inout float cov){
  float y=clamp(p.y,0.,1.);
  float a0=mix(${n(left.top)},${n(left.bottom)},smoothstep(${n(left.from)},${n(left.to)},y))+${n(bulge.by)}*max(0.,1.-abs(y-${n(bulge.at)})/${n(bulge.spread)});
  float a1=mix(${n(right.top)},${n(right.bottom)},smoothstep(${n(right.from)},${n(right.to)},y));
  float front=smoothstep(-one.x,one.x,p.x-a0)*smoothstep(-one.x,one.x,a1-p.x);
  float t=clamp((p.x+slope(p).x*${n(bend[0])}-a0)/(a1-a0),0.,1.);
  float u=${n(edge)}+(1.-2.*${n(edge)})*(.5+.5*asin((2.*t-1.)*${n(curve)})/asin(${n(curve)}));
  float v=(p.y+slope(p).y*${n(bend[1])})/(${n(base.height)}-${n(base.tilt)}*max(p.x-${n(base.from)},0.));
  vec4 a=art(clamp(vec2(u,v),.001,.999));
  vec3 side=v<0.?uKey:uNew; vec3 c=mix(side*.94,a.rgb,front); cov=mix(1.,a.a,front);
  ink=c*min(pow(light,1.18)*1.02,1.);                                /* deeper creases */
  ink+=(1.-ink)*clamp((light-.93)*1.5,0.,.22);                        /* foil highlights */
}`});
