// The loading screen. Loose atoms snap into a gold nanoparticle as the page
// loads, then ride the edge of an opening circle that reveals the hero.
// It is inlined in the page, so it starts before anything else has arrived.
(() => {
  const root = document.documentElement, el = document.getElementById("load"), cv = el.querySelector("canvas"), num = el.querySelector("b"), g = cv.getContext("2d");
  let over = false, api_done;
  const api = (window.pageLoad = { goal: 0.3, add(v) { api.goal = Math.min(1, api.goal + v); }, over: new Promise((r) => (api_done = r)) });
  const end = () => { if (over) return; over = true; root.classList.remove("loading"); el.remove(); };
  // Seen already in this tab, arriving at a section, or motion turned off: go straight to the page.
  let seen = false; try { seen = sessionStorage.getItem("loaded"); sessionStorage.setItem("loaded", 1); } catch {}
  if (seen || location.hash.length > 1 || matchMedia("(prefers-reduced-motion: reduce)").matches) { end(); api_done(); return; }

  // A hexagonal lattice, filled from the centre: gold core, sulfur, then ligands.
  const cells = [];
  for (let q = -5; q <= 5; q++) for (let r = -5; r <= 5; r++) { const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)); if (ring <= 5) cells.push({ ring, x: q + r / 2, y: (r * Math.sqrt(3)) / 2 }); }
  cells.sort((a, b) => a.ring - b.ring || Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x));
  const N = cells.length, COLOR = ["#F2C21A", "#F2C21A", "#F2C21A", "#F2C21A", "#F08A1D", "#37AAA8"];
  let W, H, S, D;
  const size = () => { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; S = Math.min(W * 0.075, H * 0.058, 46); };
  size(); addEventListener("resize", size);
  const atoms = cells.map((c) => { let a, d; do { a = Math.random() * 6.283; d = 0.34 + Math.random() * 0.3; } while (Math.sin(a) * d > 0.2 && Math.abs(Math.cos(a) * d * W) < 170); /* keeps the counter clear */ return { ...c, px: W / 2 + Math.cos(a) * W * d, py: H / 2 + Math.sin(a) * H * d, vx: 0, vy: 0, ph: Math.random() * 6.283, in: 0, hit: 0 }; });

  const ball = (x, y, r, color) => {
    g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fillStyle = color; g.fill();
    g.save(); g.clip(); g.beginPath(); g.arc(x - r * 0.22, y - r * 0.26, r * 1.06, 0, 6.2832); g.rect(x + r * 2, y - r * 2, -r * 4, r * 4); g.fillStyle = "rgb(19 38 41 / .16)"; g.fill("evenodd"); g.restore();
    g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.lineWidth = Math.max(2, r * 0.13); g.strokeStyle = "#132629"; g.stroke();
  };

  const t0 = performance.now(); let last = t0, p = 0, spin = 0, kick = 0, open = 0, gone = 0, from = 0;
  const skip = () => { if (!open) begin(performance.now()); };
  function begin(now) { open = now; api_done(); setTimeout(end, 3000); el.classList.add("open"); root.classList.remove("loading"); }
  addEventListener("keydown", skip, { once: true }); el.addEventListener("pointerdown", skip);
  setTimeout(() => (api.goal = 1), 4500); setTimeout(skip, 7500); // never hold the page back

  function frame(now) {
    if (over) return;
    const real = Math.min(0.5, (now - last) / 1000); last = now;
    p = Math.min(api.goal, p + real / 1.9);
    const count = Math.floor(p * N + 1e-6), t = (now - t0) / 1000;
    spin += real * 0.22; kick *= Math.exp(-real * 9);
    g.setTransform(D, 0, 0, D, 0, 0); g.globalCompositeOperation = "source-over";
    g.fillStyle = "#F9DAD3"; g.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.46, cos = Math.cos(spin), sin = Math.sin(spin), R = S * 0.52;
    if (!open) {
      // Small fixed steps keep the springs stable when frames are slow.
      const steps = Math.ceil(real / 0.02), dt = real / steps;
      for (let n = 0; n < steps; n++) atoms.forEach((a, i) => {
        if (i < count) {
          const k = S * (1 + kick * 0.05), hx = cx + (a.x * cos - a.y * sin) * k, hy = cy + (a.x * sin + a.y * cos) * k;
          a.vx += ((hx - a.px) * 120 - a.vx * 15) * dt; a.vy += ((hy - a.py) * 120 - a.vy * 15) * dt;
          if (!a.in && Math.hypot(hx - a.px, hy - a.py) < S * 0.5) { a.in = 1; a.hit = 1; kick = Math.min(1.6, kick + 0.5); }
        } else { // waiting atoms drift, like a gas
          a.vx += Math.cos(t * 1.3 + a.ph * 7) * 60 * dt; a.vy += Math.sin(t * 1.1 + a.ph * 5) * 60 * dt; a.vx *= 0.985; a.vy *= 0.985;
        }
        a.px += a.vx * dt; a.py += a.vy * dt; a.hit *= Math.exp(-dt * 7);
      });
      for (let i = N - 1; i >= 0; i--) { const a = atoms[i]; ball(a.px, a.py, R * (1 + a.hit * 0.35), COLOR[a.ring]); }
      num.textContent = count;
      if (p >= 1) { from = from || now; if (now - from > (atoms.every((a) => a.in) ? 420 : 1200)) begin(now); }
    } else {
      // The circle opens over the hero's own nanoparticle, with the atoms lining its edge.
      const k = Math.min(1, (gone += Math.min(0.034, real)) / 1.05), e = k * k * (2.2 - 1.2 * k), slot = document.querySelector(".hero .slot"), s = slot && slot.offsetWidth ? slot.getBoundingClientRect() : null;
      const tx = s ? s.left + s.width / 2 : W * 0.73, ty = s ? s.top + s.height / 2 : H / 2, m = Math.min(1, k * 2.2), mm = m * (2 - m), x = cx + (tx - cx) * mm, y = cy + (ty - cy) * mm;
      const rad = e * (Math.hypot(Math.max(tx, W - tx), Math.max(ty, H - ty)) + 90);
      g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(x, y, rad, 0, 6.2832); g.fill(); g.globalCompositeOperation = "source-over";
      g.beginPath(); g.arc(x, y, rad, 0, 6.2832); g.lineWidth = 4; g.strokeStyle = "#132629"; g.stroke();
      const grow = R * (1 + e * 1.9);
      for (let i = N - 1; i >= 0; i--) {
        const a = atoms[i], ang = (i * 2.39996) % 6.2832, own = Math.hypot(a.x, a.y) * S, aa = a.ring ? Math.atan2(a.y, a.x) + spin : ang, d = Math.max(rad, own * (1 + k));
        if (d > rad * 1.6 + own + 200) continue;
        const b = aa + (((ang - aa + 9.4248) % 6.2832) - 3.1416) * Math.min(1, k * 1.8);
        // Atoms that were still loose when skipped start from where they were.
        const j = Math.min(1, k * 4), X = x + Math.cos(b) * d, Y = y + Math.sin(b) * d;
        ball(a.px + (X - a.px) * j, a.py + (Y - a.py) * j, grow, COLOR[a.ring]);
      }
      if (k >= 1) return end();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
