// The Last Lighthouse: point the lamp, keep the ships off the rocks. The rules are in rules.js, the picture in scene.js.
import { DT, KIT, NIGHTS, TURNS, watch } from './rules.js';
import { makeScene } from './scene.js';
import { pausing } from './pause.js';
import { arcade } from './scores.js';
import * as sound from './sound.js';

const $ = (id) => document.getElementById(id), canvas = $('stage'), body = document.body.classList, board = arcade('the-last-lighthouse');
const load = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
const passing = (k, a, r, quiet, v, id) => ({ id: -id, k, a, r, quiet, v, side: 0, got: 0, need: 1, lit: false, safe: 0, scared: true, fright: 0, age: 0 });
let best = load('lighthouse-best', 0), s = watch(7), mode = 'title', world = null, last = 0, acc = 0, moves = [], practice = false, had = null, begun = 0;
let aim = 540, bright = 0, wanted = 540, press = false, turning = 0, sent = '', heard = 0;
s.ships = [passing('liner', -2.62, 14.5, 1, 0.3, 1), passing('boat', -2.25, 25, -1, 0.3, 2), passing('smuggler', -0.42, 13.5, -1, 0.35, 3), passing('dash', -1.3, 22, 1, 1.4, 4)]; // a bit of life behind the title
try { world = makeScene(canvas); } catch (e) { console.error(e); $('text').textContent = 'This game needs 3D graphics, and this browser has them switched off.'; $('go').hidden = true; }
const resize = () => world?.resize(innerWidth, innerHeight); addEventListener('resize', resize); resize();

const NIGHT = [
  ['First watch', 'Hold the light on a ship until its ring fills.'],
  ['The regatta', 'Speedboats! They come in fast, but only need a flash.'],
  ['Fog', 'Fog swallows the light. Turn the lamp up to get through it.'],
  ['The big one', 'Liners need a long look, so start on them early.'],
  ['False lights', 'His crows are luring ships in. Shine on one to scare it off.'],
  ['No questions', 'Black sails are smugglers. Leave them in the dark and they’ll pay you for it.'],
  ['The Crow King', 'He’s come himself. Keep the light on him, and mind the ships.'],
];
const nameOf = (n) => NIGHT[n - 1]?.[0] ?? ((n % NIGHTS) ? `Night ${n}` : 'He’s back');
const art = (d) => `<svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;
const OFFERS = {
  lens: ['Bigger lens', 'A wider beam', art('<circle cx="24" cy="24" r="19" fill="#bfe6ff"/><circle cx="24" cy="24" r="12" fill="#7cc4f2"/><circle cx="24" cy="24" r="5" fill="#fff"/><circle cx="24" cy="24" r="19" fill="none" stroke="#1d2a63" stroke-width="3"/>')],
  gears: ['Oiled gears', 'The lamp swings round faster', art('<path d="M24 4l4 6 7-2 1 7 7 2-2 7 6 4-6 4 2 7-7 1-2 7-7-2-4 6-4-6-7 2-1-7-7-2 2-7-6-4 6-4-2-7 7-1 2-7 7 2z" transform="scale(.94) translate(1.500 -1)" fill="#f0a63c"/><circle cx="24" cy="23" r="8" fill="#fffaf0"/>')],
  water: ['Cooling pipes', 'Turn it up for longer before it overheats', art('<path d="M24 4c9 12 14 18 14 25a14 14 0 0 1-28 0c0-7 5-13 14-25z" fill="#3fa9e0"/><path d="M17 29a7 7 0 0 0 7 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')],
  bulb: ['Brighter bulb', 'Ships find their way sooner', art('<path d="M24 5a14 14 0 0 1 8 25v5H16v-5a14 14 0 0 1 8-25z" fill="#ffd45e"/><path d="M17 38h14v3H17zM20 43h8v2h-8z" fill="#1d2a63"/><path d="M20 21l4 5 4-5" fill="none" stroke="#c9761b" stroke-width="3"/>')],
  horn: ['Foghorn', 'Once a night, blasts ships back from the rocks', art('<path d="M6 19h9l20-11v32L15 29H6z" fill="#e2483d"/><path d="M39 16c4 4 4 12 0 16" fill="none" stroke="#1d2a63" stroke-width="3.500" stroke-linecap="round"/><path d="M15 29l3 12h6l-3-9z" fill="#1d2a63"/>')],
  twin: ['Second lamp', 'A dimmer beam out of the back', art('<path d="M24 24L46 12v24z" fill="#ffd45e"/><path d="M24 24L2 15v18z" fill="#ffe9a6"/><circle cx="24" cy="24" r="8" fill="#e2483d"/><circle cx="24" cy="24" r="4" fill="#fff3c0"/>')],
  mend: ['Spare ring', 'Get a life back', art('<circle cx="24" cy="24" r="14" fill="none" stroke="#fff" stroke-width="11"/><circle cx="24" cy="24" r="14" fill="none" stroke="#e2483d" stroke-width="11" stroke-dasharray="11 11"/>')],
  prize: ['Take the money', '50 points', art('<circle cx="24" cy="24" r="18" fill="#ffc53d"/><circle cx="24" cy="24" r="12" fill="none" stroke="#b06a1c" stroke-width="3"/><path d="M24 17v14M19 24h10" stroke="#b06a1c" stroke-width="3"/>')],
};

let hide; function card(title, text, time = 5200) { const c = $('card'); c.children[0].textContent = title; c.children[1].textContent = text; c.classList.add('on'); clearTimeout(hide); hide = setTimeout(() => c.classList.remove('on'), time); }
function pop(text, a, r, kind = '') { const p = world.screen(a, r), n = document.createElement('b'); n.textContent = text; n.className = kind; n.style.left = `${Math.max(76, Math.min(innerWidth - 76, p.x))}px`; n.style.top = `${Math.max(70, Math.min(innerHeight - 40, p.y - 26))}px`; $('pops').append(n); setTimeout(() => n.remove(), 1200); }
const lives = () => { [...$('lives').children].forEach((i, k) => i.classList.toggle('gone', k >= s.hearts)); $('lives').setAttribute('aria-label', `${s.hearts} ${s.hearts === 1 ? 'life' : 'lives'}`); };
const set = (m) => { mode = m; for (const k of ['playing', 'dawn', 'over']) body.toggle(k, k === (m === 'play' ? 'playing' : m)); };

function start(from = null) {
  sound.wake(); board.hide(); practice = Boolean(from); const seed = board.begin(); s = watch(seed, from); world.clear(); moves = []; sent = ''; acc = 0; press = false; bright = 0; wanted = aim = 540; begun = performance.now(); had = { night: s.night, kit: { ...s.kit } }; evening();
}
function evening() {
  set('play'); $('panel').hidden = true; lives(); $('score').textContent = s.score; $('night').textContent = nameOf(s.night); const n = NIGHT[s.night - 1]; card(n ? n[0] : nameOf(s.night), n ? n[1] : s.plan.king ? 'And this time he’s crosser.' : 'Busier than ever.', 6200); sound.mood(s.plan.king ? 'king' : 'night');
  if (s.night === 1) setTimeout(() => { if (mode === 'play' && s.night === 1) card('', body.contains('touch') ? 'Hold “Turn it up” for a brighter, narrower beam. Don’t let it overheat.' : 'Hold the mouse button or space for a brighter, narrower beam. Don’t let it overheat.', 7000); }, 9500);
}
const words = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
function morning() {
  const won = s.night === NIGHTS && s.won; set('dawn'); $('card').classList.remove('on'); $('title').textContent = won ? 'He’s gone!' : ['Morning!', 'Kettle’s on', 'Good morning', 'All’s well', 'Sunrise'][s.night % 5]; $('text').textContent = won ? `You saw off the Crow King and brought ${words(s.saved, 'ship')} home. The sea’s yours. Pick something and carry on for as long as you can.` : `${words(s.saved, 'ship')} safely home so far. Pick one thing for the lighthouse.`; $('buttons').hidden = $('keys').hidden = true; $('panel').hidden = false;
  if (won) { world.party(); save('lighthouse-won', true); } sound.mood('dawn'); $('offers').replaceChildren(...s.offers.map((k, i) => { const b = document.createElement('button'), [name, what, pic] = OFFERS[k], n = s.kit[k] ?? 0; b.type = 'button'; b.innerHTML = `${pic}<b>${name}</b><span>${what}${n ? ` <em>(you have ${n}${KIT[k] > 1 ? ` of ${KIT[k]}` : ''})</em>` : ''}</span>`; b.onclick = () => choose(i); return b; }));
  setTimeout(() => $('offers').querySelector('button')?.focus({ preventScroll: true, focusVisible: false }), 250); ready = performance.now() + 450;
}
let ready = 0;
function choose(i) { if (mode !== 'dawn' || performance.now() < ready) return; moves.push([s.t, 'k', i]); if (!s.pick(i)) return; world.calm(); sound.chosen(); had = { night: s.night, kit: { ...s.kit } }; $('offers').replaceChildren(); evening(); }
function finish() {
  const record = !practice && s.score > best; if (record) { best = s.score; save('lighthouse-best', best); } sound.mood('over'); mode = 'ending'; $('card').classList.remove('on');
  setTimeout(() => { set('over'); $('title').textContent = 'Lights out'; $('text').textContent = `${s.night > 1 ? `You kept the lamp lit until ${s.night <= NIGHTS ? `night ${s.night}, “${nameOf(s.night)}”` : `night ${s.night}`}` : 'The rocks won tonight'}, and brought ${words(s.saved, 'ship')} home for ${s.score} points. ${practice ? 'That was a practice run, so it doesn’t count towards your best.' : record ? 'That’s your best yet!' : `Your best is ${best}.`}`; $('offers').replaceChildren(); $('buttons').hidden = false; $('keys').hidden = true; $('go').textContent = 'Start again'; $('again').hidden = had.night < 2; $('again').textContent = `Practise night ${had.night}`; $('panel').hidden = false; $('go').focus({ preventScroll: true, focusVisible: false }); if (!practice) board.end(s.score, moves); else board.show(); }, 1700);
}

const HOOT = { boat: 'boat', dash: 'dash', liner: 'liner', smuggler: 'boat' }; let streak = 0, told = {};
function news(n) {
  if (n.kind === 'saved') { streak++; sound.saved(streak, HOOT[n.ship]); world.saved(n.a, n.r, n.together); pop(n.together ? `Two at once! +${n.points}` : n.near ? `Close! +${n.points}` : `+${n.points}`, n.a, n.r, n.together || n.near ? 'good' : ''); }
  if (n.kind === 'wreck') { streak = 0; sound.wreck(); world.wreck(n.a, n.r); pop('Wrecked!', n.a, n.r, 'bad'); lives(); body.add('hurt'); setTimeout(() => body.remove('hurt'), 260); navigator.vibrate?.(140); }
  if (n.kind === 'slipped') { sound.coins(); pop(`Smugglers paid up +${n.points}`, n.a, Math.min(n.r, 14), 'gold'); } if (n.kind === 'panic') { sound.panic(); pop('You spooked them!', n.a, n.r, 'bad'); }
  if (n.kind === 'shoo') { sound.caw(); world.feathers(n.a, n.r, 18); pop(`+${n.points}`, n.a, n.r, 'good'); } if (n.kind === 'lure') { sound.lure(); if (!told.lure && s.night > NIGHTS) told.lure = true; } if (n.kind === 'hot') { sound.hot(); const p = world.lamp(); pop('Overheated!', 0, 0.01, 'bad'); void p; } if (n.kind === 'relit') sound.relit();
  if (n.kind === 'horn') { sound.horn(); world.horn(); pop('Foghorn!', Math.PI / 2, 4, 'gold'); } if (n.kind === 'squawk') { sound.caw(true); world.feathers(n.a, n.r); } if (n.kind === 'king') sound.caw(true); if (n.kind === 'beaten') { sound.won(); world.feathers(n.a, n.r, 80); world.zap(); pop(`+${n.points}`, n.a, n.r, 'gold'); card('Got him!', 'See the last ships home.', 3500); }
  if (n.kind === 'clean') pop(`Nobody lost +${n.points}`, Math.PI / 2, 5, 'gold'); if (n.kind === 'over') finish();
}
if (world) world.onflash = () => sound.thunder();

function frame(now) {
  requestAnimationFrame(frame);
  const took = now - last, dt = Math.min(0.05, took / 1000 || 0); last = now; if (pause.on) { world?.draw(s, 0, mode, far()); return; } if (mode === 'play') world?.pace(took);
  if (mode === 'title') { s.a = Math.sin(now / 3400) * 0.55 - 0.1; s.heat = 0; for (const b of s.ships) b.a += (b.quiet * dt * b.v) / b.r; }
  if (mode === 'play') {
    if (turning) wanted = (wanted + turning * dt * TURNS * 0.52 + TURNS) % TURNS;
    for (acc += dt; acc >= DT && mode === 'play'; acc -= DT) {
      if (s.t % 3 === 0) { aim = Math.floor(wanted) % TURNS; bright = press ? 1 : 0; const k = `${aim},${bright}`; if (k !== sent) { moves.push([s.t, aim, bright]); sent = k; } } // twenty times a second is plenty, and keeps the list short
      const was = s.score; s.step(aim, bright); for (const n of s.news) news(n); if (s.score !== was) $('score').textContent = s.score; if (s.mode === 'dawn' && !s.over) { sent = ''; setTimeout(() => { if (mode === 'wait') morning(); }, 900); mode = 'wait'; }
    }
    const hot = $('heat'), p = world.lamp(); hot.style.left = `${p.x}px`; hot.style.top = `${p.y}px`; hot.style.setProperty('--k', s.heat.toFixed(3)); hot.style.setProperty('--c', s.out > 0 ? '#ff5a4a' : s.heat > 0.7 ? '#ff8a3c' : '#ffd45e'); hot.classList.toggle('on', s.heat > 0.03); $('bright').classList.toggle('hot', s.out > 0); $('bright').classList.toggle('on', press); $('bright').textContent = s.out > 0 ? 'Cooling' : 'Turn it up';
    $('bar').firstChild.style.transform = `scaleX(${far()})`; sound.lamp(s.out > 0 ? 0 : s.bright ? 1 : 0.35, s.heat); if (s.heat > 0.72 && s.bright && now - heard > 210) { heard = now; sound.tick(s.heat); }
  } else { $('heat').classList.remove('on'); if (mode !== 'wait') sound.lamp(0, 0); }
  world?.draw(s, dt, mode === 'wait' ? 'play' : mode === 'ending' ? 'over' : mode, far());
}
const far = () => (s.plan.king ? (s.king ? s.king.lit / s.king.need : s.won ? 1 : 0) : Math.min(1, s.clock / (s.plan.ships * s.plan.gap * 0.93 + 9)));
const pause = pausing({ can: () => mode === 'play', change: () => { press = held = mouse = false; turning = 0; fingers.clear(); } });
requestAnimationFrame(frame);

// Pointing. The first finger aims, and a second finger or the button turns the lamp up.
const fingers = new Map(); let mouse = false;
const point = (e) => { const a = world.aim(e.clientX, e.clientY); if (a !== null) wanted = a; };
canvas.addEventListener('pointerdown', (e) => { if (mode !== 'play') return; e.preventDefault(); if (e.pointerType === 'mouse') { point(e); mouse = press = true; return; } body.add('touch'); if (!fingers.size) point(e); fingers.set(e.pointerId, fingers.size); press = fingers.size > 1 || held; });
addEventListener('pointermove', (e) => { if (mode !== 'play') return; if (e.pointerType === 'mouse') { if (e.target === canvas || mouse) point(e); } else if (fingers.get(e.pointerId) === 0) point(e); });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (e) => { if (e.pointerType === 'mouse') { if (mouse) press = mouse = false; } else if (fingers.has(e.pointerId)) { const first = fingers.get(e.pointerId) === 0; fingers.delete(e.pointerId); if (first && fingers.size) fingers.set([...fingers.keys()][0], 0); press = fingers.size > 1 || held; } });
let held = false; const hold = (on) => (e) => { e.preventDefault(); held = press = on; }; $('bright').addEventListener('pointerdown', hold(true)); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) $('bright').addEventListener(k, hold(false));
canvas.addEventListener('contextmenu', (e) => e.preventDefault()); if (matchMedia('(pointer: coarse)').matches) body.add('touch');
addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code]; if (mode === 'play') { if (d) { e.preventDefault(); if (!turning) wanted = Math.round((s.a / (Math.PI * 2)) * TURNS + TURNS) % TURNS; turning = d; } if (e.code === 'Space') { e.preventDefault(); press = true; } } else if (mode === 'dawn') { const n = { Digit1: 0, Digit2: 1, Digit3: 2 }[e.code]; if (n !== undefined && s.offers[n]) choose(n); else if (d && e.code.startsWith('Arrow')) { const all = [...$('offers').children]; all[(all.indexOf(document.activeElement) + d + all.length) % all.length]?.focus(); } } });
addEventListener('keyup', (e) => { if (['ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD'].includes(e.code)) turning = 0; if (e.code === 'Space') press = false; });
addEventListener('blur', () => { press = held = mouse = false; turning = 0; fingers.clear(); });
$('go').addEventListener('click', () => start()); $('again').addEventListener('click', () => start(had));
$('sound').addEventListener('click', (e) => { sound.mute(!sound.isMuted()); e.currentTarget.textContent = sound.isMuted() ? 'Sound off' : 'Sound on'; e.currentTarget.blur(); }); if (sound.isMuted()) $('sound').textContent = 'Sound off';
window.__game = { get s() { return s; }, get mode() { return mode; }, get moves() { return moves; }, world, start, choose, point: (a, b) => { wanted = a; press = Boolean(b); }, begun: () => begun };
