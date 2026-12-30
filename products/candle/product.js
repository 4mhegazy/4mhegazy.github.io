// Everything about the candle. Its pictures are in this folder.
import {jarLabel} from '../recipes.js';

export default {
  id: 'candle', name: 'Candle', noun: 'candle',
  folder: import.meta.url,
  startColour: 0,                 // index into colours.js
  printName: 'Label', pickerName: 'Label',
  box: [21,39,158,194],           // where the blank photo sits on a 200 x 240 stage: x, y, width, height
  outline: 'M21 55C21 46 56 39 100 39s79 7 79 16l-6 150c-1 17-30 28-73 28s-72-11-73-28z',
  artShape: 1,                    // width / height of the flat artwork
  images: {blank:'blank.webp', top:'top.webp', mask:'mask.webp'},

  // Designs. ground = the artwork's background colour; ways = what it turns into in each colourway.
  // onPhoto: this design is the one already on the photographed jar (keep it first).
  designs: [
    {id:'botanical', name:'Botanical', image:'design-botanical.webp', onPhoto:true, ground:'#ede2d3',
     ways:['#ede2d3','#f3ded4','#ede2d3','#e9dff0','#f2e6c6','#e2e7cf','#ede2d3']},
    {id:'minimal', name:'Minimal', image:'design-minimal.webp', ground:'#e2dbd1',
     ways:['#efdbd3','#dde0d2','#e2dbd1','#e4dde6','#ecdfca','#dcdfcc','#e2dbd1']},
    {id:'bold', name:'Bold', image:'design-bold.webp', ground:'#f35511',
     ways:['#dc3f6a','#2f7d4a','#f35511','#7b45c4','#cc3b1a','#587512','#f35511']},
  ],

  finishLabel: 'Glass', plainFinish: 'Opaque',
  finishes: [
    {id:'frost', name:'Frosted', blank:'frosted.webp', top:'frosted-top.webp'},
    {id:'clear', name:'Clear', blank:'clear.webp', top:'clear-top.webp'},
    {id:'amber', name:'Amber', blank:'amber.webp', top:'amber-top.webp'},
    {id:'olive', name:'Olive', blank:'olive.webp', top:'olive-top.webp'},
  ],

  floating: ['gift-box.webp','lid.webp','matchbox.webp','match.webp'],

  keepsPhotoColour: true,         // in its first colourway the jar is shown as photographed
  bareFromTop: true,              // the unlabelled jar takes its see-through from the 'top' image

  ...jarLabel({
    top: [-0.3627237, 0.737963, -0.7482486, 0.3764457, 0.2765611],
    bottom: [-0.6767115, 1.3450896, -1.3416992, 0.6714134, 0.7684957],
    left: [0.1518516, 0.0381994], right: [0.8481575, -0.0390609],
    roundness: 0.722648,
    fitU: [-0.00183, 1.004005], fitV: [-0.008897, 0.989395],
    paper: '#eee1d0',
  }),
};
