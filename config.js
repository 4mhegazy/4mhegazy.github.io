// The site's map. Change what is shown, and in what order, here.
// After adding or removing files run `python3 -I tools/sync.py` so the page preloads them.
import swipe from './scenes/swipe/scene.js';
import walls from './scenes/walls/scene.js';
import design from './scenes/design/scene.js';
import layers from './scenes/layers/scene.js';
import about from './scenes/about/scene.js';

import candle from './products/candle/product.js';
import shirt from './products/shirt/product.js';
import coffee from './products/coffee/product.js';

/** The scenes of a product story, top to bottom. Reorder, remove or add freely. */
export const SCENES = [swipe, walls, design, layers, about];

/** The products, in the order they sit on the front page ring. */
export const PRODUCTS = [candle, shirt, coffee];

/** How far a visitor scrolls from one scene to the next, as a percentage of the screen height. */
export const SCROLL_PER_SCENE = 120;
export const HOLD_AT_SCENE = 25;       // extra scroll (% of screen height) each middle scene stays put

/** The design-notes overlay (a Specs button in the header). */
export const SPECS_ON = false;

/** The say-hello form. The Web3Forms key is meant to be public: it only allows sending to the account's own inbox. */
export const CONTACT = {
  email: 'mh@mahmoudhegazy.com',
  service: 'https://api.web3forms.com/submit',
  key: '0e26379a-266c-4478-9644-52c02022aa23',
};
