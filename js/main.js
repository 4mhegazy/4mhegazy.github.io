/* One photo, drawn many ways. Everything on the page is composed from
   assets/person.webp (the cut-out) and assets/knit.webp (the turtleneck layer). */
(() => {
  const W = 1192, H = 1155;
  const COLOURS = [
    { name: 'As shot', dye: null,      accent: '#2e45e6', type: '#2e45e6', on: '#fff' },
    { name: 'Cobalt',  dye: '#4a68ff', accent: '#2e45e6', type: '#2e45e6', on: '#fff' },
    { name: 'Oxblood', dye: '#c22f45', accent: '#8c1f31', type: '#8c1f31', on: '#fff' },
    { name: 'Saffron', dye: '#f2aa1c', accent: '#f2aa1c', type: '#b87800', on: '#17141a' },
    { name: 'Pine',    dye: '#2f9a6c', accent: '#175c41', type: '#175c41', on: '#fff' },
  ];
  const BACKDROPS = ['Plain', 'Grid', 'Rings', 'Stripes'];
  const SHAPES = [['Narrow', 0.62], ['Regular', 1], ['Wide', 1.45]];

  const state = { colour: 0, bg: 1, shape: 1 };
  const plugged = { colour: true, backdrop: true, shape: true };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const art = name => $(`canvas[data-art="${name}"]`);
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  /* ---------- drawing ---------- */
  let person, knit;
  const dyed = new Map();
  function dye(colour) {
    if (!dyed.has(colour)) {
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d');
      x.drawImage(knit, 0, 0);
      x.globalCompositeOperation = 'multiply'; x.fillStyle = colour; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'destination-in'; x.drawImage(knit, 0, 0);
      dyed.set(colour, c);
    }
    return dyed.get(colour);
  }

  const mix = (hex, amount) => {
    const n = parseInt(hex.slice(1), 16), base = [242, 242, 240];
    return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v * amount + base[i] * (1 - amount))).join()})`;
  };

  function backdrop(x, kind, col) {
    x.fillStyle = mix(col.accent, .16); x.fillRect(0, 0, W, H);
    x.strokeStyle = mix(col.accent, .5); x.lineWidth = 3;
    if (kind === 1) {
      x.beginPath();
      for (let p = 0; p <= W; p += 99.3) { x.moveTo(p, 0); x.lineTo(p, H); }
      for (let p = 0; p <= H; p += 99.3) { x.moveTo(0, p); x.lineTo(W, p); }
      x.stroke();
    } else if (kind === 2) {
      for (let r = 130; r < 1100; r += 90) { x.beginPath(); x.arc(W / 2, 500, r, 0, 7); x.stroke(); }
    } else if (kind === 3) {
      x.fillStyle = mix(col.accent, .42);
      for (let p = 0; p < W; p += 150) x.fillRect(p, 0, 70, H);
    }
  }

  function nameType(x, shape, col) {
    const s = SHAPES[shape][1];
    x.save();
    x.font = '900 200px Anybody, "Arial Black", sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = col.type;
    const fit = (1140 * s / 1.45) / x.measureText('MAHMOUD').width;
    x.translate(W / 2, 290); x.scale(fit, 1.15);
    x.fillText('MAHMOUD', 0, 0);
    x.restore();
  }

  function subject(x, col) {
    x.drawImage(person, 0, 0, W, H);
    if (col.dye) x.drawImage(dye(col.dye), 0, 0);
  }

  function compose(canvas, { colour, bg, shape }) {
    const x = canvas.getContext('2d'), col = COLOURS[colour];
    x.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    backdrop(x, bg, col); nameType(x, shape, col); subject(x, col);
  }

  const clear = c => { const x = c.getContext('2d'); x.clearRect(0, 0, W, H); return x; };

  function output() {
    compose(art('out'), {
      colour: plugged.colour ? state.colour : 0,
      bg: plugged.backdrop ? state.bg : 0,
      shape: plugged.shape ? state.shape : 1,
    });
  }

  function paint() {
    const col = COLOURS[state.colour];
    subject(clear(art('hero')), col);
    backdrop(clear(art('l-back')), 1, col);
    nameType(clear(art('l-name')), 1, col);
    clear(art('l-person')).drawImage(person, 0, 0, W, H);
    clear(art('l-colour')).drawImage(dye(col.dye || '#6f86ff'), 0, 0);
    $('.plane[data-i="3"] canvas').style.opacity = col.dye ? 1 : 'var(--e, 0)';
    output();
  }

  /* ---------- controls ---------- */
  function setColour(i) {
    state.colour = i;
    const col = COLOURS[i], root = document.documentElement.style;
    root.setProperty('--accent', col.accent);
    root.setProperty('--type', col.type);
    root.setProperty('--on', col.on);
    $$('.sw').forEach(b => b.setAttribute('aria-pressed', +b.dataset.c === i));
    if (person) paint();
  }

  $$('.swatches').forEach(group => COLOURS.forEach((col, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sw'; b.dataset.c = i; b.title = col.name;
    b.setAttribute('aria-label', col.name);
    b.style.setProperty('--c', col.dye || '#1d1a20');
    b.onclick = () => setColour(i);
    group.append(b);
  }));

  function options(key, labels) {
    const group = $(`[data-opts="${key}"]`);
    labels.forEach((label, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label;
      b.setAttribute('aria-pressed', state[key] === i);
      b.onclick = () => {
        state[key] = i;
        $$('button', group).forEach((o, j) => o.setAttribute('aria-pressed', j === i));
        if (person) output();
      };
      group.append(b);
    });
  }
  options('bg', BACKDROPS);
  options('shape', SHAPES.map(s => s[0]));
  setColour(0);

  /* ---------- node board ---------- */
  const board = $('.board'), svg = $('.wires');
  function wires() {
    const o = board.getBoundingClientRect();
    const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]; };
    svg.innerHTML = Object.keys(plugged).filter(k => plugged[k]).map(k => {
      const [ax, ay] = centre($(`[data-node="${k}"] .port`)), [bx, by] = centre($(`[data-in="${k}"]`));
      const bend = Math.max(60, Math.abs(bx - ax) / 2);
      return `<path d="M${ax},${ay} C${ax + bend},${ay} ${bx - bend},${by} ${bx},${by}"/>`;
    }).join('');
  }
  $$('.node .port.out').forEach(port => {
    const key = port.closest('.node').dataset.node;
    port.onclick = () => {
      plugged[key] = !plugged[key];
      port.setAttribute('aria-pressed', plugged[key]);
      wires(); if (person) output();
    };
  });
  $$('.node h3').forEach(handle => {
    const node = handle.parentElement;
    handle.addEventListener('pointerdown', e => {
      if (matchMedia('(max-width: 760px)').matches) return;
      handle.setPointerCapture(e.pointerId);
      const sx = e.clientX - node.offsetLeft, sy = e.clientY - node.offsetTop;
      const move = m => {
        node.style.right = 'auto';
        node.style.left = Math.min(Math.max(0, m.clientX - sx), board.clientWidth - node.offsetWidth) + 'px';
        node.style.top = Math.min(Math.max(0, m.clientY - sy), board.clientHeight - node.offsetHeight) + 'px';
        wires();
      };
      const up = () => { handle.removeEventListener('pointermove', move); handle.removeEventListener('lostpointercapture', up); };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('lostpointercapture', up);
    });
  });
  new ResizeObserver(() => {
    if (matchMedia('(max-width: 760px)').matches) $$('.node').forEach(n => n.removeAttribute('style'));
    wires();
  }).observe(board);

  /* ---------- variation wall ---------- */
  const VARIANTS = [
    [1, 0, 2], [3, 2, 1], [0, 3, 0], [4, 1, 2],
    [2, 2, 1], [0, 1, 2], [3, 3, 2], [1, 2, 0],
    [4, 3, 1], [2, 0, 2], [1, 1, 1], [3, 0, 0],
  ];
  const wall = $('.wall');
  let columns = 0;
  function buildWall() {
    const n = matchMedia('(max-width: 760px)').matches ? 2 : 4;
    if (n === columns || !person) return false;
    columns = n; wall.textContent = '';
    const cols = Array.from({ length: n }, () => { const d = document.createElement('div'); d.className = 'col'; wall.append(d); return d; });
    VARIANTS.forEach(([colour, bg, shape], i) => {
      const b = document.createElement('button'), c = document.createElement('canvas');
      b.type = 'button'; c.width = 480; c.height = 465;
      b.setAttribute('aria-label', `${COLOURS[colour].name}, ${BACKDROPS[bg]} backdrop, ${SHAPES[shape][0]} name`);
      b.append(c); cols[i % n].append(b);
      compose(c, { colour, bg, shape });
      b.onclick = () => {
        setColour(colour);
        $(`[data-opts="bg"]`).children[bg].click();
        $(`[data-opts="shape"]`).children[shape].click();
      };
    });
    return true;
  }

  /* ---------- hero layout ---------- */
  function fitNames() {
    const vw = document.documentElement.clientWidth;
    // the surname is sized to the portrait so it always sits on the turtleneck
    for (const [sel, width] of [['.name-back span', vw * .95], ['.name-front span', $('.person').offsetWidth * .6]]) {
      const el = $(sel), box = el.parentElement;
      box.style.setProperty('--wdth', 125);
      box.style.fontSize = '100px';
      box.style.fontSize = (100 * width / el.offsetWidth) + 'px';
      box.style.removeProperty('--wdth');
    }
    const p = $('.person'), back = $('.name-back');
    const headTop = p.offsetTop + p.offsetHeight * .13;
    back.style.setProperty('--name-top', headTop - parseFloat(back.style.fontSize) * .56 + 'px');
  }

  /* ---------- motion ---------- */
  function motion() {
    if (!window.gsap || still.matches) return;
    gsap.registerPlugin(ScrollTrigger);

    // one entrance: the name opens up while the portrait settles
    gsap.fromTo('.name', { '--wdth': 55 }, { '--wdth': 125, duration: 1.3, ease: 'expo.out' });
    gsap.from('.person', { yPercent: 7, duration: 1.1, ease: 'power3.out' });

    // hero parallax: three depths
    const hero = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.name-back', { y: () => innerHeight * .34, ease: 'none', scrollTrigger: hero });
    gsap.to('.person canvas', { y: () => innerHeight * .12, ease: 'none', scrollTrigger: hero });
    gsap.to('.name-front', { y: () => innerHeight * .09, ease: 'none', scrollTrigger: hero });
    gsap.to('.lede, .cue', { y: () => -innerHeight * .12, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '30% top', scrub: true } });

    // layers: pull apart, visit each, put back
    const stack = $('.stack'), rows = $$('[data-layer]'), planes = $$('.plane');
    ScrollTrigger.create({
      trigger: '.layers', start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: ({ progress: p }) => {
        const e = gsap.utils.clamp(0, 1, Math.min((p - .02) / .22, (.97 - p) / .17));
        stack.style.setProperty('--e', gsap.parseEase('power2.inOut')(e));
        const active = p > .2 && p < .82 ? Math.min(3, Math.floor((p - .2) / .155)) : -1;
        rows.forEach((r, i) => r.classList.toggle('on', active < 0 || i === active));
        planes.forEach((r, i) => r.classList.toggle('on', i === active));
      },
    });

    // big words stretch and drift
    $$('.work h3, .hello h2').forEach(el => gsap.fromTo(el, { '--stretch': 60 }, {
      '--stretch': el.matches('h3') ? 118 : 112, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 35%', scrub: true },
    }));
    $$('.drift').forEach(el => gsap.to(el, {
      x: () => innerWidth * .5 * +el.dataset.drift, ease: 'none',
      scrollTrigger: { trigger: '.work', start: 'top bottom', end: 'bottom top', scrub: true },
    }));

    // variation columns travel at different speeds
    const wide = gsap.matchMedia();
    wide.add('(min-width: 761px)', () => {
      $$('.col').forEach((col, i) => gsap.fromTo(col, { y: [40, 150, 0, 110][i] }, {
        y: [-20, -90, -40, -60][i], ease: 'none',
        scrollTrigger: { trigger: '.wall', start: 'top bottom', end: 'bottom top', scrub: true },
      }));
    });

    // pointer depth in the hero
    if (matchMedia('(pointer: fine)').matches) {
      const layers = [['.name-back span', -14], ['.person canvas', 10], ['.name-front span', 14]]
        .map(([s, d]) => [gsap.quickTo(s, 'x', { duration: .6, ease: 'power3' }), d]);
      $('.hero').addEventListener('pointermove', e => layers.forEach(([to, d]) => to((e.clientX / innerWidth - .5) * d * 2)));
    }
  }

  /* ---------- start ---------- */
  Promise.all([
    load('assets/person.webp'), load('assets/knit.webp'),
    document.fonts.load('900 100px Anybody').catch(() => {}),
  ]).then(([p, k]) => {
    person = p; knit = k;
    fitNames(); paint(); buildWall(); wires(); motion();
    addEventListener('resize', () => {
      fitNames();
      if (buildWall()) window.ScrollTrigger?.refresh();
    });
    document.fonts.ready.then(() => { fitNames(); wires(); window.ScrollTrigger?.refresh(); });
  });
})();
