// Procedural models of the systems Mitesh studies. They are illustrations built
// from the right kinds of atoms and packing, not frames from his trajectories.
import land from "../data/land.json";

export const N = 7400;

// Colours follow VMD's default element palette, the one used in his figures.
export const EL = {
  Au: ["#F2C21A", 0.66], S: ["#F08A1D", 0.5], C: ["#37AAA8", 0.44], O: ["#E63B34", 0.42],
  H: ["#FFFFFF", 0.27], N: ["#2D4FD6", 0.44], F: ["#A9DD6B", 0.36], Si: ["#D8A373", 0.5],
  M: ["#9FB0B8", 0.7], P: ["#F08A1D", 0.52], X: ["#D9367E", 0.66],
};
const HELIX = ["#E8637F", "#C9447A", "#F08F8A", "#B23A78", "#EE7D9B", "#D45B6B", "#A94C93"];

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

class Builder {
  constructor(seed) { this.a = []; this.r = rng(seed); }
  add(x, y, z, el, radius, color) {
    const [c, r] = EL[el] ?? [];
    this.a.push([x, y, z, radius ?? r, color ?? c]);
  }
  rnd(s = 1) { return (this.r() * 2 - 1) * s; }
  dir() {
    const z = this.rnd(), t = this.r() * Math.PI * 2, s = Math.sqrt(1 - z * z);
    return [s * Math.cos(t), s * Math.sin(t), z];
  }
  water(x, y, z, k = 1) {
    this.add(x, y, z, "O", 0.42 * k);
    const u = this.dir(), v = this.dir();
    const d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    let w = v.map((q, i) => q - d * u[i]);
    const l = Math.hypot(...w) || 1;
    w = w.map((q, i) => (q / l) * 0.97 - 0.25 * u[i]);
    this.add(x + u[0] * 0.38 * k, y + u[1] * 0.38 * k, z + u[2] * 0.38 * k, "H", 0.27 * k);
    this.add(x + w[0] * 0.38 * k, y + w[1] * 0.38 * k, z + w[2] * 0.38 * k, "H", 0.27 * k);
  }
}

const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };

/** Truncated-octahedral gold core with a thiolate ligand shell. */
function nanoparticle() {
  const b = new Builder(7), a = 1.68, L = 7.1, M = 4.75;
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) for (let k = -8; k <= 8; k++) {
    if ((i + j + k) % 2) continue;
    const [x, y, z] = [i, j, k].map((q) => (q * a) / 2);
    const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), s = Math.abs(x) + Math.abs(y) + Math.abs(z);
    if (m <= M && s <= L && (m > M - 2.6 || s > L - 3.2)) b.add(x, y, z, "Au");
  }
  const nl = 118, g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < nl; i++) {
    const y = 1 - (2 * (i + 0.5)) / nl, s = Math.sqrt(1 - y * y);
    let d = [s * Math.cos(i * g), y, s * Math.sin(i * g)];
    const surf = Math.min(L / (Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2])), M / Math.max(...d.map(Math.abs)));
    let p = d.map((q) => q * (surf + 0.55));
    b.add(...p, "S");
    const side = norm([d[1] + 0.3, -d[0], d[2] * 0.2 + 0.1]);
    const len = 8 + Math.floor(b.r() * 4);
    for (let c = 0; c < len; c++) {
      d = norm(d.map((q) => q + b.rnd(0.2)));
      p = p.map((q, n) => q + d[n] * 0.52 + side[n] * (c % 2 ? 0.2 : -0.2));
      b.add(...p, c === len - 1 ? "O" : "C");
      if (c === len - 1) b.add(...p.map((q, n) => q + d[n] * 0.4), "H");
    }
  }
  for (let i = 0; i < 120; i++) { const d = b.dir(), r = 11 + b.r() * 7; b.water(...d.map((q) => q * r), 0.85); }
  return { atoms: b.a, fit: 10.6 };
}

/** Fluorosilane-type monolayer on a metal slab, with water beading on top. */
function coating() {
  const b = new Builder(21), s = 1.36, n = 7;
  for (let l = 0; l < 3; l++) for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++)
    b.add((i + (l % 2) / 2) * s, -5.6 + l * 0.98, (j + (l % 2) / 2) * s, "M", 0.72);
  const m = 6, sp = 1.55;
  for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) {
    let x = i * sp + b.rnd(0.12), y = -2.75, z = j * sp + b.rnd(0.12);
    b.add(x, y, z, "Si");
    const tx = 0.16 + b.rnd(0.09), tz = 0.08 + b.rnd(0.09);
    for (let c = 0; c < 6; c++) {
      y += 0.5; x += tx + (c % 2 ? 0.13 : -0.13); z += tz;
      b.add(x, y, z, "C", 0.4);
      if (c > 2) b.add(x + (c % 2 ? 0.36 : -0.36), y + 0.08, z + b.rnd(0.3), "F", c === 5 ? 0.4 : 0.34);
    }
  }
  const R = 4.3, cy = 0.95 + R * 0.72;
  const kept = [];
  for (let t = 0; t < 30000 && kept.length < 330; t++) {
    const v = [b.rnd(R), b.rnd(R), b.rnd(R)], d = v[0] ** 2 + v[1] ** 2 + v[2] ** 2;
    if (d > R * R || d < 7 || v[1] + cy < 1.2) continue;
    if (kept.some((p) => (p[0] - v[0]) ** 2 + (p[1] - v[1]) ** 2 + (p[2] - v[2]) ** 2 < 0.74)) continue;
    kept.push(v); b.water(v[0] + 0.6, v[1] + cy, v[2], 1.08);
  }
  return { atoms: b.a, fit: 11.4 };
}

/** Cross-linked polymer network with water, inside a periodic box. */
export const BOX = 7;
function hydrogel() {
  const b = new Builder(33), g = [], step = 4.7;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++)
    g.push([(i - 1) * step + b.rnd(0.7), (j - 1) * step + b.rnd(0.7), (k - 1) * step + b.rnd(0.7)]);
  const at = (i, j, k) => g[i * 9 + j * 3 + k], pts = [];
  const strand = (p, q) => {
    const d = p.map((v, n) => q[n] - v), len = Math.hypot(...d), c = Math.max(3, Math.round(len / 0.5));
    const u = b.dir(), amp = 0.75 + b.r() * 0.5, ph = b.r() * 3;
    for (let i = 1; i < c; i++) {
      const t = i / c, w = Math.sin(t * Math.PI) * amp * Math.sin(t * 7 + ph), zg = i % 2 ? 0.13 : -0.13;
      const v = p.map((o, n) => Math.max(-BOX, Math.min(BOX, o + d[n] * t + u[n] * w + u[(n + 1) % 3] * zg)));
      pts.push(v);
      b.add(...v, i % 5 === 3 ? "O" : i % 5 === 4 ? "N" : "C", 0.5);
    }
  };
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) {
    const p = at(i, j, k);
    b.add(...p, "X");
    pts.push(p);
    if (i < 2) strand(p, at(i + 1, j, k)); else strand(p, [BOX, p[1], p[2]]);
    if (j < 2) strand(p, at(i, j + 1, k)); else strand(p, [p[0], BOX, p[2]]);
    if (k < 2) strand(p, at(i, j, k + 1)); else strand(p, [p[0], p[1], BOX]);
  }
  for (let t = 0, w = 0; t < 9000 && w < 300; t++) {
    const v = [b.rnd(BOX - 0.3), b.rnd(BOX - 0.3), b.rnd(BOX - 0.3)];
    if (pts.some((p) => (p[0] - v[0]) ** 2 + (p[1] - v[1]) ** 2 + (p[2] - v[2]) ** 2 < 1.1)) continue;
    b.water(...v, 0.7); pts.push(v); w++;
  }
  return { atoms: b.a, fit: 11.6 };
}

/** Three stacked honeycomb layers of an imine-linked framework, water collecting in the pores. */
function framework() {
  const b = new Builder(5), E = 4.5, layers = 3, dz = 1.9;
  const centres = [[0, 0]];
  for (let k = 0; k < 6; k++) {
    const t = (k * Math.PI) / 3 + Math.PI / 6;
    centres.push([Math.cos(t) * E * Math.sqrt(3), Math.sin(t) * E * Math.sqrt(3)]);
  }
  const verts = new Map(), edges = new Map();
  const key = (p) => p.map((q) => Math.round(q * 10)).join();
  for (const [cx, cy] of centres) {
    const h = [...Array(6)].map((_, k) => [cx + E * Math.cos((k * Math.PI) / 3), cy + E * Math.sin((k * Math.PI) / 3)]);
    h.forEach((p, k) => {
      const q = h[(k + 1) % 6];
      verts.set(key(p), p);
      edges.set(key([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]), [p, q]);
    });
  }
  const ring = (x, y, z, rot, r, up) => {
    for (let k = 0; k < 6; k++) {
      const t = rot + (k * Math.PI) / 3, u = Math.cos(t) * r, v = Math.sin(t) * r;
      up ? b.add(x + Math.cos(rot) * u, y + Math.sin(rot) * u, z + v * 0.9, "C", 0.4) : b.add(x + u, y + v, z, "C", 0.4);
    }
  };
  for (let l = 0; l < layers; l++) {
    const z = (l - 1) * dz, ox = l % 2 ? 0.18 : 0;
    for (const [x, y] of verts.values()) ring(x + ox, y, z, 0, 0.72);
    for (const [p, q] of edges.values()) {
      const d = [q[0] - p[0], q[1] - p[1]], a = Math.atan2(d[1], d[0]);
      const f = (t) => [p[0] + d[0] * t + ox, p[1] + d[1] * t];
      b.add(...f(0.27), z, "C", 0.38); b.add(...f(0.36), z, "N", 0.4);
      ring(...f(0.5), z, a, 0.42);
      b.add(...f(0.64), z, "N", 0.4); b.add(...f(0.73), z, "C", 0.38);
    }
  }
  centres.forEach(([cx, cy], c) => {
    const want = c === 0 ? 74 : 44, max = c === 0 ? 2.9 : 2.2;
    const kept = [];
    for (let t = 0; t < 4000 && kept.length < want; t++) {
      const a = b.r() * 6.283, r = Math.sqrt(b.r()) * max;
      const v = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, b.rnd(2.6)];
      if (kept.some((p) => (p[0] - v[0]) ** 2 + (p[1] - v[1]) ** 2 + (p[2] - v[2]) ** 2 < 0.62)) continue;
      kept.push(v); b.water(...v, 0.86);
    }
  });
  return { atoms: b.a, fit: 11.8 };
}

/** Lipid bilayer with a helical protein and a drug-like ligand above its open pocket. */
function membrane() {
  const b = new Builder(11), s = 1.45, R = 9;
  for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) {
    const x = (i + (j & 1) / 2) * s, z = j * s * 0.87, r = Math.hypot(x, z);
    // The front is cut away so the protein and its pocket stay visible.
    if (r > R || r < 3.4 || z > Math.abs(x) * 0.5 + 0.6) continue;
    for (const o of [1, -1]) {
      const px = x + b.rnd(0.2), pz = z + b.rnd(0.2), h = 3.35 + b.rnd(0.28);
      b.add(px, o * (h + 0.6), pz, "N", 0.5); b.add(px + 0.12, o * h, pz, "P", 0.6);
      b.add(px + 0.35, o * (h - 0.55), pz + 0.2, "O", 0.42);
      for (const t of [-0.34, 0.34]) for (let c = 0; c < 4; c++)
        b.add(px + t + b.rnd(0.1), o * (h - 0.95 - c * 0.66), pz + b.rnd(0.14), "C", 0.45);
    }
  }
  for (let h = 0; h < 7; h++) {
    const a = Math.PI * 0.8 + (h / 6) * Math.PI * 1.4, cx = Math.cos(a) * 2.25, cz = Math.sin(a) * 2.25;
    const tx = b.rnd(0.09), tz = b.rnd(0.09), top = 5.1 + b.r() * 1.3, bot = -4.9 - b.r() * 1.1;
    let k = 0;
    for (let y = bot; y < top; y += 0.2, k++) {
      const t = k * 1.745 * 0.55 + h;
      b.add(cx + tx * y + Math.cos(t) * 0.62, y, cz + tz * y + Math.sin(t) * 0.62, null, 0.46, HELIX[h]);
    }
  }
  const lig = [[0, 0], [0.62, 0.36], [1.24, 0], [1.24, -0.72], [0.62, -1.08], [0, -0.72], [1.9, 0.4], [2.5, 0], [-0.62, 0.4], [-1.2, 0.05], [0.62, 1.1], [-0.62, -1.1]];
  lig.forEach(([x, y], i) => b.add((x - 0.6) * 1.1, y * 1.1 + 1.7, 0.25 * Math.sin(i) + 2.1, null, 0.5, [6, 10].includes(i) ? EL.O[0] : i === 8 ? EL.N[0] : EL.Au[0]));
  return { atoms: b.a, fit: 10.6 };
}

export const latLon = (lat, lon, r) => {
  const p = (lat * Math.PI) / 180, l = (lon * Math.PI) / 180;
  return [r * Math.cos(p) * Math.sin(l), r * Math.sin(p), r * Math.cos(p) * Math.cos(l)];
};
export const GLOBE_R = 8;

function globe(places) {
  const b = new Builder(3);
  b.add(0, 0, 0, null, GLOBE_R - 0.05, "#FFFFFF");
  for (const p of places) b.add(...latLon(p.location[0], p.location[1], GLOBE_R + 0.06), null, p.home ? 0.14 : 0.115, p.home ? EL.Au[0] : EL.O[0]);
  // Countries with a collaborator are darker.
  for (const [pts, color] of [[land.ours, "#1E8F8D"], [land.others, "#A5D6D2"]])
    for (let i = 0; i < pts.length; i += 2) b.add(...latLon(pts[i], pts[i + 1], GLOBE_R - 0.03), null, 0.112, color);
  return { atoms: b.a, fit: 8.9 };
}

/** Loose molecules, for the contact section and the moment before the globe forms. */
function gas() {
  const b = new Builder(17);
  for (let i = 0; i < 260; i++) {
    const p = [b.rnd(22), b.rnd(12), b.rnd(8)], q = i % 6;
    if (q < 3) b.water(...p, 1.25);
    else if (q === 3) { const d = b.dir(); for (let c = 0; c < 6; c++) b.add(...p.map((v, n) => v + d[n] * c * 0.52 + (c % 2 ? 0.16 : -0.16)), c === 5 ? "O" : "C", 0.46); }
    else if (q === 4) for (let k = 0; k < 6; k++) b.add(p[0] + Math.cos((k * Math.PI) / 3) * 0.72, p[1] + Math.sin((k * Math.PI) / 3) * 0.72, p[2] + 0.2 * (k % 2), "C", 0.44);
    else b.add(...p, "S", 0.5);
  }
  return { atoms: b.a, fit: 11 };
}

/** Packs a system into flat arrays of length N: position+radius, and colour. */
function pack({ atoms, fit }) {
  if (atoms.length > N) { console.warn("system trimmed", atoms.length); atoms.length = N; }
  const k = 9 / fit, r = rng(99), pos = new Float32Array(N * 4), col = new Float32Array(N * 3);
  // Left-to-right order keeps neighbours together when one system turns into the next.
  const order = atoms.map((a, i) => [a[0] + a[1] * 0.35, i]).sort((p, q) => p[0] - q[0]);
  const slots = [...Array(N).keys()];
  const stride = N / atoms.length;
  const used = new Uint8Array(N);
  order.forEach(([, i], n) => {
    const s = slots[Math.floor(n * stride)], a = atoms[i], c = rgb(a[4]);
    used[s] = 1;
    pos.set([a[0] * k, a[1] * k, a[2] * k, a[3] * k], s * 4);
    col.set(c, s * 3);
  });
  for (let s = 0; s < N; s++) if (!used[s]) {
    // Spare atoms wait, with zero radius, where their neighbour sits.
    let q = s; while (q > 0 && !used[q]) q--;
    pos.set([pos[q * 4] + r() - 0.5, pos[q * 4 + 1] + r() - 0.5, pos[q * 4 + 2] + r() - 0.5, 0], s * 4);
    col.set(col.subarray(q * 3, q * 3 + 3), s * 3);
  }
  return { pos, col, scale: k, count: atoms.length };
}

export function buildSystems(places) {
  const raw = { nanoparticle, coating, hydrogel, framework, membrane, globe: () => globe(places), gas };
  const cache = {};
  return (name) => (cache[name] ??= pack(raw[name]()));
}
