// Samples points on land for the collaborator globe, split into countries with a
// collaborator (they are drawn darker) and all others. Run after the list of
// institutions gains a new country: npm run land
// Borders: Natural Earth, as shown on maps published in India.
import { writeFileSync, readFileSync } from "node:fs";
const SRC = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries_ind.geojson";
const { institutions } = JSON.parse(readFileSync(new URL("../src/data/research.json", import.meta.url)));
const { features } = await (await fetch(SRC)).json();
const shapes = features.flatMap((f, country) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).map((rings) => {
  const xs = rings[0].map((p) => p[0]), ys = rings[0].map((p) => p[1]);
  return { country, rings, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}));
const crosses = (ring, x, y) => {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) c = !c;
  }
  return c;
};
const countryAt = (lat, lon) => shapes.find((s) => lon >= s.box[0] && lon <= s.box[2] && lat >= s.box[1] && lat <= s.box[3] && s.rings.reduce((c, r) => c !== crosses(r, lon, lat), false))?.country;
const ours = new Set(institutions.map((p) => countryAt(...p.location)));
const n = 25500, out = { ours: [], others: [] }, g = Math.PI * (3 - Math.sqrt(5));
for (let i = 0; i < n; i++) {
  const lat = (Math.asin(1 - (2 * (i + 0.5)) / n) * 180) / Math.PI;
  const lon = ((((i * g * 180) / Math.PI) % 360) + 540) % 360 - 180;
  const c = lat > -60 ? countryAt(lat, lon) : undefined;
  if (c !== undefined) out[ours.has(c) ? "ours" : "others"].push(+lat.toFixed(1), +lon.toFixed(1));
}
writeFileSync(new URL("../src/data/land.json", import.meta.url), JSON.stringify(out));
console.log(out.ours.length / 2, "points in", [...ours].map((c) => features[c]?.properties.NAME).join(", "), "and", out.others.length / 2, "elsewhere");
