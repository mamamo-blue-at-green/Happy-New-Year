// Scenes, taps, progress and the message card.
const $ = id => document.getElementById(id);
const stage = $('stage'), ui = $('ui'), card = $('card'), wipe = $('wipe'), toast = $('toast');
const SAVE = 'yearWorthCelebrating3';
let S = { mail:0, garden:0, night:0, party:0, flowers:[], stars:[] };
try {
  if (location.search.includes('reset')) localStorage.removeItem(SAVE);
  Object.assign(S, JSON.parse(localStorage.getItem(SAVE)));
} catch (e) {}
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} };
const count = () => S.mail + S.garden + S.night;

let scene, name, now = 0, start = 0, timers = [], busy = false;
const age = () => calm ? 99 : now - start;              // seconds since the scene opened
const later = (fn, ms) => timers.push(setTimeout(fn, calm ? 0 : ms));
const ease = k => { k = Math.max(0, Math.min(1, k)); return 1 - (1-k)**3; };

function el(tag, cls, html, parent = ui) {
  const e = document.createElement(tag); e.className = cls; e.innerHTML = html; parent.append(e); return e;
}
function button(cls, html, fn, parent) { const b = el('button', cls, html, parent); b.onclick = fn; return b; }
// an invisible tap area placed over something drawn on the canvas (x, y in art pixels)
function spot(x, y, w, h, html, fn, label) {
  const b = button('spot', html, fn);
  b.style.cssText = `left:${x/W*100}%;top:${y/H*100}%;width:${w}px;height:${h}px`;
  if (label) b.setAttribute('aria-label', label);
  return b;
}
const px = n => n * W / stage.clientWidth;             // screen pixels to art pixels
let toastTimer;
function say(text) {
  toast.textContent = text; toast.style.opacity = 1;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.style.opacity = 0, 3200);
}
function back() { button('btn back', 'Back to Map', () => go('map')); }
function heading(title, hint, light) { el('div', 'head' + (light ? ' light' : ''), `<h3>${title}</h3><p>${hint}</p>`); }

let after = null;
// quiet = true shows the card over a calm lantern night
function read(title, text, done, quiet) {
  if (card.open) return;
  $('ct').textContent = title; $('body').textContent = text; after = done || null;
  card.classList.toggle('quiet', !!quiet);
  if (quiet) { parts = []; rockets = []; flash = null; }
  stage.classList.toggle('reading', !!quiet);
  card.showModal(); $('scroll').scrollTop = 0; $('scroll').focus();
}
$('x').onclick = $('next').onclick = () => card.close();
card.onclose = () => { stage.classList.remove('reading'); const f = after; after = null; f && f(); };
const quietNow = () => card.open && card.classList.contains('quiet');

function enter(n) {
  timers.forEach(clearTimeout); timers = []; parts = []; rockets = []; flash = null; nextShot = now + .8;
  ui.innerHTML = ''; toast.style.opacity = 0;
  name = n; start = now;
  scene = SCENES[n]();
}
function go(n) {
  if (busy) return;
  busy = true; wipe.classList.add('on');
  setTimeout(() => { enter(n); wipe.classList.remove('on'); busy = false; }, calm ? 0 : 260);
}

const SCENES = {
  welcome() {
    const box = el('div', 'center top light', `<h1 class="fade">A Year Worth Celebrating</h1><p class="hi">Hellaur!</p><p class="fade">I made a little something for you. :)</p>`);
    button('btn fade', 'Open your little surprise', () => go('envelope'), el('div', 'center low', ''));
    return t => {
      sky(H*.82); starfield(H*.62, t); moon(W*.86, H*.06); clouds(H*.55, t);
      skyShow(1.1, .15, .85, .4, .56, .8);
      ridge(H*.7, 26, .031, '#322f66', H); town(H*.73, t); ridge(H*.76, 8, .052, '#2a3358', H);
      meadow(H*.77);
      cottage(g, W*.2|0, H*.77|0); glow(W*.2-9, H*.77-6, 13, 1, '#ffb860'); glow(W*.2+12, H*.77-6, 13, 1, '#ffb860');
      pine(g, W*.93|0, H*.78|0, 34, sway(t,1)); pine(g, W*.82|0, H*.76|0, 24, sway(t,3));
      lights(W*.3, H*.74, W*.82, H*.74, 10, t);
      for (let i = 0; i < 34; i++) tulip(g, (i*29)%W, H - 3 - (i*13)%(H*.07|0), TULIPS[i%5], sway(t,i), 1 + (i%3 == 0));
      drawParts(); fireflies(t, 18, H*.6); petalsFall(t, 16);
    };
  },

  envelope() {
    let openedAt = 0, hasRead = false;
    const cx = W/2|0, cy = H*.47|0;
    el('div', 'center top light', '<p class="fade">A little something, just because.</p>');
    const low = el('div', 'center low', '');
    const openLetter = () => read('A letter for you', CONTENT.intro, () => {
      if (hasRead) return;
      hasRead = true; low.innerHTML = '';
      button('btn fade', "Let's explore", () => go('map'), low).focus();
    });
    const hit = spot(cx, cy, 230, 170, '<span class="tag">For you.</span>', () => {
      if (openedAt) return openLetter();
      openedAt = now || .001; burst(cx, cy, 36, 1.7, TULIPS);
      later(() => button('btn fade', 'Read my letter', openLetter, low), 1100);
    }, 'Open the envelope addressed For you');
    hit.querySelector('.tag').style.transform = 'translateY(14px)';
    return t => {
      sky(H); starfield(H, t); skyShow(2.4, .1, .9, .12, .22, .55);
      meadow(H*.84); lights(0, H*.17, W*.5, H*.18, 10, t); lights(W*.5, H*.18, W, H*.16, 10, t);
      // scrapbook page
      const pt = H*.25|0, pb = H*.73|0;
      glow(cx, cy, 120, .5, '#ffcf8a');
      R(g,11,pt-1,W-22,pb-pt+2,K); R(g,12,pt,W-24,pb-pt,'#f7e6d0');
      for (let y = pt+14; y < pb; y += 12) R(g,12,y,W-24,1,'#e8d2bb');
      R(g,26,pt,1,pb-pt,'#e9b0bd');
      R(g,20,pt-5,38,10,'#c6a3e8cc'); R(g,W-58,pb-5,38,10,'#9fd0b4cc');
      R(g,W-44,pt+10,24,28,CREAM); R(g,W-41,pt+13,18,22,'#a9b8f0'); tulip(g,W-32,pt+31,'#f08fae');
      tulip(g,36,pb-10,'#c6a3e8',0,2); tulip(g,52,pb-7,'#f08fae',0,2); R(g,32,pb-16,28,3,'#e8c675');
      // envelope drops in, then the flap opens and the letter slides out
      const drop = ease(age()/.9), y = Math.round(cy - (1-drop)*H*.6 + (openedAt || calm ? 0 : Math.sin(t*2)*2));
      const k = openedAt ? ease((now-openedAt)/.5) : 0, k2 = openedAt ? ease((now-openedAt-.4)/.6) : 0;
      const w = 108, h = 68, l = cx-w/2, top = y-h/2;
      g.globalAlpha = .2; disc(g, cx, cy+h/2+10, 52, 4, K); g.globalAlpha = 1;
      const tri = (tip, fill) => { g.beginPath(); g.moveTo(l, top); g.lineTo(cx, tip); g.lineTo(l+w, top); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = K; g.lineWidth = 2; g.stroke(); };
      R(g,l-2,top-2,w+4,h+4,K); R(g,l,top,w,h,'#f3d9bd');
      if (k > .5) tri(top - 44*(k-.5)*2, '#e9c6a8');
      if (k2 > 0) { const ly = top + 6 - k2*40; R(g,l+9,ly,w-18,56,K); R(g,l+11,ly+2,w-22,52,'#fffdf5'); for (let i = 0; i < 6; i++) R(g,l+17,ly+9+i*7,w-34-(i%3)*9,2,'#c9b6cf'); }
      // front pocket
      g.beginPath(); g.moveTo(l, top+6); g.lineTo(cx, y+8); g.lineTo(l+w, top+6); g.lineTo(l+w, top+h); g.lineTo(l, top+h); g.closePath();
      g.fillStyle = CREAM; g.fill(); g.strokeStyle = K; g.lineWidth = 2; g.stroke();
      if (k <= .5) tri(y + 8 - (k*2)*(h/2+8), '#fbe8cf');
      // wax seal breaks in two
      const fall = openedAt ? (now-openedAt)*70 : 0;
      if (fall < 90) { g.globalAlpha = 1 - fall/90; disc(g, cx-fall*.25|0, y+6+fall|0, 7, 7, '#d9607f'); if (!openedAt) { R(g,cx-3,y+3,3,3,'#ffc2d4'); R(g,cx+1,y+3,3,3,'#ffc2d4'); R(g,cx-2,y+5,5,3,'#ffc2d4'); R(g,cx,y+8,1,2,'#ffc2d4'); } g.globalAlpha = 1; }
      petalsFall(t, 8); drawParts();
    };
  },

  map() {
    const unlocking = count() == 3 && !S.party;
    let minute = S.party ? 60 : 45 + count()*4, striking = false;
    const lit = { mail:S.mail, garden:S.garden, night:S.night };
    buildGround();
    const hud = el('div', 'tag', `Places explored ${count()}/3`); hud.id = 'hud'; hud.setAttribute('role','status');
    const area = { mail:[76,88,0], garden:[88,104,4], night:[88,106,0], mid:[120,104,4] };
    for (const k in PLACE) {
      const [w, h, dy] = area[k];
      const locked = k == 'mid' && count() < 3;
      spot(X(k), Y(k)+dy, w, h, `<span class="tag">${NAMES[k]}${locked ? ' 🔒' : ''}${S[k] ? ' ♥' : ''}</span>`, () => {
        if (locked) return say('It is not midnight yet. Visit all three places.');
        burst(X(k), Y(k)-8, 30, 1.5, TULIPS, .03);
        setTimeout(() => go(k == 'mid' ? 'midnight' : k), calm ? 0 : 280);
      }, locked ? 'Midnight, locked' : NAMES[k]);
    }
    if (unlocking) {
      say('The clock is about to strike twelve!');
      later(() => { striking = true; }, 700);
      S.party = 1; save();
      for (let i = 0; i < 20; i++) later(() => firework(W*(.12+.76*((i*.39)%1)), H*(.07+.17*((i*.63)%1)), .9), 2400 + i*260);
      later(() => say('It is midnight! Tap the clock tower.'), 3600);
    } else if (!count()) say('It is New Year’s Eve. Tap a place to light it up.');
    return t => {
      for (const k in lit) lit[k] += (S[k] - lit[k]) * .05;
      if (striking) minute = calm ? 60 : Math.min(60, minute + .06);
      drawMap(t, S, lit, minute, { garden: S.flowers.length == 8, night: S.stars.length == 5 });
      if (!unlocking) skyShow(S.party ? 1.1 : 2.8, .1, .9, .07, .15, S.party ? .7 : .5);
      drawParts();
    };
  },

  mail() {
    S.mail = 1; save();
    let openedAt = 0;
    const cx = W/2|0, cy = H*.52|0;
    back(); heading('Thank You', 'Tap the mailbox.', true);
    const readThanks = () => read('Thank You', CONTENT.thanks);
    spot(cx, cy+10, 170, 190, '', () => {
      if (openedAt) return readThanks();
      openedAt = now || .001; burst(cx, cy, 30, 1.6, TULIPS);
      later(() => {
        ui.querySelector('.head p').textContent = 'Tap the envelope.';
        button('btn fade', 'Open the envelope', readThanks, el('div', 'center low', ''));
        spot(cx, cy-62, 90, 80, '', readThanks, 'Open the envelope');
      }, 900);
    }, 'Open the mailbox');
    return t => {
      sky(H*.66); starfield(H*.5, t); clouds(H*.4, t);
      moon(W*.85, H*.23, '#252458'); skyShow(2, .1, .9, .24, .34, .65);
      ridge(H*.6, 24, .031, '#322f66', H); town(H*.63, t); ridge(H*.67, 8, .052, '#2a3358', H);
      meadow(H*.66);
      const k = openedAt ? ease((now-openedAt)/.45) : 0, k2 = openedAt ? ease((now-openedAt-.35)/.7) : 0;
      pine(g, W*.07|0, H*.72|0, 40, sway(t,1)); pine(g, W*.95|0, H*.7|0, 34, sway(t,3)); pine(g, W*.84|0, H*.68|0, 24, sway(t,2));
      cottage(g, W*.2|0, H*.66|0); glow(W*.2-9, H*.66-6, 12, 1, '#ffb860'); glow(W*.2+12, H*.66-6, 12, 1, '#ffb860');
      lights(0, H*.6, W*.5, H*.6, 12, t); lights(W*.5, H*.6, W, H*.58, 12, t);
      mailboxYard(t, cx, cy);
      // post and box
      R(g,cx-6,cy+20,12,H*.22|0,K); R(g,cx-4,cy+20,8,H*.22|0,'#a8754f'); R(g,cx-4,cy+20,3,H*.22|0,'#c08c62');
      disc(g,cx,cy-8,40,22,K); R(g,cx-40,cy-8,80,32,K); disc(g,cx,cy-8,38,20,'#8fa8d8'); R(g,cx-38,cy-8,76,30,'#8fa8d8');
      R(g,cx-30,cy-25,48,3,'#b7c9ee');
      // the door swings down
      if (k < .5) { R(g,cx-30,cy-10,42,30,K); R(g,cx-28,cy-8,38,26,'#7a93c8'); R(g,cx-12,cy-4,8,4,CREAM); }
      else { R(g,cx-30,cy-10,42,30,'#2f2745'); R(g,cx-34,cy+20,50,9,K); R(g,cx-32,cy+22,46,5,'#7a93c8'); }
      // the flag lifts
      const a = -k * Math.PI/2;
      g.save(); g.translate(cx+38, cy+2); g.rotate(a); R(g,0,-2,28,4,K); R(g,18,2,12,11,'#e86f8f'); g.restore();
      disc(g,cx+38,cy+2,3,3,K);
      for (let i = 0; i < 20; i++) tulip(g, (i*31+8)%W, cy + H*.22 + (i*17)%34, TULIPS[i%5], sway(t,i), 1+(i%2));
      gardenLantern(cx-52, cy+H*.21, t); gardenLantern(cx+52, cy+H*.21, t+2);
      gift(cx-16, cy+H*.22+8, 14, 11, '#c6a3e8'); gift(cx+15, cy+H*.22+10, 11, 9, '#8fd8e8');
      fireflies(t, 16, H*.35); glow(cx, cy, 55, k*.8, '#ffcf8a');
      if (k2 > 0) {
        const ey = cy + 4 - k2*66 + (calm ? 0 : Math.sin(t*2.5)*2);
        glow(cx, ey, 24, 1, '#ffe08a'); g.save(); g.translate(cx, ey|0); g.scale(2,2); smallEnvelope(0,0); g.restore();
      }
      petalsFall(t, 8); drawParts();
    };
  },

  garden() {
    S.garden = 1; save();
    back(); heading('Things I Appreciate About You', 'Tap a tulip.', true);
    const top = px(150), gap = (H - top - px(14)) / 4.3;
    const places = CONTENT.garden.map((m, i) => ({ x: W*(i%2 ? .73 : .27), y: top + gap*(i>>1) + gap*(.4 + (i%2)*.3), open: S.flowers.includes(i) ? 1 : 0, since: -9 }));
    const done = () => { if (S.flowers.length == 8) ui.querySelector('.head p').textContent = 'Your garden is in full bloom.'; };
    done();
    places.forEach((p, i) => {
      const m = CONTENT.garden[i];
      const b = spot(p.x, p.y+4, 150, Math.min(112, gap/px(1)), `<span class="label">${m.title}</span>`, () => {
        if (card.open) return;
        reveal();
        const first = !S.flowers.includes(i);
        p.since = now; if (first) { S.flowers.push(i); save(); }
        burst(p.x, p.y-16, 24, 1.1, [TULIPS[i], CREAM, '#ffd479']);
        later(() => read(m.title, m.text, first ? done : null), 800);
      }, `Tulip ${i+1}`);
      // the title stays hidden until this tulip has been opened
      const reveal = () => { b.querySelector('.label').style.visibility = 'visible'; b.removeAttribute('aria-label'); };
      if (S.flowers.includes(i)) reveal(); else b.querySelector('.label').style.visibility = 'hidden';
    });
    return t => {
      R(g,0,0,W,H,'#2c5248'); // night grass
      for (let n = 0; n < 320; n++) R(g,(n*59)%W,(n*83)%H,1,2,'#3d6b55');
      sky(top-px(16)); starfield(top-px(30), t, .6); skyShow(3, .06, .94, .04, .12, .4);
      for (let x = 3; x < W; x += 16) R(g,x,top-px(34),5,px(30)|0,'#b7aed0'); R(g,0,top-px(26),W,3,'#938ab0');
      lights(0, top-px(34), W*.5, top-px(34), 7, t); lights(W*.5, top-px(34), W, top-px(34), 7, t);
      gardenGround(t, top, places);
      places.forEach((p, i) => {
        flowerBed(p.x|0, p.y, i);
        if (p.open < 1 && S.flowers.includes(i)) p.open = Math.min(1, p.open + .03);
        const pop = now - p.since < .5 && !calm ? Math.sin((now-p.since)*6.28) * .7 : 0;
        if (p.open > .5) glow(p.x, p.y-16, 26, .7, TULIPS[i]);
        tulip(g, p.x-17, p.y+1, TULIPS[i], sway(t,i+2), 1, p.open);
        tulip(g, p.x+18, p.y, TULIPS[i], sway(t,i+4), 1, p.open);
        tulip(g, p.x|0, p.y+2, TULIPS[i], sway(t,i), 2 + pop, p.open);
      });
      for (let n = 0; n < 4; n++) gardenLantern(W/2 + (n%2 ? 11 : -11), top + gap*(n + .55), t + n);
      fireflies(t, 16, top);
      if (S.flowers.length == 8) for (let i = 0; i < 5; i++) butterfly(W/2 + Math.sin(t*.5+i*1.7)*W*.4|0, H*.55 + Math.cos(t*.8+i*2.3)*H*.3|0, t+i, TULIPS[(i+4)%8]);
      petalsFall(t, 10); drawParts();
    };
  },

  night() {
    S.night = 1; save();
    back(); heading('Little Reminders', 'Tap a star.', true);
    const top = px(150), unit = Math.min((H - top - px(80)) / 29, 4.9), cx = W/2, cy = top + 12*unit + Math.max(0, H - top - px(80) - 29*unit) * .4;
    const curve = a => [cx + 16*Math.sin(a)**3*unit, cy - (13*Math.cos(a) - 5*Math.cos(2*a) - 2*Math.cos(3*a) - Math.cos(4*a))*unit];
    const angles = [0, 1.15, 2.2, 4.083, 5.133, 6.283];
    const points = angles.slice(0,5).map(curve);
    const drawn = [0,1,2,3,4].map(i => S.stars.includes(i) ? 1 : 0);
    const done = () => { if (S.stars.length == 5) { ui.querySelector('.head p').textContent = 'All five stars are shining.'; burst(cx, cy, 60, 2.2, [CREAM,'#ff8fb4','#ffd36e'], 0); } };
    if (S.stars.length == 5) ui.querySelector('.head p').textContent = 'All five stars are shining.';
    points.forEach(([x,y], i) => {
      const m = CONTENT.night[i];
      const b = spot(x, y+px(18), 112, 100, `<span class="label">${m.title}</span>`, () => {
        if (card.open) return;
        reveal();
        const first = !S.stars.includes(i);
        if (first) { S.stars.push(i); save(); }
        burst(x, y, 22, 1, [CREAM,'#ffd36e'], 0);
        later(() => read(m.title, m.text, first ? done : null), 850);
      }, `Star ${i+1}`);
      const reveal = () => { b.querySelector('.label').style.visibility = 'visible'; b.removeAttribute('aria-label'); };
      if (S.stars.includes(i)) reveal(); else b.querySelector('.label').style.visibility = 'hidden';
    });
    return t => {
      R(g,0,0,W,H,'#23204a'); for (let i = 0; i < 5; i++) { g.globalAlpha = .08; disc(g,(i*67)%W,H*(.2+.14*i)|0,70,26,i%2?'#8f79b8':'#5f7fc0'); } g.globalAlpha = 1;
      milkyWay(); starfield(H, t, 1.4); skyShow(3.5, .1, .9, .74, .79, .4);
      stargazingSpot(t); fireflies(t, 12, H*.8);
      drawn.forEach((v, i) => {
        if (!S.stars.includes(i)) return;
        drawn[i] = calm ? 1 : Math.min(1, v + .018);
        for (let a = angles[i]; a <= angles[i] + (angles[i+1]-angles[i])*drawn[i]; a += .035) {
          const [x,y] = curve(a); R(g, x, y, 2, 2, '#f7a8c4');
        }
      });
      if (S.stars.length == 5) glow(cx, cy+2*unit, 62, .7 + (calm ? 0 : Math.sin(t*2)*.25), '#ff8fb4');
      points.forEach(([x,y], i) => {
        const on = S.stars.includes(i), r = on ? 9 : 7;
        glow(x, y, on ? 20 : 12, on ? 1.4 : .6 + (calm ? 0 : Math.sin(t*3+i)*.4), '#fff0a0');
        star(g, x|0, y|0, r, on ? '#ffe89a' : '#b9b2d8');
      });
      drawParts();
    };
  },

  midnight() {
    const readFinal = () => { read('Here’s to 2027', CONTENT.final, () => go('ending'), true); };
    back(); el('div', 'center top light', '<h3 class="fade">Here’s to 2027</h3>').style.marginTop = '56px';
    button('btn fade', 'Open the letter', readFinal, el('div', 'center low', ''));
    for (let i = 0; i < 16; i++) later(() => firework(W*(.1+.8*((i*.37)%1)), H*(.23+.2*((i*.61)%1)), 1), 1900 + i*240);
    return t => {
      if (quietNow()) return lanternNight(t);
      const minute = calm ? 60 : 55 + 5*ease(age()/2.2);
      festival(t, minute);
      drawParts(); petalsFall(t, 24);
    };
  },

  ending() {
    el('div', 'center top light fade', '<h1>Happy New Year, my love!</h1><p>Here’s to a year worth celebrating.</p>');
    const low = el('div', 'center low', '');
    button('btn fade', 'Explore again', () => go('map'), low);
    button('tag', 'Read the letter again', () => read('Here’s to 2027', CONTENT.final, null, true), low).style.minHeight = '44px';
    for (let i = 0; i < 6; i++) later(() => firework(W*(.14+.72*((i*.41)%1)), H*(.34+.14*((i*.57)%1)), 1, ['heart','tulip'][i%2]), 500 + i*550);
    return t => {
      if (quietNow()) return lanternNight(t);
      festival(t, 60); skyShow(.55, .08, .92, .26, .5, .85);
      drawParts(); paperLanterns(t, 7); petalsFall(t, 24);
    };
  }
};

// the town square at midnight
function festival(t, minute) {
  sky(H*.8); starfield(H*.6, t); moon(W*.86, H*.06);
  ridge(H*.7, 26, .031, '#322f66', H); town(H*.74, t); meadow(H*.76);
  clockTower(W/2|0, H*.8|0, 1.5, minute, minute >= 60, t);
  lights(0, H*.68, W*.42, H*.74, 10, t); lights(W*.58, H*.74, W, H*.68, 10, t);
  for (let i = 0; i < 70; i++) {
    const y = H*.8 + (i*19)%(H*.2|0);
    tulip(g, (i*29)%W, y|0, TULIPS[i%5], sway(t,i), y > H*.9 ? 2 : 1);
  }
}
// calm and warm, so the letter can be read in peace
function lanternNight(t) {
  sky(H); starfield(H*.8, t);
  glow(W/2, H*.55, 150, .7, '#ffb860');
  meadow(H*.9, '#2a3f4a', '#233640');
  paperLanterns(t*.45, 16); fireflies(t, 14, H*.6);
}

// ---- garden scenery ----
const gardenPathX = y => W/2 + Math.sin(y*.045)*9;
function gardenGround(t, top, places) {
  const stone = (x, y, rx) => { disc(g, x|0, y+1|0, rx, 3, '#1f3b36'); disc(g, x|0, y|0, rx, 3, '#8d8aa8'); R(g, x-rx+2, y-2, rx, 1, '#b5b2cc'); };
  // soft patches so the lawn is not one flat colour
  for (let n = 0; n < 14; n++) disc(g, (n*71)%W, top + (n*53)%Math.max(1, H-top)|0, 24, 9, n%2 ? '#315a4c' : '#284b44');
  // stepping stones wind from the gate, with a short branch to every bed
  for (let y = top - px(8), n = 0; y < H + 6; y += 9, n++) stone(gardenPathX(y) + (n%2 ? 2 : -2), y, 8 - n%3);
  for (const p of places) for (let k = 1; k < 3; k++) stone(p.x + (gardenPathX(p.y) - p.x)*(.38 + k*.2), p.y+3, 3);
  for (let n = 0; n < 60; n++) {
    const x = (n*67)%W, y = top + (n*41)%Math.max(1, H-top) | 0;
    if (Math.abs(x - gardenPathX(y)) < 16) continue;
    R(g, x+sway(t, n), y-2, 1, 3, '#5f9a6c');
    if (n%3 == 0) { R(g, x-1, y-3, 3, 1, '#d9c4f0'); R(g, x, y-4, 1, 3, '#d9c4f0'); R(g, x, y-3, 1, 1, '#ffd479'); }
  }
  // flower arch over the gate
  const gx = gardenPathX(top) | 0, gy = top - px(12) | 0;
  for (let a = 0; a <= 3.15; a += .09) {
    const x = gx - Math.cos(a)*17, y = gy - Math.sin(a)*17;
    R(g, x-2, y-2, 4, 4, '#3f6b50'); if ((a*11|0)%2) R(g, x-1, y-1, 2, 2, TULIPS[(a*11|0)%5]);
  }
  R(g, gx-19, gy, 4, 14, '#b7aed0'); R(g, gx+16, gy, 4, 14, '#b7aed0');
}
function flowerBed(x, y, i) {
  disc(g, x, y+4|0, 31, 8, '#1f3b36');
  disc(g, x, y+1|0, 27, 7, '#6e4a44'); disc(g, x, y|0, 24, 5, '#8c6252');
  for (let n = 0; n < 14; n++) {
    const a = n*.449 + i, sx = x + Math.cos(a)*28, sy = y+2 + Math.sin(a)*8;
    disc(g, sx|0, sy|0, 3, 2, n%2 ? '#8d8aa8' : '#a7a4c0');
  }
}
function gardenLantern(x, y, t) {
  glow(x, y-14, 24, calm ? .9 : .8 + .15*Math.sin(t*3), '#ffc870');
  disc(g, x|0, y+1|0, 5, 2, '#1f3b36'); R(g, x-1, y-12, 2, 13, K);
  R(g, x-3, y-19, 7, 8, K); R(g, x-2, y-18, 5, 6, '#ffe39a'); R(g, x-2, y-20, 5, 1, '#cc7c90');
}

// ---- mailbox and stargazing scenery ----
function gift(x, y, w, h, col) {
  R(g, x-w/2-1, y-h-1, w+2, h+2, K); R(g, x-w/2, y-h, w, h, col);
  R(g, x-1, y-h, 3, h, CREAM); R(g, x-w/2, y-h+3, w, 2, CREAM);
  R(g, x-4, y-h-3, 3, 2, '#e86f8f'); R(g, x+2, y-h-3, 3, 2, '#e86f8f'); R(g, x-1, y-h-2, 3, 2, '#e86f8f');
}
function mailboxYard(t, cx, cy) {
  const fy = cy + H*.15 | 0;
  for (let x = 2; x < W; x += 14) { R(g, x, fy-12, 5, 22, '#8f88ad'); R(g, x+1, fy-14, 3, 2, '#8f88ad'); R(g, x, fy-12, 1, 22, '#b7b0d0'); }
  R(g, 0, fy-6, W, 3, '#7a7399'); R(g, 0, fy+4, W, 3, '#7a7399');
  lights(0, fy-13, W*.5, fy-13, 5, t); lights(W*.5, fy-13, W, fy-13, 5, t);
  // stepping stones up to the post, getting bigger as they come closer
  for (let y = cy + H*.24, n = 0; y < H + 8; y += 9 + n, n++) {
    const x = cx + Math.sin(n*1.3)*10, rx = 9 + n*2;
    disc(g, x|0, y+2|0, rx, 3 + (n>>1), '#1f3b36'); disc(g, x|0, y|0, rx, 3 + (n>>1), '#8d8aa8'); R(g, x-rx+3, y-2-(n>>1), rx, 1, '#b5b2cc');
  }
}
function milkyWay() {
  for (let n = 0; n < 9; n++) glow(W*n/8, H*(.62 - n*.055), 38, .4, '#8f79b8');
  g.globalAlpha = .6;
  for (let n = 0; n < 140; n++) R(g, (n*37)%W, H*(.62 - ((n*37)%W)/W*.44) + (n*29)%34 - 17, 1, 1, n%5 ? '#b9aee0' : CREAM);
  g.globalAlpha = 1;
}
function stargazingSpot(t) {
  const shore = H*.84 | 0;
  moon(W*.88, shore-17, '#23204a');
  ridge(shore-4, 22, .03, '#1d2a48', H); town(shore, t);
  // lake with shimmering reflections
  R(g, 0, shore+2, W, H-shore, '#1f2f5c');
  for (let n = 0; n < 34; n++) {
    const x = (n*47 + (calm ? 0 : t*(2 + n%3)))%W, y = shore + 4 + (n*13)%Math.max(1, H-shore-6);
    R(g, x|0, y|0, 2 + n%4, 1, n%4 ? '#4d68a8' : '#ffd98a');
  }
  // the hill, with a blanket, two warm mugs, a lantern and a telescope
  const hy = H*.92 | 0;
  disc(g, W*.24|0, hy+26, 82, 34, '#20403c'); disc(g, W*.24|0, hy+28, 78, 32, '#2a5048');
  R(g, 18, hy-1, 46, 12, K); R(g, 19, hy, 44, 10, '#e9a0b8'); for (let x = 19; x < 62; x += 9) R(g, x, hy, 4, 10, CREAM);
  for (const x of [28, 40]) { R(g, x-1, hy-1, 8, 8, K); R(g, x, hy, 6, 6, '#c6a3e8'); R(g, x+1, hy+1, 4, 1, '#8c6252');
    if (!calm) for (let n = 0; n < 3; n++) { const f = (t*.6 + n/3 + x)%1; g.globalAlpha = .6*(1-f); R(g, x+3+Math.sin(f*7)*2, hy-2-f*11, 1, 2, CREAM); g.globalAlpha = 1; } }
  gardenLantern(72, hy+8, t);
  const tx = 92, ty = hy - 8;
  R(g, tx, ty, 2, 16, '#b7b0d0'); R(g, tx-5, ty+8, 2, 9, '#b7b0d0'); R(g, tx+5, ty+8, 2, 9, '#b7b0d0');
  for (let n = 0; n < 16; n++) { R(g, tx-7+n, ty+3-(n*.6|0), 3, 5, K); R(g, tx-6+n, ty+4-(n*.6|0), 1, 3, n > 11 ? '#ffd479' : '#d9b56c'); }
}

// ---- size and animation ----
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return false;
  const newH = Math.max(300, Math.round(195*h/w));
  if (newH == H && cv.width == 195) return false;
  H = newH; cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
  return true;
}
function frame(ms) {
  now = ms / 1000;
  if (scene) scene(calm ? 0 : now);
  requestAnimationFrame(frame);
}
addEventListener('resize', () => { if (resize() && name) enter(name); });   // e.g. Safari toolbar changes
Promise.all(Object.values(img).map(i => i.decode().catch(() => {}))).then(() => {
  resize(); enter('welcome'); requestAnimationFrame(frame);
});
