// Drawing tools and pixel art shared by every scene.
const cv = document.getElementById('c'), g = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const K = '#43344f', CREAM = '#fff4df';
const TULIPS = ['#f08fae','#c6a3e8','#ffb48f','#fff0d8','#e86f8f','#a9b8f0','#ffd479','#f7a8d8'];
let W = 195, H = 390, parts = [];
const img = {};
'grass_a grass_b flower_white flower_pink pebbles mushroom_red log stump rock bush'.split(' ')
  .forEach(n => { const i = new Image(); i.src = `assets/tiles/${n}.png`; img[n] = i; });

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), w, h); };
const disc = (c, x, y, rx, ry, f) => {
  for (let j = -ry; j <= ry; j++) {
    const w = Math.round(rx * Math.sqrt(1 - (j * j) / (ry * ry + .5)));
    R(c, x - w, y + j, w * 2, 1, f);
  }
};
const sway = (t, i) => calm ? 0 : Math.round(Math.sin(t * 1.4 + i));
const mix = (a, b, k) => {
  const n = s => [1,3,5].map(i => parseInt(s.substr(i, 2), 16)), x = n(a), y = n(b);
  return `rgb(${x.map((v, i) => v + (y[i] - v) * k | 0)})`;
};
// a soft light that fades to nothing at the edge (col is a #rrggbb colour)
function glow(x, y, r, a, col) {
  if (a <= 0) return;
  const R2 = r * 1.15, soft = g.createRadialGradient(x, y, 0, x, y, R2);
  const hex = k => col + Math.round(Math.min(1, a*k) * 255).toString(16).padStart(2, '0');
  soft.addColorStop(0, hex(.34)); soft.addColorStop(.45, hex(.15)); soft.addColorStop(1, col + '00');
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = soft; g.fillRect(x - R2, y - R2, R2*2, R2*2);
  g.globalCompositeOperation = 'source-over';
}

// ---- particles and fireworks ----
let rockets = [], flash = null, nextShot = 0;
const PALETTES = [[CREAM,'#ffd36e'], ['#ff8fb4','#ffd0dc'], ['#c6a3e8','#efe0ff'], ['#8fd8e8','#e4fbff'], ['#ffb48f','#ffe1c4'], ['#a8e6a1','#f0ffd8']];
const KINDS = ['peony','ring','willow','heart','peony','tulip'];
let shots = 0;

function add(x, y, dx, dy, col, life, gravity, drag, size = 1, trail = true) {
  parts.push({ x, y, dx, dy, c: col, l: life, gr: gravity, drag, s: size, trail });
}
function burst(x, y, n, speed, cols, gravity = .02) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const a = i * 6.283 / n, v = speed * (i % 2 ? 1 : .6);
    add(x, y, Math.cos(a)*v, Math.sin(a)*v, cols[i % cols.length], 45 + i % 25, gravity, .965, i % 3 ? 1 : 2, false);
  }
}
// outlines for the shaped fireworks, roughly between -1 and 1
function shapePoints(kind) {
  const pts = [];
  if (kind === 'heart') {
    for (let a = 0; a < 6.28; a += .16) pts.push([Math.sin(a)**3, -(13*Math.cos(a) - 5*Math.cos(2*a) - 2*Math.cos(3*a) - Math.cos(4*a))/16]);
  } else {
    const line = [[-.7,-.9],[-.35,-.35],[0,-1],[.35,-.35],[.7,-.9],[.75,0],[.45,.55],[0,.7],[-.45,.55],[-.75,0],[-.7,-.9]];
    for (let i = 0; i < line.length-1; i++) for (let k = 0; k < 1; k += .25)
      pts.push([line[i][0] + (line[i+1][0]-line[i][0])*k, line[i][1] + (line[i+1][1]-line[i][1])*k]);
    for (let k = .75; k < 1.6; k += .14) pts.push([0, k]);
  }
  return pts;
}
function explode(x, y, size, kind, cols) {
  const r = 30 * size, v = r * .075;
  flash = { x, y, col: cols[0], a: 1 };
  if (kind === 'heart' || kind === 'tulip') {
    shapePoints(kind).forEach(([px, py], i) => add(x, y, px*v, py*v, cols[i%2], 80, .004, .925, 2, false));
  } else if (kind === 'ring') {
    for (let i = 0; i < 36; i++) add(x, y, Math.cos(i*.1745)*v, Math.sin(i*.1745)*v, cols[0], 65, .006, .925, 2);
    for (let i = 0; i < 14; i++) add(x, y, Math.cos(i*.449)*v*.45, Math.sin(i*.449)*v*.45, cols[1], 55, .006, .925);
  } else if (kind === 'willow') {
    for (let i = 0; i < 48; i++) { const q = .35 + rnd()*.6, a = i*.131; add(x, y, Math.cos(a)*v*q*.8, Math.sin(a)*v*q*.8, i%3 ? '#ffd36e' : CREAM, 95 + i%30, .012, .95); }
  } else {
    for (let i = 0; i < 70; i++) { const q = i%3 ? .75 + rnd()*.3 : .4, a = i*2.4; add(x, y, Math.cos(a)*v*q, Math.sin(a)*v*q, i%3 ? cols[0] : cols[1], 55 + i%25, .008, .93, i%5 ? 1 : 2); }
  }
}
function firework(x, y, size = 1, kind) {
  const cols = PALETTES[shots % PALETTES.length];
  kind = kind || KINDS[shots % KINDS.length];
  shots++;
  if (calm) { // a still picture instead of an explosion
    for (let i = 0; i < 24; i++) add(x + Math.cos(i*.26)*22*size, y + Math.sin(i*.26)*22*size, 0, 0, cols[i%2], 200, 0, 1, 2, false);
    return;
  }
  const frames = 34;
  rockets.push({ x: x + rnd()*16 - 8, y: y + frames*1.7*Math.max(.6, size), tx: x, ty: y, n: frames, size, kind, cols });
}
// fireworks that keep coming while a scene is open
function skyShow(every, x0, x1, y0, y1, size) {
  if (calm || card.open || now < nextShot) return;
  nextShot = now + every * (.7 + rnd()*.6);
  firework(W*(x0 + rnd()*(x1-x0)), H*(y0 + rnd()*(y1-y0)), size * (.8 + rnd()*.35));
}
function drawParts() {
  rockets = rockets.filter(q => {
    const nx = q.x + (q.tx - q.x)/q.n, ny = q.y + (q.ty - q.y)/q.n;
    add(q.x, q.y, rnd()*.2 - .1, .25, '#ffd9a0', 12, 0, 1, 1, false);
    q.x = nx; q.y = ny; R(g, nx, ny, 2, 3, CREAM);
    if (--q.n > 0) return true;
    explode(q.tx, q.ty, q.size, q.kind, q.cols);
    return false;
  });
  if (flash) {
    glow(flash.x, flash.y, 55, flash.a*1.4, flash.col);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = flash.a*.06; R(g, 0, 0, W, H, flash.col);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    flash.a *= .9; if (flash.a < .04) flash = null;
  }
  parts = parts.filter(p => p.l-- > 0);
  for (const p of parts) {
    p.x += p.dx; p.y += p.dy; p.dx *= p.drag; p.dy = p.dy*p.drag + p.gr;
    const alpha = Math.min(1, p.l / 28);
    if (p.trail) {
      g.globalAlpha = alpha*.45; R(g, p.x - p.dx*2, p.y - p.dy*2, 1, 1, p.c);
      g.globalAlpha = alpha*.2; R(g, p.x - p.dx*4, p.y - p.dy*4, 1, 1, p.c);
    }
    if (p.l < 25 && (p.l + (p.x|0)) % 5 === 0) continue;   // twinkle as it fades
    g.globalAlpha = alpha; R(g, p.x, p.y, p.s, p.s, p.c);
  }
  g.globalAlpha = 1;
}

// ---- sprites ----
// open: 0 is a closed bud, 1 is a full bloom. s is the size multiplier.
function tulip(c, x, y, col, sw = 0, s = 1, open = 1) {
  const q = (dx, dy, w, h, f) => R(c, x + dx*s, y + dy*s, w*s, h*s, f);
  q(0,-6,1,7,'#4f7f4c'); q(-3,-3,3,1,'#6da05f'); q(-4,-4,1,1,'#6da05f'); q(1,-4,3,1,'#6da05f'); q(4,-5,1,1,'#6da05f');
  const o = Math.round(open), dx = sw;
  if (!o) { q(dx-1,-10,3,4,col); q(dx,-11,1,1,col); q(dx-1,-9,1,2,'#ffffff66'); return; }
  q(dx-3,-10,7,4,col); q(dx-2,-6,5,1,col); q(dx-3,-13,2,3,col); q(dx,-13,1,3,col); q(dx+2,-13,2,3,col);
  q(dx-2,-10,1,3,'#ffffff88'); q(dx+2,-10,2,4,'#00000022');
}
function star(c, x, y, r, col) {
  R(c, x-1, y-r, 3, r*2+1, col); R(c, x-r, y-1, r*2+1, 3, col);
  R(c, x-(r>>1), y-(r>>1), (r>>1)*2+1, (r>>1)*2+1, col); R(c, x-1, y-1, 3, 3, '#fffdf0');
}
function butterfly(x, y, t, col) {
  const flap = calm || Math.sin(t * 14) > 0 ? 3 : 1;
  R(g, x-flap, y-2, flap, 3, col); R(g, x+1, y-2, flap, 3, col); R(g, x, y-2, 1, 4, K);
}
function smallEnvelope(x, y) {
  R(g, x-8, y-6, 17, 13, K); R(g, x-7, y-5, 15, 11, CREAM);
  for (let i = 0; i < 7; i++) { R(g, x-7+i, y-5+i*.8, 1, 1, K); R(g, x+7-i, y-5+i*.8, 1, 1, K); }
  R(g, x-1, y, 3, 3, '#e86f8f');
}

// ---- shared backdrop ----
const NIGHT = ['#12142f','#1a1b46','#252458','#362d6a','#4f3778','#72497f'];
function sky(h) {
  for (let i = 0; i < 6; i++) {
    const y = Math.round(h*i/6);
    R(g, 0, y, W, Math.ceil(h/6)+1, NIGHT[i]);
    if (i) for (let x = 0; x < W; x += 2) R(g, x + i%2, y-1, 1, 1, NIGHT[i]);
  }
}
function starfield(h, t, amount = 1) {
  for (let i = 0; i < 80*amount; i++) {
    const x = (i*83)%W, y = (i*47)%Math.max(1, h|0);
    if (calm || Math.sin(t*2 + i) > -.6) R(g, x, y, 1, 1, i%7 ? '#cfc8ee' : CREAM);
    if (!(i%17)) { g.globalAlpha = .5; R(g, x-1, y, 3, 1, CREAM); R(g, x, y-1, 1, 3, CREAM); g.globalAlpha = 1; }
  }
}
function moon(x, y, back = '#1a1b46') {
  glow(x, y, 20, .9, '#8f86c8'); disc(g, x|0, y|0, 8, 8, '#fbeec0'); disc(g, (x|0)+4, (y|0)-2, 7, 7, back);
}
function clouds(h, t) {
  for (let i = 0; i < 4; i++) {
    const r = 11 + i*5 % 9, y = h*(.14 + .17*i) | 0, x = ((i*71 + (calm ? 0 : t*(2+i))) % (W+60)) - 30 | 0;
    g.globalAlpha = .55; disc(g, x, y, r, 3, '#6b5a96'); disc(g, x-6, y+2, r*.6|0, 2, '#6b5a96'); disc(g, x+4, y-3, r*.5|0, 3, '#6b5a96'); g.globalAlpha = 1;
  }
}
// far-off houses with lit windows
function town(base, t) {
  for (let x = -4, i = 0; x < W; x += 13, i++) {
    const h = 6 + (i*7)%9;
    R(g, x, base-h, 11, h+3, '#232447'); for (let j = 0; j < 5; j++) R(g, x+j, base-h-5+j, 11-j*2 > 0 ? 1 : 0, 1, '#232447');
    R(g, x+1, base-h-2, 9, 2, '#232447'); R(g, x+3, base-h-4, 5, 2, '#232447');
    if (calm || Math.sin(t*.8 + i*2) > -.8) R(g, x+2+(i%2)*4, base-h+2, 2, 2, '#ffd98a');
    if (i%3 == 0) R(g, x+7, base-h+6, 2, 2, '#ffb860');
  }
}
// a sagging string of party lights
function lights(x1, y1, x2, y2, sag, t) {
  const n = Math.max(2, Math.round(Math.hypot(x2-x1, y2-y1)/9));
  const at = k => [x1 + (x2-x1)*k, y1 + (y2-y1)*k + Math.sin(k*3.1416)*sag];
  for (let i = 0; i <= n*4; i++) { const [x,y] = at(i/(n*4)); R(g, x, y, 1, 1, '#171633'); }
  for (let i = 0; i <= n; i++) {
    const [x,y] = at(i/n), col = ['#ffd36e','#ff8fb4','#8fd8e8','#c6a3e8'][i%4];
    const a = calm ? 1 : .7 + .3*Math.sin(t*3 + i*1.7);
    glow(x, y+2, 6, a, col); R(g, x-1, y+1, 2, 3, col); R(g, x-1, y+1, 1, 1, CREAM);
  }
}
// minute runs from 0 to 60, where 60 is midnight
function clockTower(x, base, s, minute, lit, t) {
  const q = (dx, dy, w, h, f) => R(g, x + dx*s, base + dy*s, Math.max(1, Math.round(w*s)), Math.max(1, Math.round(h*s)), f);
  if (lit) glow(x, base - 40*s, 34*s, 1.2, '#ffd36e');
  q(-12,-30,25,34,K); q(-11,-29,23,33,'#8d7bab'); q(-11,-29,6,33,'#a996c4');
  for (let y = -24; y < 2; y += 6) q(-11,y,23,1,'#6f5f8f');
  q(-4,-8,9,12,K); q(-3,-7,7,11,'#ffd98a'); q(0,-7,1,11,'#b98a55');
  q(-14,-33,29,4,K); q(-13,-32,27,2,'#c9b6e0');
  q(-11,-55,23,23,K); q(-10,-54,21,21,'#8d7bab');
  for (let i = 0; i < 15; i++) q(-i, -71+i, i*2+1, 1, i%4 == 3 ? '#a55a72' : '#cc7c90');
  q(-15,-56,31,2,K); q(0,-78,1,8,K); q(-1,-80,3,3,'#ffd36e');
  const cx = x, cy = base - 43*s, r = 8*s;
  disc(g, cx|0, cy|0, r+1|0, r+1|0, K); disc(g, cx|0, cy|0, r|0, r|0, lit ? '#fff2b0' : CREAM);
  for (let i = 0; i < 12; i++) R(g, cx + Math.sin(i*.5236)*(r-1), cy - Math.cos(i*.5236)*(r-1), 1, 1, '#8d7bab');
  const hand = (turn, len) => { for (let k = 0; k <= len; k += .5) R(g, cx + Math.sin(turn*6.283)*k, cy - Math.cos(turn*6.283)*k, 1, 1, K); };
  hand(minute/60, r-2); hand((11 + minute/60)/12, r*.55);
  R(g, cx-1, cy-1, 2, 2, '#e86f8f');
}
function ridge(base, amp, freq, col, floor, gapX) {
  for (let x = 0; x < W; x++) {
    let y = base - Math.abs(Math.sin(x*freq+1))*amp - Math.sin(x*freq*3.1)*2;
    if (gapX !== undefined) y += Math.max(0, 1 - Math.abs(x-gapX)/40) * amp;
    R(g, x, y, 1, floor - y, col);
  }
}
function meadow(top, a = '#2f5450', b = '#274743') {
  for (let x = 0; x < W; x++) R(g, x, top - Math.sin(x*.025+.6)*8, 1, H-top+12, a);
  for (let i = 0; i < 260; i++) R(g, (i*59)%W, top + 6 + (i*37)%Math.max(1, H-top), 1, 2, b);
}
function fireflies(t, n, from, strength = 1) {
  for (let i = 0; i < n; i++) {
    const x = (i*67)%W + (calm ? 0 : Math.sin(t*(.4+i%5*.15)+i)*9);
    const y = from + (i*101)%Math.max(1, H-from) + (calm ? 0 : Math.cos(t*.7+i)*6);
    const a = (.55 + .45*Math.sin(t*3+i)) * strength;
    glow(x, y, 4, a*2, '#f6ff9a'); g.globalAlpha = a; R(g, x, y, 1, 1, '#fbffc8'); g.globalAlpha = 1;
  }
}
// petals and confetti drifting down
function petalsFall(t, n = 12) {
  if (calm) return;
  const cols = ['#ffc2d4','#ffd36e','#8fd8e8','#c6a3e8'];
  for (let i = 0; i < n; i++) {
    const v = 6 + i%5*2, y = (i*61 + t*v) % H, x = (i*97 + t*v*.6 + Math.sin(t+i)*7) % W;
    const flip = Math.sin(t*4 + i) > 0;
    R(g, x, y, flip ? 2 : 1, flip ? 1 : 2, cols[i%4]);
  }
}
function paperLanterns(t, n) {
  for (let i = 0; i < n; i++) {
    const x = (i*53+20)%W + (calm ? 0 : Math.sin(t+i)*4) | 0;
    const y = calm ? (i*47)%(H*.5)+H*.2 : H - ((t*(7+i%4*2) + i*71) % (H+30));
    glow(x, y, 11, .8, '#ffb860'); R(g, x-3, y-4, 7, 8, K); R(g, x-2, y-3, 5, 6, '#ffd58a'); R(g, x-1, y+4, 3, 2, '#e86f8f');
  }
}
