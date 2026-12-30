// Everything about the coffee bag. Its pictures are in this folder.
import {frontFace} from '../recipes.js';

export default {
  id: 'coffee', name: 'Coffee', noun: 'bag',
  folder: import.meta.url,
  startColour: 3,
  printName: 'Full wrap', pickerName: 'Wrap',
  box: [30,18,140,214],
  outline: 'M50 22h100l4 14 7 180c0 10-27 17-61 17s-61-7-61-17l7-180z',
  artShape: 1360/2048,
  images: {blank:'blank.webp'},

  designs: [
    {id:'botanical', name:'Botanical', image:'design-botanical.webp', ground:'#928833',
     ways:['#4f7471','#76577f','#48664a','#928833','#928833','#76577f','#928833']},
    {id:'minimal', name:'Minimal', image:'design-minimal.webp', ground:'#151b3f',
     ways:['#4a1c34','#173528','#151b3f','#2d1c4c','#3b180f','#272d12','#151b3f']},
    {id:'bold', name:'Bold', image:'design-bold.webp', ground:'#f4ba2d',
     ways:['#f29a86','#b7cc72','#f4ba2d','#c7a5e2','#f28c3a','#c9bd3c','#f4ba2d']},
  ],

  floating: ['cup.webp','beans.webp','box.webp','scoop.webp'],

  // the two folds were traced off the photograph
  ...frontFace({
    left: {top:.062, bottom:.121, from:.1, to:.47},
    right: {top:.894, bottom:.9415, from:.14, to:.47},
    bulge: {by:.008, at:.72, spread:.27},
    curve: .6, edge: .03, bend: [.02,.032],
    base: {height:.998, tilt:.035, from:.2},
  }),
};
