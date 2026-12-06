// S2E24 "11 Tung Tung Tung Sahurs vs 11 Barcolas" - absurd 11v11 meme match (new format pilot), 3D mannequin look.
// Everything is SIMULATED nonsense: Tungs (our own wooden-log figure with a bat) vs eleven identical Barcolas ("BARCOLA 29").
// Beats: hook charge -> 11-Barcola pile + all wingers -> bat hit into orbit, ref's rulebook -> 47 Barcola-to-Barcola passes ->
// log keeper -> shark in sneakers + crocodile plane drops a 2nd ball -> 6-7 at half-time -> Barcola tower / giant + giant tree ->
// 89:59 the giant hits the moon, the moon goes in -> VAR (a Tung) says no -> Tung wins anyway -> loop.
// Barcolas attack +x (the Tung goal / log keeper at x = +52.5).
import { path, sstep, clamp, lerp } from "./engine.js";
import { buildStadium } from "./stadium3d.js";
import { woodTex } from "./mannequin.js";

export default function plot(T) {
  const c = (k) => { if (!(k in T.cue)) throw new Error("cue " + k); return T.cue[k]; };
  const s = (k) => T.start[k];
  const END = T.duration, LOOPJ = END - 0.12;

  const BAR = { pro: true, shirt: 0xc8102e, shorts: 0xc8102e, socks: 0xc8102e, skin: 0x5e3b26, hair: 0x0e0b0a, hairStyle: "curly", name: "BARCOLA", num: 29, height: 1.86, build: 0.93 };
  const TUNG = { kind: "tung", skin: 0xa8743f, socks: 0xa8743f, sleeve: 0xa8743f, boots: 0x6e4423, hold: "bat", height: 1.9 };
  const A = {}, W = {};
  const P = (n, mesh, extra = {}) => { W[n] = []; A[n] = { mesh, path: W[n], ev: [], stride: 1.8, ...extra }; };
  const BS = [], TS = [];
  for (let i = 1; i <= 11; i++) { P("B" + i, BAR, { seed: i * 1.3 }); BS.push("B" + i); }
  for (let i = 1; i <= 11; i++) { P("T" + i, TUNG, { stride: 0.95, seed: i * 0.7 }); TS.push("T" + i); }
  P("REF", { pro: true, shirt: 0xffd23f, sleeve: 0xffd23f, shorts: 0x14141f, socks: 0x14141f, skin: 0xf1c9a5, hairStyle: "bald", brow: 0x3a2a1a });
  P("GIANT", { ...BAR, height: 20 }, { stride: 17 });
  const names = Object.keys(A);
  const at = (n, t, x, z, e) => W[n].push([t, x, z, e]);
  const OFF = (n) => [160 + names.indexOf(n) * 3, 95];
  const jumpAll = (t, f) => names.forEach((n) => { const p = f(n) || OFF(n); at(n, t, p[0], p[1], "j"); });
  const ev = (n, ...e) => A[n].ev.push(...e);
  const faceFn = {};
  const faceDir = (n, t0, t1, fx) => { const f = faceFn[n]; faceFn[n] = (t) => (t >= t0 && t < t1 ? fx(t) : f ? f(t) : null); };
  const faceP = (n, t0, t1, x, z) => faceDir(n, t0, t1, () => [x, z]);
  const yFn = {};
  const ySet = (n, fn) => { const g = yFn[n]; yFn[n] = (t) => fn(t) + (g ? g(t) : 0); };

  // ---------- s1 hook: frame 0 = a Tung mid-leap with the bat up, both teams charging ----------
  const HK = {};
  TS.forEach((n, i) => { HK[n] = i === 0 ? [-0.85, 8.6] : [-3.2 - (i % 4) * 1.6, -3 + ((i * 3) % 9) * 0.8]; });
  BS.forEach((n, i) => { HK[n] = i === 0 ? [0.95, 8.0] : [3.4 + (i % 4) * 1.5, -3 + ((i * 5) % 9) * 0.8]; });
  const hook = (t0) => {
    names.forEach((n) => { const p = HK[n] || OFF(n); at(n, t0, p[0], p[1], t0 > 0 ? "j" : undefined); });
    TS.forEach((n, i) => { const p = HK[n]; at(n, t0 + 3.8, p[0] + (i ? 1.6 : 0.4), p[1]); ev(n, ["armR", t0 - 0.1, 4.2, 170]); if (i) ev(n, ["jump", t0 + 0.1 * i, 3.6]); });
    ev("T1", ["leap", t0 - 0.28, 0.75, 1.1], ["leap", t0 + 1.3, 0.7, 0.9], ["leap", t0 + 2.6, 0.7, 0.9]);
    BS.forEach((n, i) => { const p = HK[n]; at(n, t0 + 3.8, p[0] - (i ? 1.6 : 0.4), p[1]); });
  };
  hook(0);
  TS.forEach((n) => faceP(n, -1, s("s2") - 0.1, 3, 11)); BS.forEach((n) => faceP(n, -1, s("s2") - 0.1, -3, 11));
  // ---------- s2 kick-off: all 11 Barcolas go for the same ball -> pile; then all 11 on the wing ----------
  const KO = c("s2.ko") + 0.2, PILE = c("s2.ball") + 0.25, WING = c("s2.wing") - 0.05;
  jumpAll(s("s2") - 0.05, (n) => {
    const i = BS.indexOf(n); if (i >= 0) { const a = -1.2 + (i / 10) * 2.4; return [Math.cos(a) * 11, Math.sin(a) * 11]; }
    const k = TS.indexOf(n); if (k >= 0) return [-9 - (k % 3) * 2, -8 + k * 1.6];
    return null; });
  BS.forEach((n, i) => { const a = -1.2 + (i / 10) * 2.4; at(n, KO, Math.cos(a) * 11, Math.sin(a) * 11);
    const px = Math.cos(i * 2.4) * 0.6 + 0.4, pz = Math.sin(i * 2.4) * 0.7; at(n, PILE, px, pz, "i");
    ev(n, ["fall", PILE + 0.02 * (i % 3), 0, i % 2 ? 1 : -1], ["up", WING - 0.06]); });
  TS.forEach((n) => faceP(n, s("s2") - 0.1, s("s3"), 0, 0));
  // all wingers: a single file sprinting down the touchline
  BS.forEach((n, i) => { at(n, WING, 6 - i * 1.7, 30, "j"); at(n, s("s3") - 0.06, 26 - i * 1.7, 30, "l"); });
  // ---------- s3 the bat: ball into orbit; the ref and his rulebook ----------
  const SW = c("s3.bat") - 0.5, HIT = SW + 0.45;
  jumpAll(s("s3") - 0.05, (n) => ({ T1: [0, 0], REF: [3.4, -3.2], B1: [6.8, -2.4], B2: [4.6, -4.4], B3: [-3.2, 3.0], T2: [-2.0, -2.6], T3: [-2.6, 2.2] }[n]));
  faceP("T1", s("s3") - 0.1, s("s4"), 3, 0);
  ev("T1", ["swing", SW, 0.75]);
  ["B1", "B2", "B3", "T2", "T3"].forEach((n) => { faceP(n, s("s3") - 0.1, s("s4"), 0, 0); ev(n, ["jump", HIT + 0.2, 0.6]); });
  faceP("REF", s("s3") - 0.1, s("s4"), 7.4, 1.6);
  ev("REF", ["six7", c("s3.ref") - 0.1, s("s4") - c("s3.ref")]);
  // ---------- s4 23 minutes later the ball comes back; Barcola passes to Barcola ----------
  const FALL0 = c("s4.ball") - 0.5, LAND = c("s4.ball") + 0.35;
  const RC = [12, 0], RR = 5.2, RP = (i) => { const a = (i / 11) * Math.PI * 2; return [RC[0] + Math.cos(a) * RR, RC[1] + Math.sin(a) * RR]; };
  jumpAll(s("s4") - 0.05, (n) => { const i = BS.indexOf(n); return i >= 0 ? RP(i) : null; });
  BS.forEach((n) => faceP(n, s("s4") - 0.1, c("s4.pass"), 12, 0));
  ev("B1", ["dizzy", LAND, 0.9], ["jump", LAND, 0.4]);
  const PASS0 = c("s4.pass") - 0.1, PASSN = 16, PDT = (s("s5") - 0.15 - PASS0) / PASSN;
  const ORDER = []; for (let k = 0, i = 0; k <= PASSN; k++, i = (i + 4) % 11) ORDER.push(i);
  ORDER.forEach((i, k) => { if (k < PASSN) ev(BS[i], ["kick", PASS0 + k * PDT - 0.12, 0.3]); });
  BS.forEach((n, i) => faceDir(n, c("s4.pass"), s("s5"), (t) => { const k = clamp(Math.floor((t - PASS0) / PDT), 0, PASSN); const b = RP(ORDER[Math.min(k + 1, PASSN)]); return ORDER[k] === i ? b : RP(ORDER[k]); }));
  // ---------- s5 finally a shot - the keeper is a log ----------
  const SHOT = c("s5.shot") + 0.05, BONK = c("s5.but") + 0.05;
  jumpAll(s("s5") - 0.05, (n) => ({ B1: [36.5, -0.4], B2: [30, 4], B3: [31, -5] }[n]));
  at("B1", SHOT - 0.05, 39.6, -0.1, "s"); ev("B1", ["kick", SHOT - 0.3, 0.5], ["arms", BONK + 0.2, 1.4, 150]);
  faceP("B1", SHOT, s("s6"), 52, 0);
  // ---------- s6 shark in sneakers + crocodile plane, a 2nd ball ----------
  jumpAll(s("s6") - 0.05, (n) => {
    const i = BS.indexOf(n); if (i >= 0) return [6 + (i % 4) * 3.2, -10 + i * 1.9];
    const k = TS.indexOf(n); if (k >= 0) return [-9 - (k % 4) * 3.0, -9 + k * 1.8];
    return null; });
  const SHARK0 = s("s6") - 0.05, SHARK1 = c("s6.croc") + 0.6;
  const sharkAt = (t) => { const f = clamp((t - SHARK0) / (SHARK1 - SHARK0), 0, 1); return [1.5, lerp(-26, 24, f)]; };
  names.forEach((n) => { if (BS.includes(n) || TS.includes(n)) faceDir(n, s("s6") - 0.1, c("s6.croc"), (t) => sharkAt(t)); });
  const DROP = c("s6.second") - 0.45, DROPX = 26, DROPZ = 2;
  // ---------- s7 half-time: 6-7 ----------
  const GRID = (k) => [-3.6 + (k % 6) * 1.45, -2.2 - Math.floor(k / 6) * 1.7];
  jumpAll(s("s7") - 0.05, (n) => { const i = BS.indexOf(n), k = TS.indexOf(n);
    if (i >= 0) return GRID(i < 6 ? i : i + 6); if (k >= 0) return GRID(k < 6 ? k + 6 : k + 12); return null; });
  BS.concat(TS).forEach((n, i) => { faceP(n, s("s7") - 0.1, s("s8"), 0, 12); ev(n, ["six7", c("s7.six") - 0.12 + (i % 3) * 0.03, s("s8") - c("s7.six") + 0.1]); });
  // ---------- s8 the Barcolas stack into a giant, the Tungs into a forest ----------
  const TX = -8, STK = c("s8.bar") + 0.05, GIANT_IN = c("s8.bar") + 1.05, TREE_IN = c("s8.tung") + 0.2;
  jumpAll(s("s8") - 0.05, (n) => { const i = BS.indexOf(n), k = TS.indexOf(n);
    if (i >= 0) { const a = i * 0.57; return [TX + Math.cos(a) * 4.5, Math.sin(a) * 4.5]; }
    if (k >= 0) { const a = k * 0.57; return [14 + Math.cos(a) * 4.5, Math.sin(a) * 4.5]; } return null; });
  BS.forEach((n, i) => { at(n, STK + i * 0.06, TX, 0, "o"); ySet(n, (t) => (t >= s("s8") && t < GIANT_IN ? i * 1.62 * sstep(STK + i * 0.06, STK + i * 0.06 + 0.3, t) : 0));
    faceP(n, s("s8") - 0.1, s("s9"), 20, 10); ev(n, ["armsUp", STK + 0.3, 2]); });
  BS.forEach((n) => { at(n, GIANT_IN, OFF(n)[0], OFF(n)[1], "j"); });
  TS.forEach((n, i) => { at(n, TREE_IN - 0.1, 14, 0, "s"); at(n, TREE_IN, OFF(n)[0], OFF(n)[1], "j"); });
  at("GIANT", 0, 300, 200); at("GIANT", GIANT_IN, TX, 0, "j"); at("GIANT", c("s9.shoots") - 0.6, TX, 0); at("GIANT", c("s9.shoots") + 0.1, TX + 4, 0.5, "s");
  faceP("GIANT", GIANT_IN - 0.1, c("s10.tt"), 14, 0);
  ev("GIANT", ["armsUp", GIANT_IN + 0.15, 0.9], ["kick", c("s9.shoots") - 0.25, 0.6]);
  A.GIANT.only = [GIANT_IN, c("s10.tt")];
  // ---------- s9 89:59: the giant shoots, hits the moon, the moon goes in ----------
  const GB0 = c("s9.shoots") + 0.12, MOONHIT = c("s9.hits") + 0.35, MOONFALL = c("s9.goes") - 0.35, MOONIN = c("s9.goes") + 0.45;
  const MOONSKY = [46, 78, -40], MOONGOAL = [57.5, 4.2, 0];
  // ---------- s10 VAR says no, Tung wins anyway, Barcola walks off ----------
  const CEL = c("s10.tt") - 0.05, WALK = c("s10.bar") - 0.1;
  jumpAll(CEL, (n) => { const i = BS.indexOf(n), k = TS.indexOf(n);
    if (k >= 0) { const a = k * 0.57; return [Math.cos(a) * 2.6 + (k % 2) * 1.2, Math.sin(a) * 2.6]; }
    if (i === 0) return [3.2, 7.5];
    if (i > 0) return [7 + (i % 4) * 2.2, -6 + i * 1.4];
    return null; });
  TS.forEach((n, i) => { faceP(n, CEL - 0.1, LOOPJ, 4, 12); ev(n, ["armR", CEL, LOOPJ - CEL, 170], ["jump", CEL + i * 0.04, LOOPJ - CEL - 0.2]); });
  BS.slice(1).forEach((n, i) => ev(n, ["fall", CEL + 0.02, 0, i % 2 ? 1 : -1], ["up", LOOPJ - 0.06]));
  at("B1", WALK, 3.2, 7.5); at("B1", LOOPJ - 0.05, 2.0, 11.5, "l"); A.B1.stride = 1.1;
  ev("B1", ["arms", WALK, LOOPJ - WALK, 12]);
  // loop back to the hook
  hook(LOOPJ);
  for (const n of names) W[n].sort((p, q) => p[0] - q[0]);
  for (const n of names) {
    const f = faceFn[n], y = yFn[n];
    A[n].faceAt = (t) => (f ? f(t) : null) || BALLAT(t);
    if (y) A[n].yAt = y;
  }
  function BALLAT(t) { const b = ballAt(t); return [b[0], b[2]]; }

  // ---------------- ball ----------------
  const NONE = [0, -50, 0];
  const P0 = [0.62, 0.12, 0.05];
  const ball = [
    { t0: 0, k: "rest", p: NONE },
    { t0: s("s2") - 0.05, k: "rest", p: [0, 0.12, 0] },
    { t0: PILE + 0.1, k: "rest", p: NONE },
    { t0: s("s3") - 0.05, k: "rest", p: P0 },
    { t0: HIT, t1: HIT + 1.3, k: "fly", a: P0, b: [6, 140, -5], h: 0, ease: "i" },
    { t0: HIT + 1.3, k: "rest", p: NONE },
    { t0: FALL0, t1: LAND, k: "fly", a: [RP(0)[0] + 0.3, 70, 0.2], b: [RP(0)[0] + 0.1, 1.95, 0.05], h: 0, ease: "i" },
    { t0: LAND, t1: LAND + 0.45, k: "fly", a: [RP(0)[0] + 0.1, 1.95, 0.05], b: [RP(0)[0] - 0.4, 0.12, 0.1], h: 0.8 },
  ];
  ORDER.forEach((i, k) => { if (k >= PASSN) return; const a = RP(i), b = RP(ORDER[k + 1]);
    ball.push({ t0: Math.max(LAND + 0.45, PASS0 + k * PDT), t1: PASS0 + (k + 1) * PDT, k: "fly", a: [a[0], 0.12, a[1]], b: [b[0], 0.12, b[1]], h: 0.35 }); });
  ball.push(
    { t0: s("s5") - 0.05, k: "at", who: "B1", dx: 0.45, dz: 0.05 },
    { t0: SHOT, t1: BONK, k: "fly", a: [40.1, 0.12, -0.05], b: [51.3, 0.7, 0.3], h: 0.4 },
    { t0: BONK, t1: BONK + 0.9, k: "fly", a: [51.3, 0.7, 0.3], b: [43.5, 0.12, 2.6], h: 2.2 },
    { t0: BONK + 0.9, k: "rest", p: [43.5, 0.12, 2.6] },
    { t0: s("s6") - 0.05, k: "rest", p: [9, 0.12, -1] },
    { t0: s("s7") - 0.05, k: "rest", p: NONE },
  );
  const seg = (t) => { let g = ball[0]; for (const b of ball) if (t >= b.t0) g = b; return g; };
  function ballAt(t) { const g = seg(t); if (g.k === "rest") return g.p; if (g.k === "fly") { const f = clamp((t - g.t0) / (g.t1 - g.t0), 0, 1);
      return [lerp(g.a[0], g.b[0], f), 0, lerp(g.a[2], g.b[2], f)]; } const p = path(A[g.who].path)(t); return [p.x, 0, p.z]; }
  ball.sort((a, b) => a.t0 - b.t0);

  // ---------------- props (built in buildWorld, moved in preRender) ----------------
  const PR = {};
  const giantBallAt = (t) => { const f = clamp((t - GB0) / (MOONHIT - GB0), 0, 1), e = f * f * (3 - 2 * f) * 0.4 + f * 0.6;
    if (t < GB0) return [TX + 5.5, 1.1, 0.6]; if (t < MOONHIT) return [lerp(TX + 5.5, MOONSKY[0], e), lerp(1.1, MOONSKY[1], e), lerp(0.6, MOONSKY[2], e)];
    const g = (t - MOONHIT); return [MOONSKY[0] - g * 6, MOONSKY[1] + g * 14, MOONSKY[2] + g * 4]; };
  const moonAt = (t) => { if (t < MOONFALL) return MOONSKY; const f = clamp((t - MOONFALL) / (MOONIN - MOONFALL), 0, 1), e = f * f;
    return [lerp(MOONSKY[0], MOONGOAL[0], e), lerp(MOONSKY[1], MOONGOAL[1], e), lerp(MOONSKY[2], MOONGOAL[2], e)]; };
  const planeAt = (t) => { const f = (t - (c("s6.croc") - 0.3)) / 3.0; return [lerp(-12, 42, f), 12 - f * 2.5, 3]; };
  const ball2At = (t) => { if (t < DROP) return [planeAt(t)[0], planeAt(t)[1] - 0.9, 3]; const g = t - DROP, d0 = [planeAt(DROP)[0], planeAt(DROP)[1] - 0.9, 3];
    const tf = Math.sqrt((2 * d0[1]) / 40); if (g < tf) return [lerp(d0[0], DROPX, g / tf), d0[1] - 20 * g * g, lerp(3, DROPZ, g / tf)];
    const h = g - tf; return [DROPX + h * 1.5, 0.12 + Math.abs(Math.sin(h * 6)) * 1.4 * Math.exp(-h * 2.5), DROPZ]; };

  function buildProps(THREE, scene) {
    const L = (col, extra = {}) => new THREE.MeshLambertMaterial({ color: col, ...extra });
    const sph = (r, col, seg = 16) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * 0.75)), L(col));
    const box = (w, h, d, col) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), L(col));
    const wood = L(0xffffff, { map: woodTex(THREE, "#a8743f") }), rings = L(0xffffff, { map: woodTex(THREE, "#a8743f", true) });
    const eyesOn = (g, x, y, z, r, gap, axis = "x") => {   // a pair of big cartoon eyes facing -x (axis "x") or +z (axis "z")
      for (const sd of [-1, 1]) {
        const w = sph(r, 0xf7f5ef), p = sph(r * 0.42, 0x1a120c, 10), b = box(axis === "x" ? 0.05 * r * 10 : r * 2.2, r * 0.45, axis === "x" ? r * 2.2 : 0.05 * r * 10, 0x4a2c14);
        if (axis === "x") { w.position.set(x, y, z + sd * gap); w.scale.set(0.5, 1.12, 1); p.position.set(x - r * 0.5, y - r * 0.05, z + sd * gap); b.position.set(x - r * 0.1, y + r * 1.45, z + sd * gap); b.rotation.x = sd * 0.16; }
        else { w.position.set(x + sd * gap, y, z); w.scale.set(1, 1.12, 0.5); p.position.set(x + sd * gap, y - r * 0.05, z + r * 0.5); b.position.set(x + sd * gap, y + r * 1.45, z + r * 0.1); b.rotation.z = sd * -0.16; }
        g.add(w, p, b);
      }
    };
    // log keeper lying across the Tung goal
    const gk = new THREE.Group(); scene.add(gk); PR.gk = gk;
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.58, 7.3, 22), [wood, rings, rings]); lg.rotation.x = Math.PI / 2; lg.position.set(52.25, 0.56, 0); gk.add(lg);
    eyesOn(gk, 51.68, 0.78, 0, 0.13, 0.36);
    const gm = box(0.04, 0.05, 0.55, 0x4a1818); gm.position.set(51.69, 0.36, 0); gk.add(gm);
    // shark in sneakers (our own build): 3 legs, blue sneakers, running on its tail end
    const sh = new THREE.Group(); scene.add(sh); PR.shark = sh; PR.sharkLegs = [];
    const bodyM = sph(0.55, 0x6f8fa8, 22); bodyM.scale.set(0.72, 0.75, 2.1); bodyM.position.y = 1.35; sh.add(bodyM);
    const belly = sph(0.5, 0xf2f2ee, 20); belly.scale.set(0.62, 0.6, 1.95); belly.position.set(0, 1.18, 0.05); sh.add(belly);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 12), L(0x6f8fa8)); fin.position.set(0, 1.95, -0.1); fin.rotation.x = -0.35; sh.add(fin);
    for (const sd of [-1, 1]) { const tf = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.75, 10), L(0x6f8fa8)); tf.position.set(0, 1.35 + sd * 0.3, -1.25); tf.rotation.x = -Math.PI / 2 + sd * 0.7; sh.add(tf);
      const pf = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.55, 8), L(0x6f8fa8)); pf.position.set(sd * 0.42, 1.12, 0.35); pf.rotation.z = sd * 2.0; sh.add(pf);
      const e = sph(0.07, 0x0b0b10, 10); e.position.set(sd * 0.3, 1.52, 0.85); sh.add(e); const hl = sph(0.025, 0xffffff, 6); hl.position.set(sd * 0.33, 1.55, 0.9); sh.add(hl); }
    const mouthS = box(0.42, 0.06, 0.08, 0x5a1a22); mouthS.position.set(0, 1.12, 1.02); mouthS.rotation.x = 0.4; sh.add(mouthS);
    for (let k = 0; k < 6; k++) { const tt = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 6), L(0xffffff)); tt.position.set(-0.17 + k * 0.068, 1.12, 1.07); tt.rotation.x = Math.PI; sh.add(tt); }
    [[-0.22, 0.35], [0.22, 0.35], [0, -0.45]].forEach(([x, z]) => {
      const hip = new THREE.Group(); hip.position.set(x, 0.95, z); sh.add(hip);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.8, 8), L(0x6f8fa8)); leg.position.y = -0.4; hip.add(leg);
      const shoe = box(0.17, 0.12, 0.34, 0x2a6bd6); shoe.position.set(0, -0.84, 0.06); hip.add(shoe);
      const sole = box(0.18, 0.04, 0.36, 0xffffff); sole.position.set(0, -0.91, 0.06); hip.add(sole);
      const sw = box(0.02, 0.05, 0.18, 0xffffff); sw.position.set(0.09, -0.83, 0.05); hip.add(sw);
      PR.sharkLegs.push(hip); });
    // crocodile plane (our own build)
    const pl = new THREE.Group(); scene.add(pl); PR.plane = pl; PR.props = [];
    const fus = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.55, 6.5, 16), L(0x5f8a45)); fus.rotation.z = Math.PI / 2; pl.add(fus);
    const head = box(1.4, 1.0, 1.4, 0x5f8a45); head.position.set(3.6, 0.15, 0); pl.add(head);
    const snout = box(2.4, 0.42, 1.0, 0x6b9a4e); snout.position.set(5.4, -0.05, 0); pl.add(snout);
    for (let k = 0; k < 7; k++) for (const sd of [-1, 1]) { const tt = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), L(0xffffff)); tt.position.set(4.5 + k * 0.28, -0.3, sd * 0.45); tt.rotation.x = Math.PI; pl.add(tt); }
    for (const sd of [-1, 1]) { const e = sph(0.22, 0xf7f5ef, 12); e.position.set(3.9, 0.75, sd * 0.4); pl.add(e); const p = sph(0.1, 0x0b0b10, 8); p.position.set(4.08, 0.78, sd * 0.4); pl.add(p); }
    const wing = box(1.9, 0.14, 10, 0x8c939b); wing.position.set(0.4, -0.1, 0); pl.add(wing);
    const tail = box(1.0, 1.6, 0.12, 0x8c939b); tail.position.set(-3.1, 0.9, 0); pl.add(tail);
    const tw = box(0.9, 0.1, 3.2, 0x8c939b); tw.position.set(-3.1, 0.2, 0); pl.add(tw);
    for (const sd of [-1, 1]) { const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.4, 12), L(0x555b62)); eng.rotation.z = Math.PI / 2; eng.position.set(1.0, -0.35, sd * 2.6); pl.add(eng);
      const pr = box(0.06, 2.0, 0.22, 0x1a1a1a); pr.position.set(1.75, -0.35, sd * 2.6); pl.add(pr); PR.props.push(pr); }
    // footballs (2nd ball + the giant's ball)
    const fb = (r) => { const g = new THREE.Group(); g.add(sph(r, 0xf6f6f2, 20)); for (let k = 0; k < 12; k++) { const a = k * 2.4, b = Math.acos(1 - 2 * ((k + 0.5) / 12));
        const p = sph(r * 0.3, 0x14141f, 8); p.scale.set(1, 1, 0.35); p.position.set(Math.sin(b) * Math.cos(a) * r * 0.93, Math.cos(b) * r * 0.93, Math.sin(b) * Math.sin(a) * r * 0.93); p.lookAt(0, 0, 0); g.add(p); } scene.add(g); return g; };
    PR.ball2 = fb(0.13); PR.gball = fb(1.2);
    // the moon
    const mn = new THREE.Group(); scene.add(mn); PR.moon = mn;
    mn.add(new THREE.Mesh(new THREE.SphereGeometry(4, 32, 24), L(0xe9e5d6, { emissive: 0x3a382e })));
    for (let k = 0; k < 14; k++) { const a = k * 2.1, b = 0.4 + (k % 7) * 0.33; const cr = new THREE.Mesh(new THREE.CircleGeometry(0.4 + (k % 4) * 0.25, 18), L(0xb9b4a2, { emissive: 0x2a2820 }));
      cr.position.set(Math.sin(b) * Math.cos(a) * 4.01, Math.cos(b) * 4.01, Math.sin(b) * Math.sin(a) * 4.01); cr.lookAt(cr.position.clone().multiplyScalar(2)); mn.add(cr); }
    // giant tree (the Tungs merged) + a forest
    const tree = (sc, face) => { const g = new THREE.Group(); scene.add(g);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.7, 15, 20), [wood, rings, rings]); tr.position.y = 7.5; g.add(tr);
      for (let k = 0; k < 9; k++) { const cn = sph(3.2 + (k % 3) * 0.6, k % 2 ? 0x3f8a3a : 0x4f9e44, 14); cn.position.set(Math.cos(k * 0.7) * (k ? 3 : 0), 16 + (k % 3) * 1.6, Math.sin(k * 0.7) * (k ? 3 : 0)); g.add(cn); }
      if (face) { eyesOn(g, 0, 10.5, 1.55, 0.5, 0.62, "z"); const m = box(1.5, 0.16, 0.1, 0x4a1818); m.position.set(0, 8.6, 1.62); g.add(m);
        for (const sd of [-1, 1]) { const ar = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 6, 10), wood); ar.position.set(sd * 3.6, 9.5, 0); ar.rotation.z = sd * 1.0; g.add(ar); }
        const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.35, 9, 14), L(0xffffff, { map: woodTex(THREE, "#d9b27a") })); bat.position.set(6.8, 14.5, 0.5); bat.rotation.z = -0.5; g.add(bat); }
      g.scale.setScalar(sc); return g; };
    PR.tree = tree(1, true); PR.forest = [[-14, -16, 0.7], [26, -14, 0.8], [2, -22, 0.6], [34, -24, 0.75], [-4, -30, 0.9], [20, -30, 0.65]].map(([x, z, k]) => { const g = tree(k, false); g.position.set(x + 14, 0, z); g.userData.k = k; return g; });
    // VAR monitor with a Tung staring out of it
    const tv = new THREE.Group(); scene.add(tv); PR.tv = tv; tv.position.set(-18, 0, -12);
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 300; const g2 = cv.getContext("2d");
    g2.fillStyle = "#0d1630"; g2.fillRect(0, 0, 512, 300); g2.fillStyle = "#1e3a8a"; g2.fillRect(0, 0, 512, 48);
    g2.font = "900 34px Inter, Arial"; g2.fillStyle = "#fff"; g2.textAlign = "center"; g2.fillText("VAR CHECK", 256, 36);
    g2.fillStyle = "#a8743f"; g2.fillRect(176, 62, 160, 238); g2.strokeStyle = "rgba(80,48,22,0.5)"; g2.lineWidth = 3; for (let x = 186; x < 336; x += 17) { g2.beginPath(); g2.moveTo(x, 62); g2.lineTo(x + 4, 300); g2.stroke(); }
    for (const sd of [-1, 1]) { g2.fillStyle = "#f7f5ef"; g2.beginPath(); g2.ellipse(256 + sd * 36, 130, 24, 28, 0, 0, 7); g2.fill(); g2.fillStyle = "#1a120c"; g2.beginPath(); g2.arc(256 + sd * 36, 132, 8, 0, 7); g2.fill();
      g2.fillStyle = "#4a2c14"; g2.save(); g2.translate(256 + sd * 36, 92); g2.rotate(sd * 0.18); g2.fillRect(-26, -5, 52, 10); g2.restore(); }
    g2.fillStyle = "#4a1818"; g2.fillRect(216, 206, 80, 7);
    g2.fillStyle = "#e3242b"; g2.fillRect(0, 252, 512, 48); g2.font = "900 36px Inter, Arial"; g2.fillStyle = "#fff"; g2.fillText("NO GOAL", 256, 288);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const frame = box(3.6, 2.25, 0.25, 0x111111); frame.position.y = 2.6; tv.add(frame);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.95), new THREE.MeshBasicMaterial({ map: tx })); scr.position.set(0, 2.6, 0.13); tv.add(scr);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 8), L(0x333333)); stand.position.y = 0.75; tv.add(stand);
    // the referee's rulebook
    const bk = new THREE.Group(); scene.add(bk); PR.book = bk;
    for (const sd of [-1, 1]) { const cvr = box(0.2, 0.28, 0.02, 0xc8102e); cvr.position.set(sd * 0.1, 0, 0); cvr.rotation.y = -sd * 0.35; bk.add(cvr);
      const pg = box(0.18, 0.26, 0.02, 0xfafafa); pg.position.set(sd * 0.095, 0, 0.018); pg.rotation.y = -sd * 0.35; bk.add(pg); }
    PR.page = box(0.18, 0.26, 0.01, 0xffffff); bk.add(PR.page);
  }
  const showIf = (o, v) => { if (o) o.visible = v; };
  function preRender(t) {
    // log keeper: there all match, flattened away by the moon
    showIf(PR.gk, t < MOONIN);
    // shark
    const shOn = t >= SHARK0 && t < SHARK1; showIf(PR.shark, shOn);
    if (shOn) { const p = sharkAt(t); PR.shark.position.set(p[0], Math.abs(Math.sin(t * 16)) * 0.12, p[1]); PR.shark.rotation.y = 0; PR.shark.rotation.z = Math.sin(t * 8) * 0.06;
      PR.sharkLegs.forEach((l, k) => (l.rotation.x = Math.sin(t * 18 + k * 2.1) * 0.8)); }
    // plane + 2nd ball
    const plOn = t >= c("s6.croc") - 0.3 && t < s("s7"); showIf(PR.plane, plOn);
    if (plOn) { const p = planeAt(t); PR.plane.position.set(p[0], p[1], p[2]); PR.plane.rotation.z = -0.06; PR.plane.rotation.x = Math.sin(t * 2) * 0.05; PR.props.forEach((q) => (q.rotation.x = t * 40)); }
    const b2On = t >= DROP - 0.2 && t < s("s7"); showIf(PR.ball2, b2On);
    if (b2On) { const p = ball2At(t); PR.ball2.position.set(p[0], p[1], p[2]); PR.ball2.rotation.set(t * 5, t * 3, 0); }
    // giant ball + moon
    const gbOn = t >= c("s9.shoots") - 0.6 && t < MOONHIT + 0.6; showIf(PR.gball, gbOn);
    if (gbOn) { const p = giantBallAt(t); PR.gball.position.set(p[0], p[1], p[2]); PR.gball.rotation.set(t * 4, t * 2, 0); }
    const mOn = t >= s("s9") - 0.05 && t < LOOPJ; showIf(PR.moon, mOn);
    if (mOn) { const p = moonAt(t); PR.moon.position.set(p[0], p[1], p[2]); PR.moon.rotation.set(t * 0.3, t * 0.5, 0); }
    // tree + forest
    const trOn = t >= TREE_IN && t < c("s10.tt"); showIf(PR.tree, trOn);
    if (trOn) { const k = 0.05 + 0.95 * sstep(TREE_IN, TREE_IN + 0.55, t); PR.tree.scale.set(k, k, k); PR.tree.position.set(14, 0, 0); PR.tree.rotation.y = -0.7; }
    PR.forest.forEach((g, i) => { const t0 = c("s8.forest") + i * 0.08, on = t >= t0 && t < c("s10.tt"); g.visible = on; if (on) g.scale.setScalar(g.userData.k * (0.05 + 0.95 * sstep(t0, t0 + 0.35, t))); });
    // VAR tv
    showIf(PR.tv, t >= s("s10") - 0.05 && t < CEL);
    // rulebook in the ref's hands
    const bkOn = t >= c("s3.ref") - 0.1 && t < s("s4"); showIf(PR.book, bkOn);
    if (bkOn) { const r = path(W.REF)(t), dx = 7.4 - r.x, dz = 1.6 - r.z, d = Math.hypot(dx, dz);
      PR.book.position.set(r.x + (dx / d) * 0.42, 1.12, r.z + (dz / d) * 0.42); PR.book.rotation.set(0, Math.atan2(dx, dz), 0); PR.book.rotateX(-0.75);
      PR.page.rotation.y = ((t * 9) % 2) * Math.PI * 0.5 - Math.PI * 0.5; PR.page.position.set(0, 0, 0.03); }
  }

  // ---------------- camera ----------------
  const sh = [], add = (o) => sh.push(o);
  const cam = (t0, Pp, Tt, fov, extra = {}) => add({ t0, k: "path", P: Pp, T: Tt, fov, blur: 0.8, ...extra });
  const HOOKCAM = { k: "path", P: [[0, 1.45, 14.8], [0, 1.4, 13.4]], T: [[0, 1.5, 5], [0, 1.45, 5]], fov: [60, 58], blur: 0.6 };
  add({ t0: 0, ...HOOKCAM });
  // s2
  cam(s("s2") + 0.02, [[12, 7.5, 13], [8.5, 5.5, 9.5]], [[0.5, 0.4, 0], [0.5, 0.4, 0]], [52, 50], { whip: true });
  cam(WING + 0.02, [[0, 1.6, 26.0], [20, 1.6, 26.0]], [[-4, 1.0, 30.5], [16, 1.0, 30.5]], [58, 58], { ease: "l" });
  // s3
  cam(s("s3") + 0.02, [[2.9, 0.85, 2.4], [2.7, 0.85, 2.2]], [[0.2, 1.15, 0], [0.2, 1.15, 0]], [52, 50]);
  cam(HIT - 0.05, [[3.8, 0.7, 3.4], [4.3, 0.75, 4.0], [4.8, 0.8, 4.6]], [[0.6, 1.4, 0], [0.9, 2.2, -0.4], [1.2, 3.0, -0.6]], [58, 64], { ease: "o", blur: 0.4 });
  cam(c("s3.legal") + 0.05, [[6.0, 1.75, 0.4], [5.4, 1.7, -0.2]], [[3.4, 1.5, -3.2], [3.4, 1.45, -3.2]], [48, 44], { whip: true });
  // s4
  cam(s("s4") + 0.02, [[RP(0)[0] + 3.6, 0.7, 3.2], [RP(0)[0] + 3.3, 0.7, 2.9]], [[RP(0)[0], 4.5, 0], [RP(0)[0], 1.3, 0]], [58, 54]);
  cam(c("s4.pass") - 0.1, [[12, 15, 10.5], [15, 13, 9.0]], [[12, 0, 0], [12, 0, 0]], [56, 54], { whip: true });
  // s5
  cam(s("s5") + 0.02, [[33.0, 1.35, 1.2], [36.4, 1.3, 0.8]], [[51, 0.9, 0], [51, 0.9, 0]], [46, 42], { ease: "l" });
  cam(c("s5.but") - 0.05, [[47.0, 1.05, 2.4], [48.0, 1.0, 1.8]], [[51.7, 0.75, 0], [51.7, 0.7, 0]], [50, 46], { whip: true });
  // s6
  cam(s("s6") + 0.02, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => [-6.5, 1.5, lerp(-24.6, 14, k / 8)]), [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => [1.5, 1.2, lerp(-24.6, 14, k / 8)]), [52, 52], { ease: "l", blur: 0.5 });
  cam(c("s6.croc") + 0.02, [[4, 1.4, 17], [22, 1.6, 16]], [[-6, 10.5, 3], [24, 8, 3]], [62, 60], { ease: "l", whip: true });
  cam(DROP + 0.45, [[DROPX + 4.5, 1.1, DROPZ + 4.2], [DROPX + 4.0, 1.1, DROPZ + 3.8]], [[DROPX + 1, 0.6, DROPZ], [DROPX + 1.5, 0.5, DROPZ]], [54, 52]);
  // s7
  cam(s("s7") + 0.02, [[0, 2.4, 7.4], [0, 2.2, 6.4]], [[-0.4, 1.2, -4], [-0.4, 1.3, -4]], [60, 58], { whip: true });
  // s8
  cam(s("s8") + 0.02, [[-2, 1.2, 15], [-1.5, 1.3, 16]], [[TX, 8, 0], [TX, 9.5, 0]], [66, 66]);
  cam(c("s8.tung") - 0.05, [[2, 2.0, 36], [2, 2.4, 39]], [[3, 10, 0], [3, 11, 0]], [66, 66], { blend: 0.5 });
  // s9
  cam(s("s9") + 0.02, [[-24, 1.2, 20], [-23, 1.2, 19]], [[TX + 1, 9, 0], [TX + 2, 10, 0]], [62, 62]);
  cam(c("s9.shoots") + 0.15, [[-20, 1.0, 22], [-20, 1.0, 22], [-19, 1.1, 21]], [[TX + 4, 8, 0], [20, 40, -20], [MOONSKY[0], MOONSKY[1], MOONSKY[2]]], [62, 62], { ease: "s", blur: 0.4 });
  cam(MOONFALL - 0.05, [[34, 3, 22], [33, 3.2, 21]], [[55, 6, 0], [55, 4, 0]], [58, 58], { whip: true });
  // s10
  cam(s("s10") + 0.02, [[-18, 2.6, -3.6], [-18, 2.6, -5.0]], [[-18, 2.6, -12], [-18, 2.6, -12]], [50, 50]);
  cam(CEL + 0.02, [[1.6, 1.8, 9.5], [1.2, 1.7, 8.3]], [[0.4, 1.4, 0], [0.4, 1.4, 0]], [58, 56]);
  cam(WALK + 0.02, [[2.0, 1.75, 14.5], [2.0, 1.75, 14.0]], [[2.8, 1.45, 8.0], [2.2, 1.45, 10.0]], [50, 50]);
  add({ t0: LOOPJ, blend: 0.12, ...HOOKCAM });
  sh.forEach((x, i) => { x.t1 = x.t1 ?? (sh[i + 1] ? sh[i + 1].t0 : END); });
  sh[sh.length - 1].t1 = END;

  // ---------------- overlays ----------------
  const chip = (id, t0, t1, kk, v, cls = "", x = 60, y = 420) => ({ id, t0, t1, from: "right", cls: "chip " + cls, style: `left:${x}px;top:${y}px`,
    html: `<div class="ck">${kk}</div><div class="cv">${v}</div>` });
  const BIGT = (id, t0, t1, html, cls = "", y = 330) => ({ id, t0, t1, cls: "bigtext " + cls, style: `left:40px;top:${y}px`, html, slam: true });
  const HOOKTXT = "11 TUNG TUNG SAHURS<br><b>vs</b><br>11 BARCOLAS";
  const overlays = [
    { id: "hud", t0: -1, t1: END + 1, cls: "hud", html: `<span class="t">TUNG</span><span class="sc"><b id="hs1">0</b>–<b id="hs2">0</b></span><span class="t">BAR</span><span class="mn" id="mn">00:00</span>` },
    { id: "simtag", t0: -1, t1: END + 1, cls: "simtag", html: "SIMULATED" },
    { ...BIGT("big", -1, s("s2") - 0.05, HOOKTXT), slam: false },
    chip("c-tac", c("s2.every"), WING - 0.05, "BARCOLA FC · TACTIC", "0-0-11"),
    chip("c-wing", WING + 0.1, s("s3") - 0.05, "POSITIONS", "11 × LEFT WINGER", "sim"),
    BIGT("b-tung", HIT, HIT + 0.9, "<b>TUNG!</b>", "", 300),
    chip("c-orbit", HIT + 1.0, s("s4") - 0.05, "BALL STATUS", "IN ORBIT 🛰️", "sim", 60, 1450),
    BIGT("b-23", s("s4") + 0.02, c("s4.ball"), "<b>23 MIN</b><br>LATER", "clock", 300),
    chip("c-pass", c("s4.pass"), s("s5") - 0.05, "BARCOLA → BARCOLA", `PASSES: <span id="pc">0</span>`, "sim"),
    chip("c-poss", c("s4.who"), s("s5") - 0.05, "POSSESSION 100%", "SHOTS: 0", "dark", 60, 560),
    BIGT("b-aura", c("s5.tree") - 0.05, s("s6") - 0.05, "<b>+1000</b><br>AURA", "", 300),
    chip("c-balls", DROP + 0.7, s("s7") - 0.05, "BALLS IN PLAY", "2", "sim"),
    BIGT("b-67", c("s7.six"), s("s8") - 0.05, "6 <b>–</b> 7", "huge", 280),
    BIGT("b-boss", c("s8.forest"), s("s9") - 0.05, "<b>BOSS</b><br>FIGHT", "", 300),
    BIGT("b-8959", s("s9") + 0.02, c("s9.shoots") + 0.2, "<b>89:59</b>", "clock", 300),
    BIGT("b-goal", MOONIN + 0.05, s("s10") - 0.05, "GOAL<b>?</b>", "", 300),
    chip("c-ft", c("s10.any") - 0.1, LOOPJ, "FULL TIME · TUNG 6–7 BARCOLA", "WINNER: TUNG 🤷", "sim"),
    chip("c-bar", c("s10.seven") - 0.1, LOOPJ, "BARCOLA", "7 GOALS · 0 WINS", "red", 60, 560),
    { ...BIGT("big-end", END - 0.3, END + 1, HOOKTXT), slam: false },
    { id: "wflash", t0: -1, t1: END + 1, cls: "wflash", html: "" },
  ];
  const bubbles = [
    { who: "REF", t0: c("s3.legal"), t1: c("s3.not") - 0.05, text: "📖 hmm…", cls: "small" },
    { who: "REF", t0: c("s3.not"), t1: s("s4") - 0.05, text: "NOT IN HERE 🤷", cls: "small" },
    { who: "B1", t0: LAND + 0.1, t1: c("s4.pass") - 0.1, text: "😵", cls: "big" },
    { who: "B1", t0: BONK + 0.15, t1: s("s6") - 0.05, text: "-1000 AURA", cls: "small" },
    { who: "B1", t0: WALK + 0.2, t1: c("s10.seven") - 0.15, text: "😐", cls: "big" },
  ];
  const bursts = [
    { who: "B1", t: PILE + 0.02, text: "BONK" },
    { who: "T1", t: HIT, text: "TUNG" },
  ];
  // white flashes when things merge / explode
  const FL = [GIANT_IN, TREE_IN, MOONHIT, MOONIN];
  const flashA = (t) => { let a = 0; for (const f of FL) if (t >= f - 0.08 && t < f + 0.35) a = Math.max(a, t < f ? (t - f + 0.08) / 0.08 : 1 - (t - f) / 0.35); return clamp(a, 0, 1) * 0.85; };
  // match clock [t, seconds]
  const CK = [[0, 0], [s("s2"), 1], [s("s3"), 4 * 60 + 40], [c("s4.twenty") - 0.01, 5 * 60 + 30], [c("s4.twenty"), 23 * 60], [s("s5"), 31 * 60], [s("s6"), 38 * 60], [s("s7") - 0.01, 44 * 60 + 50],
    [s("s8"), 46 * 60], [s("s9") - 0.01, 61 * 60], [s("s9"), 89 * 60 + 59], [s("s10") - 0.01, 89 * 60 + 59]];
  const clockAt = (t) => { if (t >= s("s7") && t < s("s8")) return "HT"; if (t >= s("s10") && t < LOOPJ) return "FT";
    if (t >= LOOPJ) return "00:00";
    let v = 0; for (let i = 0; i < CK.length - 1; i++) if (t >= CK[i][0] && t < CK[i + 1][0]) v = lerp(CK[i][1], CK[i + 1][1], (t - CK[i][0]) / (CK[i + 1][0] - CK[i][0]));
    if (t >= CK[CK.length - 1][0]) v = CK[CK.length - 1][1];
    const m = Math.floor(v / 60), sc = Math.floor(v % 60); return `${String(m).padStart(2, "0")}:${String(sc).padStart(2, "0")}`; };

  return {
    buildWorld: (THREE, scene) => { const st = buildStadium(THREE, scene, { crowd: [0xc8102e, 0xc8102e, 0xa8743f, 0x8a5a2b, 0xf4f4f2, 0xc8102e, 0xa8743f, 0xffd23f] }); buildProps(THREE, scene); return st; },
    foreground: false, actors: A, ball, shots: sh, overlays, bubbles, bursts, preRender,
    grade: "contrast(1.08) saturate(1.2) brightness(1.06)",
    nets: { right: [MOONIN], left: [] }, shake: [PILE, HIT, BONK, GIANT_IN, TREE_IN, MOONHIT, MOONIN],
    crowd: (t) => (t >= MOONIN && t < s("s10") ? 0.7 : t >= CEL && t < LOOPJ ? 0.5 : t < 1.5 ? 0.4 : 0.18),
    flashes: (t) => (t >= MOONIN && t < s("s10") ? 0.6 : 0.08),
    speedlines: (t) => Math.max(0.45 * (1 - sstep(0.5, 0.9, t)), 0.45 * sstep(END - 0.3, END - 0.15, t), t >= HIT && t < HIT + 0.8 ? 0.5 : 0, t >= c("s9.shoots") && t < MOONHIT ? 0.45 : 0),
    custom: (t, { el }) => {
      el("hs1").textContent = t >= c("s7.six") && t < LOOPJ ? "6" : "0";
      el("hs2").textContent = t >= c("s7.seven") && t < LOOPJ ? "7" : "0";
      el("mn").textContent = clockAt(t);
      const pc = el("pc"); if (pc) pc.textContent = String(Math.round(clamp((t - PASS0) / (s("s5") - 0.2 - PASS0), 0, 1) * 47));
      el("wflash").style.opacity = String(flashA(t));
    },
  };
}
