// S2E26 "11 Tung Tung Tung Sahurs vs 11 Messis" - absurd 11v11 meme match, series "Tung Tung is undefeated", 3D mannequin look.
// Everything is SIMULATED nonsense: Tungs (our own wooden-log figure with a bat) vs eleven identical Messis ("MESSI 10", our own build).
// Beats: hook (frame 0 = a Messi nutmegs a Tung mid-swing) -> the Messis just walk for 20 minutes -> one dribbles past all eleven
// Tungs, twice, backheel 0-1 -> Tung shoots from his own half, the keeper is too short 1-1 -> free kick chipped over the wall,
// the Tungs stack into a 6 m wall -> Tung swings, hits a Messi, the Messi goes in 2-1 (VAR: MESSI = BALL) -> the Messis dribble out
// of the stadium -> 90th minute they come back in robes with eleven World Cups -> the ref decides on height, Tung wins -> loop.
// Tung goal: x = +52.5 (Messis attack +x). Messi goal: x = -52.5.
import { path, sstep, clamp, lerp } from "./engine.js";
import { buildStadium } from "./stadium3d.js";

export default function plot(T) {
  const c = (k) => { if (!(k in T.cue)) throw new Error("cue " + k); return T.cue[k]; };
  const s = (k) => T.start[k];
  const END = T.duration, LOOPJ = END - 0.12, PI = Math.PI;

  const MES = { pro: true, shirt: 0xffffff, stripes: 0x75aadb, sleeve: 0xffffff, shorts: 0x14141f, socks: 0xffffff, skin: 0xe0b08a, hair: 0x4a2e1a, hairStyle: "messi", brow: 0x2a1a10, beard: 0x3b2516, fullBeard: true, tattoo: 0x3e4550,
    name: "MESSI", num: 10, numColor: "#14141f", height: 1.62, build: 1.0 };
  const TUNG = { kind: "tung", skin: 0xa8743f, socks: 0xa8743f, sleeve: 0xa8743f, boots: 0x6e4423, hold: "bat", height: 1.9 };
  const A = {}, W = {};
  const P = (n, mesh, extra = {}) => { W[n] = []; A[n] = { mesh, path: W[n], ev: [], stride: 1.8, ...extra }; };
  const MS = [], TS = [];
  for (let i = 1; i <= 11; i++) { P("M" + i, MES, { seed: i * 1.3 }); MS.push("M" + i); }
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
  const lin = (K, t) => { if (t <= K[0][0]) return K[0].slice(1); for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const f = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]);
      return K[i].slice(1).map((v, j) => lerp(K[i - 1][j + 1], v, f)); } return K[K.length - 1].slice(1); };

  // ---------- s1 hook: frame 0 = a Messi nutmegs Tung Tung in the middle of his swing ----------
  const HK = {};
  TS.forEach((n, i) => { HK[n] = i === 0 ? [0.3, 8.4] : [-3.4 - (i % 4) * 1.6, -3 + ((i * 3) % 9) * 0.8]; });
  MS.forEach((n, i) => { HK[n] = i === 0 ? [2.6, 9.1] : [3.6 + (i % 4) * 1.5, -3 + ((i * 5) % 9) * 0.8]; });
  const H_VS = c("s1.vs") - s("s1"), H_MES = c("s1.mes") - s("s1");
  const hook = (t0) => {
    const first = t0 === 0;
    names.forEach((n) => { let p = HK[n] || OFF(n); if (!first && n === "M1") p = [lerp(2.6, -2.6, 0.35 / 1.25), lerp(9.1, 9.4, 0.35 / 1.25)];
      at(n, first ? t0 - 0.35 : t0, p[0], p[1], first ? undefined : "j"); });
    at("M1", t0 + 0.9, -2.6, 9.4); at("M1", t0 + 3.6, -5.0, 10.2);
    ev("T1", ["swing", t0 - 0.32, 0.75], ["turn", t0 + 0.45, 0.6, PI * 2], ["dizzy", t0 + 0.5, H_VS - 0.5], ["fall", t0 + H_VS + 0.05, 0, 1], ["up", t0 + 3.6]);
    TS.slice(1).forEach((n, i) => { ev(n, ["armR", t0 - 0.1, 3.6, 170], ["jump", t0 + 0.6 + 0.05 * i, 2.4]); });
    MS.slice(1).forEach((n, i) => { const p = HK[n]; at(n, t0 + H_MES - 0.1, p[0], p[1]); at(n, t0 + 3.6, p[0] - 1.4, p[1] + 0.6); });
  };
  hook(0);
  faceP("T1", -1, 1.0, 3, 8.4);
  TS.slice(1).forEach((n) => faceP(n, -1, s("s2") - 0.1, 0.5, 9)); MS.slice(1).forEach((n) => faceP(n, -1, s("s2") - 0.1, -3, 11));
  faceDir("M1", -1, 0.95, () => [-6, 9.3]);

  // ---------- s2 the Messis just walk for twenty minutes (the Tungs sprint around them) ----------
  const WK0 = s("s2") - 0.05, WK1 = s("s3") - 0.06;
  const WS = (i) => [-12 + (i % 4) * 2.2 + Math.floor(i / 4) * 0.8, -3.2 + Math.floor(i / 4) * 2.6 + (i % 2) * 0.5];
  jumpAll(WK0, (n) => { const i = MS.indexOf(n); if (i >= 0) return WS(i); const k = TS.indexOf(n); if (k >= 0) return [-10 + (k % 4) * 4, -8 + Math.floor(k / 4) * 7]; return null; });
  MS.forEach((n, i) => { const p = WS(i); at(n, WK1, p[0] + 4.2, p[1]); faceP(n, WK0, WK1, 100, p[1]); A[n].stride = 1.1; });
  TS.forEach((n, k) => { const a = k * 0.9; for (let j = 1; j <= 6; j++) { const tt = WK0 + j * (WK1 - WK0) / 6; at(n, tt, -6 + Math.cos(a + j * 1.3) * 7, Math.sin(a + j * 1.3) * 6); } });

  // ---------- s3 one Messi gets the ball and dribbles past all eleven Tungs. Twice. Backheel 0-1 ----------
  const TL = (k) => [8 + k * 3.4, k % 2 ? 0.8 : -0.8];
  const DR0 = c("s3.drib") - 0.2, TW = c("s3.twice") - 0.05, BH = s("s4") - 0.55, GOAL3 = s("s4") - 0.12;
  const DR = [[s("s3") - 0.05, -3.5, 0], [c("s3.ball") + 0.05, -1.2, 0], [DR0, 3, 0]];
  for (let k = 0; k <= 10; k++) DR.push([lerp(DR0, TW, (k + 1) / 12), TL(k)[0], -TL(k)[1] * 1.1]);
  DR.push([TW, 47, 0]);
  for (let k = 10; k >= 7; k--) DR.push([lerp(TW, BH, (11 - k) / 4.5), TL(k)[0] - 1.7, TL(k)[1] * 1.1]);
  DR.push([BH, 32.6, 0]);
  const passT1 = (k) => lerp(DR0, TW, (k + 1) / 12), passT2 = (k) => lerp(TW, BH, (11 - k) / 4.5);
  jumpAll(s("s3") - 0.05, (n) => { const k = TS.indexOf(n); if (k >= 0) return TL(k); if (n === "M1") return [-3.5, 0]; return null; });
  DR.slice(1).forEach((p) => at("M1", p[0], p[1], p[2], "l"));
  faceDir("M1", s("s3") - 0.1, s("s4"), (t) => { const a = lin(DR, t), b = lin(DR, t + 0.08); return [a[0] + (b[0] - a[0]) * 20 + 0.001, a[1] + (b[1] - a[1]) * 20]; });
  TS.forEach((n, k) => { faceP(n, s("s3") - 0.1, s("s4"), 0, 0); faceDir(n, c("s3.drib"), s("s4"), (t) => lin(DR, t));
    ev(n, ["fall", passT1(k) + 0.06, 0, k % 2 ? 1 : -1]);
    if (k >= 7) ev(n, ["up", TW + 0.02], ["fall", passT2(k) + 0.05, 0, k % 2 ? -1 : 1]);
    ev(n, ["up", s("s4") - 0.04]); });
  ev("M1", ["kick", BH - 0.2, 0.4]);

  // ---------- s4 Tung shoots from his own half; their keeper (a Messi) is too short: 1-1 ----------
  const HIT4 = c("s4.half") - 0.02, SW4 = HIT4 - 0.45, IN4 = c("s4.short") + 0.35, JMP = IN4 - 0.45;
  jumpAll(s("s4") - 0.05, (n) => ({ T1: [10.6, 0.3], M11: [-52.0, 0.0], M2: [-40, 6], M3: [-38, -7], T2: [6, 5], T3: [5, -6] }[n]));
  at("T1", SW4 - 0.05, 8.62, 0.0); faceP("T1", s("s4") - 0.1, s("s5"), -3, 0);
  ev("T1", ["swing", SW4, 0.75]);
  ev("M11", ["leap", JMP, 0.75, 0.55], ["armsUp", JMP - 0.1, 0.9], ["arms", JMP + 0.85, s("s5") - JMP - 0.9, 40]);
  faceP("M11", s("s4") - 0.1, s("s5"), 0, 0);

  // ---------- s5 free kick chipped over the wall - the wall gets taller (the Tungs stack to 6 m) ----------
  const WX = 39, CHIP = c("s5.chip") + 0.12, STK = c("s5.taller") - 0.12, HEAD = c("s5.taller") + 0.45;
  const WL = (k) => k < 5 ? [WX, (k - 2) * 0.8, 0] : k < 9 ? [WX, (k - 5 - 1.5) * 0.8, 1] : [WX, (k - 9 - 0.5) * 0.8, 2];
  jumpAll(s("s5") - 0.05, (n) => { const k = TS.indexOf(n); if (k >= 0 && k < 5) return WL(k).slice(0, 2); return { M1: [29.0, 1.2], M2: [27, -3.5], M3: [26, 4], REF: [33, -6] }[n]; });
  TS.forEach((n, k) => { faceP(n, s("s5") - 0.1, s("s6"), 20, WL(k)[1]);
    if (k >= 5) { const w = WL(k), td = STK + (w[2] - 1) * 0.14 + (k % 4) * 0.02; at(n, td - 0.02, w[0], w[1], "j");
      ySet(n, (t) => (t >= td - 0.02 && t < s("s6") - 0.06 ? w[2] * 1.9 + 7 * (1 - sstep(td, td + 0.2, t)) : 0)); }
    else ev(n, ["armsUp", STK - 0.1, s("s6") - STK]); });
  ev("T10", ["jump", HEAD - 0.12, 0.25]);
  at("M1", CHIP - 0.35, 29.0, 1.2); at("M1", CHIP - 0.02, 29.8, 0.5, "s"); ev("M1", ["kick", CHIP - 0.25, 0.45], ["arms", HEAD + 0.5, 1.4, 150]);
  faceP("M1", s("s5") - 0.1, s("s6"), 52, 0); faceP("REF", s("s5") - 0.1, s("s6"), WX, 0);

  // ---------- s6 Tung swings at the ball, hits a Messi; the Messi goes in. Goal 2-1 (VAR: MESSI = BALL) ----------
  const SW6 = c("s6.hits") - 0.5, HITM = c("s6.hits") + 0.02, LANDM = c("s6.goes") + 0.45, GOAL6 = c("s6.goal");
  jumpAll(s("s6") - 0.05, (n) => ({ T1: [-26.4, 1.2], M2: [-31.0, 0.45], M3: [-36, -4], M4: [-35, 5], M11: [-51.8, 0.2], T2: [-20, 5], T3: [-21, -5] }[n]));
  at("T1", SW6 - 0.15, -29.85, 0.15); faceP("T1", s("s6") - 0.1, s("s7"), -40, 0.3);
  ev("T1", ["swing", SW6, 0.75], ["armR", GOAL6, s("s7") - GOAL6, 170], ["jump", GOAL6, s("s7") - GOAL6]);
  faceP("M2", s("s6") - 0.1, s("s7"), -20, 0.4);
  at("M2", HITM, -31.0, 0.45); at("M2", LANDM, -53.6, 0.35, "l");
  ev("M2", ["lie", HITM, s("s7") - HITM + 0.1, -1], ["turn", HITM, LANDM - HITM, PI * 6], ["wide", HITM, s("s7") - HITM]);
  ySet("M2", (t) => (t >= HITM && t < LANDM ? 0.4 + Math.sin(((t - HITM) / (LANDM - HITM)) * PI) * 3.2 : t >= LANDM && t < s("s7") ? 0.35 : 0));
  ["M3", "M4", "M11"].forEach((n) => { faceDir(n, s("s6") - 0.1, s("s7"), (t) => { const p = path(W.M2)(t); return [p.x, p.z]; }); ev(n, ["armsUp", GOAL6, s("s7") - GOAL6]); });

  // ---------- s7 the Messis dribble so much they dribble out of the stadium ----------
  const DS0 = s("s7") - 0.05, EXIT0 = c("s7.out") - 0.1, EXITP = [-57, -39];
  const ring = (i, t) => { const a = (i / 11) * PI * 2 + (t - DS0) * 2.6, r = 7 + (t - DS0) * 1.2; return [Math.cos(a) * r, Math.sin(a) * r]; };
  jumpAll(DS0, (n) => { const i = MS.indexOf(n); if (i >= 0) return ring(i, DS0); const k = TS.indexOf(n); if (k >= 0) return [-1.2 + (k % 4) * 0.8, -1.2 + Math.floor(k / 4) * 1.0]; return null; });
  const EXT = (i) => EXIT0 + 0.15 + i * 0.12 + 1.6;   // arrival at the exit
  MS.forEach((n, i) => { for (let j = 1; j <= 10; j++) { const t = lerp(DS0, EXIT0 + i * 0.12, j / 10); const p = ring(i, t); at(n, t, p[0], p[1]); }
    at(n, EXT(i), EXITP[0], EXITP[1], "l"); at(n, EXT(i) + 0.02, OFF(n)[0], OFF(n)[1], "j"); A[n].stride = 1.7;
    faceDir(n, DS0, s("s8"), (t) => { const p = path(W[n])(t), q = path(W[n])(t + 0.06); return [p.x + (q.x - p.x) * 30 + 0.001, p.z + (q.z - p.z) * 30]; }); });
  TS.forEach((n, k) => { faceDir(n, DS0, s("s8"), (t) => { const p = path(W[MS[k]])(t); return [p.x, p.z]; }); ev(n, ["dizzy", c("s7.so"), 1.4]); });

  // ---------- s8 90th minute: they come back in robes, with eleven World Cups ----------
  const BACK = c("s8.back") - 0.15, CUPS = c("s8.with") - 0.06;
  const RW = (i) => { const r = i < 4 ? 0 : i < 8 ? 1 : 2, j = i < 4 ? i : i < 8 ? i - 4 : i - 8, nr = r === 2 ? 3 : 4; return [(j - (nr - 1) / 2) * 1.35 + (r === 1 ? 0.3 : 0), -r * 1.5]; };
  jumpAll(s("s8") - 0.05, (n) => { const k = TS.indexOf(n); if (k >= 0) return [-4 + (k % 6) * 1.6, 4 + Math.floor(k / 6) * 1.6]; return null; });
  MS.forEach((n, i) => { at(n, BACK, EXITP[0] + 1 + (i % 3) * 0.8, EXITP[1] + 1.5 + Math.floor(i / 3) * 0.9, "j"); at(n, CUPS - 0.02, EXITP[0] + 9 + (i % 3) * 0.8, EXITP[1] + 8 + Math.floor(i / 3) * 0.9, "l");
    at(n, CUPS, ...RW(i), "j"); faceP(n, BACK, CUPS, 0, 0); faceP(n, CUPS, s("s9"), RW(i)[0], 20); A[n].stride = 1.1;
    ev(n, ["armsUp", CUPS + 0.02, s("s9") - CUPS]); });
  TS.forEach((n, k) => { at(n, CUPS, (k % 2 ? 1 : -1) * (4.2 + (k % 3) * 1.1), -3.5 + Math.floor(k / 2) * 0.9, "j"); faceDir(n, s("s8") - 0.1, CUPS, () => [EXITP[0], EXITP[1]]); faceP(n, CUPS, s("s9"), 0, -1); ev(n, ["six7", c("s8.nobody"), s("s9") - c("s8.nobody")]); });

  // ---------- s9 the ref decides on height: Tung Tung wins ----------
  const MEAS = c("s9.on"), CEL = c("s9.tt") - 0.05;
  jumpAll(s("s9") - 0.05, (n) => ({ T1: [-0.75, 0], M1: [0.75, 0], REF: [0, -1.3] }[n]));
  faceP("T1", s("s9") - 0.1, CEL, 0, 10); faceP("M1", s("s9") - 0.1, CEL, 0, 10); faceP("REF", s("s9") - 0.1, CEL, 0, 10);
  ev("M1", ["armsUp", s("s9") - 0.05, MEAS - s("s9") + 0.2], ["arms", CEL + 0.1, LOOPJ - CEL, 20]);
  ev("REF", ["armR", MEAS - 0.1, CEL - MEAS + 0.6, 95]);
  jumpAll(CEL, (n) => { const k = TS.indexOf(n); if (k >= 0) { const a = k * 0.57; return [Math.cos(a) * 2.6 + (k % 2) * 1.2, Math.sin(a) * 2.6 - 1]; }
    return { M1: [4.6, 3.2], REF: [-4.2, 3.0] }[n]; });
  TS.forEach((n, i) => { faceP(n, CEL - 0.1, LOOPJ, 2, 14); ev(n, ["armR", CEL, LOOPJ - CEL, 170], ["jump", CEL + i * 0.04, LOOPJ - CEL - 0.2]); });
  faceP("M1", CEL - 0.1, LOOPJ, 0, 0); faceP("REF", CEL - 0.1, LOOPJ, 0, 14);
  // loop back to the hook
  hook(LOOPJ);
  for (const n of names) W[n].sort((p, q) => p[0] - q[0]);
  for (const n of names) {
    const f = faceFn[n], y = yFn[n];
    A[n].faceAt = (t) => (f ? f(t) : null) || BALLAT(t);
    if (y) A[n].yAt = y;
  }
  function BALLAT(t) { const b = ballAt(t); return [b[0], b[2]]; }
  // hook faces at the loop
  const fT1 = A.T1.faceAt; A.T1.faceAt = (t) => (t >= LOOPJ ? [3, 8.4] : fT1(t));
  const fM1 = A.M1.faceAt; A.M1.faceAt = (t) => (t >= LOOPJ ? [-6, 9.3] : fM1(t));
  TS.slice(1).concat(MS.slice(1)).forEach((n) => { const f = A[n].faceAt, x = TS.includes(n) ? 0.5 : -3; A[n].faceAt = (t) => (t >= LOOPJ ? [x, 10] : f(t)); });

  // ---------------- ball ----------------
  const NONE = [0, -50, 0];
  const hookBall = (t0) => [
    t0 === 0 ? { t0: t0 - 0.4, t1: t0 + 0.38, k: "fly", a: [2.2, 0.12, 8.5], b: [-1.6, 0.12, 8.55], h: 0 }
      : { t0: t0, t1: t0 + 0.38, k: "fly", a: [lerp(2.2, -1.6, 0.4 / 0.78), 0.12, 8.52], b: [-1.6, 0.12, 8.55], h: 0 },
    { t0: t0 + 0.38, k: "at", who: "M1", dx: -0.42, dz: 0.05 },
  ];
  const NET4 = [-53.6, 2.3, 0.3], WHEAD = [WX - 0.3, 5.45, 0.0], NET3 = [53.5, 0.5, -0.4];
  const ball = [
    { t0: -1, k: "rest", p: NONE }, ...hookBall(0),
    { t0: s("s2") - 0.05, k: "rest", p: [-2, 0.12, 2.2] },
    { t0: s("s3") - 0.05, t1: c("s3.ball") + 0.05, k: "fly", a: [-9, 0.12, 0], b: [-0.75, 0.12, 0], h: 0.3 },
    { t0: c("s3.ball") + 0.05, t1: TW, k: "at", who: "M1", dx: 0.45, dz: 0.02 },
    { t0: TW, t1: BH, k: "at", who: "M1", dx: -0.45, dz: 0.02 },
    { t0: BH, t1: GOAL3, k: "fly", a: [32.9, 0.12, 0.05], b: NET3, h: 0.4 },
    { t0: GOAL3, k: "rest", p: [54.1, 0.12, -0.4] },
    { t0: s("s4") - 0.05, k: "rest", p: [8.0, 0.12, 0.02] },
    { t0: HIT4, t1: IN4, k: "fly", a: [8.0, 0.12, 0.02], b: NET4, h: 16 },
    { t0: IN4, t1: IN4 + 0.5, k: "fly", a: NET4, b: [-54.2, 0.12, 0.4], h: 0.2 },
    { t0: IN4 + 0.5, k: "rest", p: [-54.2, 0.12, 0.4] },
    { t0: s("s5") - 0.05, k: "rest", p: [30.2, 0.12, 0.45] },
    { t0: CHIP, t1: HEAD, k: "fly", a: [30.2, 0.12, 0.45], b: WHEAD, h: 3.2 },
    { t0: HEAD, t1: HEAD + 0.9, k: "fly", a: WHEAD, b: [30.5, 0.12, 2.5], h: 1.5 },
    { t0: HEAD + 0.9, k: "rest", p: [30.5, 0.12, 2.5] },
    { t0: s("s6") - 0.05, k: "rest", p: [-30.45, 0.12, 0.12] },
    { t0: s("s7") - 0.05, k: "rest", p: NONE },
    ...hookBall(LOOPJ),
  ];
  ball.sort((a, b) => a.t0 - b.t0);
  const seg = (t) => { let g = ball[0]; for (const b of ball) if (t >= b.t0) g = b; return g; };
  function ballAt(t) { const g = seg(t); if (g.k === "rest") return g.p; if (g.k === "fly") { const f = clamp((t - g.t0) / (g.t1 - g.t0), 0, 1);
      return [lerp(g.a[0], g.b[0], f), lerp(g.a[1], g.b[1], f) + (g.h || 0) * 4 * f * (1 - f), lerp(g.a[2], g.b[2], f)]; }
    const p = path(A[g.who].path)(t); return [p.x + (g.dx || 0), 0, p.z + (g.dz || 0)]; }

  // ---------------- props ----------------
  const PR = {};
  function buildProps(THREE, scene) {
    const L = (col, extra = {}) => new THREE.MeshLambertMaterial({ color: col, ...extra });
    const sph = (r, col, seg = 16) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * 0.75)), L(col));
    const box = (w, h, d, col) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), L(col));
    const cyl = (r1, r2, h, col, seg = 14, open = false) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg, 1, open), L(col, open ? { side: THREE.DoubleSide } : {}));
    const fb = (r) => { const g = new THREE.Group(); g.add(sph(r, 0xf6f6f2, 18)); for (let k = 0; k < 12; k++) { const a = k * 2.4, b = Math.acos(1 - 2 * ((k + 0.5) / 12));
        const p = sph(r * 0.3, 0x14141f, 8); p.scale.set(1, 1, 0.35); p.position.set(Math.sin(b) * Math.cos(a) * r * 0.93, Math.cos(b) * r * 0.93, Math.sin(b) * Math.sin(a) * r * 0.93); p.lookAt(0, 0, 0); g.add(p); } scene.add(g); return g; };
    PR.dballs = MS.map(() => fb(0.11));                       // s7: everyone dribbles his own ball
    // exit tunnel in the corner
    const tn = new THREE.Group(); scene.add(tn); PR.tunnel = tn; tn.position.set(EXITP[0] - 1.2, 0, EXITP[1] - 1.2); tn.rotation.y = PI / 4;
    const hole = box(4.4, 3.2, 0.4, 0x050508); hole.position.y = 1.6; tn.add(hole);
    for (const sd of [-1, 1]) { const w = box(0.5, 3.6, 0.6, 0x9aa0a8); w.position.set(sd * 2.45, 1.8, 0.05); tn.add(w); }
    const lin2 = box(5.4, 0.5, 0.6, 0x9aa0a8); lin2.position.set(0, 3.55, 0.05); tn.add(lin2);
    const ex = box(1.4, 0.45, 0.08, 0x1e9e3e); ex.position.set(0, 4.15, 0.2); tn.add(ex);
    const cvE = document.createElement("canvas"); cvE.width = 256; cvE.height = 80; const gE = cvE.getContext("2d"); gE.fillStyle = "#1e9e3e"; gE.fillRect(0, 0, 256, 80);
    gE.fillStyle = "#fff"; gE.font = "900 56px Inter, Arial"; gE.textAlign = "center"; gE.fillText("EXIT", 128, 60);
    const txE = new THREE.CanvasTexture(cvE); txE.colorSpace = THREE.SRGBColorSpace;
    const exS = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.42), new THREE.MeshBasicMaterial({ map: txE })); exS.position.set(0, 4.15, 0.25); tn.add(exS);
    // robes + generic gold cups (no marks)
    // open-front cape (bisht) - parented to each Messi's mannequin root later, so it turns with him; the gap (+z = his front) shows the stripes
    const GAP = 1.15, arc = (r1, r2, h, col) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 24, 1, true, GAP, Math.PI * 2 - 2 * GAP), L(col, { side: THREE.DoubleSide }));
    PR.robes = MS.map(() => { const g = new THREE.Group(); const rb = arc(0.235, 0.36, 0.9, 0x0b0b10); rb.position.y = 0.92; g.add(rb);
      const trim = arc(0.365, 0.365, 0.05, 0xc9a227); trim.position.y = 0.48; g.add(trim); const col = arc(0.24, 0.24, 0.05, 0xc9a227); col.position.y = 1.36; g.add(col);
      for (const sd of [-1, 1]) { const e = box(0.04, 0.9, 0.02, 0xc9a227); const a = sd * GAP; e.position.set(Math.sin(a) * 0.3, 0.92, Math.cos(a) * 0.3); e.rotation.set(-sd * 0.0, a, sd * 0.13 * Math.sign(Math.sin(a))); g.add(e); }   // gold edges down the front
      scene.add(g); return g; });
    const gold = L(0xe3b23c, { emissive: 0x3a2a05 });
    PR.cups = MS.map(() => { const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.07, 16), L(0x1e6b3a)); base.position.y = 0.035; g.add(base);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.16, 12), gold); stem.position.y = 0.15; g.add(stem);
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), gold); body.scale.set(1, 1.3, 1); body.position.y = 0.28; g.add(body);
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), gold); top.position.y = 0.4; g.add(top);
      scene.add(g); return g; });
    // measuring pole (s9)
    const mp = new THREE.Group(); scene.add(mp); PR.pole = mp; mp.position.set(0, 0, -0.55);
    const cvP = document.createElement("canvas"); cvP.width = 64; cvP.height = 512; const gP = cvP.getContext("2d"); gP.fillStyle = "#ffd23f"; gP.fillRect(0, 0, 64, 512);
    gP.fillStyle = "#14141f"; gP.font = "900 26px Inter, Arial"; gP.textAlign = "left";
    for (let k = 0; k <= 20; k++) { const y = 512 - k * 512 / 21; gP.fillRect(0, y - 2, k % 5 ? 22 : 40, 4); if (k % 5 === 0 && k) gP.fillText((k / 10).toFixed(1), 30, y + 9); }
    const txP = new THREE.CanvasTexture(cvP); txP.colorSpace = THREE.SRGBColorSpace;
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.1, 0.04), new THREE.MeshBasicMaterial({ map: txP })); pole.position.y = 1.05; mp.add(pole);
    // height marks next to the pole
    PR.markT = box(0.9, 0.025, 0.03, 0xe3242b); PR.markT.position.set(-0.45, 1.9, -0.52); scene.add(PR.markT);
    PR.markM = box(0.9, 0.025, 0.03, 0x2a6bd6); PR.markM.position.set(0.45, 1.7, -0.52); scene.add(PR.markM);
    // VAR monitor
    const tv = new THREE.Group(); scene.add(tv); PR.tv = tv; tv.position.set(-45.5, 0, -7); tv.rotation.y = 0.35;
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 300; const g2 = cv.getContext("2d");
    g2.fillStyle = "#0d1630"; g2.fillRect(0, 0, 512, 300); g2.fillStyle = "#1e3a8a"; g2.fillRect(0, 0, 512, 52);
    g2.textAlign = "center"; g2.font = "900 36px Inter, Arial"; g2.fillStyle = "#fff"; g2.fillText("VAR CHECK", 256, 39);
    g2.font = "900 64px Inter, Arial"; g2.fillText("MESSI = BALL", 256, 150); g2.font = "900 70px Inter, Arial"; g2.fillText("✅", 256, 232);
    g2.fillStyle = "#1e9e3e"; g2.fillRect(0, 252, 512, 48); g2.font = "900 36px Inter, Arial"; g2.fillStyle = "#fff"; g2.fillText("GOAL", 256, 289);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const frame = box(3.6, 2.25, 0.25, 0x111111); frame.position.y = 2.6; tv.add(frame);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.95), new THREE.MeshBasicMaterial({ map: tx })); scr.position.set(0, 2.6, 0.13); tv.add(scr);
    const stand = cyl(0.08, 0.08, 1.5, 0x333333, 8); stand.position.y = 0.75; tv.add(stand);
  }
  const showIf = (o, v) => { if (o) o.visible = v; };
  function preRender(t, ctx = {}) {
    // s7 own balls at the feet
    PR.dballs.forEach((b, i) => { const on = t >= s("s7") - 0.05 && t < EXT(MS.length > i ? i : 0) && t < s("s8"); b.visible = on; if (!on) return;
      const p = path(W[MS[i]])(t), q = path(W[MS[i]])(t + 0.06), dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1;
      b.position.set(p.x + (dx / d) * 0.45, 0.11 + Math.abs(Math.sin(t * 9 + i)) * 0.1, p.z + (dz / d) * 0.45); b.rotation.set(t * 8, t * 3, 0); });
    showIf(PR.tunnel, t >= s("s7") - 0.05 && t < s("s9"));
    // robes and cups
    const rOn = t >= BACK && t < LOOPJ;
    MS.forEach((n, i) => { const on = rOn && (n !== "M1" || t < CEL + 10); PR.robes[i].visible = on; const cOn = t >= CUPS && t < LOOPJ && (t < s("s9") || n === "M1"); PR.cups[i].visible = cOn;
      if (!on && !cOn) return; const p = path(W[n])(t);
      const ac = ctx.actors && ctx.actors[n]; if (ac && ac.m3 && PR.robes[i].parent !== ac.m3.root) { ac.m3.root.add(PR.robes[i]); PR.robes[i].position.set(0, 0, 0); } else if (!ac) PR.robes[i].position.set(p.x, 0, p.z);
      if (cOn) { const raised = t < s("s9") || t < MEAS + 0.2; if (raised) PR.cups[i].position.set(p.x, 2.06, p.z + 0.05); else PR.cups[i].position.set(p.x + 0.28, 0.85, p.z + 0.22); PR.cups[i].rotation.set(0, t * 0.5, 0); } });
    // pole + marks
    const pOn = t >= s("s9") - 0.05 && t < CEL; showIf(PR.pole, pOn); showIf(PR.markT, pOn && t >= MEAS); showIf(PR.markM, pOn && t >= MEAS);
    showIf(PR.tv, t >= GOAL6 - 0.4 && t < s("s7"));
  }

  // ---------------- camera ----------------
  const sh = [], add = (o) => sh.push(o);
  const cam = (t0, Pp, Tt, fov, extra = {}) => add({ t0, k: "path", P: Pp, T: Tt, fov, blur: 0.8, ...extra });
  const HOOKCAM = { k: "path", P: [[1.0, 1.35, 14.6], [0.0, 1.35, 13.8]], T: [[0.8, 1.1, 6], [-0.4, 1.1, 6]], fov: [56, 56], blur: 0.6 };
  add({ t0: 0, ...HOOKCAM });
  // s2: the walk (side track) + a Tung sprinting past
  cam(s("s2") + 0.02, [[-12, 1.6, 9.5], [-7.5, 1.6, 9.5]], [[-9, 1.1, 0], [-4.5, 1.1, 0]], [56, 56], { ease: "l", whip: true });
  // s3: receive, then a tracking shot of the slalom
  cam(s("s3") + 0.02, [[-3.0, 2.0, 7.5], [-2.2, 1.9, 6.8]], [[-2, 0.8, 0], [-1.2, 0.8, 0]], [56, 54]);
  const NS = 14, ST3 = (k) => lerp(DR0 - 0.1, BH, k / NS);
  cam(DR0 - 0.1, [...Array(NS + 1).keys()].map((k) => { const p = lin(DR, ST3(k)); return [p[0] - 2.5, 3.4, 8.2]; }), [...Array(NS + 1).keys()].map((k) => { const p = lin(DR, ST3(k)); return [p[0] + 1.5, 0.4, 0]; }), [56, 56], { ease: "l", blur: 0.5 });
  cam(BH + 0.02, [[48.2, 1.2, 3.4], [48.8, 1.15, 3.0]], [[53, 0.6, -0.3], [53.3, 0.55, -0.3]], [52, 50], { whip: true });
  // s4
  cam(s("s4") + 0.02, [[12.6, 1.4, 2.6], [11.8, 1.3, 2.3]], [[8.3, 1.0, 0], [8.2, 0.95, 0]], [54, 52]);
  const bp4 = (f) => [lerp(8, NET4[0], f), lerp(0.12, NET4[1], f) + 16 * 4 * f * (1 - f), lerp(0.02, NET4[2], f)];
  const FK4 = (c("s4.keep") - HIT4) / (IN4 - HIT4);
  cam(HIT4 + 0.08, [[12.2, 1.4, 3.4], [12.8, 1.7, 4.4]], [0, 1, 2, 3, 4].map((k) => bp4((k / 4) * FK4)), [58, 62], { ease: "l", blur: 0.5 });
  cam(c("s4.keep") + 0.02, [[-45.5, 1.7, 6.0], [-47.0, 1.5, 5.0]], [[-52, 1.7, 0.2], [-52.6, 1.5, 0.2]], [54, 52], { whip: true });
  // s5
  cam(s("s5") + 0.02, [[24.6, 1.6, 2.6], [25.4, 1.6, 2.2]], [[37, 1.9, 0], [37, 2.2, 0]], [56, 56]);
  cam(STK - 0.03, [[31.5, 1.9, 9.5], [31.0, 2.1, 10.2]], [[38.6, 3.2, 0], [38.6, 3.4, 0]], [62, 62], { whip: true });
  // s6
  cam(s("s6") + 0.02, [[-26.0, 1.4, 3.6], [-26.6, 1.3, 3.0]], [[-30.4, 1.0, 0.2], [-30.5, 0.95, 0.2]], [54, 52]);
  const NM = 8;
  cam(HITM - 0.04, [...Array(NM + 1).keys()].map((k) => { const tt = lerp(HITM, LANDM, k / NM); const p = lerp(-31, -53.6, (tt - HITM) / (LANDM - HITM)); return [p + 5, 2.4, 10.5]; }),
    [...Array(NM + 1).keys()].map((k) => { const tt = lerp(HITM, LANDM, k / NM); const f = (tt - HITM) / (LANDM - HITM); return [lerp(-31, -53.6, f) - 1, 0.6 + Math.sin(f * PI) * 3.2, 0.4]; }), [58, 58], { ease: "l", blur: 0.4 });
  cam(LANDM + 0.05, [[-47.2, 1.6, 4.4], [-47.8, 1.5, 4.0]], [[-53.4, 0.7, 0.2], [-53.4, 0.7, 0.2]], [52, 50]);
  cam(GOAL6 - 0.35, [[-42.6, 2.6, -0.2], [-43.0, 2.6, -1.0]], [[-45.5, 2.6, -7], [-45.5, 2.6, -7]], [52, 50], { whip: true });
  // s7
  cam(s("s7") + 0.02, [[10, 24, 30], [8, 22, 27]], [[-6, 0, -6], [-8, 0, -8]], [56, 56]);
  cam(EXIT0 + 1.0, [[-43, 2.4, -24], [-44, 2.6, -25.5]], [[-55.5, 1.6, -37.5], [-55.5, 1.7, -37.5]], [56, 54]);
  // s8
  cam(s("s8") + 0.02, [[-44, 1.6, -26.5], [-44.5, 1.7, -27.5]], [[-55.5, 1.6, -37.5], [-54.5, 1.4, -36.5]], [56, 54]);
  cam(CUPS + 0.02, [[0, 1.9, 9.4], [0, 1.85, 8.5]], [[0, 1.6, -1.5], [0, 1.6, -1.5]], [56, 54]);
  // s9
  cam(s("s9") + 0.02, [[0, 1.5, 5.6], [0, 1.45, 5.0]], [[0, 1.3, -0.3], [0, 1.3, -0.3]], [56, 54]);
  cam(CEL + 0.02, [[1.6, 1.8, 9.0], [1.2, 1.7, 8.0]], [[0.4, 1.4, -1], [0.4, 1.4, -1]], [58, 56]);
  add({ t0: LOOPJ, blend: 0.12, ...HOOKCAM });
  sh.forEach((x, i) => { x.t1 = x.t1 ?? (sh[i + 1] ? sh[i + 1].t0 : END); });
  sh[sh.length - 1].t1 = END;

  // ---------------- overlays ----------------
  const chip = (id, t0, t1, kk, v, cls = "", x = 60, y = 420) => ({ id, t0, t1, from: "right", cls: "chip " + cls, style: `left:${x}px;top:${y}px`,
    html: `<div class="ck">${kk}</div><div class="cv">${v}</div>` });
  const BIGT = (id, t0, t1, html, cls = "", y = 330) => ({ id, t0, t1, cls: "bigtext " + cls, style: `left:40px;top:${y}px`, html, slam: true });
  const HOOKTXT = "11 TUNG TUNG SAHURS<br><b>vs</b><br>11 MESSIS";
  const overlays = [
    { id: "hud", t0: -1, t1: END + 1, cls: "hud", html: `<span class="t">TUNG</span><span class="sc"><b id="hs1">0</b>–<b id="hs2">0</b></span><span class="t">MES</span><span class="mn" id="mn">00:00</span>` },
    { id: "simtag", t0: -1, t1: END + 1, cls: "simtag", html: "SIMULATED" },
    { ...BIGT("big", -1, s("s2") - 0.05, HOOKTXT), slam: false },
    chip("c-sprint", c("s2.walk") + 0.2, s("s3") - 0.05, "MESSI FC · SPRINTS", "0", "sim"),
    chip("c-dist", c("s2.for"), s("s3") - 0.05, "DISTANCE RUN", "0.3 KM", "dark", 60, 560),
    chip("c-drib", c("s3.twice"), s("s4") - 0.05, "DRIBBLES", "22", "sim"),
    BIGT("b-tung", HIT4, HIT4 + 0.9, "<b>TUNG!</b>", "", 300),
    chip("c-h1", c("s4.keep") + 0.2, s("s5") - 0.05, "KEEPER", "1.70 M", "sim"),
    chip("c-h2", c("s4.short"), s("s5") - 0.05, "CROSSBAR", "2.44 M", "red", 60, 560),
    chip("c-wall", STK + 0.3, s("s6") - 0.05, "WALL HEIGHT", "6 M 🪵", "sim"),
    BIGT("b-wall", HEAD + 0.05, s("s6") - 0.05, "<b>TUNG.</b>", "", 300),
    BIGT("b-goal", GOAL6, s("s7") - 0.05, "<b>GOAL?</b>", "", 300),
    chip("c-out", c("s7.out"), s("s8") - 0.05, "MESSIS", "LEFT THE STADIUM 🏃", "sim"),
    BIGT("b-90", s("s8") + 0.02, c("s8.back"), "<b>90:00</b>", "clock", 300),
    chip("c-cups", CUPS + 0.15, s("s9") - 0.05, "WORLD CUPS", "11 🏆", "sim"),
    chip("c-rule", c("s8.nobody"), s("s9") - 0.05, "SCOREBOARD", "1 CUP = 1 GOAL?", "red", 60, 560),
    chip("c-tH", MEAS + 0.05, CEL, "TUNG", "1.90 M", "sim", 60, 1450),
    chip("c-mH", MEAS + 0.2, CEL, "MESSI", "1.70 M", "dark", 600, 1450),
    chip("c-ft", c("s9.tt") - 0.1, LOOPJ, "FULL TIME · TUNG 2–13 MES", "WINNER: TUNG (HEIGHT) 📏", "sim"),
    BIGT("b-still", c("s9.still"), END - 0.3, "STILL<br><b>UNDEFEATED</b>", "", 760),
    chip("c-next", c("s9.still") + 0.5, LOOPJ, "NEXT OPPONENT", "WHO? 👇", "dark", 60, 1450),
    { ...BIGT("big-end", END - 0.3, END + 1, HOOKTXT), slam: false },
  ];
  const bubbles = [
    { who: "T1", t0: 0.55, t1: s("s2") - 0.1, text: "😵", cls: "big" },
    { who: "M11", t0: IN4 + 0.1, t1: s("s5") - 0.05, text: "🤏", cls: "big" },
    { who: "M2", t0: HITM + 0.05, t1: LANDM, text: "😱", cls: "big" },
    { who: "M1", t0: CEL + 0.15, t1: LOOPJ - 0.05, text: "😐", cls: "big" },
  ];
  const bursts = [
    { who: "T1", t: 0.02, text: "NUTMEG" },
    { who: "T1", t: HIT4, text: "TUNG" },
    { who: "T10", t: HEAD, text: "BONK" },
    { who: "M2", t: HITM, text: "BONK" },
  ];
  const CK = [[0, 0], [s("s2"), 1], [s("s3") - 0.01, 20 * 60], [s("s3"), 21 * 60], [s("s4"), 24 * 60], [s("s5"), 33 * 60], [s("s6") - 0.01, 44 * 60],
    [s("s6"), 52 * 60], [s("s7"), 61 * 60], [s("s8") - 0.01, 79 * 60], [s("s8"), 90 * 60], [s("s9") - 0.01, 90 * 60 + 59]];
  const clockAt = (t) => { if (t >= s("s9") && t < LOOPJ) return "FT"; if (t >= LOOPJ) return "00:00";
    let v = 0; for (let i = 0; i < CK.length - 1; i++) if (t >= CK[i][0] && t < CK[i + 1][0]) v = lerp(CK[i][1], CK[i + 1][1], (t - CK[i][0]) / (CK[i + 1][0] - CK[i][0]));
    if (t >= CK[CK.length - 1][0]) v = CK[CK.length - 1][1];
    const m = Math.floor(v / 60), sc = Math.floor(v % 60); return `${String(m).padStart(2, "0")}:${String(sc).padStart(2, "0")}`; };

  return {
    buildWorld: (THREE, scene) => { const st = buildStadium(THREE, scene, { crowd: [0x75aadb, 0xffffff, 0xa8743f, 0x8a5a2b, 0x75aadb, 0xffffff, 0xa8743f, 0xffd23f] }); buildProps(THREE, scene); return st; },
    foreground: false, actors: A, ball, shots: sh, overlays, bubbles, bursts, preRender,
    grade: "contrast(1.08) saturate(1.2) brightness(1.06)",
    nets: { left: [IN4, LANDM], right: [GOAL3] }, shake: [0.02, HIT4, HEAD, HITM, LANDM],
    crowd: (t) => (t >= GOAL3 && t < s("s4") + 0.6 ? 0.6 : t >= IN4 && t < s("s5") ? 0.6 : t >= GOAL6 && t < s("s7") ? 0.6 : t >= CEL && t < LOOPJ ? 0.5 : t < 1.5 ? 0.4 : 0.18),
    flashes: (t) => (t >= CUPS && t < s("s9") ? 0.6 : 0.08),
    speedlines: (t) => Math.max(0.45 * (1 - sstep(0.4, 0.8, t)), 0.45 * sstep(END - 0.3, END - 0.15, t), t >= DR0 && t < BH ? 0.35 : 0, t >= HIT4 && t < HIT4 + 0.8 ? 0.5 : 0, t >= HITM && t < LANDM ? 0.45 : 0),
    custom: (t, { el }) => {
      el("hs1").textContent = t >= LOOPJ ? "0" : t >= GOAL6 ? "2" : t >= IN4 ? "1" : "0";
      el("hs2").textContent = t >= LOOPJ ? "0" : t >= CUPS + 0.15 ? "13" : t >= GOAL3 ? "1" : "0";
      el("mn").textContent = clockAt(t);
    },
  };
}
