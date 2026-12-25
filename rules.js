// The whole game, without any pictures. The scoreboard keeps a copy of this file to check scores, so change both together.
// The lighthouse is at the middle of a flat sea. Everything has an angle and a distance from it, and moves in steps of a sixtieth of a second.
export const DT = 1 / 60, TURNS = 720, ROCKS = 5, EDGE = 18, NIGHTS = 7;
const TAU = Math.PI * 2;
const randomSource = (seed) => () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };
/** The short way round from one angle to another, between -π and π */
export const turnTo = (from, to) => { let d = (to - from) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

/** speed towards the rocks, seconds of light needed, points */
export const KINDS = {
  boat: { speed: 1.3, need: 1.4, points: 10 },
  dash: { speed: 2.5, need: 0.8, points: 15 },
  liner: { speed: 0.85, need: 3.8, points: 40 },
  smuggler: { speed: 0.9, need: 1.6, points: 30 },
};
/** What you can pick at dawn, and how many times */
export const KIT = { lens: 3, gears: 2, water: 3, bulb: 3, horn: 2, twin: 1, mend: 9 };

// Night by night: how many ships, seconds between them, and which kinds (weights)
const PLAN = [
  { ships: 9, gap: 2.9, mix: { boat: 1 } },
  { ships: 14, gap: 2.1, mix: { boat: 3, dash: 2 } },
  { ships: 16, gap: 1.98, mix: { boat: 3, dash: 1 }, fog: 2 },
  { ships: 18, gap: 1.72, mix: { boat: 3, dash: 2, liner: 2 } },
  { ships: 22, gap: 1.56, mix: { boat: 4, dash: 2, liner: 1 }, lures: 3 },
  { ships: 25, gap: 1.4, mix: { boat: 3, dash: 2, liner: 1, smuggler: 3 }, fog: 1 },
  { ships: 999, gap: 1.75, mix: { boat: 4, dash: 2, liner: 1 }, king: true },
];
export const planFor = (n) => {
  const base = PLAN[(n - 1) % NIGHTS], week = Math.floor((n - 1) / NIGHTS); if (!week) return base;
  return { ...base, ships: base.ships + week * 5, gap: Math.max(0.35, base.gap * 0.52 ** week), mix: base.king ? base.mix : { boat: 3, dash: 2 + week, liner: 1, smuggler: 1 }, fog: base.fog ?? (n % 2), lures: base.king ? 0 : (base.lures ?? 0) + week };
};

/** `from` starts at a later night with the things you had then. That's for practice, and can't be posted to the scoreboard. */
export function watch(seed, from = null) {
  const rand = randomSource(seed), between = (a, b) => a + rand() * (b - a);
  const s = { t: 0, night: 0, clock: 0, mode: 'dawn', a: -Math.PI / 2, heat: 0, out: 0, bright: false, ships: [], fog: [], lures: [], king: null, hearts: 3, score: 0, saved: 0, wrecks: 0, kit: {}, offers: [], horns: 0, news: [], over: false, won: false };
  let queue = [], id = 0, clean = true; const has = (k) => s.kit[k] ?? 0;
  const say = (kind, more = {}) => s.news.push({ kind, ...more });
  s.half = () => (s.bright ? 0.07 : 0.13) * (1 + has('lens') * 0.35);

  function begin() {
    s.night++; s.clock = 0; s.mode = 'night'; s.heat = 0; s.out = 0; s.horns = has('horn'); s.ships = []; s.lures = []; clean = true; const p = planFor(s.night); s.plan = p; queue = [];
    let at = 0.6, last = rand() * TAU; const total = Object.values(p.mix).reduce((x, y) => x + y);
    const kind = () => { let r = rand() * total; for (const [k, w] of Object.entries(p.mix)) if ((r -= w) < 0) return k; return 'boat'; };
    // A newcomer always turns up early, so the first one is met in calm water
    const fresh = s.night <= NIGHTS ? { 2: 'dash', 4: 'liner', 6: 'smuggler' }[s.night] : null;
    for (let i = 0; i < Math.min(p.ships, 60); i++) {
      const k = i === 1 && fresh ? fresh : kind(), pair = i > 2 && k !== 'liner' && rand() < 0.24; // now and then two come in side by side
      last = pair ? last + between(0.12, 0.3) : last + between(0.7, TAU - 0.7); queue.push({ at: pair ? at - p.gap * 0.93 : at, k, a: last }); if (!pair) at += p.gap * between(0.75, 1.25); else at += p.gap * 0.45;
    }
    s.fog = Array.from({ length: p.fog ?? 0 }, (_, i) => ({ a: rand() * TAU + i * 2.6, half: between(0.42, 0.62), drift: (rand() < 0.5 ? -1 : 1) * between(0.03, 0.08) }));
    for (let i = 0; i < (p.lures ?? 0); i++) queue.push({ at: 5 + i * (p.ships * p.gap) / (p.lures + 0.5), k: 'lure', a: rand() * TAU });
    if (p.king) queue.push({ at: 4, k: 'king', a: rand() * TAU });
    queue.sort((x, y) => x.at - y.at); say('night');
  }

  const arrive = (q) => {
    if (q.k === 'lure') { s.lures.push({ id: ++id, a: turnTo(0, q.a), r: 7.6, lit: 0, need: 1.3, left: 13 }); say('lure'); return; }
    if (q.k === 'king') { const week = Math.floor((s.night - 1) / NIGHTS); s.king = { a: turnTo(0, q.a), r: 10.5, dir: 1, lit: 0, need: 10.5 + week * 3, hit: 0, dash: 0, drop: 5, flip: 3 }; say('king'); return; }
    const k = KINDS[q.k]; s.ships.push({ id: ++id, k: q.k, a: turnTo(0, q.a), r: EDGE, v: k.speed * (1 + Math.min(0.6, (s.night - 1) * 0.028)), side: (rand() < 0.5 ? -1 : 1) * between(0.15, 0.6), got: 0, need: k.need, lit: false, safe: 0, scared: q.k !== 'smuggler', fright: 0, age: 0, horned: false });
    say('ship', { ship: q.k });
  };

  /** How much light falls on something: 0 is none, 1 is the ordinary beam */
  const light = (a, r, size = 0.55) => {
    if (s.out > 0) return 0; const wide = s.half() + size / r, lit = Math.abs(turnTo(s.a, a)) < wide, back = has('twin') && Math.abs(turnTo(s.a + Math.PI, a)) < 0.14 + size / r; if (!lit && !back) return 0;
    const foggy = r > 7.4 && r < 14.5 && s.fog.some((f) => Math.abs(turnTo(f.a, a)) < f.half);
    return (lit ? (s.bright ? 2.3 : 1) : 0.7) * (foggy && !(s.bright && lit) ? 0.3 : 1) * (1 + has('bulb') * 0.18);
  };

  /** One step. `aim` is where to point, in 720ths of a turn, and `bright` is whether the lamp is turned up. */
  s.step = (aim, bright) => {
    if (s.over || s.mode !== 'night') return; s.t++; s.clock += DT; s.news = [];
    while (queue.length && queue[0].at <= s.clock) arrive(queue.shift());
    // The lamp is heavy, so it takes a moment to come round
    const speed = 3.3 * (1 + has('gears') * 0.5) * DT, d = turnTo(s.a, (aim / TURNS) * TAU); s.a = turnTo(0, s.a + Math.max(-speed, Math.min(speed, d)));
    if (s.out > 0) { s.out -= DT; s.heat = Math.max(0, s.out / 2.2); s.bright = false; if (s.out <= 0) { s.out = 0; say('relit'); } }
    else { s.bright = Boolean(bright); s.heat = Math.max(0, s.heat + (s.bright ? DT / (2.5 * (1 + has('water') * 0.7)) : -DT / 3.6)); if (s.heat >= 1) { s.out = 2.2; s.bright = false; say('hot'); } }
    for (const f of s.fog) f.a = turnTo(0, f.a + f.drift * DT);

    for (const l of s.lures) { l.left -= DT; const k = light(l.a, l.r); l.on = k > 0; l.lit += k * DT; if (l.lit >= l.need) { l.gone = true; s.score += 15; say('shoo', { a: l.a, r: l.r, points: 15 }); } else if (l.left <= 0) { l.gone = true; say('lureleft'); } }
    s.lures = s.lures.filter((l) => !l.gone);

    const lit = [];
    for (const b of s.ships) {
      if (b.safe) { b.safe += DT; continue; } b.age += DT; const k = light(b.a, b.r); b.lit = k > 0; if (b.lit) lit.push(b);
      if (!b.scared) { // a smuggler slips past by himself if he's left in the dark
        if (k) { b.fright += k * DT; if (b.fright > 0.55) { b.scared = true; b.v = 3.2; say('panic', { a: b.a, r: b.r }); } } else b.fright = Math.max(0, b.fright - DT * 0.3);
        const close = Math.sin(Math.min(1, b.age / 15) * Math.PI); b.r = EDGE - close * 9.5; b.a = turnTo(0, b.a + Math.sign(b.side) * 0.115 * DT);
        if (b.age >= 15) { b.gone = true; s.score += 30; s.saved++; say('slipped', { a: b.a, r: b.r, points: 30 }); }
        continue;
      }
      const lure = s.lures.reduce((best, l) => { const x = turnTo(b.a, l.a); return Math.abs(x) < 1.35 && (!best || Math.abs(x) < Math.abs(best)) ? x : best; }, 0); b.lured = Boolean(lure);
      if (k) b.got += k * DT; b.r -= b.v * (b.lit ? 0.45 : lure ? 1.4 : 1) * DT; b.a = turnTo(0, b.a + ((lure ? Math.sign(lure) * 1.5 : b.side) / b.r) * DT * (b.lit ? 0.3 : 1));
    }
    for (const b of lit) if (!b.safe && b.scared && b.got >= b.need) {
      const together = lit.some((o) => o !== b && !o.safe && o.scared) || lit.some((o) => o !== b && o.safe > 0 && o.safe < 0.02), near = b.r < 7.4; b.safe = DT; b.lit = false; s.saved++;
      const points = KINDS[b.k].points + (together ? 10 : 0) + (near ? 5 : 0); s.score += points; say('saved', { a: b.a, r: b.r, points, together, near, ship: b.k });
    }
    for (const b of s.ships) if (!b.safe && !b.gone && b.r <= ROCKS + 1.1 && b.scared) {
      if (s.horns > 0) { s.horns--; for (const o of s.ships) if (!o.safe && o.r < 11) o.r = Math.min(EDGE, o.r + 4); say('horn'); }
      else if (b.r <= ROCKS + 0.35) { b.gone = true; s.hearts--; s.wrecks++; clean = false; say('wreck', { a: b.a, r: b.r, ship: b.k }); if (s.hearts <= 0) { s.over = true; say('over'); return; } }
    }
    s.ships = s.ships.filter((b) => !b.gone && b.safe < 4);

    const g = s.king; if (g) {
      if (g.dash > 0) { g.dash -= DT; g.a = turnTo(0, g.a + g.dir * 3.4 * DT); g.on = false; }
      else {
        g.flip -= DT; if (g.flip <= 0) { g.dir = -g.dir; g.flip = between(2, 4.5); } g.a = turnTo(0, g.a + g.dir * (0.55 + 0.35 * (g.lit / g.need)) * DT * (g.on ? 0.55 : 1));
        const k = light(g.a, g.r, 1.1); g.on = k > 0; g.lit += k * DT; g.hit += k * DT;
        if (g.hit >= 1.4) { g.hit = 0; g.dash = 0.62; g.dir = rand() < 0.5 ? -1 : 1; say('squawk', { a: g.a, r: g.r }); }
        g.drop -= DT; if (g.drop <= 0 && s.lures.length < 2) { g.drop = 8.5; s.lures.push({ id: ++id, a: g.a, r: 7.6, lit: 0, need: 1.1, left: 11 }); say('lure'); }
        if (g.lit >= g.need) { s.king = null; queue = []; s.lures = []; s.score += 200; s.won = true; say('beaten', { a: g.a, r: g.r, points: 200 }); }
      }
      if (s.king && queue.length < 2) queue.push({ at: s.clock + s.plan.gap, k: 'boat', a: rand() * TAU });
    }
    if (!queue.length && !s.king && s.ships.every((b) => b.safe > 0.9)) dawn();
  };

  function dawn() {
    s.mode = 'dawn'; s.lures = []; if (clean) { s.score += 25; say('clean', { points: 25 }); } say('dawn');
    const open = Object.keys(KIT).filter((k) => (k === 'mend' ? s.hearts < 3 : has(k) < KIT[k])); s.offers = []; while (s.offers.length < 3 && open.length) s.offers.push(open.splice(Math.floor(rand() * open.length), 1)[0]);
    if (s.hearts === 1 && !s.offers.includes('mend')) s.offers[Math.min(2, s.offers.length)] = 'mend'; // there's always a way back
    if (s.offers.length < 3) s.offers.push('prize');
  }
  /** At dawn, takes one of the offers and lights the lamp again */
  s.pick = (i) => { const k = s.offers[i]; if (s.mode !== 'dawn' || s.over || !k) return false; s.news = []; if (k === 'mend') s.hearts++; else if (k === 'prize') s.score += 50; else s.kit[k] = has(k) + 1; begin(); return true; };
  if (from) { s.night = from.night - 1; s.kit = { ...from.kit }; }
  begin(); return s;
}

export const LONGEST = 60 * 60 * 40; // forty minutes of play
/** Plays a list of moves and returns the score, or -1 if they don't fit. A move is [step, aim, bright] when those change, or [step, 'k', offer] at dawn. */
export function play(seed, moves) {
  const s = watch(seed); let next = 0, aim = 540, bright = 0;
  while (!s.over && s.t < LONGEST) {
    if (s.mode === 'dawn') { const m = moves[next++]; if (!m || m[0] !== s.t || m[1] !== 'k' || !s.pick(m[2])) return -1; continue; }
    if (moves[next]?.[0] === s.t && moves[next][1] !== 'k') { [, aim, bright] = moves[next++]; if (!Number.isInteger(aim) || aim < 0 || aim >= TURNS || (bright !== 0 && bright !== 1)) return -1; }
    s.step(aim, bright);
  }
  return next === moves.length ? s.score : -1;
}
