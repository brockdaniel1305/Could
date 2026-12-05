// S2E22 "Could Man United's fans replace the actual defenders?" - 3D mannequin look.
// Real: ~100 hooded fans blocked the team bus at Carrington, Pochettino negotiated, kick-off +95 min, Yoro off after 4'.
// SIMULATED: the hooded fans defend - a linked-arm wall, a striker bounces off, cross + penalty blocked, 110 "players".
// Road scene at x = RX (far outside the stadium); United defend the left goal (x = -52.5) in the stadium scenes.
import { path, sstep, clamp, lerp } from "./engine.js";
import { buildStadium } from "./stadium3d.js";

const RX = 600;                 // road / bus scene origin; the fan wall stands at x = RX, the bus comes from -x
const SCORE = "3–1";             // real full-time score, e.g. "2–0" (filled in after the final whistle)
const PROPS = {};
function canvasTex(THREE, w, h, draw) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d"), w, h);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
function buildRoad(THREE, scene) {
  const g = new THREE.Group(); g.position.set(RX, 0, 0); scene.add(g);
  const m = (c) => new THREE.MeshLambertMaterial({ color: c });
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(260, 160), m(0x3d6e2c)); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.03; g.add(grass);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 8), new THREE.MeshLambertMaterial({ map: canvasTex(THREE, 1024, 64, (x, w, h) => {
    x.fillStyle = "#45484d"; x.fillRect(0, 0, w, h); for (let k = 0; k < 600; k++) { x.fillStyle = k % 2 ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.06)"; x.fillRect((k * 397) % w, (k * 211) % h, 3, 2); }
    x.fillStyle = "#e9e5d6"; for (let i = 0; i < w; i += 40) x.fillRect(i, h / 2 - 1.5, 22, 3); x.fillRect(0, 2, w, 2); x.fillRect(0, h - 4, w, 2); }) }));
  road.rotation.x = -Math.PI / 2; road.position.y = 0.0; g.add(road);
  // hedges + trees along the road
  for (const zz of [-10.5, 10.5]) { const h = new THREE.Mesh(new THREE.BoxGeometry(120, 1.6, 1.4), m(0x2d5a24)); h.position.set(-30, 0.8, zz); g.add(h); }
  for (let i = 0; i < 26; i++) {
    const tx0 = -80 + i * 6 + ((i * 37) % 3), tz = (i % 2 ? -1 : 1) * (14 + ((i * 13) % 7));
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 3, 6), m(0x5a3a20)); tr.position.set(tx0, 1.5, tz); g.add(tr);
    const cr = new THREE.Mesh(new THREE.ConeGeometry(2.2 + (i % 3) * 0.6, 6 + (i % 4), 7), m(i % 2 ? 0x2f5e2a : 0x3a6e30)); cr.position.set(tx0, 5.3 + (i % 4) / 2, tz); g.add(cr);
  }
  // training-ground gate + road sign behind the bus
  for (const zz of [-4.4, 4.4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.2, 0.5), m(0xd9d6cc)); p.position.set(-26, 1.6, zz); g.add(p); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.0), new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 512, 150, (x, w, h) => {
    x.fillStyle = "#1a2440"; x.fillRect(0, 0, w, h); x.strokeStyle = "#fff"; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = "#fff"; x.font = "900 70px Inter, Arial"; x.textAlign = "center"; x.fillText("CARRINGTON", w / 2, 102); }) }));
  sign.position.set(-6.5, 2.6, -7.6); sign.rotation.y = 0.15; g.add(sign);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), m(0x9aa3ad)); sp.position.set(-6.5, 1.1, -7.6); g.add(sp);
  for (const px of [-18, 8, 30]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 7, 8), m(0x9aa3ad)); p.position.set(px, 3.5, -5.2); g.add(p);
    const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 0.4), new THREE.MeshBasicMaterial({ color: 0xfff1c8 })); l.position.set(px, 7, -4.6); g.add(l); }
  const lamp = new THREE.PointLight(0xfff1d0, 2.4, 90, 1.1); lamp.position.set(-4, 14, 8); g.add(lamp);
  const hemi = new THREE.HemisphereLight(0xcfd8ff, 0x3a4a2a, 0.5); hemi.position.set(0, 20, 0); g.add(hemi);
  // the team bus (12 m coach), front at +x
  const bus = new THREE.Group(); scene.add(bus);
  const red = m(0xc8161d), dark = new THREE.MeshLambertMaterial({ color: 0x14161c });
  const side = (flip) => canvasTex(THREE, 1024, 300, (x, w, h) => {
    x.fillStyle = "#c8161d"; x.fillRect(0, 0, w, h); x.fillStyle = "#14161c"; x.fillRect(0, 40, w, 110);
    x.fillStyle = "#f4f4f2"; x.fillRect(0, 168, w, 10);
    x.save(); if (flip) { x.translate(w, 0); x.scale(-1, 1); }
    x.fillStyle = "#fff"; x.font = "900 74px Inter, Arial"; x.textAlign = "center"; x.fillText("MANCHESTER UNITED", w / 2, 250); x.restore(); });
  const body = new THREE.Mesh(new THREE.BoxGeometry(12, 3.1, 2.55), [red, red, red, red,
    new THREE.MeshLambertMaterial({ map: side(false) }), new THREE.MeshLambertMaterial({ map: side(true) })]);
  body.position.y = 2.0; bus.add(body);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.5), new THREE.MeshLambertMaterial({ color: 0x1c2a38 })); ws.position.set(6.01, 2.55, 0); ws.rotation.y = Math.PI / 2; bus.add(ws);
  for (const zz of [-0.9, 0.9]) { const hl = new THREE.Mesh(new THREE.CircleGeometry(0.16, 14), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); hl.position.set(6.02, 0.95, zz); hl.rotation.y = Math.PI / 2; bus.add(hl); }
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.3, 2.5), dark); bumper.position.set(6.05, 0.6, 0); bus.add(bumper);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.4), dark); door.position.set(4.6, 1.65, 1.28); bus.add(door);
  for (const [xx, zz] of [[4.2, 1.15], [4.2, -1.15], [-3.4, 1.15], [-3.4, -1.15], [-4.6, 1.15], [-4.6, -1.15]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.32, 16), dark); w.rotation.x = Math.PI / 2; w.position.set(xx, 0.5, zz); bus.add(w); }
  PROPS.bus = bus; PROPS.busBody = body;
}

export default function plot(T) {
  const c = (k) => { if (!(k in T.cue)) throw new Error("cue " + k); return T.cue[k]; };
  const s = (k) => T.start[k];
  const HAS6 = "s6" in T.start;
  const END = T.duration, LOOPJ = END - 0.12;

  const MUN = { shirt: 0xda291c, shorts: 0xf4f4f2, socks: 0x14141f };
  const COVK = { shirt: 0x74c2ee, shorts: 0x74c2ee, socks: 0x74c2ee };
  const SK = { a: 0xf1c9a5, b: 0xe0ac7e, c: 0xc68863, d: 0x8d5a3b, e: 0x5a3825 };
  const A = {}, W = {};
  const P = (n, mesh, extra = {}) => { W[n] = []; A[n] = { mesh, path: W[n], ev: [], stride: 1.7, ...extra }; };
  const NF = 20, FANS = [];
  const skins = [SK.a, SK.b, SK.c, SK.a, SK.d, SK.b, SK.e, SK.a, SK.c, SK.b];
  for (let i = 0; i < NF; i++) { const n = "F" + i; FANS.push(n); const hd = i % 3 === 0 ? 0x1f2027 : 0x15161b;
    P(n, { shirt: hd, sleeve: hd, shorts: 0x26272e, socks: 0x26272e, boots: i % 2 ? 0xeeeeee : 0x14141f, skin: skins[i % 10], hood: hd, build: 1 + (i % 4) * 0.04, height: 1.74 + (i % 5) * 0.03 }); }
  P("POC", { shirt: 0x1a2440, sleeve: 0x1a2440, shorts: 0x1a2440, socks: 0x1a2440, boots: 0x111111, skin: SK.b, hair: 0x8a8a8a });
  P("YOR", { ...MUN, num: 15, skin: SK.d, hair: 0x14141f, build: 1.04 });
  P("COV", { ...COVK, num: 9, skin: SK.c, hair: 0x14141f });
  P("WING", { ...COVK, num: 7, skin: SK.a, hair: 0x6b4a2a });
  P("REF", { shirt: 0x14141f, shorts: 0x14141f, socks: 0x14141f, skin: SK.a, hairStyle: "bald" });
  P("CUN", { ...MUN, num: 10, skin: SK.c, hair: 0x14141f });
  P("D1", { ...MUN, num: 2, skin: SK.a, hair: 0x2b1d12, build: 1.06 });
  P("D2", { ...MUN, num: 4, skin: SK.a, hair: 0x6b4a2a, build: 1.08 });
  P("D3", { ...MUN, num: 5, skin: SK.e, hair: 0x14141f, build: 1.06 });
  P("D4", { ...MUN, num: 23, skin: SK.a, hair: 0x6b4a2a });
  const names = Object.keys(A);
  const at = (n, t, x, z, e) => W[n].push([t, x, z, e]);
  const jumpAll = (t, f) => names.forEach((n) => { const p = f(n); if (p) at(n, t, p[0], p[1], "j"); });
  const OFF = (n) => [150 + names.indexOf(n) * 3, 90];
  const ev = (n, ...e) => A[n].ev.push(...e);
  const faceFn = {};
  const faceDir = (n, t0, t1, fx) => { const f = faceFn[n]; faceFn[n] = (t) => (t >= t0 && t < t1 ? fx(t) : f ? f(t) : null); };
  const fi = (k) => FANS[k];

  // ---------- s1 hook (frame 0 mid-action): the bus slams into the hooded wall and bounces back ----------
  const HIT = 0.3;
  const ROADWALL = (i) => (i < 10 ? [RX, -4.05 + i * 0.9] : [RX + 1.1, -3.6 + (i - 10) * 0.9]);
  const HOOKPOS = (n) => (n[0] === "F" ? ROADWALL(+n.slice(1)) : OFF(n));
  names.forEach((n) => { const p = HOOKPOS(n); at(n, 0, p[0], p[1]); });
  const ROADEND = s("s2") + (c("s2.yoro") - s("s2"));   // road scenes run until the Yoro cut
  FANS.forEach((n, i) => { faceDir(n, 0, ROADEND, () => [RX - 30, ROADWALL(i)[1]]); ev(n, ["wide", 0, ROADEND, 92]); });
  FANS.forEach((n, i) => ev(n, ["lean", HIT, 0.45, -9 - (i % 3) * 3]));
  // ---------- s2 real: Pochettino negotiates at the wall; kick-off clock; Yoro off ----------
  const POC0 = c("s2.poch") - 0.6;
  at("POC", POC0 - 0.05, RX - 3.4, 1.7, "j"); at("POC", POC0 + 0.1, RX - 3.4, 1.7); at("POC", c("s2.poch") + 0.6, RX - 1.25, 0.9, "s");
  faceDir("POC", POC0, ROADEND, () => [RX, 0.9]);
  ev("POC", ["armR", c("s2.poch") + 0.6, 0.5, 120], ["armR", c("s2.poch") + 1.2, 0.45, 100], ["arms", c("s2.no") + 0.05, 0.9, 40]);
  const YF = c("s2.yoro") + 0.75;
  jumpAll(c("s2.yoro") - 0.05, (n) => ({ YOR: [-37, -6] }[n] || OFF(n)));
  at("YOR", YF - 0.9, -37, -6); at("YOR", YF, -40.5, -4.2, "o");
  ev("YOR", ["fall", YF, 0, 1]);
  // ---------- s3 the fans defend: linked-arm wall at the edge of the box; Coventry's striker bounces off ----------
  const BOXWALL = (i) => (i < 10 ? [-36, -4.05 + i * 0.9] : [-37.1, -3.6 + (i - 10) * 0.9]);
  jumpAll(s("s3") - 0.05, (n) => (n[0] === "F" ? BOXWALL(+n.slice(1)) : { COV: [-21, 0.45] }[n] || OFF(n)));
  FANS.forEach((n, i) => { faceDir(n, s("s3") - 0.1, s("s5"), () => [0, BOXWALL(i)[1]]); ev(n, ["wide", s("s3"), s("s5") - s("s3") + 0.1, 92]); });
  const KG = c("s3.kg") + 0.55;
  at("COV", c("s3.cov") - 0.1, -21, 0.45); at("COV", KG, -35.45, 0.45, "l"); at("COV", KG + 0.45, -33.0, 0.7, "o");
  ev("COV", ["fall", KG + 0.05, 0, 1], ["up", s("s4") + 0.2]); at("COV", s("s4") - 0.05, ...OFF("COV"), "j");
  faceDir("COV", s("s3"), s("s4"), () => [-60, 0.45]);
  FANS.forEach((n, i) => ev(n, ["lean", KG, 0.3, 4]));
  // ---------- s5 montage: cross blocked, penalty blocked (fans fill the goal), referee counts 110 ----------
  const CR = c("s5.cross") - 0.12, B1 = c("s5.b1") + 0.25;
  const CROSSPOS = (i) => (i < 10 ? [-47.5 + (i % 2) * 1.6, -5.2 + i * 1.15] : [-44 - (i % 4) * 1.4, -6 + (i - 10) * 1.3]);
  jumpAll(CR - 0.25, (n) => (n[0] === "F" ? CROSSPOS(+n.slice(1)) : { WING: [-41.5, -24.5] }[n] || OFF(n)));
  at("WING", CR - 0.2, -41.5, -24.5); at("WING", CR + 0.05, -42.3, -23.4, "o"); ev("WING", ["kick", CR - 0.25, 0.45]);
  const HEADER = fi(3); ev(HEADER, ["leap", B1 - 0.3, 0.55, 0.5]);
  FANS.forEach((n, i) => faceDir(n, CR - 0.3, c("s5.pen") - 0.05, () => [-42, -24]));
  const PEN = c("s5.pen"), KICK = c("s5.goal") + 0.05, PIN = KICK + 0.4;
  const GOALPOS = (i) => (i < 9 ? [-52.0, -3.4 + i * 0.85] : i < 18 ? [-52.9, -3.0 + (i - 9) * 0.75] : [-50.6, (i - 18.5) * 4.6]);
  jumpAll(PEN - 0.05, (n) => (n[0] === "F" ? GOALPOS(+n.slice(1)) : { COV: [-39.3, -0.9], REF: [-44.5, 6.5] }[n] || OFF(n)));
  FANS.forEach((n, i) => { faceDir(n, PEN - 0.1, HAS6 ? s("s6") : s("s7"), () => [0, GOALPOS(i)[1]]); ev(n, ["wide", PEN - 0.05, (HAS6 ? s("s6") : s("s7")) - PEN, 92]); });
  at("COV", KICK - 0.5, -39.3, -0.9); at("COV", KICK, -41.0, -0.2, "o"); ev("COV", ["kick", KICK - 0.3, 0.45]);
  faceDir("COV", PEN - 0.1, HAS6 ? s("s6") : s("s7"), () => [-52.5, 0]);
  ev(fi(5), ["lean", PIN, 0.3, -10]);
  const REFT = c("s5.ref");
  at("REF", REFT - 0.2, -44.5, 6.5); at("REF", REFT + 0.8, -46.0, 3.6, "s");
  faceDir("REF", PEN, HAS6 ? s("s6") : s("s7"), (t) => [-52.5, 0]);
  for (let k = 0; k < 4; k++) ev("REF", ["armR", REFT + 0.85 + k * 0.42, 0.28, 120]);
  ev("REF", ["arms", c("s5.num") + 0.5, 1.4, 160]);
  // ---------- s6 real full-time (optional until the score is in) ----------
  if (HAS6) {
    jumpAll(s("s6") - 0.05, (n) => ({ CUN: [-6, 2], D1: [-4.6, 4.2], D2: [-7.4, 4.0], D3: [-3.6, 0.6], D4: [-8.2, 1.2] }[n] || OFF(n)));
    ["CUN", "D1", "D2", "D3", "D4"].forEach((n, i) => { ev(n, ["armsUp", s("s6") + 0.1, c("s6.learn") - s("s6") - 0.2], ["jump", s("s6") + 0.1, 1.2]);
      faceDir(n, s("s6") - 0.1, c("s6.learn"), () => [-6, 30]); });
    const LW = (i) => [-36, -1.8 + i * 0.95];
    jumpAll(c("s6.learn") - 0.05, (n) => ({ D1: LW(0), D2: LW(1), D3: LW(2), D4: LW(3), F0: [-36, -2.75], F1: [-36, 2.0] }[n] || OFF(n)));
    ["D1", "D2", "D3", "D4", "F0", "F1"].forEach((n) => { ev(n, ["wide", c("s6.learn"), s("s7") - c("s6.learn"), 92]); faceDir(n, c("s6.learn") - 0.1, s("s7"), () => [0, 0]); });
  }
  // ---------- s7 end: fans vs defenders line-up ----------
  const LINE = { F0: [-3.6, 0], F1: [-2.7, 0.2], F2: [-1.8, 0], F3: [-0.9, 0.2], D1: [0.9, 0.2], D2: [1.8, 0], D3: [2.7, 0.2], D4: [3.6, 0] };
  jumpAll(s("s7") - 0.05, (n) => LINE[n] || OFF(n));
  Object.keys(LINE).forEach((n) => faceDir(n, s("s7") - 0.1, LOOPJ, () => [0, 30]));
  ["F0", "F1", "F2", "F3"].forEach((n) => ev(n, ["wide", s("s7"), LOOPJ - s("s7"), 92]));
  ["D1", "D2", "D3", "D4"].forEach((n, i) => ev(n, ["arms", c("s7.who") + i * 0.08, 0.9, 40]));
  // loop back to the hook
  names.forEach((n) => { const p = HOOKPOS(n); at(n, LOOPJ, p[0], p[1], "j"); at(n, END, p[0], p[1]); });
  FANS.forEach((n) => ev(n, ["wide", LOOPJ - 0.05, 1, 92]));
  ["COV", "YOR"].forEach((n) => ev(n, ["up", LOOPJ - 0.05]));
  for (const n of names) W[n].sort((p, q) => p[0] - q[0]);
  for (const n of names) { const f = faceFn[n], g = A[n].faceAt; A[n].faceAt = (t) => (f ? f(t) : null) || (g ? g(t) : null) || BALLAT(t); }
  function BALLAT(t) { const b = ballAt(t); return [b[0], b[2]]; }

  // ---------------- ball ----------------
  const NONE = [0, -50, 0];
  const HB = [-46.0, 1.9, -1.75];   // header contact (fan 3 in the cross set-up)
  const ball = [
    { t0: 0, k: "rest", p: NONE },
    { t0: CR - 0.25, k: "at", who: "WING", dx: 0.45, dz: 0 },
    { t0: CR + 0.05, t1: B1 + 0.0, k: "fly", a: [-42.0, 0.1, -23.0], b: HB, h: 5, ease: "l" },
    { t0: B1, t1: B1 + 0.7, k: "fly", a: HB, b: [-36, 0.1, -10], h: 2.0 },
    { t0: B1 + 0.7, k: "rest", p: [-35.5, 0.1, -10.5] },
    { t0: PEN - 0.05, k: "rest", p: [-41.5, 0.1, 0] },
    { t0: KICK, t1: PIN, k: "fly", a: [-41.5, 0.1, 0], b: [-51.5, 1.3, 0.9], h: 0.5, ease: "l" },
    { t0: PIN, t1: PIN + 0.8, k: "fly", a: [-51.5, 1.3, 0.9], b: [-44, 0.1, 4.5], h: 1.6 },
    { t0: PIN + 0.8, k: "rest", p: [-43.6, 0.1, 4.8] },
    { t0: REFT - 0.05, k: "rest", p: NONE },
  ];
  const seg = (t) => { let g = ball[0]; for (const b of ball) if (t >= b.t0) g = b; return g; };
  function ballAt(t) { const g = seg(t); if (g.k === "rest") return g.p; if (g.k === "fly") { const f = clamp((t - g.t0) / (g.t1 - g.t0), 0, 1);
      return [lerp(g.a[0], g.b[0], f), 0, lerp(g.a[2], g.b[2], f)]; } const p = path(A[g.who].path)(t); return [p.x, 0, p.z]; }

  // ---------------- bus motion ----------------
  const BUSREST = RX - 8.0;
  const busX = (t) => {
    if (t < HIT) return RX - 6.55 - (HIT - t) * 6;                       // rolling in at ~22 km/h
    if (t < HIT + 0.5) return lerp(RX - 6.55, BUSREST, sstep(HIT, HIT + 0.5, t));
    if (t >= LOOPJ) return RX - 6.55 - (HIT - (t - LOOPJ)) * 6;
    return BUSREST;
  };
  const busPitch = (t) => (t >= HIT && t < HIT + 1.2 ? -0.05 * Math.sin((t - HIT) * 14) * Math.exp(-(t - HIT) * 3.5) : 0);

  // ---------------- camera ----------------
  const sh = [], add = (o) => sh.push(o);
  const cam = (t0, Pp, Tt, fov, extra = {}) => add({ t0, k: "path", P: Pp, T: Tt, fov, blur: 1.2, ...extra });
  const HOOKCAM = { k: "path", P: [[RX + 7.5, 2.1, 4.6], [RX + 6.6, 2.0, 4.2]], T: [[RX - 5, 1.9, -0.6], [RX - 5, 1.9, -0.6]], fov: [56, 54], blur: 1.0 };
  add({ t0: 0, t1: 1.9, ...HOOKCAM });
  cam(1.9, [[RX - 3.2, 2.2, 9.8], [RX - 2.6, 2.1, 9.0]], [[RX - 1.0, 1.4, -0.5], [RX - 0.6, 1.4, -0.5]], [56, 54]);
  cam(c("s1.so"), [[RX - 1.4, 1.7, 7.0], [RX - 1.2, 1.65, 6.0]], [[RX, 1.5, -0.6], [RX, 1.5, -0.6]], [54, 50]);
  cam(s("s2") + 0.02, [[RX - 16, 8, 15], [RX - 14, 7, 13]], [[RX - 3, 0.6, 0], [RX - 2.5, 0.6, 0]], [54, 52], { whip: true });
  cam(POC0 + 0.1, [[RX - 3.6, 1.65, 7.2], [RX - 3.0, 1.6, 6.5]], [[RX - 1.0, 1.3, 0.4], [RX - 0.9, 1.3, 0.4]], [54, 50]);
  cam(c("s2.ko"), [[RX + 6.5, 2.4, 5.5], [RX + 7.5, 2.8, 6.0]], [[RX - 4, 1.6, -0.4], [RX - 4, 1.6, -0.4]], [56, 56], { blend: 0.35 });
  cam(c("s2.yoro") + 0.02, [[-32.5, 1.6, -1.0], [-33.2, 1.5, -1.4]], [[-40, 0.7, -4.4], [-40.5, 0.6, -4.3]], [54, 50], { whip: true });
  cam(s("s3") + 0.02, [[-27.5, 1.8, 5.5], [-28.5, 1.7, 4.8]], [[-36, 1.3, 0], [-36, 1.3, 0]], [56, 54]);
  cam(c("s3.cov"), [[-26.5, 1.8, 7.2], [-30.5, 1.7, 6.6]], [[-24, 1.0, 0.4], [-35.5, 1.1, 0.4]], [56, 54], { ease: "l" });
  cam(KG - 0.05, [[-31.2, 1.6, 4.8], [-31.0, 1.6, 4.6]], [[-35.0, 1.0, 0.5], [-34.6, 0.9, 0.6]], [54, 52]);
  cam(s("s4") + 0.02, [[-31.0, 1.6, 2.6], [-31.6, 1.6, 2.3]], [[-36, 1.5, 0], [-36, 1.5, 0]], [54, 50]);
  cam(CR - 0.2, [[-37.0, 2.6, 6.5], [-37.6, 2.4, 5.8]], [[-45.0, 1.4, -4.0], [-46.0, 1.4, -2.5]], [56, 54]);
  cam(PEN + 0.02, [[-35.2, 1.75, 0.8], [-36.0, 1.7, 0.6]], [[-52, 1.2, 0], [-52, 1.2, 0]], [54, 52]);
  cam(REFT, [[-39.0, 1.7, 8.8], [-39.8, 1.6, 7.8]], [[-47.5, 1.3, 1.6], [-48, 1.3, 1.4]], [56, 54], { blend: 0.35 });
  if (HAS6) {
    cam(s("s6") + 0.02, [[-6, 1.9, 12.5], [-6, 1.8, 11.2]], [[-6, 1.4, 2.2], [-6, 1.4, 2.2]], [54, 52], { whip: true });
    cam(c("s6.learn"), [[-29.5, 1.7, 4.0], [-30.3, 1.65, 3.4]], [[-36, 1.3, -0.4], [-36, 1.3, -0.4]], [54, 50]);
  }
  cam(s("s7") + 0.02, [[0, 1.8, 13.5], [0, 1.75, 12.2]], [[0, 1.2, 0], [0, 1.2, 0]], [58, 56], { whip: true });
  add({ t0: LOOPJ, blend: 0.12, ...HOOKCAM });
  sh.forEach((x, i) => { x.t1 = x.t1 ?? (sh[i + 1] ? sh[i + 1].t0 : END); });
  sh[sh.length - 1].t1 = END;

  // ---------------- overlays ----------------
  const chip = (id, t0, t1, kk, v, cls = "", x = 60, y = 420) => ({ id, t0, t1, from: "right", cls: "chip " + cls, style: `left:${x}px;top:${y}px`,
    html: `<div class="ck">${kk}</div><div class="cv">${v}</div>` });
  const SIM = (id, t0, t1, kk, v, y) => chip(id, t0, t1, kk + " · SIMULATED", v, "sim", 60, y);
  const BIG = { id: "big", t0: -1, t1: c("s1.so") - 0.05, cls: "bigtext", style: "left:40px;top:330px", html: "FANS 1–0<br><b>TEAM BUS</b>" };
  const s7 = s("s7");
  const overlays = [
    BIG,
    { id: "stamp", t0: -1, t1: END + 1, cls: "stamp", style: "left:140px;top:700px", html: "BLOCKED" },
    chip("c-fans", c("s2.real") + 0.1, c("s2.poch") - 0.05, "REAL LIFE · TODAY", "~100 FANS · BLACK HOODS", "dark"),
    chip("c-poc", c("s2.poch") + 0.2, c("s2.ko") - 0.05, "REAL LIFE · POCHETTINO", "NEGOTIATED. NOTHING.", "dark"),
    { id: "clock", t0: c("s2.ko") + 0.05, t1: c("s2.yoro") - 0.05, cls: "bigtext clock", style: "left:40px;top:300px", html: "15:00<br><b>➜ 16:35</b>" },
    chip("c-ko", c("s2.ko") + 0.3, c("s2.yoro") - 0.05, "REAL LIFE · KICK-OFF", "DELAYED +95 MIN", "red", 60, 620),
    chip("c-yor", c("s2.yoro") + 0.3, s("s3") - 0.05, "REAL LIFE · TODAY", "YORO · OFF AFTER 4'", "dark"),
    SIM("c-bus", c("s3.bus") + 0.2, s("s4") - 0.05, "WEIGHT", "BUS 20 T · STRIKER 75 KG"),
    SIM("c-110", c("s5.num") + 0.2, HAS6 ? s("s6") - 0.05 : s7 - 0.05, "REFEREE", "PLAYERS ON PITCH: 110"),
    chip("c-vs", s7 + 0.05, LOOPJ, "YOUR CALL 👇", "FANS vs DEFENDERS", "red", 60, 360),
    chip("c-who", c("s7.who"), LOOPJ, "COMMENT 👇", "Who would YOU<br>rather have?", "dark", 60, 560),
    { ...BIG, id: "big-end", t0: END - 0.3, t1: END + 1 },
  ];
  if (HAS6) overlays.push(chip("c-ft", c("s6.ft") + 0.2, c("s6.first") - 0.05, "REAL LIFE · FULL TIME", "UNITED " + (SCORE || "?–?") + " COVENTRY", "red"),
    chip("c-first", c("s6.first"), c("s6.learn") - 0.05, "REAL LIFE · PREMIER LEAGUE", "1ST LEAGUE WIN IN 12 ✅", "red"),
    chip("c-learn", c("s6.learn") + 0.2, s7 - 0.05, "UNITED DEFENDERS", "TRAINED BY THE FANS?", "gold"));
  const bubbles = [
    { who: "POC", t0: c("s2.poch") + 0.5, t1: c("s2.no") - 0.05, text: "LADS… PLEASE?", cls: "small" },
    { who: fi(4), t0: c("s4.follow") + 0.05, t1: s("s5") - 0.05, text: "♥ LIKE + FOLLOW +", cls: "red follow" },
    { who: "REF", t0: REFT + 0.8, t1: c("s5.num") + 0.4, text: "107… 108… 109…", cls: "small" },
    { who: fi(4), t0: c("s5.num") + 0.5, t1: HAS6 ? s("s6") - 0.05 : s7 - 0.05, text: "WE'RE NOT PLAYERS. WE'RE A PROTEST.", cls: "small" },
  ];
  const bursts = [{ who: fi(4), t: HIT, text: "CLONK!" }, { who: "COV", t: KG, text: "BOING!" }, { who: fi(3), t: B1, text: "BONK!" }];
  const STAMPS = [B1 + 0.05, PIN + 0.05];
  return {
    buildWorld: (THREE, scene) => { const st = buildStadium(THREE, scene, { crowd: [0xda291c, 0xda291c, 0x74c2ee, 0xf4f4f2, 0x14141f, 0xda291c, 0xda291c, 0xffd23f] });
      buildRoad(THREE, scene); return st; },
    actors: A, ball, shots: sh, overlays, bubbles, bursts,
    grade: "contrast(1.08) saturate(1.12) brightness(1.0)",
    nets: { right: [], left: [] }, shake: [HIT, KG, B1, PIN],
    crowd: (t) => (HAS6 && t >= s("s6") && t < c("s6.learn") ? 0.6 : 0.15),
    flashes: (t) => (HAS6 && t >= s("s6") && t < c("s6.learn") ? 0.5 : 0.05),
    speedlines: (t) => Math.max(0.5 * (1 - sstep(0.3, 0.6, t)), 0.5 * sstep(END - 0.3, END - 0.15, t)),
    preRender: (t) => {
      if (!PROPS.bus) return;
      PROPS.bus.position.set(busX(t), 0, 0); PROPS.bus.rotation.z = busPitch(t);
    },
    custom: (t, { el }) => {
      const stp = el("stamp"); if (stp) { let last = -9; for (const x of STAMPS) if (t >= x) last = x; const d = t - last, on = d >= 0 && d < 0.75;
        stp.style.opacity = on ? String(Math.min(1, d / 0.06) * (d > 0.6 ? (0.75 - d) / 0.15 : 1)) : "0";
        stp.style.transform = on ? `rotate(-10deg) scale(${lerp(1.9, 1, sstep(0, 0.12, d))})` : "none"; }
    },
  };
}
