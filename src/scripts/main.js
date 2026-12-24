import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { startNetwork } from "./network.js";

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
gsap.registerPlugin(ScrollTrigger, SplitText);

/* Smooth scrolling, driven by GSAP's clock so both stay in step */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.12 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
// The loading screen (loader.js) holds the page still until it opens.
const load = window.pageLoad;
if (document.documentElement.classList.contains("loading")) lenis?.stop();
load.over.then(() => lenis?.start());
document.fonts.ready.then(() => load.add(0.2));
const goTo = (el) => (lenis ? lenis.scrollTo(el, { duration: 1.4 }) : el.scrollIntoView());

/* Navigation */
const burger = $("#burger"), menu = $("#menu");
const setMenu = (v) => { burger.setAttribute("aria-expanded", v); burger.textContent = v ? "Close" : "Menu"; document.documentElement.classList.toggle("menu", v); };
burger.onclick = () => setMenu(burger.getAttribute("aria-expanded") !== "true");
addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  const el = a && $(a.getAttribute("href"));
  if (!el) return;
  e.preventDefault(); setMenu(false); goTo(el); history.replaceState(null, "", a.getAttribute("href"));
  el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true });
});
$$("#menu a").forEach((a) => ScrollTrigger.create({
  trigger: a.getAttribute("href"), start: "top 45%", end: "bottom 45%",
  onToggle: (s) => (s.isActive ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")),
}));

/* The atoms */
const json = (id) => JSON.parse($(id).textContent);
let scene = null;
const onRegion = (r) => $$("[data-region]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.region === r));
import("../scene/index.js")
  .then((m) => { load.add(0.2); return m; })
  .then((m) => (scene = m.startScene({ onReady: () => load.add(1), canvas: $("#atoms"), places: json("#places"), regions: json("#regions"), reduced, onRegion })))
  .catch((e) => { console.warn("3D unavailable", e); load.add(1); document.documentElement.classList.add("no-gl"); });
$$("[data-region]").forEach((b) => (b.onclick = () => scene?.setRegion(+b.dataset.region)));
$$("[data-place]").forEach((b) => {
  const on = () => scene?.setPlace(+b.dataset.place), off = () => scene?.setPlace(null);
  b.addEventListener("pointerenter", (e) => e.pointerType !== "touch" && on()); b.addEventListener("focus", on); b.addEventListener("click", on);
  b.addEventListener("pointerleave", (e) => e.pointerType !== "touch" && off()); b.addEventListener("blur", off);
});

/* Publications */
const items = $$(".pub"), q = $("#pub-q"), status = $("#pub-status"), kinds = $$("[data-kind]");
const FIRST = 6, more = $("#more-pubs");
let kind = "All", open = false;
function filter() {
  const words = q.value.toLowerCase().split(/\s+/).filter(Boolean), all = kind === "All" && !words.length;
  let n = 0;
  for (const el of items) {
    const k = el.dataset.k, okKind = kind === "All" || k === kind || (kind === "Other" && !["Journal article", "Preprint"].includes(k));
    const ok = okKind && words.every((w) => el.dataset.s.includes(w));
    n += ok; el.hidden = !ok || (all && !open && n > FIRST);
  }
  $$("[data-year]").forEach((y) => (y.hidden = !y.querySelector(".pub:not([hidden])")));
  more.hidden = !all || open;
  status.replaceChildren(all ? (open ? `Showing all ${n}.` : `Showing the latest ${FIRST} of ${n}.`) : n ? `Showing ${n} of ${items.length}. ` : "Nothing matches. ");
  if (!all) status.append(Object.assign(document.createElement("button"), { className: "link", textContent: "Clear filters", onclick: () => { q.value = ""; setKind("All"); q.focus(); } }));
  ScrollTrigger.refresh();
}
function setKind(k) { kind = k; kinds.forEach((b) => b.setAttribute("aria-pressed", b.dataset.kind === k)); filter(); }
kinds.forEach((b) => (b.onclick = () => setKind(b.dataset.kind)));
q.oninput = filter;
// After opening a list, focus moves to the first item that was hidden.
more.onclick = () => { open = true; filter(); $("h4 a", items[FIRST]).focus({ preventScroll: true }); };
filter();

/* Co-authors */
const box = $("#net-info");
startNetwork($("#net"), { reduced, onShow(p) {
  $("strong", box).textContent = p ? p.id ?? p.name : "";
  $("p", box).textContent = p ? (p.team ? `With ${p.team.join(", ")}` : "") : "The papers behind a name or topic appear here.";
  $("ul", box).replaceChildren(...(p?.papers ?? []).map((id) => { const li = document.createElement("li"); li.append($(`.pub[data-id="${id}"] h4 a`).cloneNode(true)); return li; }));
} });

/* Projects */
$("#more-work").onclick = (e) => {
  const li = $$("#work li"), all = li.some((l) => l.hidden), b = e.currentTarget;
  li.forEach((l, i) => (l.hidden = !all && i > 3));
  b.setAttribute("aria-expanded", all); b.textContent = all ? "Show fewer projects" : `Show all ${li.length} projects`;
  if (!all) $("#projects").scrollIntoView();
  ScrollTrigger.refresh();
};

/* Pause everything that moves by itself */
const still = $("#still");
still.hidden = reduced;
still.onclick = () => { const v = document.documentElement.classList.toggle("still"); still.setAttribute("aria-pressed", v); };

/* Journey: show one kind of step */
const steps = $$("[data-step]");
steps.forEach((b) => (b.onclick = () => {
  const k = b.dataset.step, all = k === "All";
  steps.forEach((o) => o.setAttribute("aria-pressed", o === b));
  $$(".path article").forEach((a) => {
    $$("[data-kind-of]", a).forEach((l) => (l.hidden = !all && !k.split(" ").includes(l.dataset.kindOf)));
    a.hidden = !a.querySelector("li:not([hidden])");
  });
  $(".path").classList.toggle("brief", !all);
  ScrollTrigger.refresh();
}));

/* Photos */
const dlg = $("#photo");
$$("[data-photo]").forEach((b) => (b.onclick = () => { const i = $("img", b), d = $("img", dlg); d.src = i.src; d.alt = i.alt; $("p", dlg).textContent = i.alt; dlg.showModal(); lenis?.stop(); }));
dlg.addEventListener("click", (e) => (e.target === dlg || e.target.closest("button")) && dlg.close());
dlg.addEventListener("close", () => lenis?.start());

/* Copy the address */
$("#copy").onclick = async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(b.dataset.text); b.textContent = "Copied"; }
  catch { const r = document.createRange(); r.selectNodeContents($(".mail a")); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = "Selected, press Ctrl+C"; }
  setTimeout(() => (b.textContent = "Copy address"), 2200);
};

/* The path: a random walk that a gold atom follows as you scroll */
const walk = $("#walk"), col = $(".path");
let st = null;
function drawWalk() {
  const h = col.clientHeight, w = walk.clientWidth; if (!w) return;
  walk.setAttribute("viewBox", `0 0 ${w} ${h}`);
  let s = 41; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5);
  let x = w / 2, d = `M${x} 14`;
  for (let y = 14; y < h - 20; ) { y += 9 + r() * 14; x += r() * w * 0.62; x = Math.max(12, Math.min(w - 12, x + (w / 2 - x) * 0.12)); d += `L${x.toFixed(1)} ${Math.min(h - 14, y).toFixed(1)}`; }
  const [ghost, line] = $$("path", walk), dot = $("circle", walk);
  ghost.setAttribute("d", d); line.setAttribute("d", d);
  const len = line.getTotalLength(); line.style.strokeDasharray = len;
  const set = (p) => { line.style.strokeDashoffset = len * (1 - p); const c = line.getPointAtLength(len * p); dot.setAttribute("cx", c.x); dot.setAttribute("cy", c.y); };
  st?.kill(); set(reduced ? 1 : 0);
  if (!reduced) st = ScrollTrigger.create({ trigger: col, start: "top 60%", end: "bottom 60%", onUpdate: (t) => set(t.progress), onRefresh: (t) => set(t.progress) });
}
new ResizeObserver(drawWalk).observe(col);

/* Entrances */
if (!reduced) Promise.all([document.fonts.ready, load.over]).then(() => {
  const h = SplitText.create(".hero h1 span", { type: "chars", aria: "none" });
  gsap.from(h.chars, { yPercent: 60, scale: 0.4, opacity: 0, duration: 0.9, ease: "back.out(1.6)", stagger: { each: 0.025, from: "random" }, onComplete: () => h.revert() });
  gsap.from(".molecule .a", { scale: 0, duration: 0.9, ease: "back.out(1.5)", stagger: 0.14, scrollTrigger: { trigger: ".molecule", start: "top 80%" } });
  gsap.from(".offers li", { y: 40, duration: 0.7, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".offers", start: "top 88%" } });
});
