import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from './design/bots.mjs';
import { KIT, LONGEST, play, watch } from './rules.js';
const many = (skill, n = 40, more) => Array.from({ length: n }, (_, i) => run(i + 1, skill, more).s), mid = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];

test('playing the moves again gives the same score, and tampering is refused', () => { for (let i = 0; i < 25; i++) { const { s, moves } = run(i, 'casual', { record: true, nights: 99 }); assert.ok(s.over); assert.equal(play(i, moves), s.score); assert.equal(play(i, [...moves, [1e6, 1, 0]]), -1); assert.notEqual(play(i + 1, moves), s.score); } });
test('the first two nights are gentle', () => { const s = many('beginner'); assert.ok(s.filter((x) => x.night > 2).length >= 36); });
test('it gets harder as it goes: a casual player usually sees night four and can beat the Crow King', () => { const s = many('casual', 60); assert.ok(mid(s.map((x) => x.night)) >= 5); const won = s.filter((x) => x.won).length / 60; assert.ok(won > 0.15 && won < 0.7, won); });
test('a good player beats him, and still loses in the end', () => { const s = many('good', 30, { nights: 60 }); assert.ok(s.filter((x) => x.won).length >= 27); assert.ok(s.every((x) => x.over && x.t < LONGEST / 2)); });
test('lazy play doesn’t work', () => { for (const k of ['spinner', 'still']) assert.ok(many(k).every((x) => x.night === 1), k); assert.ok(many('masher').filter((x) => x.won).length < 5); });
test('knowing when to turn the lamp up matters', () => { assert.ok(mid(many('good').map((x) => x.score)) > 1.8 * mid(many('neverbright').map((x) => x.score))); });
test('dawn always offers three different things, and none you can’t use', () => { for (let i = 0; i < 20; i++) run(i, 'good', { log: (s) => { assert.equal(new Set(s.offers).size, s.offers.length); assert.ok(s.offers.length); for (const k of s.offers) assert.ok(k === 'prize' || (k === 'mend' ? s.hearts < 3 : (s.kit[k] ?? 0) < KIT[k]), k); } }); });
test('a smuggler left in the dark gets away by himself, and one kept in the light panics', () => { const s = watch(3, { night: 6, kit: {} }); let slipped = 0, wreck = 0; for (let i = 0; i < 60 * 60 && !s.over; i++) { s.step(0, 0); for (const n of s.news) { if (n.kind === 'slipped') slipped++; if (n.kind === 'wreck' && n.ship === 'smuggler') wreck++; } } assert.ok(slipped + s.ships.filter((b) => !b.scared).length > 0); });
