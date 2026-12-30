// What stands in for a picture that did not load: simple outline shapes.
const SVG = inside => `<svg class="stand-in" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inside}</svg>`;

/** four small abstract shapes, for loose objects and thumbnails */
export const SHAPES = [
  '<circle cx="50" cy="50" r="34"/><circle cx="62" cy="40" r="7"/>',
  '<path d="M50 16L86 78H14Z"/><circle cx="50" cy="58" r="10"/>',
  '<rect x="22" y="22" width="56" height="56" rx="14" transform="rotate(14 50 50)"/><path d="M36 58q14-22 28 0"/>',
  '<path d="M18 66a32 32 0 0 1 64 0Z"/><path d="M26 80h48"/>',
];
export const shape = k => SVG(SHAPES[k%SHAPES.length]);

/** head and shoulders, for the portrait */
export const figure = () => SVG('<circle cx="50" cy="34" r="17"/><path d="M15 98c2-26 17-39 35-39s33 13 35 39"/><circle cx="50" cy="50" r="46" stroke-dasharray="2 6" opacity=".5"/>');

/** a product's own outline with an abstract mark, drawn on a canvas of the 200 x 240 stage at scale S */
export function product(g,p,S,ink){
  const path=new Path2D(p.outline), [x,y,w,h]=p.box, cx=x+w/2, cy=y+h*.54;
  g.save(); g.scale(S,S);
  g.lineJoin=g.lineCap='round'; g.strokeStyle=g.fillStyle=ink;
  g.globalAlpha=.08; g.fill(path);
  const mark=new Path2D(path);                                    // the shape, a circle and a triangle
  mark.moveTo(cx+8,cy-7); mark.arc(cx-9,cy-7,17,0,Math.PI*2);
  mark.moveTo(cx+11,cy-10); mark.lineTo(cx+31,cy+23); mark.lineTo(cx-9,cy+23); mark.closePath();
  g.globalAlpha=.45; g.lineWidth=3.6; g.strokeStyle='#ffffff'; g.stroke(mark);      // a pale edge, so it shows on dark too
  g.globalAlpha=.8; g.lineWidth=1.4; g.strokeStyle=ink; g.stroke(mark);
  g.beginPath(); g.arc(cx-15,cy-13,4,0,Math.PI*2); g.fill();
  g.restore();
}
