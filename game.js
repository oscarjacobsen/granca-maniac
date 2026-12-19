'use strict';
/* Summer Candy Maniac – et match-3-spill. Alt i én fil, ingen avhengigheter. */
(() => {
const W = 8, H = 8;
const COLORS = [
  { name: 'hjerter',   base: '#ff3b5c', light: '#ffb0c0', dark: '#a80d2c' },
  { name: 'appelsiner', base: '#ff8a1f', light: '#ffd29a', dark: '#b04e00' },
  { name: 'stjerner',  base: '#ffd31a', light: '#fff6b0', dark: '#b88400' },
  { name: 'kløvere',   base: '#3ccf4e', light: '#b6f7b0', dark: '#16752a' },
  { name: 'dråper',    base: '#2f9bff', light: '#b0dcff', dark: '#0a4fa8' },
  { name: 'diamanter', base: '#a64dff', light: '#e0b8ff', dark: '#56169e' },
];

/* ---------- Nivåer ----------
   layout: '.' vanlig rute, '#' hull, '1'/'2' is (antall lag)
   goal: {score} | {collect:[[farge,antall],...]} | {ice:true}
   t: poenggrense for stjerner */
const O = '........';
const LEVELS = [
  { moves: 15, colors: 4, goal: { score: 1200 }, t: 1200 },
  { moves: 18, colors: 5, goal: { score: 2000 }, t: 2000 },
  { moves: 20, colors: 5, goal: { collect: [[0, 15], [4, 15]] }, t: 2500 },
  { moves: 20, colors: 5, goal: { score: 3000 }, t: 3000, layout: [O, O, O, '...##...', '...##...', O, O, O] },
  { moves: 25, colors: 5, goal: { ice: true }, t: 3000, layout: [O, O, '..1111..', '..1111..', '..1111..', '..1111..', O, O] },
  { moves: 20, colors: 5, goal: { collect: [[2, 20], [3, 20], [5, 20]] }, t: 3500 },
  { moves: 25, colors: 6, goal: { score: 4500 }, t: 4500, layout: ['#......#', O, O, O, O, O, O, '#......#'] },
  { moves: 24, colors: 5, goal: { ice: true }, t: 4000, layout: ['11....11', '11....11', O, '...22...', '...22...', O, '11....11', '11....11'] },
  { moves: 22, colors: 6, goal: { collect: [[1, 25], [4, 25]] }, t: 4000 },
  { moves: 25, colors: 6, goal: { score: 6000 }, t: 6000, layout: ['##....##', '#......#', O, O, O, O, '#......#', '##....##'] },
  { moves: 26, colors: 5, goal: { ice: true }, t: 5000, layout: ['22222222', O, '11111111', O, O, '11111111', O, '22222222'] },
  { moves: 24, colors: 6, goal: { collect: [[0, 30], [2, 30]] }, t: 5000, layout: [O, '.##..##.', O, O, O, O, '.##..##.', O] },
  { moves: 22, colors: 6, goal: { score: 7000 }, t: 7000 },
  { moves: 28, colors: 6, goal: { ice: true }, t: 6000, layout: ['...##...', '..2222..', '.211112.', '#211112#', '#211112#', '.211112.', '..2222..', '...##...'] },
  { moves: 25, colors: 6, goal: { collect: [[3, 30], [4, 30], [5, 30]] }, t: 6000 },
  { moves: 26, colors: 6, goal: { score: 9000 }, t: 9000, layout: ['#..##..#', O, O, '##....##', '##....##', O, O, '#..##..#'] },
  { moves: 28, colors: 6, goal: { ice: true }, t: 7000, layout: ['11111111', '12222221', '12....21', '12.##.21', '12.##.21', '12....21', '12222221', '11111111'] },
  { moves: 22, colors: 6, goal: { collect: [[0, 35], [1, 35], [2, 35]] }, t: 7000 },
  { moves: 24, colors: 6, goal: { score: 11000 }, t: 11000, layout: ['.#.##.#.', O, O, O, O, O, O, '.#.##.#.'] },
  { moves: 30, colors: 6, goal: { ice: true }, t: 8000, layout: ['22222222', '22222222', '11111111', '11111111', '11111111', '11111111', '22222222', '22222222'] },
  { moves: 25, colors: 6, goal: { collect: [[5, 45], [4, 45]] }, t: 8000, layout: ['###..###', '##....##', '#......#', O, O, '#......#', '##....##', '###..###'] },
  { moves: 22, colors: 6, goal: { score: 13000 }, t: 13000 },
  { moves: 30, colors: 6, goal: { ice: true }, t: 9000, layout: ['2#2##2#2', '22222222', '21111112', '#211112#', '#211112#', '21111112', '22222222', '2#2##2#2'] },
  { moves: 26, colors: 6, goal: { collect: [[0, 40], [2, 40], [3, 40], [4, 40]] }, t: 10000 },
  { moves: 34, colors: 6, goal: { ice: true }, t: 12000, boss: true, layout: ['22222222', '2#2222#2', '22111122', '22111122', '22111122', '22111122', '2#2222#2', '22222222'] },
];

/* ---------- Historien ---------- */
const G = 'granca', B = 'baron';
const CHAPTERS = [
  { name: 'Godtebutikken', from: 0, scene: [
    [G, 'Hei! Jeg er Granca, og jeg driver det fargerikeste godteriet i hele byen. 🍭'],
    [B, 'Ho ho ho! Jeg er Isbaronen. Godteri er altfor søtt og altfor blidt. I natt fryser jeg hele fabrikken din!'],
    [G, 'Å nei! Han har frosset fabrikken og spredt søtsakene mine utover 25 rom.'],
    [G, 'Vil du hjelpe meg? Bytt søtsaker, få tre like på rad og knus isen, rom for rom. Vi starter i butikken!'],
  ], lines: ['Først må vi rydde opp i butikken!', 'Se så fine de er når de skinner igjen!', 'Kundene venter, la oss få fart på det!', 'Du er jo et naturtalent!', 'Ett rom igjen før kjelleren!'] },
  { name: 'Sjokoladekjelleren', from: 5, scene: [
    [G, 'Butikken er reddet! Men sporene etter Isbaronen går ned i sjokoladekjelleren.'],
    [B, 'Kjelleren er min nå! Der nede er det så mørkt at du aldri finner fram.'],
    [G, 'Mørkt? Vi har jo stjerner og diamanter. Bli med ned!'],
  ], lines: ['Det lukter sjokolade igjen!', 'Mmm, kjelleren tiner!', 'Pass deg for hullene i gulvet.', 'Isbaronen er sikkert sur nå. Bra!', 'Siste kjellerrom!'] },
  { name: 'Karamellfabrikken', from: 10, scene: [
    [G, 'Kjelleren er fri! Nå må vi få karamellmaskinene i gang igjen.'],
    [B, 'Grr! Den karamellen er så klissete at jeg mistet en istapp fra barten. Den skal fryses for alltid!'],
    [G, 'Ikke så lenge jeg har noe å si. Kom igjen!'],
  ], lines: ['Maskinene durer igjen!', 'Klissete, men herlig!', 'Bruk rakettene, de er raske!', 'Vi er over halvveis!', 'Nå er det bare fryselageret igjen før slottet.'] },
  { name: 'Fryselageret', from: 15, scene: [
    [B, 'Velkommen til fryselageret mitt. Her blir ALT til is, også godteriet ditt!'],
    [G, 'Han tror visst ikke at vi klarer det. Knus hver eneste isbit!'],
  ], lines: ['Brrr, det er kaldt her!', 'Bomber smelter is fortere!', 'Hvem trodde is kunne knuse så fint?', 'Vi er nesten der!', 'Ett rom til, så står vi ved slottet!'] },
  { name: 'Isbaronens slott', from: 20, scene: [
    [G, 'Der er slottet hans! Det glitrer av is fra kjeller til tårn.'],
    [B, 'Ingen kommer inn i slottet mitt. INGEN! Og i tronsalen venter den tykkeste isen du har sett.'],
    [G, 'Da tar vi den også. Vi er et team, du og jeg! 😉'],
  ], lines: ['Slottsporten knaker!', 'Han begynner å bli nervøs, jeg ser det!', 'Hold fokus, vi er så nære!', 'Neste rom er tronsalen...', 'Tronsalen! Nå knuser vi isen hans for godt!'] },
];
const ENDING = [
  [B, 'Stopp, stopp! Jeg gir meg! Ikke mer knusing!'],
  [B, 'Sannheten er... jeg var bare sur fordi ingen noen gang har gitt meg godteri.'],
  [G, 'Å, Isbaronen! Hvorfor sa du ikke det? Her, smak en kjærlighet. 🍭'],
  [B, 'Mmm... den er jo NYDELIG! Kan jeg bli din aller første faste kunde?'],
  [G, 'Selvsagt! Og du – takk for at du reddet fabrikken min. Du er en ekte Summer Candy Maniac! 😘'],
];
const chapterOf = (i) => { let ch = 0; CHAPTERS.forEach((c, k) => { if (i >= c.from) ch = k; }); return ch; };
const PORTRAIT = { granca: ['logo.svg', 'Granca'], baron: ['baron.svg', 'Isbaronen'] };
let scene = null;
function playScene(lines, done) {
  scene = { lines, i: 0, done };
  showSceneLine();
}
function showSceneLine() {
  const [who, text] = scene.lines[scene.i];
  const [img, name] = PORTRAIT[who];
  const lastLine = scene.i === scene.lines.length - 1;
  modal(`<div class="scene ${who}">
      <img src="${img}" alt="${name}">
      <div class="who">${name}</div>
      <p class="line">${text}</p>
      <div class="row">${scene.i === 0 ? '<button class="btn" data-act="skip">Hopp over</button>' : ''}
      <button class="btn green" data-act="scene">${lastLine ? 'Videre!' : 'Neste'}</button></div>
      <div class="dots">${scene.lines.map((_, k) => `<i class="${k === scene.i ? 'on' : ''}"></i>`).join('')}</div>
    </div>`);
}
function advanceScene(skip) {
  if (!scene) return;
  scene.i++;
  if (skip || scene.i >= scene.lines.length) { const d = scene.done; scene = null; hideModal(); if (d) d(); }
  else showSceneLine();
}

/* ---------- Lagring ---------- */
const SAVE_KEY = 'granca-maniac-v1';
let save = { unlocked: 1, stars: {}, best: {}, sound: true };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) {}
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };

/* ---------- Lyd ---------- */
let actx = null;
function tone(freq, dur = 0.12, type = 'sine', vol = 0.15, delay = 0) {
  if (!save.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t0 = actx.currentTime + delay;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    o.frequency.exponentialRampToValueAtTime(freq * 1.5, t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  } catch (e) {}
}
const sfx = {
  swap: () => tone(520, 0.08, 'triangle', 0.1),
  bad: () => { tone(220, 0.12, 'square', 0.06); tone(180, 0.15, 'square', 0.06, 0.1); },
  pop: (combo) => tone(500 + combo * 90 + Math.random() * 40, 0.12, 'sine', 0.14),
  special: () => { tone(700, 0.1, 'triangle', 0.12); tone(1050, 0.15, 'triangle', 0.12, 0.08); },
  blast: () => { tone(160, 0.3, 'sawtooth', 0.12); tone(90, 0.35, 'sine', 0.2); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.14, i * 0.13)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.18)),
};

/* ---------- Former ---------- */
function shapePath(ctx, k, s) {
  const r = s * 0.42;
  ctx.beginPath();
  switch (k) {
    case 0: // hjerte
      ctx.moveTo(0, r * 0.9);
      ctx.bezierCurveTo(-r * 1.35, r * 0.05, -r * 1.0, -r * 1.15, 0, -r * 0.5);
      ctx.bezierCurveTo(r * 1.0, -r * 1.15, r * 1.35, r * 0.05, 0, r * 0.9);
      break;
    case 1: // appelsin (rund)
      ctx.arc(0, r * 0.05, r * 0.88, 0, Math.PI * 2);
      break;
    case 2: { // stjerne
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r * 1.02;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr + r * 0.06);
      }
      break;
    }
    case 3: // kløver -> sekskant
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + i * Math.PI / 3;
        ctx.lineTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
      }
      break;
    case 4: // dråpe
      ctx.moveTo(0, -r * 1.0);
      ctx.bezierCurveTo(r * 0.35, -r * 0.5, r * 0.85, -r * 0.05, r * 0.8, r * 0.35);
      ctx.arc(0, r * 0.35, r * 0.8, 0, Math.PI, false);
      ctx.bezierCurveTo(-r * 0.85, -r * 0.05, -r * 0.35, -r * 0.5, 0, -r * 1.0);
      break;
    case 5: // diamant
      ctx.moveTo(0, -r * 0.95); ctx.lineTo(r * 0.85, -r * 0.2); ctx.lineTo(0, r * 0.95); ctx.lineTo(-r * 0.85, -r * 0.2);
      break;
    default:
      ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
  }
  ctx.closePath();
}

function drawGem(ctx, k, s) {
  const col = COLORS[k];
  ctx.save();
  ctx.lineJoin = 'round';
  shapePath(ctx, k, s);
  const g = ctx.createRadialGradient(-s * 0.12, -s * 0.15, s * 0.02, 0, 0, s * 0.5);
  g.addColorStop(0, col.light); g.addColorStop(0.45, col.base); g.addColorStop(1, col.dark);
  ctx.fillStyle = g;
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = s * 0.06; ctx.shadowOffsetY = s * 0.03;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = Math.max(1.5, s * 0.035); ctx.strokeStyle = col.dark; ctx.stroke();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath(); ctx.ellipse(-s * 0.1, -s * 0.18, s * 0.2, s * 0.1, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.beginPath(); ctx.arc(-s * 0.17, -s * 0.2, s * 0.035, 0, Math.PI * 2); ctx.fill();
  if (k === 5) { // fasetter
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = s * 0.02;
    ctx.beginPath(); ctx.moveTo(-s * 0.36, -s * 0.08); ctx.lineTo(s * 0.36, -s * 0.08); ctx.moveTo(0, -s * 0.4); ctx.lineTo(0, s * 0.4); ctx.stroke();
  }
  ctx.restore();
}

function drawLolly(ctx, s) { // regnbue-kjærlighet (spesial)
  const r = s * 0.4;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = s * 0.08; ctx.shadowOffsetY = s * 0.03;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.clip();
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, i * Math.PI / 3 + 0.2, (i + 1) * Math.PI / 3 + 0.2); ctx.closePath();
    ctx.fillStyle = COLORS[i].base; ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = s * 0.055; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let a = 0; a < Math.PI * 6; a += 0.15) {
    const rr = (a / (Math.PI * 6)) * r;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.stroke();
  const g = ctx.createRadialGradient(-r * 0.4, -r * 0.4, 0, 0, 0, r);
  g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)');
  ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.lineWidth = s * 0.04; ctx.strokeStyle = '#fff'; ctx.stroke();
}

function drawSpecialOverlay(ctx, k, special, s) {
  ctx.save();
  if (special === 'h' || special === 'v') {
    shapePath(ctx, k, s); ctx.clip();
    if (special === 'v') ctx.rotate(Math.PI / 2);
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (const y of [-0.16, 0, 0.16]) ctx.fillRect(-s * 0.5, y * s - s * 0.035, s, s * 0.07);
    ctx.restore(); ctx.save();
    if (special === 'v') ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = s * 0.02;
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(d * s * 0.47, 0); ctx.lineTo(d * s * 0.36, -s * 0.08); ctx.lineTo(d * s * 0.36, s * 0.08); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  } else if (special === 'bomb') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.46, 0, Math.PI * 2);
    ctx.lineWidth = s * 0.07; ctx.strokeStyle = 'rgba(255,240,120,.95)'; ctx.stroke();
    ctx.setLineDash([s * 0.06, s * 0.06]); ctx.lineWidth = s * 0.035; ctx.strokeStyle = '#ff2f7a'; ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? s * 0.04 : s * 0.1; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/* ---------- Tilstand ---------- */
const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
let cell = 48, dpr = 1;
const sprites = new Map();
function sprite(color, special) {
  const key = color + ':' + (special || '');
  if (sprites.has(key)) return sprites.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = Math.ceil(cell * dpr);
  const g = c.getContext('2d');
  g.scale(dpr, dpr); g.translate(cell / 2, cell / 2);
  if (special === 'rainbow' || color < 0) drawLolly(g, cell);
  else { drawGem(g, color, cell); if (special) drawSpecialOverlay(g, color, special, cell); }
  sprites.set(key, c);
  return c;
}

const S = {
  li: 0, level: null, grid: [], mask: [], ice: [], tiles: [], score: 0, moves: 0,
  remaining: null, busy: false, over: true, sel: null, idle: 0, hint: null,
  particles: [], beams: [], texts: [], shake: 0, nextId: 1, iceLeft: 0,
};
window.GM = S; // for testing/feilsøking

const ease = {
  inOut: (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  inQuad: (t) => t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
};

function newTile(color, r, c, special = null) {
  return { id: S.nextId++, color, special, r, c, x: c, y: r, fx: c, fy: r, tx: c, ty: r, t: 1, dur: 1, ease: ease.inOut, pop: 1, die: -1, land: 1 };
}
function moveTile(t, r, c, dur, e = ease.inOut) {
  t.fx = t.x; t.fy = t.y; t.r = r; t.c = c; t.tx = c; t.ty = r; t.t = 0; t.dur = Math.max(0.01, dur); t.ease = e;
}
const inBoard = (r, c) => r >= 0 && r < H && c >= 0 && c < W && S.mask[r][c];
const randColor = () => Math.floor(Math.random() * S.level.colors);

/* ---------- Animasjonssløyfe ---------- */
let waiters = [];
const anim = () => new Promise((res) => waiters.push(res));
const wait = (ms) => new Promise((res) => setTimeout(res, ms));
function settled() {
  for (const t of S.tiles) if (t.t < t.dur || t.die >= 0) return false;
  return true;
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  requestAnimationFrame(frame);
  update(dt);
  try { draw(now / 1000); } catch (e) { console.error(e); }
  if (waiters.length && settled()) { const w = waiters; waiters = []; w.forEach((f) => f()); }
}

function update(dt) {
  for (const t of S.tiles) {
    if (t.t < t.dur) {
      t.t = Math.min(t.dur, t.t + dt);
      const k = t.ease(t.t / t.dur);
      t.x = t.fx + (t.tx - t.fx) * k; t.y = t.fy + (t.ty - t.fy) * k;
      if (t.t >= t.dur && t.ease === ease.inQuad) t.land = 0;
    }
    if (t.pop < 1) t.pop = Math.min(1, t.pop + dt * 3.5);
    if (t.land < 1) t.land = Math.min(1, t.land + dt * 6);
    if (t.die >= 0) t.die += dt * 4.5;
  }
  S.tiles = S.tiles.filter((t) => t.die < 1);
  for (const p of S.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 9 * dt; p.rot += p.vr * dt; }
  S.particles = S.particles.filter((p) => p.life > 0);
  for (const b of S.beams) b.life -= dt;
  S.beams = S.beams.filter((b) => b.life > 0);
  for (const tx of S.texts) { tx.life -= dt; tx.y -= dt * 0.8; }
  S.texts = S.texts.filter((tx) => tx.life > 0);
  S.shake = Math.max(0, S.shake - dt * 2);
  if (!S.busy && !S.over) {
    S.idle += dt;
    if (S.idle > 6 && !S.hint) S.hint = findMove();
  }
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function draw(time) {
  const size = cell * W;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);
  if (!S.level || S.mask.length !== H) return;
  ctx.save();
  if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 12, (Math.random() - 0.5) * S.shake * 12);
  // ruter + is
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    if (!S.mask[r][c]) continue;
    const x = c * cell, y = r * cell;
    ctx.fillStyle = (r + c) % 2 ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.18)';
    roundRect(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, cell * 0.18); ctx.fill();
    const ice = S.ice[r][c];
    if (ice > 0) {
      const g = ctx.createLinearGradient(x, y, x + cell, y + cell);
      g.addColorStop(0, ice > 1 ? 'rgba(235,252,255,.95)' : 'rgba(220,248,255,.7)');
      g.addColorStop(1, ice > 1 ? 'rgba(90,190,255,.95)' : 'rgba(120,210,255,.6)');
      ctx.fillStyle = g; roundRect(ctx, x + 2, y + 2, cell - 4, cell - 4, cell * 0.16); ctx.fill();
      ctx.lineWidth = ice > 1 ? 3 : 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + cell * 0.15, y + cell * 0.45); ctx.lineTo(x + cell * 0.45, y + cell * 0.15);
      if (ice > 1) { ctx.moveTo(x + cell * 0.55, y + cell * 0.85); ctx.lineTo(x + cell * 0.85, y + cell * 0.55); }
      ctx.stroke();
    }
  }
  if (S.sel && !S.busy) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    roundRect(ctx, S.sel.c * cell + 2, S.sel.r * cell + 2, cell - 4, cell - 4, cell * 0.2); ctx.stroke();
  }
  // brikker (klippet til brettet, så nye brikker glir inn ovenfra)
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, size, size); ctx.clip();
  const hintIds = S.hint && S.idle > 6 ? S.hint.map(([r, c]) => S.grid[r][c] && S.grid[r][c].id) : [];
  for (const t of S.tiles) {
    let sc = 1, alpha = 1, dx = 0, dy = 0, sx = 1, sy = 1;
    if (t.pop < 1) sc *= 1 + Math.sin(t.pop * Math.PI) * 0.3;
    if (t.land < 1) { const k = Math.sin(t.land * Math.PI) * 0.12; sx = 1 + k; sy = 1 - k; dy = k * 0.5; }
    if (t.die >= 0) { sc *= Math.max(0, 1 - t.die) * (1 + t.die * 0.4); alpha = Math.max(0, 1 - t.die); }
    if (hintIds.includes(t.id)) sc *= 1 + Math.sin(time * 10) * 0.08;
    if (t.special && t.die < 0) sc *= 1 + Math.sin(time * 5 + t.id) * 0.03;
    const img = sprite(t.color, t.special);
    const w = cell * sc;
    ctx.globalAlpha = alpha;
    ctx.save();
    ctx.translate((t.x + 0.5 + dx) * cell, (t.y + 0.5 + dy) * cell);
    ctx.scale(sx, sy);
    ctx.drawImage(img, -w / 2, -w / 2, w, w);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  // frost oppå brikker som står i is
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const ice = S.mask[r][c] && S.ice[r][c];
    if (!ice) continue;
    const x = c * cell, y = r * cell;
    ctx.fillStyle = ice > 1 ? 'rgba(200,240,255,.45)' : 'rgba(210,245,255,.25)';
    roundRect(ctx, x + 2, y + 2, cell - 4, cell - 4, cell * 0.16); ctx.fill();
    ctx.lineWidth = ice > 1 ? 3 : 2; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.moveTo(x + 5, y + 5); ctx.lineTo(x + cell * 0.3, y + 5); ctx.lineTo(x + 5, y + cell * 0.3); ctx.fill();
    if (ice > 1) { ctx.beginPath(); ctx.moveTo(x + cell - 5, y + cell - 5); ctx.lineTo(x + cell * 0.7, y + cell - 5); ctx.lineTo(x + cell - 5, y + cell * 0.7); ctx.fill(); }
  }
  ctx.restore();
  // stråler
  for (const b of S.beams) {
    const a = Math.min(1, b.life / 0.25);
    ctx.globalAlpha = a;
    const g = b.dir === 'h' ? ctx.createLinearGradient(0, (b.r) * cell, 0, (b.r + 1) * cell) : ctx.createLinearGradient(b.c * cell, 0, (b.c + 1) * cell, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,220,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    if (b.dir === 'h') ctx.fillRect(0, b.r * cell, size, cell);
    else if (b.dir === 'v') ctx.fillRect(b.c * cell, 0, cell, size);
    else {
      const rg = ctx.createRadialGradient((b.c + 0.5) * cell, (b.r + 0.5) * cell, 0, (b.c + 0.5) * cell, (b.r + 0.5) * cell, cell * b.rad);
      rg.addColorStop(0, 'rgba(255,255,200,.95)'); rg.addColorStop(1, 'rgba(255,120,60,0)');
      ctx.fillStyle = rg; ctx.fillRect((b.c + 0.5 - b.rad) * cell, (b.r + 0.5 - b.rad) * cell, cell * b.rad * 2, cell * b.rad * 2);
    }
  }
  ctx.globalAlpha = 1;
  // partikler
  for (const p of S.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.fillStyle = p.color;
    ctx.save(); ctx.translate(p.x * cell, p.y * cell); ctx.rotate(p.rot);
    ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); ctx.restore();
  }
  ctx.globalAlpha = 1;
  // tekster
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const tx of S.texts) {
    ctx.globalAlpha = Math.min(1, tx.life * 2.5);
    ctx.font = `900 ${tx.size * cell}px "Trebuchet MS", system-ui, sans-serif`;
    ctx.lineWidth = Math.max(3, tx.size * cell * 0.15); ctx.strokeStyle = '#7a1240'; ctx.lineJoin = 'round';
    ctx.strokeText(tx.text, tx.x * cell, tx.y * cell);
    ctx.fillStyle = tx.color; ctx.fillText(tx.text, tx.x * cell, tx.y * cell);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/* ---------- Spill-logikk ---------- */
function colorGrid() { return S.grid.map((row) => row.map((t) => (t ? t.color : null))); }

function findGroups() {
  const g = S.grid, runs = [];
  const same = (a, b) => a && b && a.color >= 0 && a.color === b.color && a.die < 0 && b.die < 0;
  for (let r = 0; r < H; r++) {
    let c = 0;
    while (c < W) {
      let e = c + 1;
      while (e < W && same(g[r][c], g[r][e])) e++;
      if (e - c >= 3) { const cells = []; for (let x = c; x < e; x++) cells.push([r, x]); runs.push({ dir: 'h', cells }); }
      c = e;
    }
  }
  for (let c = 0; c < W; c++) {
    let r = 0;
    while (r < H) {
      let e = r + 1;
      while (e < H && same(g[r][c], g[e][c])) e++;
      if (e - r >= 3) { const cells = []; for (let y = r; y < e; y++) cells.push([y, c]); runs.push({ dir: 'v', cells }); }
      r = e;
    }
  }
  // slå sammen løp som deler ruter (L/T-former)
  const parent = runs.map((_, i) => i);
  const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const owner = new Map();
  runs.forEach((run, i) => run.cells.forEach(([r, c]) => {
    const k = r * W + c;
    if (owner.has(k)) parent[find(i)] = find(owner.get(k)); else owner.set(k, i);
  }));
  const groups = new Map();
  runs.forEach((run, i) => {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, { runs: [], keys: new Set(), cells: [] });
    const gr = groups.get(root); gr.runs.push(run);
    run.cells.forEach(([r, c]) => { const k = r * W + c; if (!gr.keys.has(k)) { gr.keys.add(k); gr.cells.push([r, c]); } });
  });
  return [...groups.values()];
}

function specialFor(group) {
  const maxLen = Math.max(...group.runs.map((r) => r.cells.length));
  const hasH = group.runs.some((r) => r.dir === 'h'), hasV = group.runs.some((r) => r.dir === 'v');
  if (maxLen >= 5) return 'rainbow';
  if (hasH && hasV) return 'bomb';
  if (maxLen === 4) return group.runs[0].dir === 'h' ? 'v' : 'h';
  return null;
}

function mostCommonColor(excludeSet) {
  const count = new Array(COLORS.length).fill(0);
  for (const t of S.tiles) if (t.die < 0 && t.color >= 0 && !(excludeSet && excludeSet.has(t))) count[t.color]++;
  let best = 0; count.forEach((n, i) => { if (n > count[best]) best = i; });
  return best;
}

function addParticles(r, c, color, n = 7) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 4;
    S.particles.push({ x: c + 0.5, y: r + 0.5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, life: 0.5 + Math.random() * 0.4,
      color, s: cell * (0.08 + Math.random() * 0.08), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 });
  }
}
function floatText(text, x, y, size = 0.5, color = '#fff', life = 0.9) { S.texts.push({ text, x, y, size, color, life }); }

function killTile(t, r, c, combo) {
  t.die = 0;
  const pts = (t.special ? 60 : 20) * combo;
  S.score += pts;
  if (S.ice[r][c] > 0) { S.ice[r][c]--; S.score += 50; S.iceLeft--; addParticles(r, c, '#dff7ff', 6); }
  if (S.remaining && t.color >= 0 && S.remaining[t.color] > 0) S.remaining[t.color]--;
  addParticles(r, c, t.color >= 0 ? COLORS[t.color].base : '#fff');
}

function specialArea(t, r, c) {
  const out = [];
  if (t.special === 'h') { for (let x = 0; x < W; x++) out.push([r, x]); S.beams.push({ dir: 'h', r, c, life: 0.35 }); sfx.special(); }
  else if (t.special === 'v') { for (let y = 0; y < H; y++) out.push([y, c]); S.beams.push({ dir: 'v', r, c, life: 0.35 }); sfx.special(); }
  else if (t.special === 'bomb') {
    for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) out.push([y, x]);
    S.beams.push({ dir: 'b', r, c, rad: 1.8, life: 0.4 }); S.shake = 0.6; sfx.blast();
  } else if (t.special === 'rainbow') {
    const k = mostCommonColor();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = S.grid[y][x]; if (o && o.color === k) out.push([y, x]); }
    S.beams.push({ dir: 'b', r, c, rad: 3, life: 0.5 }); sfx.special();
  }
  return out;
}

function destroyCells(cells, combo = 1, exclude = new Set()) {
  const q = cells.slice(); let n = 0;
  while (q.length) {
    const [r, c] = q.shift();
    if (!inBoard(r, c)) continue;
    const t = S.grid[r][c];
    if (!t || exclude.has(t)) continue;
    S.grid[r][c] = null;
    killTile(t, r, c, combo); n++;
    if (t.special) q.push(...specialArea(t, r, c));
  }
  return n;
}

function clearGroups(groups, swapped, combo) {
  const exclude = new Set(), creations = [];
  for (const g of groups) {
    const kind = specialFor(g);
    if (g.cells.length > 3) S.score += 40 * (g.cells.length - 3) * combo;
    if (!kind) continue;
    let pos = null;
    if (swapped) for (const t of swapped) if (g.keys.has(t.r * W + t.c)) pos = [t.r, t.c];
    if (!pos && kind === 'bomb') {
      const h = g.runs.find((r) => r.dir === 'h'), v = g.runs.find((r) => r.dir === 'v');
      const hv = h.cells.find(([r1, c1]) => v.cells.some(([r2, c2]) => r1 === r2 && c1 === c2));
      if (hv) pos = hv;
    }
    if (!pos) { const longest = g.runs.reduce((a, b) => (b.cells.length > a.cells.length ? b : a)); pos = longest.cells[Math.floor(longest.cells.length / 2)]; }
    let t = S.grid[pos[0]][pos[1]];
    if (!t || t.special) t = g.cells.map(([r, c]) => S.grid[r][c]).find((o) => o && !o.special);
    if (t) { exclude.add(t); creations.push([t, kind]); }
  }
  const all = []; groups.forEach((g) => all.push(...g.cells));
  const cx = all.reduce((s, [, c]) => s + c, 0) / all.length + 0.5, cy = all.reduce((s, [r]) => s + r, 0) / all.length + 0.5;
  const before = S.score;
  destroyCells(all, combo, exclude);
  for (const [t, kind] of creations) {
    t.special = kind; if (kind === 'rainbow') t.color = -1; t.pop = 0;
    // brikken som ble spesial teller også som samlet
    if (S.remaining && kind !== 'rainbow' && S.remaining[t.color] > 0) S.remaining[t.color]--;
    if (S.ice[t.r][t.c] > 0) { S.ice[t.r][t.c]--; S.iceLeft--; }
  }
  if (creations.length) sfx.special();
  sfx.pop(combo);
  floatText('+' + (S.score - before), cx, cy, 0.42, '#fff6a8');
}

async function collapse() {
  let any = false;
  for (let c = 0; c < W; c++) {
    const rows = [];
    for (let r = H - 1; r >= 0; r--) if (S.mask[r][c]) rows.push(r);
    const existing = rows.map((r) => S.grid[r][c]).filter(Boolean);
    rows.forEach((r) => (S.grid[r][c] = null));
    rows.forEach((r, i) => {
      if (i < existing.length) {
        const t = existing[i]; S.grid[r][c] = t;
        if (t.r !== r || t.y !== r) { moveTile(t, r, c, 0.1 + Math.sqrt(Math.max(0.2, r - t.y)) * 0.09, ease.inQuad); any = true; }
      } else {
        const k = i - existing.length;
        const t = newTile(randColor(), r, c);
        t.y = t.fy = -1 - k;
        S.tiles.push(t); S.grid[r][c] = t;
        moveTile(t, r, c, 0.1 + Math.sqrt(r - t.y) * 0.09, ease.inQuad); any = true;
      }
    });
  }
  if (any) await anim();
}

async function settle(swapped) {
  let combo = 0;
  while (true) {
    await collapse();
    const groups = findGroups();
    if (!groups.length) break;
    combo++;
    clearGroups(groups, swapped, combo);
    swapped = null;
    if (combo === 2) praise('Søtt!');
    if (combo === 3) praise('Herlig!');
    if (combo === 4) praise('Nydelig!');
    if (combo === 6) praise('Granca Mani!');
    updateHUD();
    await anim();
  }
}

function praise(word) {
  floatText(word, W / 2, H / 2, 1.0, '#ffe14d', 1.2);
  speak(word);
}

function isSwapCombo(a, b) {
  return a.color < 0 || b.color < 0 || (a.special && b.special);
}

async function doCombo(a, b) {
  // a ble flyttet til b sin plass, så b-posisjonen er sentrum
  const r = a.r, c = a.c;
  const cells = [];
  if (a.color < 0 && b.color < 0) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) cells.push([y, x]);
    a.special = b.special = null;
    S.beams.push({ dir: 'b', r, c, rad: 8, life: 0.7 }); S.shake = 1; sfx.blast();
  } else if (a.color < 0 || b.color < 0) {
    const rb = a.color < 0 ? a : b, other = a.color < 0 ? b : a;
    const k = other.color;
    rb.special = null; rb.color = k; // regnbuen forsvinner sammen med fargen
    if (other.special) {
      const sp = other.special;
      for (const t of S.tiles) if (t.die < 0 && t.color === k) { t.special = sp === 'bomb' ? 'bomb' : (Math.random() < 0.5 ? 'h' : 'v'); t.pop = 0; }
      sfx.special(); await wait(450);
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = S.grid[y][x]; if (t && t.color === k) cells.push([y, x]); }
    S.beams.push({ dir: 'b', r: rb.r, c: rb.c, rad: 3, life: 0.5 }); sfx.special();
  } else {
    const sa = a.special, sb = b.special;
    a.special = b.special = null;
    const lines = (s) => s === 'h' || s === 'v';
    if (lines(sa) && lines(sb)) {
      for (let x = 0; x < W; x++) cells.push([r, x]);
      for (let y = 0; y < H; y++) cells.push([y, c]);
      S.beams.push({ dir: 'h', r, c, life: 0.4 }, { dir: 'v', r, c, life: 0.4 }); sfx.special();
    } else if (sa === 'bomb' && sb === 'bomb') {
      for (let y = r - 2; y <= r + 2; y++) for (let x = c - 2; x <= c + 2; x++) cells.push([y, x]);
      S.beams.push({ dir: 'b', r, c, rad: 3, life: 0.5 }); S.shake = 1; sfx.blast();
    } else {
      for (let d = -1; d <= 1; d++) {
        for (let x = 0; x < W; x++) cells.push([r + d, x]);
        for (let y = 0; y < H; y++) cells.push([y, c + d]);
        S.beams.push({ dir: 'h', r: r + d, c, life: 0.45 }, { dir: 'v', r, c: c + d, life: 0.45 });
      }
      S.shake = 0.8; sfx.blast();
    }
  }
  const before = S.score;
  destroyCells(cells, 2);
  floatText('+' + (S.score - before), c + 0.5, r + 0.5, 0.5, '#fff6a8');
  praise(['Boom!', 'Wow!', 'Fantastisk!'][Math.floor(Math.random() * 3)]);
  updateHUD();
  await anim();
}

function swapTiles(a, b) {
  const ta = S.grid[a.r][a.c], tb = S.grid[b.r][b.c];
  S.grid[a.r][a.c] = tb; S.grid[b.r][b.c] = ta;
  moveTile(ta, b.r, b.c, 0.18); moveTile(tb, a.r, a.c, 0.18);
}

async function trySwap(a, b) {
  if (S.busy || S.over) return false;
  if (!inBoard(a.r, a.c) || !inBoard(b.r, b.c)) return false;
  if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return false;
  const ta = S.grid[a.r][a.c], tb = S.grid[b.r][b.c];
  if (!ta || !tb) return false;
  S.busy = true; S.sel = null; S.hint = null; S.idle = 0;
  sfx.swap();
  swapTiles(a, b);
  await anim();
  let ok = true;
  if (isSwapCombo(ta, tb)) {
    S.moves--; updateHUD();
    await doCombo(ta, tb);
    await settle(null);
  } else if (findGroups().length) {
    S.moves--; updateHUD();
    await settle([ta, tb]);
  } else {
    ok = false; sfx.bad();
    swapTiles(a, b);
    await anim();
  }
  if (ok) await endOfMove();
  S.busy = false; S.idle = 0;
  return ok;
}

function goalsMet() {
  const g = S.level.goal;
  if (g.score) return S.score >= g.score;
  if (g.collect) return S.remaining.every((n) => !n);
  if (g.ice) return S.iceLeft <= 0;
  return false;
}

async function endOfMove() {
  updateHUD();
  if (goalsMet()) { await bonusRound(); return finish(true); }
  if (S.moves <= 0) return finish(false);
  if (!findMove()) {
    speak('Ingen trekk igjen – jeg stokker!');
    floatText('Stokker!', W / 2, H / 2, 0.9, '#fff', 1.2);
    await wait(500);
    await shuffle();
  }
}

async function bonusRound() {
  if (S.moves <= 0) return;
  praise('Granca Mani!');
  await wait(600);
  const n = Math.min(S.moves, 6);
  for (let i = 0; i < n; i++) {
    const cands = S.tiles.filter((t) => t.die < 0 && t.color >= 0 && !t.special && S.grid[t.r][t.c] === t);
    if (!cands.length) break;
    const t = cands[Math.floor(Math.random() * cands.length)];
    t.special = Math.random() < 0.5 ? 'h' : 'v'; t.pop = 0;
    S.moves--; S.score += 100; updateHUD(); tone(600 + i * 60, 0.1, 'triangle', 0.1);
    await wait(130);
  }
  S.score += S.moves * 300; S.moves = 0; updateHUD();
  await wait(300);
  const specials = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = S.grid[y][x]; if (t && t.special) specials.push([y, x]); }
  destroyCells(specials, 1);
  updateHUD();
  await anim();
  await settle(null);
  updateHUD();
}

function hasMatchAt(cg, r, c) {
  const k = cg[r][c];
  if (k == null || k < 0) return false;
  let n = 1;
  for (let x = c - 1; x >= 0 && cg[r][x] === k; x--) n++;
  for (let x = c + 1; x < W && cg[r][x] === k; x++) n++;
  if (n >= 3) return true;
  n = 1;
  for (let y = r - 1; y >= 0 && cg[y][c] === k; y--) n++;
  for (let y = r + 1; y < H && cg[y][c] === k; y++) n++;
  return n >= 3;
}

function findMove() {
  const cg = colorGrid();
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const t = S.grid[r][c];
    if (!t) continue;
    for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const r2 = r + dr, c2 = c + dc;
      if (!inBoard(r2, c2) || !S.grid[r2][c2]) continue;
      const u = S.grid[r2][c2];
      if (isSwapCombo(t, u)) return [[r, c], [r2, c2]];
      const tmp = cg[r][c]; cg[r][c] = cg[r2][c2]; cg[r2][c2] = tmp;
      const ok = hasMatchAt(cg, r, c) || hasMatchAt(cg, r2, c2);
      cg[r2][c2] = cg[r][c]; cg[r][c] = tmp;
      if (ok) return [[r, c], [r2, c2]];
    }
  }
  return null;
}

async function shuffle() {
  const cellsList = [];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (S.grid[r][c]) cellsList.push([r, c]);
  const tiles = cellsList.map(([r, c]) => S.grid[r][c]);
  for (let tries = 0; tries < 200; tries++) {
    for (let i = tiles.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [tiles[i], tiles[j]] = [tiles[j], tiles[i]]; }
    cellsList.forEach(([r, c], i) => (S.grid[r][c] = tiles[i]));
    if (!findGroups().length && findMove()) break;
    if (tries === 199) tiles.forEach((t) => { if (!t.special) t.color = randColor(); });
  }
  cellsList.forEach(([r, c]) => moveTile(S.grid[r][c], r, c, 0.45));
  await anim();
  await settle(null);
}

function fillBoard() {
  S.tiles = []; S.grid = [];
  for (let r = 0; r < H; r++) {
    S.grid.push([]);
    for (let c = 0; c < W; c++) {
      if (!S.mask[r][c]) { S.grid[r].push(null); continue; }
      let k, guard = 0;
      do {
        k = randColor(); guard++;
      } while (guard < 50 && ((c >= 2 && S.grid[r][c - 1] && S.grid[r][c - 2] && S.grid[r][c - 1].color === k && S.grid[r][c - 2].color === k) ||
        (r >= 2 && S.grid[r - 1][c] && S.grid[r - 2][c] && S.grid[r - 1][c].color === k && S.grid[r - 2][c].color === k)));
      const t = newTile(k, r, c);
      t.y = t.fy = r - H - 1; moveTile(t, r, c, 0.35 + r * 0.03 + c * 0.015, ease.out);
      S.grid[r].push(t); S.tiles.push(t);
    }
  }
}

function startLevel(i) {
  S.li = i; S.level = LEVELS[i];
  const L = S.level;
  const layout = L.layout || new Array(H).fill(O);
  S.mask = layout.map((row) => [...row].map((ch) => ch !== '#'));
  S.ice = layout.map((row) => [...row].map((ch) => (ch === '1' ? 1 : ch === '2' ? 2 : 0)));
  S.iceLeft = S.ice.flat().reduce((a, b) => a + b, 0);
  S.score = 0; S.moves = L.moves; S.sel = null; S.hint = null; S.idle = 0;
  S.particles = []; S.beams = []; S.texts = [];
  S.remaining = null;
  if (L.goal.collect) { S.remaining = new Array(COLORS.length).fill(0); L.goal.collect.forEach(([k, n]) => (S.remaining[k] = n)); }
  let guard = 0;
  do { fillBoard(); guard++; } while (guard < 30 && (!findMove() || findGroups().length));
  S.over = false; S.busy = true;
  show('game'); resize(); updateHUD();
  const ch = CHAPTERS[chapterOf(i)];
  speak(L.boss ? 'Isbaronens tronsal! Knus den tykke isen!' : ch.lines[(i - ch.from) % ch.lines.length]);
  anim().then(() => { S.busy = false; });
}

function starThresholds(L) {
  return L.goal.score ? [L.t, Math.round(L.t * 1.6), Math.round(L.t * 2.3)] : [0, L.t, Math.round(L.t * 1.6)];
}
function starsFor(L, score) { const th = starThresholds(L); return th.filter((x) => score >= x).length; }

function finish(won) {
  S.over = true; S.sel = null;
  const L = S.level;
  if (won) {
    const stars = Math.max(1, starsFor(L, S.score));
    save.stars[S.li] = Math.max(save.stars[S.li] || 0, stars);
    save.best[S.li] = Math.max(save.best[S.li] || 0, S.score);
    save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, S.li + 2));
    persist(); sfx.win();
    speak('Du klarte det! 😘');
    const last = S.li >= LEVELS.length - 1;
    modal(`
      <img src="logo.svg" alt="">
      <h2>Nivå ${S.li + 1} klart!</h2>
      <div class="stars">${[1, 2, 3].map((n) => `<span class="${n <= stars ? 'on' : ''}">★</span>`).join('')}</div>
      <p><b>${S.score.toLocaleString('nb-NO')}</b> poeng${save.best[S.li] === S.score ? ' – ny rekord!' : ''}</p>
      ${last ? '<p>Isen i tronsalen er knust!</p>' : ''}
      <div class="row">
        <button class="btn" data-act="retry">Spill igjen</button>
        ${last ? '<button class="btn green" data-act="ending">Se slutten</button>' : '<button class="btn green" data-act="next">Neste nivå</button>'}
      </div>`);
  } else {
    sfx.lose();
    speak(Math.random() < 0.5 ? 'Åh nei! Prøv igjen?' : 'Isbaronen ler av oss nå... Vis ham!');
    modal(`
      <h2>Tom for trekk</h2>
      <p>${goalStatusText()}</p>
      <p><b>${S.score.toLocaleString('nb-NO')}</b> poeng</p>
      <div class="row">
        <button class="btn" data-act="map">Nivåer</button>
        <button class="btn green" data-act="retry">Prøv igjen</button>
      </div>`);
  }
}

/* ---------- Tekst / HUD ---------- */
function goalText(L) {
  const g = L.goal;
  if (g.score) return `Få ${g.score.toLocaleString('nb-NO')} poeng på ${L.moves} trekk!`;
  if (g.collect) return `Samle ${g.collect.map(([k, n]) => `${n} ${COLORS[k].name}`).join(', ').replace(/, ([^,]*)$/, ' og $1')} på ${L.moves} trekk!`;
  if (g.ice) return `Knus all isen på ${L.moves} trekk!`;
  return '';
}
function goalStatusText() {
  const g = S.level.goal;
  if (g.score) return `Du manglet ${(g.score - S.score).toLocaleString('nb-NO')} poeng.`;
  if (g.collect) return 'Du manglet: ' + g.collect.filter(([k]) => S.remaining[k] > 0).map(([k]) => `${S.remaining[k]} ${COLORS[k].name}`).join(', ') + '.';
  if (g.ice) return `Det var ${S.iceLeft} is-lag igjen.`;
  return '';
}

function iconCanvas(k, px = 26) {
  const c = document.createElement('canvas');
  const d = Math.max(2, window.devicePixelRatio || 1);
  c.width = c.height = px * d;
  const g = c.getContext('2d'); g.scale(d, d); g.translate(px / 2, px / 2); drawGem(g, k, px);
  return c;
}

function goalsHTML(target, big) {
  const L = S.level, g = L.goal;
  target.innerHTML = '';
  const px = big ? 36 : 26;
  if (g.score) {
    const el = document.createElement('div'); el.className = 'goal' + (S.score >= g.score ? ' ok' : '');
    el.textContent = '🎯 ' + g.score.toLocaleString('nb-NO'); target.appendChild(el);
  } else if (g.collect) {
    g.collect.forEach(([k, n]) => {
      const el = document.createElement('div'); const left = big ? n : S.remaining[k];
      el.className = 'goal' + (left <= 0 ? ' ok' : '');
      el.appendChild(iconCanvas(k, px));
      el.appendChild(document.createTextNode(left <= 0 ? '✓' : left));
      target.appendChild(el);
    });
  } else if (g.ice) {
    const el = document.createElement('div'); el.className = 'goal' + (S.iceLeft <= 0 ? ' ok' : '');
    el.innerHTML = '<span class="ice-ico"></span>'; el.appendChild(document.createTextNode(S.iceLeft <= 0 ? '✓' : S.iceLeft));
    target.appendChild(el);
  }
}

const $ = (id) => document.getElementById(id);
let goalKey = '';
function updateHUD() {
  if (!S.level) return;
  $('hudMoves').textContent = S.moves;
  $('hudMoves').parentElement.classList.toggle('low', S.moves <= 5 && !S.over);
  $('hudScore').textContent = S.score.toLocaleString('nb-NO');
  $('hudLevel').textContent = 'Nivå ' + (S.li + 1);
  const th = starThresholds(S.level), max = th[2];
  $('hudBar').style.width = Math.min(100, (S.score / max) * 100) + '%';
  th.forEach((x, i) => { const m = $('mark' + (i + 1)); m.style.left = (x / max) * 100 + '%'; m.classList.toggle('hit', S.score >= x); m.style.display = x > 0 ? '' : 'none'; });
  const key = JSON.stringify([S.remaining, S.iceLeft, S.score >= (S.level.goal.score || Infinity), S.li]);
  if (key !== goalKey) { goalKey = key; goalsHTML($('hudGoals'), false); }
}

let speakTimer = 0;
function speak(text) {
  const el = $('speech'); el.textContent = text;
  clearTimeout(speakTimer);
  speakTimer = setTimeout(() => { if (S.level && !S.over) el.textContent = goalText(S.level); }, 3500);
}

/* ---------- Skjermer ---------- */
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
  hideModal();
}
function modal(html) {
  $('modal').innerHTML = html;
  $('overlay').classList.remove('hidden');
}
function hideModal() { $('overlay').classList.add('hidden'); }

function renderMap() {
  const grid = $('levelGrid'); grid.innerHTML = '';
  let total = 0;
  LEVELS.forEach((L, i) => {
    const chap = CHAPTERS.find((c) => c.from === i);
    if (chap) { const h = document.createElement('div'); h.className = 'chapter'; h.textContent = chap.name; grid.appendChild(h); }
    const b = document.createElement('button');
    const st = save.stars[i] || 0; total += st;
    const locked = i + 1 > save.unlocked;
    b.className = 'lvl' + (locked ? ' locked' : st ? ' done' : '');
    if (L.boss) b.classList.add('boss');
    b.innerHTML = locked ? '🔒' : `${i + 1}<span class="st">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span>`;
    if (!locked) b.onclick = () => openLevel(i);
    grid.appendChild(b);
  });
  $('totalStars').textContent = `★ ${total} / ${LEVELS.length * 3}`;
}

function openLevel(i) {
  const ch = chapterOf(i);
  save.seenCh = save.seenCh || {};
  if (i === CHAPTERS[ch].from && !save.seenCh[ch]) {
    save.seenCh[ch] = 1; persist();
    playScene(CHAPTERS[ch].scene, () => openLevel(i));
    return;
  }
  openLevelModal(i);
}
function openLevelModal(i) {
  S.level = LEVELS[i]; S.li = i; S.score = 0;
  const L = LEVELS[i];
  modal(`
    ${L.boss ? '<img src="baron.svg" alt="Isbaronen">' : ''}
    <div class="chapter-name">${CHAPTERS[chapterOf(i)].name} · rom ${i - CHAPTERS[chapterOf(i)].from + 1}</div>
    <h2>Nivå ${i + 1}${L.boss ? ' – Tronsalen' : ''}</h2>
    <p>${goalText(L)}</p>
    <div class="goal-list" id="startGoals"></div>
    ${save.best[i] ? `<p>Rekord: <b>${save.best[i].toLocaleString('nb-NO')}</b></p>` : ''}
    <div class="row"><button class="btn" data-act="map">Tilbake</button><button class="btn big" data-act="start" data-lvl="${i}">Start</button></div>`);
  S.remaining = L.goal.collect ? new Array(COLORS.length).fill(0) : null;
  S.iceLeft = L.layout ? L.layout.join('').split('').reduce((a, ch) => a + (ch === '1' ? 1 : ch === '2' ? 2 : 0), 0) : 0;
  goalsHTML($('startGoals'), true);
}

function help() {
  modal(`
    <h2>Slik spiller du</h2>
    <ul class="help-list">
      <li>Dra en søtsak til nabo-ruta (eller trykk på to naboer) for å bytte plass.</li>
      <li>Få 3 eller flere like på rad for å knuse dem.</li>
      <li><b>4 på rad</b> gir en <b>stripet rakett</b> som rydder en hel rad eller kolonne.</li>
      <li><b>L- eller T-form</b> gir en <b>bombe</b> som sprenger rundt seg.</li>
      <li><b>5 på rad</b> gir Grancas <b>regnbue-kjærlighet</b>. Bytt den med en farge for å fjerne alle av den fargen!</li>
      <li>Bytt to spesialbrikker med hverandre for ekstra store kombinasjoner.</li>
      <li>Nå målet før trekkene er brukt opp. Trekk som er til overs blir bonuspoeng.</li>
    </ul>
    <div class="row"><button class="btn green" data-act="close">Skjønner!</button></div>`);
}

$('overlay').addEventListener('click', (e) => {
  const act = e.target.closest('[data-act]');
  if (!act) return;
  const a = act.dataset.act;
  if (a === 'retry') startLevel(S.li);
  else if (a === 'next') { renderMap(); openLevel(S.li + 1); }
  else if (a === 'map') { S.over = true; renderMap(); show('map'); }
  else if (a === 'start') startLevel(+act.dataset.lvl);
  else if (a === 'close') hideModal();
  else if (a === 'scene') advanceScene(false);
  else if (a === 'skip') advanceScene(true);
  else if (a === 'ending') playScene(ENDING, () => { renderMap(); show('map'); credits(); });
  else if (a === 'resume') hideModal();
  else if (a === 'home') { S.over = true; show('home'); }
});

$('btnPlay').onclick = () => { renderMap(); show('map'); openLevel(Math.min(save.unlocked, LEVELS.length) - 1); };
$('btnStory').onclick = () => playScene(CHAPTERS[0].scene, null);
function credits() {
  const total = Object.values(save.stars).reduce((a, b) => a + b, 0);
  modal(`<img src="logo.svg" alt=""><img src="baron.svg" alt="">
    <h2>Fabrikken er reddet!</h2>
    <p>Granca og Isbaronen er nå de beste vennene i byen, og godteriet skinner igjen.</p>
    <p>Du har samlet <b>★ ${total} av ${LEVELS.length * 3}</b> stjerner. Klarer du tre stjerner på alle rom?</p>
    <div class="row"><button class="btn green" data-act="close">Takk for at du spilte!</button></div>`);
}
$('btnLevels').onclick = () => { renderMap(); show('map'); };
$('btnHelp').onclick = help;
$('btnMapBack').onclick = () => show('home');
$('btnGameBack').onclick = () => {
  if (S.over) { renderMap(); show('map'); return; }
  modal(`<h2>Pause</h2>
    <div class="row" style="flex-direction:column;align-items:stretch">
      <button class="btn green" data-act="resume">Fortsett</button>
      <button class="btn" data-act="retry">Start nivået på nytt</button>
      <button class="btn" data-act="map">Nivåer</button>
      <button class="btn" data-act="home">Hovedmeny</button>
    </div>`);
};
function syncSound() { document.querySelectorAll('.sound').forEach((b) => (b.textContent = save.sound ? '🔊' : '🔇')); }
document.querySelectorAll('.sound').forEach((b) => (b.onclick = () => { save.sound = !save.sound; persist(); syncSound(); if (save.sound) tone(660, 0.1, 'triangle'); }));
syncSound();

/* ---------- Input ---------- */
let drag = null;
function cellAt(e) {
  const rect = canvas.getBoundingClientRect();
  return { r: Math.floor(((e.clientY - rect.top) / rect.height) * H), c: Math.floor(((e.clientX - rect.left) / rect.width) * W), x: e.clientX, y: e.clientY };
}
canvas.addEventListener('pointerdown', (e) => {
  if (S.busy || S.over) return;
  const p = cellAt(e);
  if (!inBoard(p.r, p.c)) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { ...p, moved: false };
});
canvas.addEventListener('pointermove', (e) => {
  if (!drag || drag.moved || S.busy) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  const th = canvas.getBoundingClientRect().width / W * 0.3;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < th) return;
  drag.moved = true;
  const to = Math.abs(dx) > Math.abs(dy) ? { r: drag.r, c: drag.c + Math.sign(dx) } : { r: drag.r + Math.sign(dy), c: drag.c };
  S.sel = null;
  trySwap({ r: drag.r, c: drag.c }, to);
});
canvas.addEventListener('pointerup', () => {
  if (!drag) return;
  if (!drag.moved && !S.busy && !S.over) {
    const p = { r: drag.r, c: drag.c };
    if (S.sel && Math.abs(S.sel.r - p.r) + Math.abs(S.sel.c - p.c) === 1) { const a = S.sel; S.sel = null; trySwap(a, p); }
    else if (S.sel && S.sel.r === p.r && S.sel.c === p.c) S.sel = null;
    else { S.sel = p; tone(800, 0.05, 'sine', 0.06); }
  }
  drag = null;
});
canvas.addEventListener('pointercancel', () => (drag = null));

/* ---------- Størrelse ---------- */
function resize() {
  const wrap = $('boardWrap');
  const avail = Math.min(wrap.clientWidth - 16, wrap.clientHeight - 8, 560);
  const nc = Math.max(28, Math.floor(avail / W));
  const nd = Math.min(3, window.devicePixelRatio || 1);
  if (nc === cell && nd === dpr && canvas.width) return;
  cell = nc; dpr = nd; sprites.clear();
  canvas.width = cell * W * dpr; canvas.height = cell * H * dpr;
  canvas.style.width = cell * W + 'px'; canvas.style.height = cell * H + 'px';
}
window.addEventListener('resize', () => { if ($('game').classList.contains('active')) resize(); });

S.api = { trySwap, findMove, findGroups, startLevel, LEVELS };
requestAnimationFrame(frame);
})();
