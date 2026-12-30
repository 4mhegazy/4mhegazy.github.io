// Everything about the shirt. Its pictures are in this folder.
import {clothPrint} from '../recipes.js';

export default {
  id: 'shirt', name: 'Shirt', noun: 'shirt',
  folder: import.meta.url,
  startColour: 1,
  printName: 'Print', pickerName: 'Print',
  box: [2,30,196,195],
  outline: 'M70 30C76 48 124 48 130 30L168 43L197 92L166 111L153 93V228H47V93L34 111L3 92L32 43Z',
  artShape: 1792/2240,
  images: {blank:'blank.webp'},
  clearArt: true,                 // the artwork has a transparent background

  designs: [
    {id:'botanical', name:'Botanical', image:'design-botanical.webp', ground:'#000000'},
    {id:'minimal', name:'Minimal', image:'design-minimal.webp', ground:'#000000'},
    {id:'bold', name:'Bold', image:'design-bold.webp', ground:'#000000'},
  ],

  floating: ['hanger.webp','cap.webp','swing-tag.webp','folded-shirt.webp'],

  ...clothPrint({centre:.5, turn:.31, width:.45, top:.182, height:.566, sag:.05, folds:.028, light:1.08}),
};
