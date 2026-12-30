// Every word on the site, apart from product and design names (those are in each product's folder)
// and the browser tab title and description (in index.html).
//
// In the text:  *stars* = the italic serif accent   \n = new line   {noun} {name} = filled in per product
export const WORDS = {
  legal: '© {year} Mahmoud Hegazy. All rights reserved.',     // {year} fills itself in

  header: {home:'Samples', hello:'Say hello', logo:'MH, all samples', specs:'Specs', hideSpecs:'Hide'},

  front: {
    headline: 'One product in.\n*Every version* out.',
    intro: 'I build the system once, so every version after it is quick.',
    counter: 'versions made',
    hello: 'Say hello',
    steps: ['Design it once', 'Make a hundred', 'AI lights the scene'],
    hintMouse: 'Move to make versions\nDrag to switch',
    hintTouch: 'Swipe to switch · tap for more',
    openStory: 'Open the {name} story →',
    open: 'Open the {name}',
    show: 'Show the {name}',
    tabs: 'Sample',
    logo: 'MH',
  },

  story: {dots:'Scenes', dot:'Scene {n}'},

  swipe: {
    label: 'One {noun}, endless versions',
    title: 'One {noun}, *endless* versions.',
    count: 'Swipe',
    previous: 'Previous version',
    next: 'Next version',
    colours: 'Versions',
    designNote: 'One blank photograph and one flat artwork. The page wraps the {print} onto the {noun} live.',
  },

  walls: {
    label: 'The next hundred are the work',
    small: 'One good image is *easy.*',
    big: 'The next\nhundred*are the work.*',
    tally: 'versions and counting',
    designNote: 'The walls are colourways of the same two images. No extra files needed.',
  },

  design: {
    label: 'Design it once',
    giant: 'Once',
    note: 'Same {noun}. Your choice.',
    title: 'Design\nit *once.*',
    sub: 'Then anyone can run it.',
    colour: 'Colour',
    colourGroup: 'Colourway',
    artworkGroup: 'Artwork',
    designName: '{name} design',
    finishName: '{name} {what}',
    finish: 'Finish',
    designNote: 'Colour is applied live: to the {noun} and the artwork\u2019s ground.',
  },

  layers: {
    label: 'AI gets a job, the product stays true',
    first: 'AI gets\na job.',
    second: 'The {noun}\nstays true.',
    // the four pieces, left to right: what it is, what happens to it
    pieces: [['Light + scene', 'AI’s one job'], ['Product', 'Locked'], ['Artwork', 'Locked'], ['{print}', 'Computed']],
    designNote: 'Layers: light (drawn), blank photograph, flat artwork, the artwork bent into shape.',
  },

  about: {
    label: 'About Mahmoud Hegazy',
    first: 'Mahmoud',
    last: 'Hegazy',
    photo: 'Mahmoud Hegazy',
    title: 'I build visual systems.',
    again: 'Try another',
    hello: 'Say hello',
  },

  contact: {
    title: 'Say *hello.*',
    name: 'Your name',
    email: 'Your email',
    message: 'Message',
    send: 'Send message',
    sending: 'Sending…',
    close: 'Close',
    sent: 'Sent. *Thank you.*',
    reply: 'I’ll reply to you by email.',
    failed: 'That didn’t send from here. Your message is still above, or email it to ',
    copyEmail: 'Copy email address',
    copyMessage: 'Copy message',
    copied: 'Copied ✓',
    copyByHand: 'Selected, now copy it',
    greeting: 'Hello from {name}',
    subject: 'Hello from {name} (mahmoudhegazy.com)',
  },
};
