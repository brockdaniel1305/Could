// S2E20 "We simulated Man United's future" - NEW LOOK: real 3D mannequin players + game captions + a league-ladder HUD.
// Real facts first (Newcastle 2-1, Pochettino's record), then a SIMULATED fall through the leagues - each level one United
// player's flaw - down to Sunday League, where eleven beer-holding dads win 5-0. Stadium for the pro levels (United-red crowd),
// a village pitch at VX for Sunday League. United attack +x (goal x = +52.5), own goal x = -52.5.
import { path, sstep, clamp, lerp } from "./engine.js";
import { buildStadium } from "./stadium3d.js";
const VX = 600;

function buildVillage(THREE, scene) {
  const g = new THREE.Group(); g.position.set(VX, 0, 0); scene.add(g);
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  // grass with stripes + lines
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 640; const x = cv.getContext("2d");
  for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? "#4b8f35" : "#56a03d"; x.fillRect(i * 102.4, 0, 103, 640); }
  for (let k = 0; k < 900; k++) { x.fillStyle = k % 2 ? "rgba(90,70,40,0.25)" : "rgba(30,60,20,0.25)"; x.fillRect((k * 397) % 1024, (k * 211) % 640, 10, 6); }   // patchy
  x.strokeStyle = "#eeeeea"; x.lineWidth = 5; x.strokeRect(20, 20, 984, 600); x.beginPath(); x.moveTo(512, 20); x.lineTo(512, 620); x.stroke();
  x.beginPath(); x.arc(512, 320, 70, 0, Math.PI * 2); x.stroke(); x.strokeRect(864, 200, 140, 240);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 160), mat(0x3d7a2c)); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(64, 40), new THREE.MeshLambertMaterial({ map: tx })); pitch.rotation.x = -Math.PI / 2; g.add(pitch);
  // small goal at +x
  const post = (px, py, pz, h, rx = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, h, 8), mat(0xf4f4f2));
    m.position.set(px, py, pz); m.rotation.set(rx, 0, rz); g.add(m); };
  post(31.5, 1.0, -2.5, 2); post(31.5, 1.0, 2.5, 2); post(31.5, 2.0, 0, 5, Math.PI / 2);
  // wooden fence behind the pitch (z = -21) and a few posts along the side
  for (let i = -30; i <= 30; i += 2.5) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.1, 0.15), mat(0x7a5230)); p.position.set(i, 0.55, -21); g.add(p); }
  for (const yy of [0.45, 0.9]) { const r = new THREE.Mesh(new THREE.BoxGeometry(62, 0.12, 0.08), mat(0x8a5d30)); r.position.set(0, yy, -21); g.add(r); }
  // trees
  for (let i = 0; i < 18; i++) {
    const tx0 = -40 + i * 5 + ((i * 37) % 3), tz = -30 - ((i * 13) % 9);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 3, 6), mat(0x5a3a20)); tr.position.set(tx0, 1.5, tz); g.add(tr);
    const cr = new THREE.Mesh(new THREE.ConeGeometry(2.4 + (i % 3) * 0.6, 6 + (i % 4), 7), mat(i % 2 ? 0x2f5e2a : 0x3a6e30)); cr.position.set(tx0, 5.5 + (i % 4) / 2, tz); g.add(cr);
  }
  // clubhouse
  const house = new THREE.Mesh(new THREE.BoxGeometry(10, 4, 6), mat(0xe8dcc0)); house.position.set(-18, 2, -27); g.add(house);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7.6, 3, 4), mat(0x9a3a24)); roof.rotation.y = Math.PI / 4; roof.position.set(-18, 5.5, -27); roof.scale.set(1, 1, 0.65); g.add(roof);
  // two floodlight poles
  for (const px of [-26, 26]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 12, 8), mat(0x9aa3ad)); p.position.set(px, 6, -22); g.add(p);
    const l = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 0.4), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); l.position.set(px, 12, -21.8); g.add(l);
  }
  const lamp = new THREE.PointLight(0xfff1d0, 2.2, 90, 1.2); lamp.position.set(0, 14, -10); g.add(lamp);
}


// extra 3D props, toggled by time in custom()
const PROPS = {};
function buildProps(THREE, scene) {
  const m = (c) => new THREE.MeshLambertMaterial({ color: c });
  // washing machine + laundry basket (National League, by the touchline at x=-6, z=30)
  const wm = new THREE.Group(); wm.position.set(-4.4, 0, 30.2); wm.rotation.y = Math.PI; scene.add(wm);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 0.7), m(0xf4f4f2)); box.position.y = 0.45; wm.add(box);
  const door = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 24), m(0x3a4a5a)); door.rotation.x = Math.PI / 2; door.position.set(0, 0.48, 0.36); wm.add(door);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.06, 24), new THREE.MeshLambertMaterial({ color: 0xda291c })); glass.rotation.x = Math.PI / 2; glass.position.set(0, 0.48, 0.37); wm.add(glass);
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.34, 16), m(0x8a6a3a)); basket.position.set(-6.9, 0.17, 30.9); scene.add(basket);
  const shirts = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), m(0xda291c)); shirts.scale.y = 0.45; shirts.position.set(-6.9, 0.36, 30.9); scene.add(shirts);
  PROPS.laundry = [wm, basket, shirts]; PROPS.drum = glass;
  // car park half of the pitch (League One): tarmac + white bays near the right goal
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512; const g = cv.getContext("2d");
  g.fillStyle = "#4a4d52"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#f4f4f2"; g.lineWidth = 6;
  for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(k * 64 + 10, 0); g.lineTo(k * 64 + 10, 200); g.stroke(); g.beginPath(); g.moveTo(k * 64 + 10, 312); g.lineTo(k * 64 + 10, 512); g.stroke(); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const park = new THREE.Mesh(new THREE.PlaneGeometry(22, 36), new THREE.MeshLambertMaterial({ map: tx })); park.rotation.x = -Math.PI / 2; park.position.set(26, 0.02, 0); scene.add(park);
  const car = new THREE.Group(); car.position.set(24, 0, -11); scene.add(car);
  const cb = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.8, 1.8), m(0x2f6fb0)); cb.position.y = 0.6; car.add(cb);
  const ct = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 1.6), m(0x2f6fb0)); ct.position.set(-0.2, 1.25, 0); car.add(ct);
  PROPS.park = [park, car];
  // barbecue at the village (Sunday League)
  const bbq = new THREE.Group(); bbq.position.set(VX - 7, 0, -14); scene.add(bbq);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.3, 0.35, 16), m(0x1a1a1a)); bowl.position.y = 0.95; bbq.add(bowl);
  for (const a of [0, 2.1, 4.2]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 6), m(0x1a1a1a)); leg.position.set(Math.cos(a) * 0.25, 0.42, Math.sin(a) * 0.25); bbq.add(leg); }
  const grill = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.02, 16), m(0x888888)); grill.position.y = 1.13; bbq.add(grill);
  for (let k = 0; k < 4; k++) { const sau = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.22, 4, 8), m(0x8a3a1a)); sau.rotation.z = Math.PI / 2; sau.position.set(-0.12 + (k % 2) * 0.24, 1.16, -0.15 + k * 0.1); bbq.add(sau); }
  const smoke = []; for (let k = 0; k < 6; k++) { const sm = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshLambertMaterial({ color: 0xdddddd, transparent: true, opacity: 0.5 })); sm.position.set(0, 1.4 + k * 0.3, 0); bbq.add(sm); smoke.push(sm); }
  PROPS.bbq = bbq; PROPS.smoke = smoke;
}

export default function plot(T) {
  const c = (k) => { if (!(k in T.cue)) throw new Error("cue " + k); return T.cue[k]; };
  const s = (k) => T.start[k];
  const END = T.duration, LOOPJ = END - 0.12;

  const MUN = { shirt: 0xda291c, shorts: 0xf4f4f2, socks: 0x14141f };
  const SK = { a: 0xf1c9a5, b: 0xe0ac7e, c: 0xc68863, d: 0x8d5a3b, e: 0x5a3825 };
  const A = {}, W = {};
  const P = (n, mesh, extra = {}) => { W[n] = []; A[n] = { mesh, path: W[n], ev: [], stride: 1.7, ...extra }; };
  // United (real players, neutral mannequins; only names + numbers identify them)
  P("ZIR", { ...MUN, num: 11, skin: SK.a, hair: 0x3a2a1a });
  P("DLI", { ...MUN, num: 4, skin: SK.a, hair: 0x6b4a2a, build: 1.08 });
  P("BRU", { ...MUN, num: 8, skin: SK.b, hair: 0x2b1d12 });
  P("MAI", { ...MUN, num: 37, skin: SK.e, hair: 0x14141f });
  P("TIE", { ...MUN, num: "", skin: SK.b, hair: 0x3a2a1a });
  P("SHA", { ...MUN, num: 23, skin: SK.a, hair: 0x6b4a2a });
  P("LAM", { shirt: 0x2bb673, shorts: 0x2bb673, socks: 0x2bb673, gloves: 0xf4f4f2, num: 1, skin: SK.a, hair: 0x6b4a2a, build: 1.06 });
  P("POC", { shirt: 0x1a2440, sleeve: 0x1a2440, shorts: 0x1a2440, socks: 0x1a2440, boots: 0x111111, skin: SK.b, hair: 0x8a8a8a });
  // opponents
  P("NEW", { shirt: 0xf4f4f2, sleeve: 0x111111, shorts: 0x111111, socks: 0x111111, num: "", skin: SK.a, hair: 0x6b4a2a });
  P("OPP", { shirt: 0x6a3fa0, shorts: 0x6a3fa0, socks: 0xf4f4f2, num: 9, skin: SK.c, hair: 0x14141f });
  P("GK2", { shirt: 0xffd23f, shorts: 0x14141f, socks: 0xffd23f, gloves: 0x14141f, num: 1, skin: SK.a, hairStyle: "bald", hat: "cap", hatColor: 0x2b2f36, build: 1.12, belly: 1.0 });
  P("REF", { shirt: 0x111111, shorts: 0x111111, socks: 0x111111, skin: SK.a, hair: 0x3a2a1a });
  const DADKIT = (k) => ({ shirt: 0x1f6f3a, shorts: 0x14141f, socks: 0x1f6f3a, num: [2, 5, 7, 9, 10, 14][k], skin: [SK.a, SK.b, SK.c, SK.a, SK.d, SK.b][k],
    hair: [0x8a8a8a, 0x3a2a1a, 0x14141f, 0x6b4a2a, 0x14141f, 0xa08060][k], hairStyle: k % 3 === 0 ? "bald" : undefined, belly: 1.15 + (k % 3) * 0.12, hold: "beer", build: 1.12 });
  for (let k = 0; k < 6; k++) P("DAD" + k, DADKIT(k));
  const names = Object.keys(A), DADS = names.filter((n) => n.startsWith("DAD"));
  const at = (n, t, x, z, e) => W[n].push([t, x, z, e]);
  const jumpAll = (t, f) => names.forEach((n) => { const p = f(n); if (p) at(n, t, p[0], p[1], "j"); });
  const OFF = (n) => [150 + names.indexOf(n) * 3, 90];
  const ev = (n, ...e) => A[n].ev.push(...e);

  // ---------- s1 hook: Zirkzee, two metres out, empty goal - over the bar ----------
  const MISS = 0.25;
  const HOOK = (n) => ({ ZIR: [49.6, 0.6], DLI: [38, 6], BRU: [40, -5] }[n] || OFF(n));
  names.forEach((n) => { const p = HOOK(n); at(n, 0, p[0], p[1]); });
  at("ZIR", MISS, 50.2, 0.6, "o"); at("ZIR", 2.0, 50.4, 0.6);
  ev("ZIR", ["kick", -0.2, 0.55], ["arms", 1.0, 2.4, 160]);
  // ---------- s2 real life: Newcastle 2-1 (a header past Lammens), Pochettino on the touchline ----------
  const NG = c("s2.new") + 0.55;
  jumpAll(s("s2") - 0.05, (n) => ({ NEW: [-44, 1.5], LAM: [-51.2, 0.4], DLI: [-46.5, -1.5], SHA: [-45, 4], POC: [-30, 33] }[n] || OFF(n)));
  at("NEW", NG - 0.5, -44, 1.5); at("NEW", NG, -45.5, 0.8, "o");
  ev("NEW", ["leap", NG - 0.3, 0.45, 0.45], ["armsUp", NG + 0.4, 1.4]); ev("LAM", ["fall", NG - 0.05, 0, 1], ["up", c("s2.poch") - 0.2]);
  ev("POC", ["arms", c("s2.poch") + 0.3, s("s3") - c("s2.poch") - 0.4, 40]);
  // ---------- s3 PL simulated: De Ligt slides it into his own net ----------
  const OG1 = c("s3.dl") + 0.55;
  jumpAll(s("s3") - 0.05, (n) => ({ DLI: [-45.5, 1.0], OPP: [-38, 2.0], LAM: [-51.0, -1.2], REF: [-36, 8] }[n] || OFF(n)));
  at("DLI", OG1 - 0.6, -45.5, 1.0); at("DLI", OG1, -48.6, 0.6, "o"); at("OPP", OG1 + 0.4, -43, 2.5, "s");
  ev("DLI", ["fall", OG1 - 0.25, 0, 1], ["up", c("s3.top")]); ev("OPP", ["armsUp", c("s3.for"), 1.2]);
  // ---------- s4 Championship: Zirkzee, empty goal, hits the bar from one metre ----------
  const BAR = c("s4.bar") - 0.05;
  jumpAll(s("s4") - 0.05, (n) => ({ ZIR: [47.5, 1.2] }[n] || OFF(n)));
  at("ZIR", BAR - 0.8, 48.5, 1.0); at("ZIR", BAR - 0.1, 51.0, 0.6, "o"); at("ZIR", BAR + 0.8, 51.3, 0.6, "o");
  ev("ZIR", ["kick", BAR - 0.45, 0.5], ["fall", BAR + 0.9, 0, -1], ["up", s("s5") - 0.1]);
  // ---------- s5 League One (pitch half car park): Bruno misses a penalty, then complains ----------
  const PEN = c("s5.bf") + 1.0;
  jumpAll(s("s5") - 0.05, (n) => ({ BRU: [40.8, 0.2], GK2: [51.6, 0.2], REF: [41.2, 1.6] }[n] || OFF(n)));
  at("BRU", PEN - 0.7, 40.8, 0.2); at("BRU", PEN, 41.6, 0.2, "o"); at("BRU", c("s5.comp"), 41.8, 0.2); at("BRU", c("s5.comp") + 0.8, 38.4, 4.3, "o");
  ev("BRU", ["kick", PEN - 0.35, 0.5], ["wide", c("s5.comp") + 0.2, s("s6") - c("s5.comp") - 0.3]); ev("GK2", ["fall", PEN + 0.15, 0, -1], ["up", s("s6") - 0.1]);
  ev("REF", ["arms", c("s5.comp") + 0.4, 1.6, 30]);
  // ---------- s6 like + follow ----------
  jumpAll(s("s6") - 0.05, (n) => ({ BRU: [-0.7, 0], REF: [0.7, 0] }[n] || OFF(n)));
  // ---------- s7 League Two: Mainoo <-> Tielemans sideways for ninety minutes ----------
  jumpAll(s("s7") - 0.05, (n) => ({ MAI: [-1.6, -4], TIE: [-1.6, 4], OPP: [0.6, 7.5] }[n] || OFF(n)));
  ev("OPP", ["yawn", c("s7.mt"), s("s8") - c("s7.mt")], ["fall", c("s7.pos") + 0.3, 0, -1]);
  // ---------- s8 National League: Pochettino washes the kits ----------
  jumpAll(s("s8") - 0.05, (n) => ({ POC: [-6.0, 29.6] }[n] || OFF(n)));
  at("POC", c("s8.wash") - 0.2, -6.0, 29.6); at("POC", c("s8.wash") + 0.8, -5.3, 29.9, "o");
  ev("POC", ["armR", c("s8.wash"), 2.5, 60]);
  // ---------- s9-s11 Sunday League: eleven dads, pints in hand ----------
  const DPOS = (k) => [VX - 3 + (k % 3) * 2.2, -2.4 + Math.floor(k / 3) * 4.8];
  jumpAll(s("s9") - 0.05, (n) => { const k = DADS.indexOf(n); if (k >= 0) return DPOS(k);
    return { DLI: [VX - 9, 0.5], BRU: [VX - 9, -2.4], ZIR: [VX - 9, 2.4], MAI: [VX - 10.5, 0] }[n] || OFF(n); });
  const DG = c("s10.score") + 0.6;
  jumpAll(s("s10") - 0.05, (n) => { const k = DADS.indexOf(n); if (k === 0) return [VX + 22, 0.5]; if (k > 0) return [VX + 12 + k * 1.6, (k % 2 ? -1 : 1) * (2 + k)];
    return { DLI: [VX + 26, -2.0], MAI: [VX + 25, 3.0], LAM: [VX + 31.3, 0.2] }[n] || OFF(n); });
  at("DAD0", DG - 0.6, VX + 22, 0.5); at("DAD0", DG, VX + 24.5, 0.3, "o"); ev("DAD0", ["kick", DG - 0.35, 0.5], ["armR", DG + 0.6, 1.5, 120]);
  ev("LAM", ["fall", DG + 0.2, 0, -1], ["up", s("s11") - 0.1]);
  const OG5 = c("s11.dl") + 0.6;
  jumpAll(s("s11") - 0.05, (n) => { const k = DADS.indexOf(n); if (k >= 0) return [VX - 18 + k * 1.6, -6 - k];
    return { DLI: [VX - 26.5, 0.4], LAM: [VX - 31.3, -0.8], BRU: [VX - 22, -5] }[n] || OFF(n); });
  at("DLI", OG5 - 0.6, VX - 26.5, 0.4); at("DLI", OG5, VX - 29.4, 0.3, "o");
  ev("DLI", ["fall", OG5 - 0.25, 0, 1]); ev("LAM", ["fall", OG5 + 0.1, 0, 1]);
  DADS.forEach((n, k) => { const p = [VX - 8.5 + (k % 3) * 1.3, -12.5 + Math.floor(k / 3) * 1.5]; at(n, c("s11.ft") + 0.2, VX - 18 + k * 1.6, -6 - k); at(n, c("s11.bbq") + 1.2, p[0], p[1], "s"); });
  ev("BRU", ["fall", c("s11.ft"), 0, -1]);
  // ---------- s12 the question: United players sitting in the mud, the dads at the barbecue ----------
  jumpAll(s("s12") - 0.05, (n) => { const k = DADS.indexOf(n); if (k >= 0) return [VX - 8.5 + (k % 3) * 1.3, -12.5 + Math.floor(k / 3) * 1.5];
    return { DLI: [VX - 2, -1], BRU: [VX - 0.5, 0.5], ZIR: [VX + 1, -0.8], MAI: [VX + 2.2, 0.6] }[n] || OFF(n); });
  ["DLI", "BRU", "ZIR", "MAI"].forEach((n, i) => ev(n, ["fall", s("s12") + 0.1 + i * 0.1, 0, i % 2 ? 1 : -1]));
  DADS.forEach((n, k) => ev(n, ["armR", s("s12") + 0.2, END - s("s12"), 100 + k * 5]));

  // loop back to the hook
  names.forEach((n) => { const p = HOOK(n); at(n, LOOPJ, p[0], p[1], "j"); at(n, END, p[0], p[1]); });
  ev("ZIR", ["kick", LOOPJ - 0.32, 0.55]);
  for (const n of names) W[n].sort((p, q) => p[0] - q[0]);
  ev("ZIR", ["up", LOOPJ - 0.3]); ev("DLI", ["up", LOOPJ - 0.4]); ev("BRU", ["up", LOOPJ - 0.4]); ev("MAI", ["up", LOOPJ - 0.4]);
  ["ZIR", "DLI", "BRU", "MAI"].forEach((n) => (A[n].faceAt = (t) => (t > s("s12") ? [VX, -14] : null)));
  for (const n of names) { const f = A[n].faceAt; A[n].faceAt = f ? (t) => f(t) || BALLAT(t) : undefined; }
  function BALLAT(t) { const b = ballAt(t); return [b[0], b[2]]; }

  // ---------------- ball ----------------
  const ball = [
    { t0: 0, t1: 0.9, k: "fly", a: [50.6, 0.1, 0.7], b: [54.5, 4.6, 1.4], h: 0.6 },                       // over the bar from 2 m
    { t0: 0.9, k: "rest", p: [0, -50, 0] },
    { t0: s("s2") - 0.05, t1: NG, k: "fly", a: [-36, 2.4, 5], b: [-45.2, 1.9, 0.8], h: 1.2 },
    { t0: NG, t1: NG + 0.35, k: "fly", a: [-45.2, 1.9, 0.8], b: [-53.2, 0.8, -0.6], h: 0.1 },
    { t0: NG + 0.35, k: "rest", p: [-53.4, 0.1, -0.6] },
    { t0: s("s3") - 0.05, t1: OG1 - 0.1, k: "fly", a: [-38, 0, 2], b: [-47.8, 0, 0.8], h: 0.1 },
    { t0: OG1 - 0.1, t1: OG1 + 0.35, k: "fly", a: [-47.8, 0, 0.8], b: [-53.3, 0.4, 0.4], h: 0.2 },
    { t0: OG1 + 0.35, k: "rest", p: [-53.4, 0.1, 0.4] },
    { t0: s("s4") - 0.05, k: "at", who: "ZIR", dx: 0.5, dz: 0 },
    { t0: BAR - 0.2, t1: BAR, k: "fly", a: [51.4, 0.1, 0.6], b: [52.5, 2.42, 0.5], h: 0 },
    { t0: BAR, t1: BAR + 0.9, k: "fly", a: [52.5, 2.42, 0.5], b: [44, 0, 3], h: 3, ease: "o" },
    { t0: BAR + 0.9, k: "rest", p: [44, 0, 3] },
    { t0: s("s5") - 0.05, k: "rest", p: [41.5, 0, 0.2] },
    { t0: PEN, t1: PEN + 0.7, k: "fly", a: [41.5, 0, 0.2], b: [55, 6, -6], h: 1.5 },                          // into the car park
    { t0: PEN + 0.7, k: "rest", p: [0, -50, 0] },
    { t0: s("s7") - 0.05, k: "rest", p: [-1.6, 0, -4] },
    ...Array.from({ length: 6 }, (_, k) => { const t0 = s("s7") + 0.3 + k * 1.15, up = k % 2 === 0;
      return { t0, t1: t0 + 1.0, k: "fly", a: [-1.6, 0, up ? -3.6 : 3.6], b: [-1.6, 0, up ? 3.6 : -3.6], h: 0.05 }; }),
    { t0: s("s7") + 0.3 + 6 * 1.15, k: "rest", p: [-1.6, 0, -3.6] },
    { t0: s("s8") - 0.05, k: "rest", p: [0, -50, 0] },
    { t0: s("s9") - 0.05, k: "rest", p: [VX, 0, 0] },
    { t0: s("s10") - 0.05, k: "at", who: "DAD0", dx: 0.45, dz: 0 },
    { t0: DG, t1: DG + 0.5, k: "fly", a: [VX + 24.9, 0.1, 0.3], b: [VX + 32.2, 0.9, -0.8], h: 0.3 },
    { t0: DG + 0.5, k: "rest", p: [VX + 32.3, 0.1, -0.8] },
    { t0: s("s11") - 0.05, t1: OG5 - 0.1, k: "fly", a: [VX - 22, 0, 1], b: [VX - 29, 0, 0.4], h: 0.1 },
    { t0: OG5 - 0.1, t1: OG5 + 0.35, k: "fly", a: [VX - 29, 0, 0.4], b: [VX - 32, 0.6, 0.2], h: 0.2 },
    { t0: OG5 + 0.35, k: "rest", p: [VX - 32.2, 0.1, 0.2] },
    { t0: s("s12") - 0.05, k: "rest", p: [0, -50, 0] },
    { t0: LOOPJ, k: "rest", p: [50.6, 0.1, 0.7] },
  ];
  const seg = (t) => { let g = ball[0]; for (const b of ball) if (t >= b.t0) g = b; return g; };
  function ballAt(t) { const g = seg(t); if (g.k === "rest") return g.p; if (g.k === "fly") { const f = clamp((t - g.t0) / (g.t1 - g.t0), 0, 1);
      return [lerp(g.a[0], g.b[0], f), 0, lerp(g.a[2], g.b[2], f)]; } const p = path(A[g.who].path)(t); return [p.x, 0, p.z]; }

  // ---------------- camera ----------------
  const sh = [], add = (o) => sh.push(o);
  const cam = (t0, P, Tt, fov, extra = {}) => add({ t0, k: "path", P, T: Tt, fov, blur: 1.2, ...extra });
  const HOOKCAM = { k: "path", P: [[45.6, 1.7, 2.4], [46.2, 1.6, 2.2]], T: [[53, 1.6, 0.8], [53, 2.2, 0.9]], fov: [56, 54], blur: 1.0 };
  add({ t0: 0, ...HOOKCAM });
  cam(c("s1.sim") - 0.1, [[30, 9, 18], [26, 10, 20]], [[40, 0, 0], [36, 0, 0]], [56, 56], { blend: 0.6, blur: 0.5 });
  cam(s("s2") + 0.05, [[-38.5, 1.8, 6.5], [-39.5, 1.8, 6.0]], [[-47, 1.4, 0.6], [-48, 1.4, 0.4]], [56, 54], { whip: true });
  cam(c("s2.poch") - 0.1, [[-29, 1.6, 29.4], [-29.4, 1.6, 29.8]], [[-30, 1.4, 33], [-30, 1.4, 33]], [48, 44], { blend: 0.3 });
  cam(s("s3") + 0.05, [[-40.5, 1.4, 5.8], [-41.5, 1.3, 5.2]], [[-48, 0.8, 0.6], [-49, 0.8, 0.4]], [56, 54], { whip: true });
  cam(c("s3.top") - 0.1, [[-45.4, 1.5, 4.4], [-45.6, 1.5, 4.0]], [[-48, 1.0, 0.6], [-48, 1.0, 0.6]], [50, 46], { blend: 0.3 });
  cam(s("s4") + 0.05, [[44.8, 1.6, 3.4], [45.6, 1.6, 3.0]], [[52, 1.6, 0.4], [52.5, 1.8, 0.4]], [56, 54], { whip: true });
  cam(s("s5") + 0.05, [[36.6, 1.8, 3.2], [37.0, 1.8, 3.0]], [[48, 1.0, -1], [48, 1.0, -1]], [58, 56], { whip: true, blur: 0.8 });
  cam(c("s5.comp") - 0.1, [[36.0, 1.6, 7.2], [36.2, 1.6, 6.8]], [[38.4, 1.4, 4.4], [38.4, 1.4, 4.4]], [48, 44], { blend: 0.3 });
  cam(s("s6") + 0.05, [[0, 1.3, 5.0], [0, 1.3, 4.5]], [[0, 1.2, 0], [0, 1.25, 0]], [48, 44], { whip: true, blur: 2.0 });
  cam(s("s7") + 0.05, [[-2.6, 2.4, -11], [-2.4, 2.2, -10.4]], [[-1.2, 0.8, 1], [-1.2, 0.8, 1]], [56, 54], { whip: true, blur: 0.8 });
  cam(s("s8") + 0.05, [[-3.0, 1.7, 26.0], [-3.3, 1.7, 26.6]], [[-5.3, 1.0, 30.0], [-5.3, 1.0, 30.0]], [56, 52], { whip: true, blur: 1.6 });
  cam(s("s9") + 0.05, [[VX + 6, 1.7, 7.5], [VX + 5, 1.7, 7.0]], [[VX - 1, 1.2, 0], [VX - 1.5, 1.2, 0]], [56, 54], { whip: true, blur: 1.0 });
  cam(c("s9.pint") - 0.1, [[VX - 0.6, 1.6, 1.4], [VX - 0.6, 1.6, 1.1]], [[VX - 0.8, 1.1, -2.4], [VX - 0.8, 1.15, -2.4]], [54, 50], { blend: 0.3, blur: 1.6 });
  cam(s("s10") + 0.05, [[VX + 19.5, 1.5, 3.6], [VX + 20.5, 1.5, 3.2]], [[VX + 26, 1.0, 0], [VX + 28, 1.0, -0.4]], [56, 54], { whip: true });
  cam(c("s10.drop") - 0.1, [[VX + 27.6, 1.6, 2.6], [VX + 27.3, 1.6, 2.3]], [[VX + 24.5, 1.1, 0.3], [VX + 24.5, 1.1, 0.3]], [52, 48], { blend: 0.3, blur: 1.8 });
  cam(s("s11") + 0.05, [[VX - 24.2, 1.4, 3.0], [VX - 24.8, 1.4, 2.6]], [[VX - 29, 0.9, 0.4], [VX - 30, 0.9, 0.3]], [56, 54], { whip: true });
  cam(c("s11.bbq") - 0.1, [[VX - 4, 2.0, -5], [VX - 4.5, 2.0, -5.6]], [[VX - 7.5, 1.1, -13.5], [VX - 7.5, 1.1, -13.5]], [54, 52], { blend: 0.5 });
  cam(s("s12") + 0.05, [[VX + 0.4, 1.4, 5.8], [VX + 0.4, 1.4, 5.2]], [[VX + 0.3, 0.6, 0], [VX + 0.3, 0.6, 0]], [54, 50], { whip: true });
  add({ t0: LOOPJ, blend: 0.12, ...HOOKCAM });
  sh.forEach((x, i) => { x.t1 = x.t1 ?? (sh[i + 1] ? sh[i + 1].t0 : END); });
  sh[sh.length - 1].t1 = END;

  // ---------------- overlays ----------------
  const chip = (id, t0, t1, kk, v, x, y, cls = "", from = "right") => ({ id, t0, t1, from, cls: "chip " + cls, style: `left:${x}px;top:${y}px`,
    html: `<div class="ck">${kk}</div><div class="cv">${v}</div>` });
  const SIM = (id, t0, t1, kk, v) => chip(id, t0, t1, kk + " · SIMULATED", v, 60, 420, "sim");
  const LEAGUES = ["PREMIER LEAGUE", "CHAMPIONSHIP", "LEAGUE ONE", "LEAGUE TWO", "NATIONAL LEAGUE", "… 8 MORE LEAGUES", "SUNDAY LEAGUE 🍺"];
  const BIG = { id: "big", t0: -1, t1: c("s1.sim") - 0.05, cls: "bigtext", style: "left:40px;top:330px", html: "MAN UNITED:<br><b>1 WIN IN 13</b>" };
  const overlays = [
    BIG,
    { id: "ladder", t0: c("s2.real") - 0.1, t1: LOOPJ, cls: "ladder", style: "left:700px;top:560px",
      html: `<div class="lt">UNITED · LEAGUE</div>` + LEAGUES.map((l, i) => `<div class="lr" id="lr${i}">${l}</div>`).join("") },
    { id: "hud", t0: c("s2.real") - 0.1, t1: LOOPJ, cls: "hud", style: "opacity:0",
      html: `<span class="t" id="th">NEW</span><span class="sc"><b id="hs">2</b>–<b id="as">1</b></span><span class="t" id="ta">MUN</span><span class="mn" id="mn">90'</span>` },
    chip("c-real", c("s2.real"), c("s2.poch") - 0.05, "REAL LIFE · 02.12.", "NEWCASTLE 2–1 UNITED", 50, 420, "dark"),
    chip("c-1921", c("s2.since"), s("s3") - 0.05, "POCHETTINO", "FIRST SINCE 1921", 80, 420, "red"),
    SIM("c-og", c("s3.dl") + 0.6, s("s4") - 0.05, "DE LIGT", "12 OWN GOALS"),
    chip("c-rel1", c("s4.rel"), c("s4.zz") - 0.05, "UNITED", "RELEGATED ⬇", 100, 420, "red"),
    SIM("c-bar", c("s4.bar"), s("s5") - 0.05, "ZIRKZEE", "DISTANCE: 1 M"),
    SIM("c-bru", c("s5.comp"), s("s6") - 0.05, "BRUNO", "0 GOALS · 47 COMPLAINTS"),
    SIM("c-pos", c("s7.pos"), c("s7.shots") - 0.05, "MAINOO & TIELEMANS", "POSSESSION 81 %"),
    SIM("c-shots", c("s7.shots"), s("s8") - 0.05, "MAINOO & TIELEMANS", "SHOTS: 0"),
    chip("c-wash", c("s8.wash") + 0.2, s("s9") - 0.05, "POCHETTINO · NEW JOB", "KIT MAN 🧺", 80, 420, "gold"),
    chip("c-opp", c("s9.opp"), s("s10") - 0.05, "OPPONENT", "THE RED LION (PUB)", 60, 420, "gold"),
    chip("c-drop", c("s10.drop"), s("s11") - 0.05, "BEER SPILLED", "0 DROPS", 100, 420, "gold"),
    chip("c-ft", c("s11.ft"), s("s12") - 0.05, "FULL TIME · SUNDAY LEAGUE", "DADS 5–0 UNITED", 50, 420, "red"),
    chip("c-who", c("s12.cm"), LOOPJ, "COMMENT", "Which league would<br>United win in?", 60, 420, "red"),
    { ...BIG, id: "big-end", t0: END - 0.3, t1: END + 1 },
  ];
  overlays.find((o) => o.id === "c-bru").html = `<div class="ck">BRUNO · SIMULATED</div><div class="cv" style="font-size:50px">0 GOALS · 47 COMPLAINTS</div>`;
  const bubbles = [
    { who: "POC", t0: c("s2.poch") + 0.4, t1: s("s3") - 0.1, text: "...", cls: "small" },
    { who: "BRU", t0: c("s5.comp") + 0.3, t1: s("s6") - 0.1, text: "REF?! REF!!", cls: "mun small" },
    { who: "REF", t0: c("s6.follow") + 0.05, t1: c("s6.lower") - 0.05, text: "♥ LIKE + FOLLOW +", cls: "red follow" },
    { who: "BRU", t0: c("s6.lower"), t1: s("s7") - 0.1, text: "NOT MY FAULT.", cls: "mun" },
    { who: "OPP", t0: c("s7.pos"), t1: s("s8") - 0.1, text: "ZZZ...", cls: "small" },
    { who: "DAD1", t0: c("s9.pint") + 0.2, t1: s("s10") - 0.1, text: "CHEERS LADS.", cls: "small" },
    { who: "DAD0", t0: DG + 0.6, t1: s("s11") - 0.1, text: "STILL FULL.", cls: "small" },
  ];
  const bursts = [{ who: "ZIR", t: MISS + 0.3, text: "MISS!" }, { who: "ZIR", t: BAR, text: "CLANG!" }];

  // ---------------- per-scene HUD + ladder + props ----------------
  const level = (t) => (t < s("s4") ? 0 : t < s("s5") ? 1 : t < s("s7") ? 2 : t < s("s8") ? 3 : t < s("s9") ? 4 : t < c("s9.sun") ? 5 : 6);
  const HUDS = [[s("s2"), "NEW", "2", "1", "MUN", "90+4'"], [s("s3"), "MUN", "0", "1", "OPP", "61'"], [s("s4"), "MUN", "0", "0", "OPP", "88'"],
    [s("s5"), "MUN", "0", "0", "OPP", "74'"], [s("s7"), "MUN", "0", "0", "OPP", null], [s("s9"), "MUN", "0", "0", "DADS", "1'"],
    [DG, "MUN", "0", "1", "DADS", "12'"], [OG5, "MUN", "0", "5", "DADS", "90'"]];
  return {
    buildWorld: (THREE, scene) => { const st = buildStadium(THREE, scene, { crowd: [0xda291c, 0xda291c, 0xda291c, 0xf4f4f2, 0xf4f4f2, 0x14141f, 0xda291c, 0xffd23f] });
      buildVillage(THREE, scene); buildProps(THREE, scene); return st; },
    actors: A, ball, shots: sh, overlays, bubbles, bursts,
    grade: "contrast(1.08) saturate(1.15) brightness(1.0)",
    nets: { right: [], left: [NG + 0.3, OG1 + 0.3] }, shake: [NG + 0.3, OG1 + 0.3, BAR, DG + 0.4, OG5 + 0.3],
    crowd: (t) => (t < s("s4") ? 0.3 : t < s("s9") ? 0.08 : 0),
    flashes: (t) => (t < s("s4") ? 0.06 : 0),
    speedlines: (t) => Math.max(0.5 * (1 - sstep(0.3, 0.6, t)), 0.5 * sstep(END - 0.3, END - 0.15, t)),
    preRender: (t) => {
      if (PROPS.laundry) { const on = t >= s("s8") - 0.05 && t < s("s9"); PROPS.laundry.forEach((o) => (o.visible = on)); PROPS.drum.rotation.y = t * 9; }
      if (PROPS.park) { const on = t >= s("s5") - 0.05 && t < s("s6"); PROPS.park.forEach((o) => (o.visible = on)); }
      if (PROPS.smoke) PROPS.smoke.forEach((sm, k) => { const f = ((t * 0.5 + k / 6) % 1); sm.position.y = 1.3 + f * 1.8; sm.material.opacity = 0.5 * (1 - f); sm.scale.setScalar(0.6 + f * 1.4); });
    },
    custom: (t, { el }) => {
      const L = level(t);
      for (let i = 0; i < LEAGUES.length; i++) { const e = el("lr" + i); if (e) e.className = "lr" + (i === L ? " on" : i < L ? " past" : ""); }
      let h = HUDS[0]; for (const x of HUDS) if (t >= x[0]) h = x;
      el("th").textContent = h[1]; el("hs").textContent = h[2]; el("as").textContent = h[3]; el("ta").textContent = h[4];
      el("mn").textContent = h[5] ?? `${String(Math.min(90, Math.floor(((t - s("s7")) / (s("s8") - s("s7"))) * 95))).padStart(2, "0")}'`;
      if (t >= s("s10") && t < s("s11")) el("as").textContent = t >= DG ? "1" : "0";
      el("hud").style.opacity = t >= s("s8") && t < s("s9") ? "0" : "";
      const lad = el("ladder"); if (lad) { let pop = 0; for (const x of [s("s4"), s("s5"), s("s7"), s("s8"), s("s9"), c("s9.sun")]) if (t >= x && t < x + 0.35) pop = Math.sin(((t - x) / 0.35) * Math.PI); lad.style.transform = `scale(${1 + pop * 0.12})`; }
    },
  };
}
