// Players of different skill, to measure how hard the game is: node design/bots.mjs [runs]
// Each sees the sea a moment late, points a little off, and takes time to change its mind.
import { KINDS, TURNS, turnTo, watch } from '../rules.js';
const TAU = Math.PI * 2, dice = (n) => () => { n = (Math.imul(48271, n) >>> 0) % 2147483647; return n / 2147483647; };
export const SKILL = {
  beginner: { late: 32, wobble: 0.13, think: 40, bright: 'never', order: 'near' },
  casual: { late: 24, wobble: 0.09, think: 36, bright: 'panic', order: 'soon' },
  good: { late: 15, wobble: 0.045, think: 15, bright: 'wise', order: 'plan' },
  expert: { late: 9, wobble: 0.02, think: 8, bright: 'wise', order: 'plan' },
  // Lazy ways to play, which shouldn't work
  spinner: { spin: 1.0 }, still: { spin: 0 }, masher: { late: 15, wobble: 0.045, think: 15, bright: 'always', order: 'soon' },
  smugglerblind: { late: 15, wobble: 0.045, think: 15, bright: 'wise', order: 'plan', blind: true }, neverbright: { late: 15, wobble: 0.045, think: 15, bright: 'never', order: 'plan' }, nearest: { late: 15, wobble: 0.045, think: 15, bright: 'wise', order: 'near' },
};
const LIKES = { plan: ['mend', 'bulb', 'horn', 'gears', 'twin', 'lens', 'water'] };
export function run(seed, skill, { nights = 21, record = false, likes = LIKES.plan, log } = {}) {
  const p = SKILL[skill], s = watch(seed), roll = dice(seed * 77 + 5), past = [], moves = []; let aim = 540, bright = 0, target = null, wait = 0, off = 0, was = '';
  while (!s.over && s.night <= nights) {
    if (s.mode === 'dawn') { log?.(s); if (s.night === nights) break; let i = 0; if (skill === 'beginner') i = Math.floor(roll() * s.offers.length); else i = s.offers.indexOf(likes.find((k) => s.offers.includes(k) && (k !== 'mend' || s.hearts < 3))); i = Math.max(0, i); moves.push([s.t, 'k', i]); s.pick(i); past.length = 0; target = null; continue; }
    if (p.spin !== undefined) aim = Math.floor(((s.t * p.spin * 2) % TURNS + TURNS) % TURNS);
    else {
      past.push({ ships: s.ships.map((b) => ({ ...b })), lures: s.lures.map((l) => ({ ...l, lure: 1 })), king: s.king && { ...s.king, isKing: 1 } }); if (past.length > p.late) past.shift(); const see = past[0];
      if (--wait <= 0) {
        wait = p.think * (0.7 + roll() * 0.6); const list = [...see.ships.filter((b) => !b.safe && (b.scared || p.blind || skill === 'beginner' && roll() < 0.3)), ...see.lures, ...(see.king ? [see.king] : [])];
        const cost = (o) => { const far = Math.abs(turnTo(s.a, o.a)); if (p.order === 'near') return far; const time = o.isKing ? 7 : o.lure ? 5 : (o.r - 5.3) / (o.v * (o.lured ? 1.4 : 1)), left = o.isKing ? 1.4 : (o.need - (o.got ?? o.lit)); if (p.order === 'soon') return time + far * 0.4 - (o.id === target?.id ? 0.8 : 0);
          const slack = time - far / 3.3 - left; if (slack < -0.6) return 99; return (slack < 2.2 ? slack : 2.2 + slack * 0.25) + far * 1.1 + left * 0.5 - (o.id === target?.id ? 1 : 0); };
        target = list.sort((x, y) => cost(x) - cost(y))[0] ?? null; off = (roll() + roll() - 1) * p.wobble * 1.6;
      }
      const o = target && (target.isKing ? see.king : [...see.ships, ...see.lures].find((q) => q.id === target.id && !q.safe)); if (o) { aim = Math.floor(((((o.a + off) / TAU) * TURNS) % TURNS + TURNS) % TURNS); }
      const on = o && Math.abs(turnTo(s.a, o.a)) < 0.12, time = o && !o.isKing && !o.lure ? (o.r - 5.3) / o.v : 9; let want = false;
      if (p.bright === 'always') want = true; else if (p.bright === 'panic') want = on && time < 3 && s.heat < 0.85; else if (p.bright === 'wise') want = Boolean(on && s.heat < (bright ? 0.86 : 0.45)); bright = want ? 1 : 0;
      if (!o) target = null;
    }
    if (record && s.t % 3 === 0 || !record) { const now = `${aim},${bright}`; if (record && now !== was) { moves.push([s.t, aim, bright]); was = now; } run.aim = aim; run.bright = bright; }
    s.step(run.aim, run.bright);
  }
  return { s, moves };
}
if (process.argv[1]?.endsWith('bots.mjs')) {
  const n = Number(process.argv[2] ?? 200), mid = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
  for (const k of Object.keys(SKILL)) {
    const r = Array.from({ length: n }, (_, i) => run(i + 1, k).s), at = Array(22).fill(0); r.forEach((s) => at[s.night]++); let left = n; const alive = at.slice(1, 11).map((d) => { const x = left; left -= d; return x ? Math.round((d / x) * 100) : '-'; });
    console.log(k.padEnd(14), 'night', mid(r.map((s) => s.night)), 'score', mid(r.map((s) => s.score)), 'minutes', (mid(r.map((s) => s.t)) / 3600).toFixed(1), 'beat him', `${Math.round(r.filter((s) => s.won).length / n * 100)}%`, 'lost on night 1-10 (% of those who got there):', alive.join(' '));
  }
}
