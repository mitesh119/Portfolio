// Ties the atom renderer to the page. Every element with data-stop names a
// system; scrolling between two stops turns one system into the next.
import { buildSystems } from "./systems.js";
import { createRenderer } from "./renderer.js";

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const rad = (d) => (d * Math.PI) / 180;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function startScene({ canvas, places, regions, reduced, onRegion, onReady }) {
  const mq = matchMedia("(max-width: 820px)");
  const R = createRenderer(canvas, { mobile: mq.matches });
  const get = buildSystems(places);
  const stops = [...document.querySelectorAll("[data-stop]")].map((el) => {
    const d = el.dataset, n = (k, f) => (d[k] === undefined ? f : +d[k]);
    return { el, name: d.stop, ground: hex(d.ground), x: n("x", 0), zoom: n("zoom", 1), mz: n("mz", 1), slot: el.matches(".slot") ? el : el.querySelector(".slot"), tilt: n("tilt", 0.25), yaw: n("yaw", 0), amp: n("amp", 0.5), jit: n("jit", 1), col: n("col", 0), cap: n("cap", -0.1), above: d.above && document.querySelector(d.above), clear: -1.4, at: 0 };
  });
  const scenes = [...document.querySelectorAll("[data-scene]")];
  const labels = document.querySelector("#globe-labels");

  let W, H, halfW;
  const layout = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    R.size(W, H); halfW = (R.half * W) / H;
    for (const s of stops) { const r = (mq.matches && s.slot ? s.slot : s.el).getBoundingClientRect(); s.at = r.top + scrollY + r.height / 2; }
    // Loose atoms stay out of each stop's text column, which is `col` pixels wide.
    const gut = Math.max(W * 0.05, 18, (W - 1440) / 2 + 72);
    for (const s of stops) s.clear = s.slot?.offsetWidth ? ((s.slot.getBoundingClientRect().left - 20) / W) * 2 - 1 : s.col ? Math.min(s.cap, ((gut + Math.min(s.col, W * 0.46) + 16) / W) * 2 - 1) : -1.4;
  };
  layout();
  new ResizeObserver(layout).observe(document.body);
  addEventListener("resize", layout);

  // Pointer: pushes atoms aside, and drags the model round.
  const p = { x: 0, y: 0, tx: 0, ty: 0, on: 0, push: 0, spin: 0, vs: 0, tiltBy: 0, drag: false, moved: false, lx: 0, ly: 0, at: 0 };
  if (!reduced) {
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      p.tx = (e.clientX / W) * 2 - 1; p.ty = 1 - (e.clientY / H) * 2;
      p.on = e.target.closest?.("[data-scene]") ? 1 : 0;
      if (!p.drag) return;
      if (!e.buttons) return drop();
      const dx = e.clientX - p.lx, dy = e.clientY - p.ly;
      if (!p.moved && Math.hypot(dx, dy) < 4) return;
      p.moved = true; p.lx = e.clientX; p.ly = e.clientY; p.at = performance.now();
      if (facing > 0.985) { const [a, b] = turn(dx, dy); vy = vy * 0.6 + a * 0.4; vx = vx * 0.6 + b * 0.4; }
      else if (facing < 0.5) { p.vs = dx * 0.006; p.spin += p.vs; p.tiltBy = Math.max(-0.7, Math.min(0.7, p.tiltBy + dy * 0.004)); }
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => (p.on = 0));
  }
  addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch" && e.target.closest?.("[data-scene]") && !e.target.closest("a,button,p,h1,h2,h3,li,input")) {
      p.drag = true; p.moved = false; p.lx = e.clientX; p.ly = e.clientY; p.vs = vy = vx = 0; document.documentElement.classList.add("dragging"); e.preventDefault();
    }
  });
  // A pause before letting go means "stop here", so it doesn't throw the model.
  function drop() { if (!p.drag) return; p.drag = false; if (performance.now() - p.at > 80) p.vs = vy = vx = 0; document.documentElement.classList.remove("dragging"); }
  for (const k of ["pointerup", "pointercancel", "blur"]) addEventListener(k, drop);

  // Globe: shows the whole world, then visits each region in turn until the reader picks one.
  const tour = { at: -1, since: 0, auto: !reduced, hot: null, free: false };
  let gy = -1.35, gx = 0.35, mag = 1, vy = 0, vx = 0, facing = 0, px = 1;
  const show = (r) => { if (tour.at !== r) { tour.at = r; onRegion?.(r); } };
  const setRegion = (r) => { tour.auto = tour.free = false; show(r); };
  // Dragging moves the point under the cursor with the cursor, and the globe stays where it is left.
  const turn = (dx, dy) => {
    if (!tour.free) { tour.auto = false; tour.free = true; tour.hot = null; show(-2); }
    const a = dx / (px * Math.max(0.5, Math.cos(gx))), b = dy / px;
    gy += a; gx = Math.max(-1.25, Math.min(1.25, gx + b)); return [a, b];
  };
  const setPlace = (i) => { tour.hot = i; if (i !== null) setRegion(places[i].region); };
  const tags = labels ? [...labels.querySelectorAll("[data-tag]")] : [], areas = labels ? [...labels.querySelectorAll("[data-area]")] : [], wires = labels?.querySelector("svg");
  const middle = () => [(R.u.uShift.value.x * 0.5 + 0.5) * W, (0.5 - R.u.uShift.value.y * 0.5) * H];
  // Where each label sits relative to its dot. Worked out once per size, with the globe facing
  // the label's region, so that labels travel with their dots when the globe is dragged.
  let offKey = "", offs = [];
  function offsets(slot, R0, k) {
    const id = [R0.toFixed(), W, slot.width.toFixed(), tags[0]?.offsetWidth].join();
    if (id === offKey) return offs;
    offKey = id; offs = places.map(() => [0, 0, 0]);
    const [cx, cy] = middle(), gap = W < 600 ? 34 : 42;
    regions.forEach((region, ri) => {
      const at = [rad(region.centre[0]), -rad(region.centre[1]), region.mag];
      const here = places.map((p, i) => ({ i, p, xy: R.project(...p.location, k, at) })).filter((q) => q.p.region === ri);
      for (const side of [-1, 1]) {
        // The dot furthest from its label takes the outer place, so that lines don't cross.
        const key = (q) => q.xy[1] - side * (cx - q.xy[0]) * 0.6;
        const col = here.filter((q) => (q.p.location[1] < region.centre[1] ? -1 : 1) === side).sort((a, b) => key(a) - key(b));
        // Each side's labels line up along their inner edge, clear of the globe's centre.
        const halves = col.map((q) => tags[q.i].offsetWidth / 2), wide = 2 * Math.max(0, ...halves);
        const edge = side < 0 ? Math.max(slot.left - 14 + wide, cx - R0 * 0.66) : Math.min(slot.right + 14 - wide, cx + R0 * 0.66);
        const xs = halves.map((h) => [edge + side * h, h]), ys = col.map((q) => q.xy[1] + (q.xy[1] - cy) * 0.35);
        const spread = () => { for (let m = 1; m < ys.length; m++) { const o = gap - (ys[m] - ys[m - 1]); if (o > 0) { ys[m - 1] -= o / 2; ys[m] += o / 2; } } };
        for (let n = 0; n < 30; n++) spread();
        // Labels also keep clear of the dots themselves.
        for (let n = 0; n < 40; n++) {
          ys.forEach((y, m) => { for (const { xy } of here) { const o = 25 - Math.abs(y - xy[1]); if (o > 0 && Math.abs(xy[0] - xs[m][0]) < xs[m][1] + 9) ys[m] += (y < xy[1] || (y === xy[1] && m === 0 && col.length > 1) ? -o : o) * 0.5; } });
          spread();
        }
        col.forEach((q, m) => (offs[q.i] = [xs[m][0] - q.xy[0], ys[m] - q.xy[1], xs[m][1]]));
      }
    });
    return offs;
  }
  function annotate(on, slot, R0) {
    labels.classList.toggle("on", on);
    if (!on) return;
    const k = get("globe").scale, zoomed = tour.free ? mag > 1.6 : tour.at >= 0 && mag > regions[tour.at].mag * 0.86;
    areas.forEach((el, i) => {
      const [x, y, front] = R.project(...regions[i].centre, k);
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,60%)`;
      el.classList.toggle("show", !zoomed && (tour.free || tour.at < 0) && mag < 1.6 && front);
    });
    let d = "";
    if (zoomed) {
      const [cx, cy] = middle(), off = offsets(slot, R0, k), l = slot.left - 14, r = slot.right + 14;
      places.forEach((q, i) => {
        const [x, y, front] = R.project(...q.location, k), el = tags[i], half = off[i][2];
        const on = front && Math.hypot(x - cx, y - cy) < R0 * 0.88 && (tour.free || q.region === tour.at);
        el.classList.toggle("show", on);
        el.classList.toggle("dim", tour.hot !== null && tour.hot !== i);
        const tx = Math.max(l + half, Math.min(r - half, x + off[i][0])), ty = y + off[i][1];
        el.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) translate(-50%,-50%)`;
        if (on && (tour.hot === null || tour.hot === i)) d += `M${x.toFixed(1)} ${y.toFixed(1)}L${Math.max(tx - half + 12, Math.min(tx + half - 12, x)).toFixed(1)} ${ty.toFixed(1)}`;
      });
    } else tags.forEach((el) => el.classList.remove("show"));
    wires.firstElementChild.setAttribute("d", d);
  }

  // Where a model sits. Each one is centred in, and sized to, the empty .slot beside its text;
  // on narrow screens the slot is above the text and the model scrolls with it.
  const place = (s, mob) => {
    const units = (2 * R.half) / H;
    if (!s.slot?.offsetWidth) return [s.x, 0, s.zoom * Math.min(1, halfW / (mob ? 8.6 : 16))];
    const r = s.slot.getBoundingClientRect(), x = ((r.left + r.width / 2) / W) * 2 - 1;
    if (s.name === "globe") return [x, mob ? 1 - ((r.top + r.height / 2) / H) * 2 : 0, (Math.min(r.width * 0.92, (mob ? r.height : H * 0.84)) * units) / 2 / 8.4];
    if (!mob) return [x, 0, Math.min(s.zoom, (r.width * units) / 2 / 9.3)];
    return [x, 1 - ((r.top + r.height / 2) / H) * 2, ((Math.min(r.width, r.height) * units) / 2 / 9.3) * s.mz];
  };

  // On phones the text sits below the model, so atoms stay above it.
  const floor = (s) => (s.above ? Math.max(-1.4, Math.min(1, 1 - ((s.above.getBoundingClientRect().top - 14) / H) * 2)) : -1.4);

  const root = document.documentElement;
  let last = performance.now(), time = 0, visible = true, raf = 0, ready = false;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    visible = scenes.some((s) => { const r = s.getBoundingClientRect(); return r.top < H && r.bottom > 0; });
    if (!visible || document.hidden || (ready && root.classList.contains("loading"))) return;
    const still = root.classList.contains("still");
    if (!still) time += dt;
    const mid = scrollY + H / 2;
    let i = 0;
    while (i < stops.length - 2 && mid > stops[i + 1].at) i++;
    const a = stops[i], b = stops[i + 1];
    let t = Math.max(0, Math.min(1, (mid - a.at) / (b.at - a.at || 1)));
    const hold = a.name === b.name ? 0 : 0.24;
    const m = Math.max(0, Math.min(1, (t - hold) / (1 - 2 * hold))), s = ease(m);
    const A = get(a.name), B = get(b.name);
    R.pair(A, B);
    const mob = mq.matches, pa = place(a, mob), pb = place(b, mob);
    const u = R.u;
    u.uMix.value = A === B ? 0 : m;
    u.uTime.value = reduced ? 0 : time;
    u.uJit.value = (reduced ? 0 : 0.045) * lerp(a.jit, b.jit, s);
    u.uZoom.value = lerp(pa[2], pb[2], s);
    u.uShift.value.set(lerp(pa[0], pb[0], s), lerp(pa[1], pb[1], s));
    u.uClear.value = mob ? -9 : lerp(a.clear, b.clear, s);
    u.uClearY.value = mob ? lerp(floor(a), floor(b), s) : -9;
    const box = (a.name === "hydrogel" ? 1 - s : 0) + (b.name === "hydrogel" ? s : 0);
    u.uBox.value = box > 0.6 ? (box - 0.6) / 0.4 * 0.65 + 0.35 : 0;
    p.x += (p.tx - p.x) * 0.16; p.y += (p.ty - p.y) * 0.16;
    const g = (a.name === "globe" ? 1 - s : 0) + (b.name === "globe" ? s : 0);
    p.push += ((p.on && !p.drag ? 1.5 : 0) * (1 - g) - p.push) * 0.08;
    u.uPush.value = p.push;
    if (!p.drag) { p.spin += p.vs; p.vs *= 0.94; p.spin *= 0.992; p.tiltBy *= 0.985; }
    const wob = reduced ? 0.4 : Math.sin(time * 0.22 + 0.6);
    let yaw = lerp(a.yaw + a.amp * wob, b.yaw + b.amp * wob, s), tilt = lerp(a.tilt, b.tilt, s);
    if (g > 0) {
      const settled = g > 0.985;
      if (!settled) { tour.since = now; if (tour.auto || tour.free) { tour.free = false; show(-1); } }
      else if (still) tour.since = now;
      else if (tour.auto && now - tour.since > (tour.at < 0 ? 2600 : 6500)) { tour.since = now; show(tour.at + 1 < regions.length ? tour.at + 1 : -1); }
      if (tour.free) {
        const f = Math.exp(-dt * 4);
        if (!p.drag) { gy += vy * dt * 60; gx = Math.max(-1.25, Math.min(1.25, gx + vx * dt * 60)); vy *= f; vx *= f; }
      } else {
        const ll = tour.at < 0 ? [26, 40 + (reduced ? 0 : Math.sin(time * 0.3) * 30)] : regions[tour.at].centre, q = reduced ? 1 : 1 - Math.exp(-dt * 3.2);
        const away = -rad(ll[1]) - gy; // the short way round
        gy += (away - Math.round(away / (2 * Math.PI)) * 2 * Math.PI) * q; gx += (rad(ll[0]) - gx) * q;
        mag += ((settled && tour.at >= 0 ? regions[tour.at].mag : 1) - mag) * q;
      }
      yaw = lerp(yaw, gy, g); tilt = lerp(tilt, gx, g);
    } else mag = 1;
    u.uMag.value = 1 + (mag - 1) * Math.max(0, (g - 0.9) / 0.1);
    facing = g;
    R.rotate(tilt + p.tiltBy * (1 - g), yaw + p.spin * (1 - g));
    R.ray(p.x, p.y);
    const c = a.ground.map((v, k) => lerp(v, b.ground[k], s));
    document.body.style.backgroundColor = `rgb(${c.map((v) => Math.round(v * 255)).join()})`;
    R.fog(c);
    const slotEl = (b.name === "globe" ? b : a).slot, open = g > 0.985, R0 = open ? R.globePx(get("globe").scale) : 0;
    R.lens(R0); px = Math.max(1, R0 * mag);
    R.render(dt);
    if (labels) { if (open) annotate(true, slotEl.getBoundingClientRect(), R0); else if (labels.classList.contains("on")) annotate(false); }
    if (!ready) { ready = true; canvas.classList.add("ready"); onReady?.(); }
  }
  R.lost((e) => { e.preventDefault(); cancelAnimationFrame(raf); canvas.classList.remove("ready"); document.documentElement.classList.add("no-gl"); });
  raf = requestAnimationFrame(frame);
  // Build the remaining systems while the reader is still on the first one.
  const names = [...new Set(stops.map((s) => s.name))];
  const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 60));
  const next = () => { const n = names.pop(); if (n) { get(n); idle(next); } };
  idle(next);
  return { setRegion, setPlace };
}
