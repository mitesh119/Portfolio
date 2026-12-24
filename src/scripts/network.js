// The co-author molecule. Mitesh is the core, each topic is bonded to him, and
// each person is bonded to their topic. Topics fan out left and right so that
// the whole molecule fits on one screen with every name readable. Narrow
// screens show the topics, and the caption below lists the people.
export function startNetwork(svg, { onShow, reduced }) {
  const { core, groups } = JSON.parse(svg.dataset.graph), NS = "http://www.w3.org/2000/svg";
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
  const FILL = ["#5FC4C1", "#F7A14A", "#F2A0B1", "#B9E383", "#B4C5F7", "#F5D55C"];
  const wires = el("g", {}, svg), top = el("g", {}, svg), nodes = [], links = [], f = (v) => v.toFixed(1);
  const shares = (a, b) => a.papers.some((id) => b.papers.includes(id));
  const atom = (cls, item, fill, shape, label) => {
    const g = el("g", { class: `atom ${cls}` }, top);
    g.style.setProperty("--f", fill);
    const n = { cls, item, fill, g, x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, ph: nodes.length * 1.3, s: el(shape, {}, g), t: el("text", {}, g) };
    if (item) for (const [k, v] of Object.entries({ tabindex: 0, role: "button", "aria-pressed": "false", "aria-label": label })) g.setAttribute(k, v);
    nodes.push(n); return n;
  };
  const bond = (a, b, w, fill) => { const l = { a, b, w }; for (const k of ["edge", "core"]) { l[k] = el("path", { class: k }, wires); l[k].style.setProperty("--f", fill); } links.push(l); };
  const me = atom("me", null, "#F2C21A", "circle");
  const hubs = core.map((p) => { const n = atom("hub", p, "#fff", "circle", `${p.id}, ${p.papers.length} shared papers`); bond(me, n, 13, "#fff"); return n; });

  // Balance the two sides by number of people, keeping the largest topics in the middle.
  const sides = [[], []], rows = (s) => s.reduce((t, g) => t + g.people.length + 0.7, 0);
  [...groups].sort((a, b) => b.people.length - a.people.length).forEach((g) => {
    const side = rows(sides[0]) <= rows(sides[1]) ? sides[0] : sides[1];
    side[side.length % 2 ? "push" : "unshift"](g);
  });
  sides.forEach((side, k) => side.forEach((g, i) => {
    const fill = FILL[(i + k * 3) % FILL.length], topic = atom("topic", g, fill, "rect", `Topic: ${g.name}, ${g.team.length} people`);
    bond(me, topic, 11, fill);
    const people = g.people.map((p) => { const n = atom("person", p, fill, "circle", `${p.id}, ${p.papers.length} shared ${p.papers.length > 1 ? "papers" : "paper"}`); bond(topic, n, 6, fill); return n; });
    side[i] = { g, topic, people };
  }));
  // People who also worked on another topic get a dotted bond to it, shown while they are highlighted.
  const topics = nodes.filter((n) => n.cls === "topic"), also = [];
  links.filter((l) => l.b.cls === "person").forEach(({ a, b }) => topics.forEach((t) => {
    if (t === a || !shares(t.item, b.item)) return;
    const p = el("path", { class: "also" }, wires); p.style.setProperty("--f", "#132629"); also.push({ a: b, b: t, p });
  }));

  /* Layout */
  let W = 0;
  const lines = (t, name, room, size) => {
    t.style.fontSize = size + "px"; t.textContent = name;
    const w = name.split(" "); if (t.getComputedTextLength() <= room || w.length < 2) return [name];
    let best = 1, d = 1e9;
    for (let i = 1; i < w.length; i++) { const q = Math.abs(w.slice(0, i).join(" ").length - w.slice(i).join(" ").length); if (q < d) { d = q; best = i; } }
    return [w.slice(0, best).join(" "), w.slice(best).join(" ")];
  };
  const write = (t, list, x, anchor, lh) => { t.textContent = ""; t.setAttribute("text-anchor", anchor); return list.map((s, i) => { const e = el("tspan", { x, y: f((i - (list.length - 1) / 2) * lh + 5) }, t); e.textContent = s; return e.getComputedTextLength(); }); };
  const round = (n, r, words, size, lh) => { n.s.setAttribute("r", r); n.t.style.fontSize = size + "px"; write(n.t, words, 0, "middle", lh); };
  function layout() {
    const w = svg.clientWidth; if (!w || w === W) return;
    W = w;
    const full = W >= 740, half = Math.min(W, 1180) / 2, cx = W / 2, big = W >= 1000;
    const core = full ? (big ? 62 : 48) : 37, pill = full ? (big ? 142 : 118) : Math.min(134, half - core - 8), size = big ? 15 : 14, step = full ? 29 : 0;
    const inner = full ? core + (big ? 46 : 16) : half - pill; // from the middle to a topic's near edge
    const out = inner + pill + (big ? 52 : 34);
    let H = 0;
    const cols = sides.map((side) => {
      let y = 0;
      const at = side.map(({ g, topic, people }) => {
        const words = lines(topic.t, g.name, pill - 18, size), y0 = y;
        const tall = people.map((n) => (full ? lines(n.t, n.item.id, half - out - 24, size) : []));
        const ys = tall.map((l) => { const h = full ? step + (l.length - 1) * 8 : 0; y += h; return y - h / 2; });
        if (y - y0 < 54) { const add = (54 - (y - y0)) / 2; ys.forEach((_, i) => (ys[i] += add)); y = y0 + 54; }
        const mid = (y0 + y) / 2; y += full ? 15 : 16;
        return { words, tall, ys, mid };
      });
      H = Math.max(H, y); return { at, h: y };
    });
    if (!full) H = Math.max(H, 380);
    const cy = H / 2;
    sides.forEach((side, k) => {
      const dir = k ? 1 : -1, { at, h } = cols[k], shift = (H - h) / 2 + 7;
      // Rows near the top and bottom move inwards, which rounds the molecule off.
      const bend = (y) => (full ? (big ? 46 : 14) * ((y - cy) / cy) ** 2 : 0);
      side.forEach(({ topic, people }, i) => {
        const { words, tall, ys, mid } = at[i], ty = mid + shift, ph = words.length > 1 || !full ? 46 : 34;
        topic.hx = cx + dir * (inner + pill / 2 - bend(ty) * 0.8); topic.hy = ty;
        for (const [a, v] of Object.entries({ x: -pill / 2, y: -ph / 2, width: pill, height: ph, rx: 17 })) topic.s.setAttribute(a, v);
        write(topic.t, words, 0, "middle", size + 2);
        people.forEach((n, j) => {
          n.g.style.display = full ? "" : "none";
          n.hy = ys[j] + shift; n.hx = cx + dir * (out - bend(n.hy)); n.s.setAttribute("r", 9.5);
          if (full) write(n.t, tall[j], dir * 17, dir < 0 ? "end" : "start", size);
        });
      });
    });
    me.hx = cx; me.hy = cy; round(me, core, ["Mitesh"], full ? 23 : 17, 0);
    hubs.forEach((n, i) => {
      const r = full ? Math.min(big ? 50 : 44, 26 + n.item.papers.length * 1.6) : 35;
      n.hx = cx; n.hy = cy + (i % 2 ? 1 : -1) * (core + r + (full ? 24 : 16)) * (1 + Math.floor(i / 2)); round(n, r, n.item.id.split(" "), full ? 14 : 12.5, full ? 16 : 14);
    });
    for (const l of links) { const on = full || l.b.cls !== "person"; for (const k of ["edge", "core"]) l[k].style.display = on ? "" : "none"; l.edge.style.strokeWidth = l.w * (full ? 1 : 0.8); l.core.style.strokeWidth = l.w * (full ? 1 : 0.8) - 4.4; }
    also.forEach((l) => (l.p.style.display = full ? "" : "none"));
    svg.style.height = H + "px"; svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    nodes.forEach((n) => { n.x = n.hx; n.y = n.hy; n.vx = n.vy = 0; });
    draw();
  }
  const width = (n) => (n.cls === "topic" ? +n.s.getAttribute("width") / 2 : 0);
  function draw() {
    for (const n of nodes) n.g.setAttribute("transform", `translate(${f(n.x)},${f(n.y)})`);
    for (const { a, b, edge, core } of links) {
      // Bonds run sideways into a topic's near edge and out of its far edge.
      let d;
      if (b.cls === "hub") d = `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}`;
      else { const s = Math.sign(b.hx - a.hx), x0 = a.x + s * width(a), x1 = b.x - s * width(b), m = a === me ? x1 - s * 34 : (x0 + x1) / 2; d = `M${f(x0)} ${f(a.y)}C${f(m)} ${f(a === me ? b.y * 0.7 + a.y * 0.3 : a.y)} ${f(m)} ${f(b.y)} ${f(x1)} ${f(b.y)}`; }
      edge.setAttribute("d", d); core.setAttribute("d", d);
    }
    for (const { a, b, p } of also) {
      const s = Math.sign(b.hx - me.hx), same = s === Math.sign(a.hx - me.hx), x1 = b.x + (same ? s : -s) * width(b), x0 = a.x;
      p.setAttribute("d", same ? `M${f(x0)} ${f(a.y)}Q${f((x0 + x1) / 2)} ${f((a.y + b.y) / 2)} ${f(x1)} ${f(b.y)}` : `M${f(x0)} ${f(a.y)}C${f(me.x)} ${f(a.y)} ${f(me.x)} ${f(b.y)} ${f(x1)} ${f(b.y)}`);
    }
  }

  /* Motion: springs to home, springs along bonds, and a slow sway */
  let drag = null, seen = false, last = 0, t = 0;
  function tick(now) {
    if (!seen) return;
    requestAnimationFrame(tick);
    const dt = Math.min(0.033, now / 1000 - last || 0.016); last = now / 1000;
    if (!document.documentElement.classList.contains("still")) t += dt;
    for (const l of links) {
      const ex = l.b.x - l.b.hx - (l.a.x - l.a.hx), ey = l.b.y - l.b.hy - (l.a.y - l.a.hy);
      for (const [n, s] of [[l.a, 1], [l.b, -1]]) { const m = n === me ? 0.1 : n.cls === "topic" ? 0.5 : 1; n.vx += s * ex * 60 * dt * m; n.vy += s * ey * 60 * dt * m; }
    }
    for (const n of nodes) {
      if (drag?.n === n) { n.x = drag.x; n.y = drag.y; n.vx = n.vy = 0; continue; }
      const amp = n === me ? 2 : n.cls === "person" ? 5 : 4;
      const hx = n.hx + Math.sin(t * 0.9 + n.ph) * amp, hy = n.hy + Math.cos(t * 0.75 + n.ph * 1.7) * amp * 0.5;
      n.vx += ((hx - n.x) * 26 - n.vx * 4.5) * dt; n.vy += ((hy - n.y) * 26 - n.vy * 4.5) * dt;
      n.x += n.vx * dt; n.y += n.vy * dt;
    }
    draw();
  }

  /* Highlight */
  let picked = null;
  function light(item) {
    svg.classList.toggle("hot", !!item); onShow(item);
    if (!item) return;
    const on = new Map(nodes.map((n) => [n, n === me || n.item === item || shares(n.item, item)]));
    // For a person, show their topics and teammates; for a topic, its team but not the topics they share.
    if (item.team) topics.forEach((n) => on.set(n, n.item === item));
    nodes.forEach((n) => n.g.classList.toggle("on", on.get(n)));
    links.forEach((l) => { for (const k of ["edge", "core"]) l[k].classList.toggle("on", on.get(l.a) && on.get(l.b)); });
    also.forEach((l) => l.p.classList.toggle("on", on.get(l.a) && on.get(l.b)));
  }
  const items = nodes.filter((n) => n !== me);
  const press = (item) => { picked = item; items.forEach((n) => n.g.setAttribute("aria-pressed", !!item && n.item === item)); };
  const pick = (item) => { press(picked === item ? null : item); light(picked); };
  for (const n of items) {
    const g = n.g; let moved = 0;
    g.addEventListener("pointerenter", (e) => { if (!drag && e.pointerType !== "touch") light(n.item); });
    g.addEventListener("pointerleave", () => { if (!drag) light(picked); });
    g.addEventListener("focus", () => { if (g.matches(":focus-visible")) light(n.item); });
    g.addEventListener("blur", () => light(picked));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(n.item); } });
    g.addEventListener("click", () => { if (moved < 6) pick(n.item); moved = 0; });
    if (reduced) continue;
    let sx = 0, sy = 0;
    g.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") return; moved = 0; g.setPointerCapture(e.pointerId); sx = e.clientX - n.x; sy = e.clientY - n.y; drag = { n, x: n.x, y: n.y }; });
    g.addEventListener("pointermove", (e) => { if (drag?.n !== n) return; moved = Math.max(moved, Math.hypot(e.clientX - sx - n.hx, e.clientY - sy - n.hy) > 14 ? 9 : 0); drag.x = e.clientX - sx; drag.y = e.clientY - sy; });
    for (const k of ["pointerup", "pointercancel"]) g.addEventListener(k, () => { if (drag?.n === n) drag = null; });
  }
  new ResizeObserver(layout).observe(svg);
  document.fonts.ready.then(() => { W = 0; layout(); });
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was && !reduced) requestAnimationFrame(tick); }).observe(svg);
  layout(); light(null);
}
