// The colourways, in swipe order.
//   bg  = page background      fg = text on it      jar = the product's own colour
//   crowd: false  keeps a colour out of the places that show many versions at once (walls, front ring)
// Adding one here is enough. A design that wants its own background in the new colour
// adds an entry to its `ways` list (in the product's folder).
export const COLOURS = [
  {name:'Rose',   bg:'#d9a48f', fg:'#38160c', jar:'#f6eee9'},
  {name:'Sage',   bg:'#aebb97', fg:'#232a12', jar:'#f4f1ea'},
  {name:'Butter', bg:'#e8c468', fg:'#2f2200', jar:'#f8efd2'},
  {name:'Lilac',  bg:'#c9b2d9', fg:'#2b1838', jar:'#efe8f4'},
  {name:'Clay',   bg:'#b9542f', fg:'#fff1e6', jar:'#f6e3d8'},
  {name:'Olive',  bg:'#5d6b35', fg:'#f3eedc', jar:'#e4e8d6'},
  {name:'Ink',    bg:'#23241c', fg:'#ece8df', jar:'#d9d6ca', crowd:false},
];

export const CROWD = COLOURS.filter(c => c.crowd!==false);
