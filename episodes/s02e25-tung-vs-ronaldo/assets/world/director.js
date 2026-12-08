// S2E25 "11 Tung Tung Tung Sahurs vs 11 Ronaldos" - absurd 11v11 meme match, series "Tung Tung is undefeated", 3D mannequin look.
// Everything is SIMULATED nonsense: Tungs (our own wooden-log figure with a bat) vs eleven identical Ronaldos ("RONALDO 7").
// Beats: hook (mid-SIUUU vs bats) -> 11 free-kick stances around one ball -> bat shot from his own half 1-0 ->
// dive, all 11 take the penalty at once -> 1-1, eleven SIUUUs collapse the stand -> half-time soda, eleven "agua" ->
// Tung knocks on their goalpost, the goal runs away -> the Tungs stack into a real wall -> shootout 11/11, they SIU into the sky ->
// no players left, Tung wins, still undefeated -> loop.
// The Ronaldos defend the LEFT goal (x = -52.5) and attack +x (the Tung goal at x = +52.5).
import { path, sstep, clamp, lerp } from "./engine.js";
import { buildStadium } from "./stadium3d.js";

export default function plot(T) {
  const c = (k) => { if (!(k in T.cue)) throw new Error("cue " + k); return T.cue[k]; };
  const s = (k) => T.start[k];
  const END = T.duration, LOOPJ = END - 0.12, PI = Math.PI;

  const RON = { pro: true, shirt: 0xc4122f, sleeve: 0xc4122f, shorts: 0x0b6e4f, socks: 0xc4122f, skin: 0xc68863, hair: 0x1a120c, hairStyle: "quiff", brow: 0x1a120c, name: "RONALDO", num: 7, height: 1.87, build: 1.05 };
  const TUNG = { kind: "tung", skin: 0xa8743f, socks: 0xa8743f, sleeve: 0xa8743f, boots: 0x6e4423, hold: "bat", height: 1.9 };
  const A = {}, W = {};
  const P = (n, mesh, extra = {}) => { W[n] = []; A[n] = { mesh, path: W[n], ev: [], stride: 1.8, ...extra }; };
  const RS = [], TS = [];
  for (let i = 1; i <= 11; i++) { P("R" + i, RON, { seed: i * 1.3 }); RS.push("R" + i); }
  for (let i = 1; i <= 11; i++) { P("T" + i, TUNG, { stride: 0.95, seed: i * 0.7 }); TS.push("T" + i); }
  P("REF", { pro: true, shirt: 0xffd23f, sleeve: 0xffd23f, shorts: 0x14141f, socks: 0x14141f, skin: 0xf1c9a5, hairStyle: "bald", brow: 0x3a2a1a });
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
  // SIUUU: run-up jump, half turn in the air, land back to camera with the arms swung wide-down. Undo the half turn at t1.
  const siu = (n, t0, t1, h = 1.1) => ev(n, ["leap", t0, 0.7, h], ["turn", t0, 0.45, PI], ["wide", t0 - 0.1, 0.6], ["wide", t0 + 0.55, 1.6, 28], ["turn", t1, 0.01, -PI]);

  // ---------- s1 hook: frame 0 = the Ronaldos mid-SIUUU, the Tungs with their bats up ----------
  const HK = {};
  TS.forEach((n, i) => { HK[n] = i === 0 ? [-0.85, 8.6] : [-3.2 - (i % 4) * 1.6, -3 + ((i * 3) % 9) * 0.8]; });
  RS.forEach((n, i) => { HK[n] = i === 0 ? [0.95, 8.0] : [3.4 + (i % 4) * 1.5, -3 + ((i * 5) % 9) * 0.8]; });
  const H_RON = c("s1.ron") - s("s1"), H_UND = c("s1.und") - s("s1");
  const hook = (t0) => {
    names.forEach((n) => { const p = HK[n] || OFF(n); at(n, t0, p[0], p[1], t0 > 0 ? "j" : undefined); });
    TS.forEach((n, i) => { const p = HK[n]; at(n, t0 + 4.8, p[0] + (i ? 1.0 : 0.3), p[1]); ev(n, ["armR", t0 - 0.1, 5.2, 170]); if (i) ev(n, ["jump", t0 + H_UND + 0.05 * i, 1.0]); });
    ev("T1", ["jump", t0 + H_UND, 1.2]);
    RS.forEach((n, i) => { const p = HK[n]; at(n, t0 + 4.8, p[0] - (i ? 1.0 : 0.3), p[1]);
      ev(n, ["leap", t0 - 0.32 - (i % 3) * 0.03, 0.75, 1.0], ["wide", t0 - 0.4, 1.0, 40]);
      ev(n, ["leap", t0 + H_RON + 0.1 + (i % 4) * 0.02, 0.7, 1.0], ["turn", t0 + H_RON + 0.1, 0.5, PI * 2], ["wide", t0 + H_RON, 1.4, 30]); });
  };
  hook(0);
  TS.forEach((n) => faceP(n, -1, s("s2") - 0.1, 3, 11)); RS.forEach((n) => faceP(n, -1, s("s2") - 0.1, -3, 11));

  // ---------- s2 kick-off: all eleven stand over the same ball in the free-kick stance ----------
  const RA = (i) => 0.62 + (i / 10) * (PI * 2 - 1.24), RING = (i, r = 2.3) => [Math.cos(RA(i)) * r, Math.sin(RA(i)) * r];
  const TSP = (k) => [9 + (k % 3) * 1.8, -6 + k * 1.2];
  const FK = c("s2.fk") + 0.1;
  jumpAll(s("s2") - 0.05, (n) => { const i = RS.indexOf(n); if (i >= 0) return RING(i, 10); const k = TS.indexOf(n); if (k >= 0) return TSP(k); return null; });
  RS.forEach((n, i) => { at(n, c("s2.all"), ...RING(i, 10)); at(n, FK, ...RING(i), "o"); faceP(n, s("s2") - 0.1, s("s3") + 0.6, 0, 0);
    ev(n, ["stance", FK + 0.05, s("s4") - FK]); });
  TS.forEach((n) => faceP(n, s("s2") - 0.1, s("s4"), 0, 0));

  // ---------- s3 Tung Tung bats it in from his own half: 1-0 ----------
  const HIT = c("s3.bat") + 0.05, SW = HIT - 0.45, GOAL1 = c("s3.one") + 0.05;
  jumpAll(s("s3") - 0.05, (n) => { const i = RS.indexOf(n); if (i >= 0) return RING(i); if (n === "T1") return [7, 0.6]; const k = TS.indexOf(n); if (k >= 0) return TSP(k); return null; });
  at("T1", SW - 0.08, 0.62, 0.0); faceP("T1", s("s3") - 0.1, s("s4"), -3, 0);
  ev("T1", ["swing", SW, 0.75]);
  TS.slice(1).forEach((n, i) => ev(n, ["jump", GOAL1 + i * 0.03, 1.2], ["armR", GOAL1, 1.2, 170]));

  // ---------- s4 the dive; all eleven take the penalty at once ----------
  const SPOT = [41.5, 0], DIVE = c("s4.ron") + 0.45, PEN = c("s4.pen"), RUN0 = c("s4.all") - 0.05, PILE = c("s4.once") + 0.3;
  const ARC = (i) => { const a = -1.15 + (i / 10) * 2.3; return [SPOT[0] - Math.cos(a) * 7.5, Math.sin(a) * 7.5]; };
  jumpAll(s("s4") - 0.05, (n) => ({ R1: [30.5, -5.6], T2: [39.2, -5.4], REF: [33.2, -10.5], T3: [52.0, 0], R2: [28, -1], R3: [27, -9] }[n]));
  at("R1", DIVE, 37.0, -5.6); faceP("R1", s("s4") - 0.1, RUN0, 45, -5.6); ev("R1", ["dive", DIVE, 0, 1], ["arms", DIVE + 0.3, 0.9, 150]);
  faceP("T2", s("s4") - 0.1, RUN0, 35, -5.6); ev("T2", ["armsUp", DIVE + 0.15, 1.0]);
  faceP("REF", s("s4") - 0.1, RUN0, 41.5, 0); ev("REF", ["armR", PEN - 0.05, RUN0 - PEN, 95]);
  jumpAll(RUN0, (n) => { const i = RS.indexOf(n); if (i >= 0) return ARC(i); if (n === "T3") return [52.2, 0]; return null; });
  RS.forEach((n, i) => { const p = ARC(i); at(n, PILE - 0.05, SPOT[0] - 0.7 + Math.cos(i * 2.4) * 0.35, Math.sin(i * 2.4) * 0.45, "i");
    faceP(n, RUN0 - 0.1, s("s5"), 52, 0); ev(n, ["fall", PILE + 0.02 * (i % 3), 0, i % 2 ? 1 : -1], ["up", s("s5") + 1.0]); });
  faceP("T3", RUN0 - 0.1, s("s5"), 30, 0);

  // ---------- s5 one rolls in; eleven SIUUUs; the stand collapses ----------
  const ROLLIN = c("s5.goes") + 0.5, SIU5 = c("s5.eleven") + 0.08, STAND = c("s5.stand") + 0.15;
  const ROWS = (i, x0, k = 1) => { const r = i < 4 ? 0 : i < 8 ? 1 : 2, j = i < 4 ? i : i < 8 ? i - 4 : i - 8, nr = r === 2 ? 3 : 4;
    return [x0 + r * 1.5 * k, (j - (nr - 1) / 2) * 1.45 + (r === 1 ? 0.35 : 0)]; };
  jumpAll(c("s5.eleven") - 0.08, (n) => { const i = RS.indexOf(n); if (i >= 0) return ROWS(i, 42.5); if (n === "T3") return [52.2, 0.4]; return null; });
  RS.forEach((n, i) => { faceP(n, c("s5.eleven") - 0.1, s("s6"), 20, 0); siu(n, SIU5 + (i % 3) * 0.02, s("s6") - 0.06); });
  ev("T3", ["dizzy", s("s5"), c("s5.eleven") - s("s5")]);
  faceP("T3", c("s5.eleven") - 0.1, s("s6"), 60, 0);

  // ---------- s6 half-time: a soda each, eleven times "agua" ----------
  const TBZ = -10, RX = (i) => -7.5 + i * 1.5, SODA = c("s6.soda") + 0.15, AG0 = c("s6.eleven") - 0.05, AGD = (c("s6.agua") - AG0 - 0.1) / 11, AGUA = c("s6.agua");
  const PUSH = (i) => AG0 + i * AGD;
  jumpAll(s("s6") - 0.05, (n) => { const i = RS.indexOf(n); if (i >= 0) return [RX(i), TBZ - 0.45]; if (n === "T1") return [-11, TBZ + 1.4]; return null; });
  RS.forEach((n, i) => { faceP(n, s("s6") - 0.1, s("s7"), RX(i), 20); ev(n, ["armR", PUSH(i), 0.3, 80], ["armR", AGUA + 0.05, s("s7") - AGUA, 165]); });
  at("T1", SODA - 0.3, -11, TBZ + 1.4); at("T1", AG0 - 0.1, 9.5, TBZ + 1.4, "l"); A.T1.stride = 0.95;
  faceDir("T1", s("s6") - 0.1, s("s7"), () => [20, TBZ + 1.4]);

  // ---------- s7 Tung knocks on their goalpost, the goal runs away ----------
  const PX = -52.5, PZ = 3.66, KN = [c("s7.k1"), c("s7.k2"), c("s7.k3")], GRUN = c("s7.runs") + 0.1;
  jumpAll(s("s7") - 0.05, (n) => ({ T1: [-46, 7.5], R11: [-52.0, 0.2], R2: [-44, -3], R3: [-41, 2] }[n]));
  at("T1", KN[0] - 0.5, PX + 0.62, PZ + 0.62); faceP("T1", s("s7") - 0.1, s("s8"), PX, PZ);
  KN.forEach((k) => ev("T1", ["swing", k - 0.3, 0.42]));
  const goalAt = (t) => { if (t < GRUN || t >= s("s10")) return [0, 0, 0]; const g = t - GRUN; const z = -(g * 7 + g * g * 2);
    return [Math.sin(g * 5) * 0.25, Math.abs(Math.sin(g * 11)) * 0.35, z]; };
  faceP("R11", s("s7") - 0.1, s("s8"), -40, 0);
  at("R11", GRUN + 0.25, -52.0, 0.2); at("R11", s("s8") - 0.05, -52.0, -18, "l"); faceDir("R11", GRUN + 0.25, s("s8"), () => [-52.0, -40]);
  ev("R11", ["armsUp", GRUN, 0.4], ["arms", GRUN + 0.3, s("s8") - GRUN, 150]);
  faceP("R2", s("s7") - 0.1, s("s8"), PX, PZ); faceP("R3", s("s7") - 0.1, s("s8"), PX, PZ);
  ev("R2", ["six7", KN[1], s("s8") - KN[1]]);

  // ---------- s8 the Tungs build a wall. A real one (a woodpile) ----------
  const WX = 40.5, WROW = [0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 3], WJ = [0, 1, 2, 3, 0, 1, 2, 0, 1, 0, 1], WN = [4, 3, 2, 2];
  const WALL = (k) => { const r = WROW[k]; return { x: WX, z: (WJ[k] - (WN[r] - 1) / 2) * 0.8, y: r * 0.74, r }; };
  const DROP0 = c("s8.tungs") + 0.05, DROPD = (c("s8.wall") + 0.25 - DROP0) / 11, KICK8 = c("s8.real") - 0.08, WHIT = c("s8.real") + 0.18, BACK = WHIT + 0.38;
  jumpAll(s("s8") - 0.05, (n) => { const k = TS.indexOf(n); if (k >= 0) { const w = WALL(k); return [w.x, w.z]; }
    return { R1: [28.6, -0.5], R2: [24, 4], R3: [22, -5] }[n]; });
  TS.forEach((n, k) => { const w = WALL(k), td = DROP0 + k * DROPD;
    faceP(n, s("s8") - 0.1, s("s9"), 100, w.z); ev(n, ["lie", s("s8") - 0.4, s("s9") - s("s8") + 0.3, -1]);
    ySet(n, (t) => (t >= s("s8") - 0.06 && t < s("s9") ? 0.3 + w.y + 7 * (1 - sstep(td, td + 0.22, t)) : 0)); });
  faceP("R1", s("s8") - 0.1, s("s9"), 45, 0); ev("R1", ["stance", s("s8"), KICK8 - s("s8") - 0.2], ["kick", KICK8 - 0.25, 0.5], ["fall", BACK + 0.02, 0, -1], ["up", s("s9") + 0.5]);

  // ---------- s9 penalty shootout 11/11, then a SIUUU so high they never come down ----------
  const LINE = (i) => [40.8, (i - 5) * 0.78], SH0 = c("s9.every") - 0.05, SHD = (c("s9.then") - 0.2 - SH0) / 11;
  const SIU9 = c("s9.then") + 0.25, RISE = c("s9.high") - 0.25;
  jumpAll(s("s9") - 0.05, (n) => { const i = RS.indexOf(n); if (i >= 0) return LINE(i); if (n === "T1") return [52.1, 0]; return null; });
  RS.forEach((n, i) => { faceP(n, s("s9") - 0.1, c("s9.then") - 0.06, 60, LINE(i)[1] * 0.4); ev(n, ["kick", SH0 + i * SHD - 0.2, 0.4]); });
  faceP("T1", s("s9") - 0.1, s("s10"), 30, 0); ev("T1", ["dizzy", SH0 + 0.2, c("s9.then") - SH0]);
  jumpAll(c("s9.then") - 0.06, (n) => { const i = RS.indexOf(n); if (i >= 0) return ROWS(i, 42.5); return null; });
  RS.forEach((n, i) => { faceP(n, c("s9.then") - 0.1, s("s10"), 20, 0); siu(n, SIU9 + (i % 3) * 0.03, s("s10"), 1.2);
    ev(n, ["wide", SIU9 + 0.7, s("s10") - SIU9, 92]);
    ySet(n, (t) => (t >= RISE && t < s("s10") ? 0.9 * sstep(RISE - 0.3, RISE, t) + 22 * Math.pow(t - RISE, 2) * (1 + (i % 4) * 0.08) : 0)); });

  // ---------- s10 no players left, Tung Tung wins ----------
  const CEL = c("s10.tt") - 0.05;
  jumpAll(s("s10") - 0.05, (n) => { const k = TS.indexOf(n); if (k >= 0) { const a = k * 0.57; return [6 + Math.cos(a) * 2.6 + (k % 2) * 1.2, Math.sin(a) * 2.6]; } return null; });
  TS.forEach((n, i) => { faceP(n, s("s10") - 0.1, CEL, 6 + Math.cos(i) * 8, -6); faceP(n, CEL - 0.1, LOOPJ, 2, 14);
    ev(n, ["armR", CEL, LOOPJ - CEL, 170], ["jump", CEL + i * 0.04, LOOPJ - CEL - 0.2]); });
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
  const NET1 = [-53.7, 1.1, 0.7], WP = [WX - 0.55, 1.0, 0.15];
  const ball = [
    { t0: 0, k: "rest", p: NONE },
    { t0: s("s2") - 0.05, k: "rest", p: [0, 0.12, 0] },
    { t0: HIT, t1: GOAL1, k: "fly", a: [0, 0.12, 0], b: NET1, h: 14 },
    { t0: GOAL1, t1: GOAL1 + 0.5, k: "fly", a: NET1, b: [-54.1, 0.12, 0.9], h: 0.3 },
    { t0: GOAL1 + 0.5, k: "rest", p: [-54.1, 0.12, 0.9] },
    { t0: s("s4") - 0.05, k: "at", who: "R1", dx: 0.55, dz: 0.05 },
    { t0: DIVE + 0.1, t1: DIVE + 0.9, k: "fly", a: [37.6, 0.12, -5.55], b: [40.5, 0.12, -6.2], h: 0.2 },
    { t0: DIVE + 0.9, k: "rest", p: [40.5, 0.12, -6.2] },
    { t0: RUN0, k: "rest", p: [SPOT[0], 0.12, SPOT[1]] },
    { t0: s("s5") - 0.05, t1: ROLLIN, k: "fly", a: [SPOT[0] + 0.3, 0.12, 0.1], b: [53.2, 0.12, 0.5], h: 0 },
    { t0: ROLLIN, k: "rest", p: [53.2, 0.12, 0.5] },
    { t0: c("s5.eleven") - 0.08, k: "rest", p: NONE },
    { t0: s("s8") - 0.05, k: "rest", p: [29.2, 0.12, -0.4] },
    { t0: KICK8, t1: WHIT, k: "fly", a: [29.2, 0.12, -0.4], b: WP, h: 0.6 },
    { t0: WHIT, t1: BACK, k: "fly", a: WP, b: [29.0, 1.72, -0.45], h: 0.5 },
    { t0: BACK, t1: BACK + 0.8, k: "fly", a: [29.0, 1.72, -0.45], b: [25.5, 0.12, 1.8], h: 1.2 },
    { t0: BACK + 0.8, k: "rest", p: [25.5, 0.12, 1.8] },
    { t0: s("s9") - 0.05, k: "rest", p: NONE },
  ];
  ball.sort((a, b) => a.t0 - b.t0);
  const seg = (t) => { let g = ball[0]; for (const b of ball) if (t >= b.t0) g = b; return g; };
  function ballAt(t) { const g = seg(t); if (g.k === "rest") return g.p; if (g.k === "fly") { const f = clamp((t - g.t0) / (g.t1 - g.t0), 0, 1);
      return [lerp(g.a[0], g.b[0], f), lerp(g.a[1], g.b[1], f) + (g.h || 0) * 4 * f * (1 - f), lerp(g.a[2], g.b[2], f)]; }
    const p = path(A[g.who].path)(t); return [p.x, 0, p.z]; }

  // ---------------- props ----------------
  const PR = {}; let ST = null;
  const SB = (i) => [RX(i), 0.92, TBZ + 0.55];          // soda / water spot on the press table
  const sodaAt = (i, t) => { const p = SB(i), t0 = PUSH(i) + 0.1; if (t < t0) return [p[0], p[1], p[2], 0];
    const g = t - t0; return [p[0] + g * 5 * (i % 2 ? 1 : -1) * 0.4, p[1] + g * 5 - 9 * g * g, p[2] + g * 6, g * 12]; };
  const PB = (i) => [LINE(i)[0] + 0.5, 0.12, LINE(i)[1] + 0.05], PG = (i) => [53.4, 0.5 + ((i * 7) % 5) * 0.35, -3.1 + ((i * 5) % 11) * 0.6];
  const pballAt = (i, t) => { const t0 = SH0 + i * SHD, a = PB(i), b = PG(i); if (t < t0) return a; const f = clamp((t - t0) / 0.32, 0, 1);
    if (f < 1) return [lerp(a[0], b[0], f), lerp(a[1], b[1], f) + 0.6 * 4 * f * (1 - f), lerp(a[2], b[2], f)]; const g = t - t0 - 0.32; return [b[0] + 0.4, Math.max(0.12, b[1] - g * 4), b[2]]; };

  function buildProps(THREE, scene) {
    const L = (col, extra = {}) => new THREE.MeshLambertMaterial({ color: col, ...extra });
    const sph = (r, col, seg = 16) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * 0.75)), L(col));
    const box = (w, h, d, col) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), L(col));
    const cyl = (r1, r2, h, col, seg = 14) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), L(col));
    // press table (half-time)
    const tb = new THREE.Group(); scene.add(tb); PR.table = tb;
    const top = box(17.5, 0.08, 1.2, 0xf2f2ee); top.position.set(0, 0.86, TBZ + 0.6); tb.add(top);
    const cloth = box(17.5, 0.8, 0.04, 0x14141f); cloth.position.set(0, 0.45, TBZ + 1.19); tb.add(cloth);
    const strip = box(17.5, 0.12, 0.05, 0xc4122f); strip.position.set(0, 0.7, TBZ + 1.2); tb.add(strip);
    // generic sodas (no brand) + water bottles
    const soda = () => { const g = new THREE.Group(); const b = cyl(0.055, 0.06, 0.24, 0x3a1608); b.position.y = 0.12; g.add(b);
      const lab = cyl(0.062, 0.062, 0.07, 0xd81f26); lab.position.y = 0.12; g.add(lab); const nk = cyl(0.022, 0.05, 0.08, 0x3a1608); nk.position.y = 0.28; g.add(nk);
      const cap = cyl(0.025, 0.025, 0.02, 0xd81f26); cap.position.y = 0.33; g.add(cap); scene.add(g); return g; };
    const water = () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 14), L(0x9fd3ff, { transparent: true, opacity: 0.75 })); b.position.y = 0.13; g.add(b);
      const cap = cyl(0.03, 0.03, 0.04, 0x2a6bd6); cap.position.y = 0.29; g.add(cap); const lab = cyl(0.058, 0.058, 0.07, 0xffffff); lab.position.y = 0.12; g.add(lab); scene.add(g); return g; };
    PR.sodas = RS.map(() => soda()); PR.waters = RS.map(() => water());
    // little sneakers under the running goal
    PR.feet = [];
    if (ST && ST.goals && ST.goals.left) for (const [x, z] of [[PX, PZ], [PX, -PZ], [PX - 1.9, PZ], [PX - 1.9, -PZ]]) {
      const f = new THREE.Group(); f.position.set(x, 0, z); ST.goals.left.add(f);
      const sh = box(0.2, 0.13, 0.34, 0xffffff); sh.position.set(0, 0.07, -0.05); f.add(sh); const sw = box(0.21, 0.05, 0.18, 0xc4122f); sw.position.set(0, 0.09, -0.05); f.add(sw);
      PR.feet.push(f); }
    // shootout balls
    const fb = (r) => { const g = new THREE.Group(); g.add(sph(r, 0xf6f6f2, 18)); for (let k = 0; k < 12; k++) { const a = k * 2.4, b = Math.acos(1 - 2 * ((k + 0.5) / 12));
        const p = sph(r * 0.3, 0x14141f, 8); p.scale.set(1, 1, 0.35); p.position.set(Math.sin(b) * Math.cos(a) * r * 0.93, Math.cos(b) * r * 0.93, Math.sin(b) * Math.sin(a) * r * 0.93); p.lookAt(0, 0, 0); g.add(p); } scene.add(g); return g; };
    PR.pballs = RS.map(() => fb(0.12));
    // crack + dust when the stand sinks
    PR.dust = []; for (let k = 0; k < 14; k++) { const d = sph(2.2 + (k % 3), 0xb9ad98, 10); d.material.transparent = true; scene.add(d); PR.dust.push(d); }
  }
  const showIf = (o, v) => { if (o) o.visible = v; };
  function preRender(t) {
    // stand collapse (right end stand, behind the Tung goal)
    if (ST && ST.standDY) { const f = t >= STAND && t < s("s9") ? sstep(STAND, STAND + 1.0, t) : 0; ST.standDY[3] = -26 * f * f; }
    PR.dust.forEach((d, k) => { const on = t >= STAND && t < s("s6"); d.visible = on; if (!on) return; const g = t - STAND;
      d.position.set(60 + (k % 3) * 3, 1 + g * (2 + (k % 4)), -24 + k * 3.6); d.scale.setScalar(0.6 + g * 1.1); d.material.opacity = clamp(0.85 - g * 0.3, 0, 1); });
    // press table + bottles
    const htOn = t >= s("s6") - 0.05 && t < s("s7"); showIf(PR.table, htOn);
    PR.sodas.forEach((b, i) => { const t0 = SODA + i * 0.05, on = htOn && t >= t0; b.visible = on; if (!on) return;
      const p = sodaAt(i, t), k = sstep(t0, t0 + 0.15, t); b.position.set(p[0], p[1], p[2]); b.rotation.set(p[3], 0, p[3] * 0.4); b.scale.setScalar(Math.max(0.01, k)); });
    PR.waters.forEach((b, i) => { const on = htOn && t >= AGUA + 0.05; b.visible = on; if (!on) return;
      const r = path(W[RS[i]])(t); b.position.set(r.x + 0.3, 2.02, r.z + 0.08); b.rotation.set(0, 0, -0.15); });
    // the running goal
    if (ST && ST.goals && ST.goals.left) { const g = goalAt(t); ST.goals.left.position.set(g[0], g[1], g[2]); }
    PR.feet.forEach((f, k) => { const on = t >= KN[0] - 0.4 && t < s("s9"); f.visible = on; if (!on) return; const g = Math.max(0, t - GRUN);
      f.position.y = g > 0 ? Math.max(0, Math.sin(g * 22 + k * PI)) * 0.25 : 0; f.rotation.x = g > 0 ? Math.sin(g * 22 + k * PI) * 0.5 : 0; });
    // shootout balls
    PR.pballs.forEach((b, i) => { const on = t >= s("s9") - 0.05 && t < c("s9.then") - 0.06; b.visible = on; if (!on) return; const p = pballAt(i, t); b.position.set(p[0], p[1], p[2]); b.rotation.set(t * 6, t * 3, 0); });
  }

  // ---------------- camera ----------------
  const sh = [], add = (o) => sh.push(o);
  const cam = (t0, Pp, Tt, fov, extra = {}) => add({ t0, k: "path", P: Pp, T: Tt, fov, blur: 0.8, ...extra });
  const HOOKCAM = { k: "path", P: [[0, 1.45, 14.8], [0, 1.4, 13.4]], T: [[0, 1.5, 5], [0, 1.45, 5]], fov: [60, 58], blur: 0.6 };
  add({ t0: 0, ...HOOKCAM });
  // s2
  cam(s("s2") + 0.02, [[7, 9, 11], [5.4, 6.2, 7.6]], [[0, 0.4, 0], [0, 0.5, 0]], [52, 54], { whip: true });
  cam(c("s2.nobody") - 0.05, [[3.2, 1.0, 1.4], [3.0, 1.05, 0.9]], [[-1.2, 1.2, -0.4], [-1.2, 1.25, -0.8]], [60, 58]);
  // s3
  cam(s("s3") + 0.02, [[5.6, 1.5, 1.7], [4.3, 1.3, 1.3]], [[0.4, 1.0, -0.2], [0.3, 0.9, -0.2]], [56, 54]);
  const bp = (f) => [lerp(0, NET1[0], f), lerp(0.12, NET1[1], f) + 14 * 4 * f * (1 - f), lerp(0, NET1[2], f)];
  const FH = (c("s3.half") - HIT) / (GOAL1 - HIT);
  cam(HIT + 0.08, [[4.3, 1.3, 1.3], [4.6, 1.5, 1.6]], [0, 1, 2, 3, 4].map((k) => bp((k / 4) * FH)), [58, 62], { ease: "l", blur: 0.5 });
  cam(c("s3.half") + 0.02, [[-45, 2.0, 6.5], [-47.5, 1.7, 5.0]], [[-46, 9, 0], [-53, 1.3, 0.5]], [56, 50], { whip: true });
  // s4
  cam(s("s4") + 0.02, [[31.5, 1.4, -0.5], [34.5, 1.4, -1.0]], [[36, 1.0, -5.6], [38, 0.9, -5.6]], [50, 48], { ease: "l" });
  cam(PEN - 0.03, [[33.2, 1.9, -6.6], [33.4, 1.85, -7.2]], [[33.2, 1.6, -10.5], [33.2, 1.6, -10.5]], [46, 44], { whip: true });
  cam(RUN0 + 0.02, [[30, 6.5, 6.5], [33, 4.6, 4.8]], [[42, 0.4, 0], [42, 0.4, 0]], [56, 54]);
  cam(c("s4.once") + 0.05, [[37.2, 2.0, 3.6], [37.6, 1.8, 3.2]], [[41, 0.6, 0], [41, 0.5, 0]], [54, 52], { whip: true });
  // s5
  cam(s("s5") + 0.02, [[45.5, 1.1, 5.0], [46.2, 1.0, 4.6]], [[49, 0.6, 0.3], [52, 0.6, 0.3]], [50, 48], { ease: "l" });
  cam(c("s5.eleven") - 0.04, [[36.0, 1.6, 0.6], [36.6, 1.7, 0.4]], [[45, 2.0, 0], [45, 2.3, 0]], [60, 60]);
  cam(STAND - 0.1, [[30, 2.4, 3.5], [28, 3.2, 4.5]], [[52, 4, 0], [55, 3, 0]], [62, 64], { blur: 0.5 });
  // s6
  cam(s("s6") + 0.02, [[0, 2.4, TBZ + 6.0], [0, 2.3, TBZ + 5.4]], [[0, 2.0, TBZ], [0, 2.0, TBZ]], [56, 54]);
  cam(AG0 - 0.02, [0, 1, 2, 3, 4, 5, 6].map((k) => [lerp(RX(0) - 0.8, RX(10) + 0.4, k / 6), 1.9, TBZ + 3.6]), [0, 1, 2, 3, 4, 5, 6].map((k) => [lerp(RX(0) - 0.4, RX(10) + 0.8, k / 6), 1.3, TBZ]), [50, 50], { ease: "l", whip: true, blur: 0.5 });
  cam(AGUA + 0.02, [[0, 2.2, TBZ + 6.5], [0, 2.1, TBZ + 5.8]], [[0, 2.2, TBZ], [0, 2.2, TBZ]], [58, 56]);
  // s7
  cam(s("s7") + 0.02, [[-43, 1.7, 9], [-45, 1.6, 8.5]], [[-52, 1.5, 2.5], [-52, 1.4, 3]], [54, 52]);
  cam(KN[0] - 0.35, [[-49.0, 1.5, 6.8], [-49.4, 1.5, 6.4]], [[-52.4, 1.35, 3.9], [-52.4, 1.35, 3.9]], [52, 50]);
  const GZ = (k) => goalAt(GRUN + (k / 8) * (s("s8") - GRUN))[2];
  cam(GRUN - 0.05, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => [-43, 2.4, GZ(k) + 6]), [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => [-53, 1.2, GZ(k)]), [56, 56], { ease: "l" });
  // s8
  cam(s("s8") + 0.02, [[34.0, 2.8, 7.0], [34.6, 2.5, 6.4]], [[39.6, 1.3, 0], [39.6, 1.1, 0]], [54, 52]);
  cam(WHIT - 0.06, [[31.5, 1.4, 3.2], [31.2, 1.4, 2.8]], [[29.0, 1.4, -0.4], [29.0, 1.2, -0.4]], [50, 48], { whip: true });
  // s9
  cam(s("s9") + 0.02, [[30.5, 2.6, 0.5], [32, 2.4, 0.4]], [[48, 0.9, 0], [49, 0.9, 0]], [56, 54]);
  cam(c("s9.then") - 0.04, [[32.0, 1.6, 0.6], [32.5, 1.6, 0.5]], [[45, 2.0, 0], [45, 2.2, 0]], [58, 58]);
  const RN = 10, RT = (k) => RISE + (k / RN) * (s("s10") - RISE);
  cam(RISE + 0.05, [...Array(RN + 1).keys()].map((k) => [30.5 - k * 0.15, 1.2, 1.2]), [...Array(RN + 1).keys()].map((k) => [44, 2.2 + Math.min(70, 22 * Math.pow(RT(k) - RISE, 2) * 1.1), 0]), [60, 64], { ease: "l", blur: 0.4 });
  // s10
  cam(s("s10") + 0.02, [[-6, 6, 24], [-4, 5, 22]], [[4, 0.5, 0], [5, 0.8, 0]], [56, 54]);
  cam(CEL + 0.02, [[7.6, 1.8, 9.5], [7.2, 1.7, 8.3]], [[6.4, 1.4, 0], [6.4, 1.4, 0]], [58, 56]);
  add({ t0: LOOPJ, blend: 0.12, ...HOOKCAM });
  sh.forEach((x, i) => { x.t1 = x.t1 ?? (sh[i + 1] ? sh[i + 1].t0 : END); });
  sh[sh.length - 1].t1 = END;

  // ---------------- overlays ----------------
  const chip = (id, t0, t1, kk, v, cls = "", x = 60, y = 420) => ({ id, t0, t1, from: "right", cls: "chip " + cls, style: `left:${x}px;top:${y}px`,
    html: `<div class="ck">${kk}</div><div class="cv">${v}</div>` });
  const BIGT = (id, t0, t1, html, cls = "", y = 330) => ({ id, t0, t1, cls: "bigtext " + cls, style: `left:40px;top:${y}px`, html, slam: true });
  const HOOKTXT = "11 TUNG TUNG SAHURS<br><b>vs</b><br>11 RONALDOS";
  const overlays = [
    { id: "hud", t0: -1, t1: END + 1, cls: "hud", html: `<span class="t">TUNG</span><span class="sc"><b id="hs1">0</b>–<b id="hs2">0</b></span><span class="t">RON</span><span class="mn" id="mn">00:00</span>` },
    { id: "simtag", t0: -1, t1: END + 1, cls: "simtag", html: "SIMULATED" },
    { ...BIGT("big", -1, s("s2") - 0.05, HOOKTXT), slam: false },
    chip("c-und", c("s1.und"), s("s2") - 0.05, "TUNG TUNG · RECORD", "UNDEFEATED 🏆", "sim", 60, 1450),
    chip("c-pass", c("s2.fk"), s("s3") - 0.05, "RONALDO FC · PASSES", "0", "sim"),
    chip("c-fk", c("s2.nobody"), s("s3") - 0.05, "FREE-KICK TAKERS", "11 / 11", "dark", 60, 560),
    BIGT("b-tung", HIT, HIT + 0.9, "<b>TUNG!</b>", "", 300),
    chip("c-dist", c("s3.half"), s("s4") - 0.05, "SHOT DISTANCE", "54 M · WITH A BAT", "sim"),
    chip("c-contact", PEN, s("s5") - 0.05, "CONTACT", "NONE", "red"),
    chip("c-takers", c("s4.all") + 0.1, s("s5") - 0.05, "PENALTY TAKERS", "11", "sim", 60, 560),
    BIGT("b-siu", SIU5 + 0.75, STAND - 0.05, "<b>SIUUU</b> ×11", "", 300),
    chip("c-stand", STAND + 0.4, s("s6") - 0.05, "SOUTH STAND", "COLLAPSED 💀", "red"),
    chip("c-soda", c("s6.eleven"), s("s7") - 0.05, "SODAS REJECTED", `<span id="sc">0</span> / 11`, "sim"),
    BIGT("b-agua", AGUA + 0.05, s("s7") - 0.05, "💧 <b>AGUA.</b>", "huge2", 300),
    BIGT("b-k1", KN[0], KN[1], "<b>TUNG.</b>", "", 300),
    BIGT("b-k2", KN[1], KN[2], "<b>TUNG. TUNG.</b>", "", 300),
    BIGT("b-k3", KN[2], GRUN - 0.05, "<b>TUNG. TUNG.<br>TUNG.</b>", "", 300),
    chip("c-goal", GRUN + 0.1, s("s8") - 0.05, "RONALDO FC · GOAL", "RUNNING AWAY 🏃", "sim"),
    chip("c-wall", c("s8.wall"), s("s9") - 0.05, "WALL", "100% WOOD 🪵", "sim"),
    BIGT("b-wall", WHIT + 0.02, s("s9") - 0.05, "<b>TUNG.</b>", "", 300),
    chip("c-sh", SH0 + 0.2, c("s9.then") - 0.06, "SHOOTOUT · RONALDO", `<span id="shc">0</span> / 11`, "sim"),
    BIGT("b-siu2", SIU9 + 0.65, RISE + 0.4, "<b>SIUUU</b>", "huge2", 300),
    chip("c-orbit", c("s9.never"), s("s10") - 0.05, "RONALDOS", "IN ORBIT 🛰️", "sim", 60, 1450),
    chip("c-ft", c("s10.tt") - 0.1, LOOPJ, "FULL TIME · TUNG 1–12 RON", "WINNER: TUNG 🤷", "sim"),
    chip("c-why", c("s10.no"), LOOPJ, "RONALDO FC", "0 PLAYERS LEFT", "red", 60, 560),
    BIGT("b-still", c("s10.still"), END - 0.3, "STILL<br><b>UNDEFEATED</b>", "", 760),
    chip("c-next", c("s10.still") + 0.6, LOOPJ, "NEXT OPPONENT", "WHO? 👇", "dark", 60, 1450),
    { ...BIGT("big-end", END - 0.3, END + 1, HOOKTXT), slam: false },
    { id: "wflash", t0: -1, t1: END + 1, cls: "wflash", html: "" },
  ];
  const bubbles = [
    { who: "R1", t0: c("s2.fk") + 0.1, t1: c("s2.nobody") - 0.05, text: "MINE", cls: "small" },
    { who: "R6", t0: c("s2.fk") + 0.25, t1: c("s2.nobody") - 0.05, text: "MINE", cls: "small" },
    { who: "R1", t0: DIVE + 0.35, t1: PEN - 0.05, text: "😭", cls: "big" },
    { who: "REF", t0: PEN + 0.05, t1: RUN0 - 0.05, text: "PENALTY ✅", cls: "small" },
    { who: "R11", t0: GRUN + 0.15, t1: s("s8") - 0.05, text: "WAIT!", cls: "small" },
    { who: "R1", t0: BACK + 0.25, t1: s("s9") - 0.05, text: "😵", cls: "big" },
  ];
  const bursts = [
    { who: "T1", t: HIT, text: "TUNG" },
    { who: "R1", t: PILE + 0.02, text: "BONK" },
    { who: "T1", t: KN[0], text: "TUNG" }, { who: "T1", t: KN[1], text: "TUNG" }, { who: "T1", t: KN[2], text: "TUNG" },
    { who: "R1", t: BACK, text: "BONK" },
  ];
  const FL = [STAND + 0.3];
  const flashA = (t) => { let a = 0; for (const f of FL) if (t >= f - 0.08 && t < f + 0.35) a = Math.max(a, t < f ? (t - f + 0.08) / 0.08 : 1 - (t - f) / 0.35); return clamp(a, 0, 1) * 0.6; };
  const CK = [[0, 0], [s("s2"), 1], [s("s3"), 3 * 60 + 40], [s("s4"), 9 * 60], [s("s5"), 27 * 60], [s("s6") - 0.01, 44 * 60 + 30],
    [s("s7"), 46 * 60], [s("s8"), 71 * 60], [s("s9") - 0.01, 89 * 60 + 59]];
  const clockAt = (t) => { if (t >= s("s6") && t < s("s7")) return "HT"; if (t >= s("s9") && t < s("s10")) return "PENS"; if (t >= s("s10") && t < LOOPJ) return "FT";
    if (t >= LOOPJ) return "00:00";
    let v = 0; for (let i = 0; i < CK.length - 1; i++) if (t >= CK[i][0] && t < CK[i + 1][0]) v = lerp(CK[i][1], CK[i + 1][1], (t - CK[i][0]) / (CK[i + 1][0] - CK[i][0]));
    if (t >= CK[CK.length - 1][0]) v = CK[CK.length - 1][1];
    const m = Math.floor(v / 60), sc = Math.floor(v % 60); return `${String(m).padStart(2, "0")}:${String(sc).padStart(2, "0")}`; };
  const shotsIn = (t) => { let k = 0; for (let i = 0; i < 11; i++) if (t >= SH0 + i * SHD + 0.32) k++; return k; };

  return {
    buildWorld: (THREE, scene) => { ST = buildStadium(THREE, scene, { crowd: [0xc4122f, 0x0b6e4f, 0xa8743f, 0x8a5a2b, 0xf4f4f2, 0xc4122f, 0xa8743f, 0xffd23f] }); buildProps(THREE, scene); return ST; },
    foreground: false, actors: A, ball, shots: sh, overlays, bubbles, bursts, preRender,
    grade: "contrast(1.08) saturate(1.2) brightness(1.06)",
    nets: { left: [GOAL1], right: [ROLLIN, ...RS.map((_, i) => SH0 + i * SHD + 0.32)] }, shake: [HIT, PILE, SIU5 + 0.72, STAND + 0.2, STAND + 0.6, ...KN, BACK],
    crowd: (t) => (t >= GOAL1 && t < s("s4") ? 0.6 : t >= SIU5 && t < STAND ? 0.7 : t >= CEL && t < LOOPJ ? 0.5 : t < 1.5 ? 0.4 : 0.18),
    flashes: (t) => (t >= SIU5 && t < STAND ? 0.6 : t >= SH0 && t < s("s10") ? 0.4 : 0.08),
    speedlines: (t) => Math.max(0.45 * (1 - sstep(0.5, 0.9, t)), 0.45 * sstep(END - 0.3, END - 0.15, t), t >= HIT && t < HIT + 0.8 ? 0.5 : 0, t >= RISE && t < s("s10") ? 0.45 : 0, t >= GRUN && t < s("s8") ? 0.3 : 0),
    custom: (t, { el }) => {
      el("hs1").textContent = t >= GOAL1 && t < LOOPJ ? "1" : "0";
      el("hs2").textContent = t < ROLLIN || t >= LOOPJ ? "0" : String(1 + (t >= s("s9") ? shotsIn(t) : 0));
      el("mn").textContent = clockAt(t);
      const sc = el("sc"); if (sc) { let k = 0; for (let i = 0; i < 11; i++) if (t >= PUSH(i) + 0.1) k++; sc.textContent = String(k); }
      const shc = el("shc"); if (shc) shc.textContent = String(shotsIn(t));
      el("wflash").style.opacity = String(flashA(t));
    },
  };
}
