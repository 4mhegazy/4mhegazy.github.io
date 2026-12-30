// What the product story is showing right now.
export const S = {
  product: null,                       // the product on show
  index: 0,                            // which colourway
  look: {c:'', g:'', a:''},            // colour, finish, design
  s: 0, goal: 0,                       // scroll position in scenes (0, 1, 2 ...), eased and target
  travel: 0,                           // how far the page has been scrolled in total, in scenes
  spin: 0,                             // the product's little turn after a swipe
  W: 0, H: 0,                          // stage size
};
