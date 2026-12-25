// The lighthouse, the reef and the ships, built in code. Ships face +x.
import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, SphereGeometry, TorusGeometry, mergeGeometries } from './vendor/three.js';
import { PAINT, dice, joint, loft, mesh, tint, tower } from './kit.js';
const plain = (g) => { const f = g.index ? g.toNonIndexed() : g; f.deleteAttribute('uv'); f.computeVertexNormals(); return f; }, join = (...g) => mergeGeometries(g.map(plain));
const box = (w, h, d, c, x, y, z) => tint(new BoxGeometry(w, h, d), c).translate(x, y, z), tube = (r1, r2, h, n, c, x, y, z) => tint(new CylinderGeometry(r1, r2, h, n), c).translate(x, y, z), ball = (r, c, x, y, z, sy = 1, d = 1) => tint(new IcosahedronGeometry(r, d), c).scale(1, sy, 1).translate(x, y, z);
const solid = (...g) => mesh(join(...g), PAINT, false), glowing = (colour, ...g) => new Mesh(mergeGeometries(g.map(plain)), new MeshBasicMaterial({ color: colour, toneMapped: false }));

function boulder(r, seed, colour) { const roll = dice(seed), g = new IcosahedronGeometry(r, 1), p = g.attributes.position, seen = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join(); if (!seen.has(k)) seen.set(k, 0.78 + roll() * 0.42); const s = seen.get(k); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s); } return tint(g, colour); }

export const LAMP = 6.25; // how high the light is
export function makeIsland() {
  const root = new Group(), roll = dice(41), rocks = [], WHITE = '#fff6e6', RED = '#e2483d', STONE = ['#7a7596', '#8f88a8', '#655f83', '#a097b4'];
  // the island itself: rock with a cap of grass
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, d = 1.9 + roll() * 0.7; rocks.push(boulder(0.85 + roll() * 0.55, i + 3, STONE[i % 4]).scale(1, 0.75, 1).translate(Math.cos(a) * d, 0.05 + roll() * 0.25, Math.sin(a) * d)); }
  rocks.push(tint(new CylinderGeometry(2.1, 2.6, 0.9, 13), STONE[1]).translate(0, 0.25, 0), tint(new CylinderGeometry(1.95, 2.2, 0.34, 13), '#79b84c').translate(0, 0.82, 0)); for (let i = 0; i < 9; i++) { const a = roll() * 7, d = 1.25 + roll() * 0.6; rocks.push(ball(0.12 + roll() * 0.12, i % 2 ? '#5d9c40' : '#94cf5c', Math.cos(a) * d, 1.02, Math.sin(a) * d, 0.7)); }
  // the reef: a broken ring of teeth
  for (let i = 0; i < 54; i++) { const a = (i / 54) * Math.PI * 2 + roll() * 0.09, d = 4.25 + roll() * 1.0, r = 0.24 + roll() ** 2 * 0.62; rocks.push(boulder(r, i + 90, STONE[i % 4]).scale(1, 1 + roll() * 0.9, 1).rotateZ((roll() - 0.5) * 0.7).translate(Math.cos(a) * d, r * 0.2, Math.sin(a) * d)); }
  root.add(solid(...rocks));
  // the tower
  const bands = [], H = 4.5, wide = (y) => 1.06 - 0.36 * (y / H) ** 0.75; for (let i = 0; i < 5; i++) { const y0 = (i / 5) * H, y1 = ((i + 1) / 5) * H, c = i % 2 ? RED : WHITE; bands.push(tower([[y0, 0, 0, wide(y0), wide(y0), c], [y1, 0, 0, wide(y1), wide(y1), c]], 18).translate(0, 0.95, 0)); }
  const top = 0.95 + H; bands.push(tube(1.42, 0.8, 0.3, 18, '#4a3f6b', 0, top + 0.1, 0), tube(1.42, 1.42, 0.09, 18, '#6d6094', 0, top + 0.28, 0), tube(0.5, 0.56, 0.42, 14, '#4a3f6b', 0, top + 0.5, 0));
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; bands.push(tube(0.025, 0.025, 0.4, 5, '#ffe9c4', Math.cos(a) * 1.36, top + 0.5, Math.sin(a) * 1.36)); } bands.push(tint(new TorusGeometry(1.36, 0.03, 5, 28), '#ffe9c4').rotateX(Math.PI / 2).translate(0, top + 0.7, 0));
  bands.push(box(0.5, 0.85, 0.2, '#7a4326', 0, 1.35, 1.0), box(0.62, 0.1, 0.3, '#4a3f6b', 0, 1.83, 1.0)); for (let i = 0; i < 4; i++) bands.push(tube(0.035, 0.035, 0.85, 5, '#4a3f6b', Math.cos(i * 1.571 + 0.78) * 0.47, LAMP + 0.02, Math.sin(i * 1.571 + 0.78) * 0.47));
  bands.push(tint(new ConeGeometry(0.78, 0.66, 14), RED).translate(0, LAMP + 0.74, 0), ball(0.12, '#ffd45e', 0, LAMP + 1.12, 0));
  // a cottage leaning on the tower, with washing out
  bands.push(box(1.15, 0.72, 0.85, '#fff1d8', -1.15, 1.32, 0.42), tint(new ConeGeometry(0.86, 0.5, 4), '#3d8f97').rotateY(Math.PI / 4).scale(1.05, 1, 0.8).translate(-1.15, 1.92, 0.42), box(0.16, 0.42, 0.16, '#c05a43', -1.42, 2.1, 0.3), box(0.22, 0.4, 0.06, '#7a4326', -1.0, 1.17, 0.86));
  root.add(solid(...bands), glowing('#ffcf6b', box(0.2, 0.2, 0.05, '#fff', -1.42, 1.4, 0.86), box(0.2, 0.28, 0.1, '#fff', 0, 2.75, 0.9), box(0.2, 0.28, 0.1, '#fff', 0, 4.1, 0.78)));
  const lamp = new Mesh(new SphereGeometry(0.36, 18, 12), new MeshBasicMaterial({ color: '#fff3c0', toneMapped: false })); lamp.position.y = LAMP; root.add(lamp); return { root, lamp, deck: top + 0.32 };
}

const hull = (l, w, h, c, deck, keel) => join(loft([[-l * 0.5, h * 0.42, 0, h * 0.42, w * 0.38, c], [-l * 0.2, h * 0.36, 0, h * 0.46, w * 0.5, c], [l * 0.18, h * 0.38, 0, h * 0.46, w * 0.46, c], [l * 0.42, h * 0.55, 0, h * 0.36, w * 0.2, c], [l * 0.54, h * 0.72, 0, h * 0.2, w * 0.03, c]], 8, Math.PI / 8), box(l * 0.78, 0.05, w * 0.72, deck, -l * 0.05, h * 0.8, 0), box(l * 0.7, 0.07, w * 0.86, keel, -l * 0.06, h * 0.52, 0));
const MAKE = {
  boat(roll) {
    const c = ['#2f9fc4', '#f0803c', '#4bb06a', '#e85d75', '#f2c23e'][Math.floor(roll() * 5)];
    return { size: 1, parts: [solid(hull(1.7, 0.85, 0.5, c, '#d9a066', '#fff6e6'), box(0.48, 0.46, 0.5, '#fff6e6', -0.24, 0.62, 0), box(0.58, 0.08, 0.6, c, -0.24, 0.88, 0), tube(0.03, 0.03, 1.15, 5, '#7a4326', 0.22, 0.95, 0), tint(new ConeGeometry(0.02, 0.9, 4), '#7a4326').rotateZ(-1.05).translate(0.52, 1.1, 0), ball(0.13, '#ffb347', -0.62, 0.5, 0.12), ball(0.1, '#ffb347', -0.66, 0.48, -0.13)), glowing('#ffe08a', box(0.05, 0.18, 0.34, '#fff', 0.02, 0.68, 0), ball(0.08, '#fff', 0.22, 1.55, 0))] };
  },
  dash() {
    return { size: 0.95, parts: [solid(hull(1.75, 0.66, 0.42, '#ff5a4a', '#fff6e6', '#ffffff'), box(0.5, 0.16, 0.4, '#23305c', 0.1, 0.5, 0), box(0.3, 0.2, 0.44, '#ffffff', -0.68, 0.46, 0), ball(0.14, '#f47a26', -0.18, 0.66, 0), tint(new ConeGeometry(0.05, 0.13, 4), '#f47a26').translate(-0.18, 0.83, 0.08), tint(new ConeGeometry(0.05, 0.13, 4), '#f47a26').translate(-0.18, 0.83, -0.08)), glowing('#ffe08a', ball(0.07, '#fff', 0.78, 0.42, 0))] };
  },
  liner() {
    const lights = []; for (const y of [0.92, 1.24]) for (let x = -1.05; x < 0.85; x += 0.27) for (const z of [-1, 1]) lights.push(box(0.12, 0.12, 0.03, '#fff', x, y, z * (y > 1 ? 0.36 : 0.46)));
    return { size: 1.9, parts: [solid(hull(3.9, 1.3, 0.85, '#28345f', '#e9c08a', '#e2483d'), box(2.4, 0.34, 0.9, '#fff6e6', -0.15, 0.92, 0), box(1.95, 0.3, 0.7, '#fff6e6', -0.2, 1.25, 0), box(0.6, 0.26, 0.6, '#fff6e6', 0.5, 1.5, 0), ...[-0.8, -0.2].flatMap((x) => [tube(0.17, 0.19, 0.62, 10, '#e2483d', x, 1.7, 0), tube(0.18, 0.18, 0.14, 10, '#28345f', x, 2.02, 0)])), glowing('#ffe08a', ...lights, ball(0.08, '#fff', 1.75, 0.85, 0))] };
  },
  smuggler() {
    const sail = (x, h, w) => { const g = new ConeGeometry(w, h, 3).scale(1, 1, 0.12); return tint(g, '#2f2a45').translate(x, 0.75 + h / 2, 0); };
    return { size: 1.1, parts: [solid(hull(1.95, 0.8, 0.5, '#3a2f4f', '#6b4a3a', '#8f3f4f'), tube(0.035, 0.035, 1.9, 5, '#4a3328', 0, 1.15, 0), sail(-0.1, 1.45, 0.62), sail(0.52, 0.95, 0.4), box(0.3, 0.24, 0.3, '#a8713d', -0.62, 0.55, 0.05), box(0.22, 0.2, 0.22, '#8f5b2e', -0.4, 0.52, -0.12), box(0.34, 0.2, 0.02, '#c0394b', -0.14, 2.02, 0))] };
  },
};
export function makeShip(kind, seed) { const { size, parts } = MAKE[kind](dice(seed * 7 + 3)), root = new Group(), tilt = joint(0, 0, 0, ...parts); root.add(tilt); return { root, tilt, size }; }
/** Something for his crows to stand on */
export function makeBuoy() { return joint(0, 0, 0, solid(tube(0.6, 0.72, 0.32, 10, '#6b4a3a', 0, 0.1, 0), tube(0.04, 0.04, 1.7, 5, '#4a3328', 0.5, 0.95, 0), box(0.3, 0.05, 0.05, '#4a3328', 0.62, 1.72, 0)), glowing('#7dff9a', ball(0.17, '#fff', 0.74, 1.52, 0, 1.2))); }
