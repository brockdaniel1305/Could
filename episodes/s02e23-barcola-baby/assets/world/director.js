// S2E23 "Could Barcola be replaced by a baby?" - 3D mannequin look.
// Real: Barcola sent off (two yellows) as Liverpool lost 3-0 at Chelsea (5 Dec 2026).
// SIMULATED: a toddler in a Liverpool kit replaces him - can't be booked, can't be tackled, throws the ball in,
// then falls asleep on the ball in the centre circle; nobody dares take it -> Liverpool win 1-0.
// Liverpool attack +x (Chelsea goal at x = +52.5).
import { path, sstep, clamp, lerp } from "./engine.js";
import { buildStadium } from "./stadium3d.js";

export default function plot(T) {
  const c = (k) => { if (!(k in T.cue)) throw new Error("cue " + k); return T.cue[k]; };
  const s = (k) => T.start[k];
  const END = T.duration, LOOPJ = END - 0.12;

  const LIV = { shirt: 0xc8102e, shorts: 0xc8102e, socks: 0xc8102e };
  const CHE = { shirt: 0x0a3fa0, shorts: 0x0a3fa0, socks: 0xf4f4f2 };
  const SK = { a: 0xf1c9a5, b: 0xe0ac7e, c: 0xc68863, d: 0x8d5a3b, e: 0x5a3825 };
  const A = {}, W = {};
  const P = (n, mesh, extra = {}) => { W[n] = []; A[n] = { mesh, path: W[n], ev: [], stride: 1.7, ...extra }; };
  P("BABY", { ...LIV, socks: 0xf4f4f2, boots: 0xf4f4f2, skin: SK.b, hairStyle: "bald", baby: true, height: 0.82, build: 1.15 }, { stride: 0.55 });
  P("BAR", { ...LIV, num: 29, skin: SK.d, hair: 0x14141f });
  P("REF", { shirt: 0xffd23f, sleeve: 0xffd23f, shorts: 0x14141f, socks: 0x14141f, skin: SK.a, hairStyle: "bald" });
  P("CAI", { ...CHE, num: 25, skin: SK.d, hair: 0x14141f, build: 1.04 });
  P("GK", { shirt: 0x2bb673, shorts: 0x2bb673, socks: 0x2bb673, gloves: 0xf4f4f2, num: 1, skin: SK.a, hair: 0x3a2a1a, build: 1.06 });
  const RING = [];
  [["C1", CHE, SK.a, 0x6b4a2a], ["C2", CHE, SK.e, 0x14141f], ["C3", CHE, SK.b, 0x2b1d12], ["C4", CHE, SK.a, 0xa08060],
   ["L1", LIV, SK.a, 0x6b4a2a], ["L2", LIV, SK.d, 0x14141f], ["L3", LIV, SK.c, 0x2b1d12], ["L4", LIV, SK.a, 0x3a2a1a]].forEach(([n, k, sk, h], i) => {
    P(n, { ...k, num: 3 + i * 2, skin: sk, hair: h }); RING.push(n); });
  const names = Object.keys(A);
  const at = (n, t, x, z, e) => W[n].push([t, x, z, e]);
  const jumpAll = (t, f) => names.forEach((n) => { const p = f(n); if (p) at(n, t, p[0], p[1], "j"); });
  const OFF = (n) => [150 + names.indexOf(n) * 3, 90];
  const ev = (n, ...e) => A[n].ev.push(...e);
  const faceFn = {};
  const faceDir = (n, t0, t1, fx) => { const f = faceFn[n]; faceFn[n] = (t) => (t >= t0 && t < t1 ? fx(t) : f ? f(t) : null); };
  const faceP = (n, t0, t1, x, z) => faceDir(n, t0, t1, () => [x, z]);

  // ---------- s1 hook: frame 0 mid-action - the baby waddles flat out with the ball, Caicedo chasing ----------
  const HK = (n) => ({ BABY: [10, 0.4], CAI: [7.2, -1.4] }[n] || OFF(n));
  names.forEach((n) => { const p = HK(n); at(n, 0, p[0], p[1]); });
  const H1 = s("s2") - 0.05;
  at("BABY", H1, 16.5, 0.9); at("CAI", H1, 12.0, -0.6);
  // ---------- s2 real: two yellows, red, Barcola trudges off ----------
  const Y1 = c("s2.two") + 0.2, Y2 = c("s2.two") + 0.7;
  jumpAll(s("s2") - 0.05, (n) => ({ BAR: [0, 0], REF: [1.7, 1.2] }[n] || OFF(n)));
  faceP("REF", s("s2") - 0.1, s("s3"), 0, 0); faceP("BAR", s("s2") - 0.1, c("s2.liv"), 1.7, 1.2);
  ev("REF", ["armR", Y1, 0.4, 170], ["armR", Y2, 0.9, 170]);
  ev("BAR", ["arms", Y2 + 0.1, 0.8, 40]);
  at("BAR", c("s2.liv"), 0, 0); at("BAR", s("s3") - 0.05, -2.2, 4.5);
  // ---------- s3 you can't book a baby ----------
  jumpAll(s("s3") - 0.05, (n) => ({ BABY: [0, 0], REF: [1.5, 0.9] }[n] || OFF(n)));
  faceP("BABY", s("s3") - 0.1, s("s4"), 1.5, 0.9); faceP("REF", s("s3") - 0.1, s("s4"), 0, 0);
  ev("REF", ["armR", c("s3.cant") - 0.1, c("s3.baby") + 0.4 - c("s3.cant"), 170]);
  ev("BABY", ["jump", c("s3.baby"), 0.9]);
  // ---------- s4 Caicedo can't tackle a baby ----------
  const TK = c("s4.cai") + 0.6;
  jumpAll(s("s4") - 0.05, (n) => ({ BABY: [21, 0.3], CAI: [26.5, -3.4] }[n] || OFF(n)));
  at("BABY", s("s4") + 0.05, 21, 0.3); at("BABY", s("s5") - 0.05, 28.0, 0.5);
  at("CAI", s("s4") + 0.05, 26.5, -3.4); at("CAI", TK, 24.4, -0.9, "o"); at("CAI", c("s4.cant") + 0.4, 24.4, -0.9); at("CAI", s("s5") - 0.05, 23.4, -2.2, "s");
  faceDir("CAI", TK - 0.05, s("s5"), (t) => { const b = path(W.BABY)(t); return [b.x, b.z]; });
  ev("CAI", ["arms", c("s4.cant") - 0.05, c("s4.its") - c("s4.cant") + 0.4, 40], ["lean", TK - 0.2, 0.4, 18]);
  // ---------- s5 follow: the baby points at the camera ----------
  jumpAll(s("s5") - 0.05, (n) => ({ BABY: [0, 0] }[n] || OFF(n)));
  faceP("BABY", s("s5") - 0.1, s("s6"), 2.2, 3.2);
  ev("BABY", ["armR", c("s5.follow") + 0.05, s("s6") - c("s5.follow") - 0.1, 95]);
  // ---------- s6 the goal: thrown in, "handball?", the baby cries, goal given ----------
  const TH = c("s6.throw") + 0.3, IN = TH + 0.7;
  jumpAll(s("s6") - 0.05, (n) => ({ BABY: [45.6, 0.6], GK: [51.6, -0.6], }[n] || OFF(n)));
  faceP("BABY", s("s6") - 0.1, s("s7"), 52.5, 0); faceP("REF", s("s6") - 0.1, s("s7"), 46, 0.6); faceP("GK", s("s6") - 0.1, s("s7"), 40, 0);
  ev("BABY", ["armsUp", c("s6.shoot") + 0.1, TH - c("s6.shoot") - 0.1], ["jump", c("s6.cry"), 1.0]);
  ev("GK", ["dive", IN - 0.05, 0, -1], ["up", c("s6.goal")]);
  at("REF", c("s6.hand") - 0.05, 47.2, -0.6, "j");
  ev("REF", ["arms", c("s6.hand"), 0.9, 60], ["armR", c("s6.goal"), s("s7") - c("s6.goal"), 95]);
  // ---------- s7 asleep on the ball in the centre circle; nobody dares take it ----------
  const SL = c("s7.then") + 0.3;
  const RPOS = (i) => { const a = (i / RING.length) * Math.PI * 2 + 0.4; return [Math.cos(a) * 3.4, Math.sin(a) * 3.4]; };
  jumpAll(s("s7") - 0.05, (n) => { const i = RING.indexOf(n); return i >= 0 ? RPOS(i) : ({ BABY: [-0.88, 0], CAI: [-3.0, -2.2], REF: [2.6, -2.6] }[n] || OFF(n)); });
  faceP("BABY", s("s7") - 0.1, LOOPJ, 2, 0);
  ev("BABY", ["fall", SL, 0, 1]);
  A.BABY.yAt = (t) => (t >= SL && t < LOOPJ - 0.1 ? 0.06 * sstep(SL, SL + 0.35, t) : 0);
  RING.concat(["CAI", "REF"]).forEach((n) => faceP(n, s("s7") - 0.1, LOOPJ, 0, 0));
  const NB = c("s7.nobody");   // Caicedo tiptoes in, reaches, thinks better of it
  at("CAI", NB, -3.0, -2.2); at("CAI", NB + 0.8, -1.4, -1.2, "s"); at("CAI", NB + 1.1, -1.4, -1.2); at("CAI", NB + 1.9, -3.2, -2.4, "s");
  ev("CAI", ["armR", NB + 0.75, 0.4, 60], ["arms", NB + 1.15, 0.7, 40]);
  ev("REF", ["armsUp", c("s7.ft"), 1.2]);
  // ---------- s8 end: push in on the sleeping baby ----------
  // (positions hold from s7)
  // loop back to the hook
  names.forEach((n) => { const p = HK(n); at(n, LOOPJ, p[0], p[1], "j"); at(n, END, p[0], p[1]); });
  ev("BABY", ["up", LOOPJ - 0.05]);
  ev("GK", ["up", LOOPJ - 0.05]);
  for (const n of names) W[n].sort((p, q) => p[0] - q[0]);
  for (const n of names) { const f = faceFn[n], g = A[n].faceAt; A[n].faceAt = (t) => (f ? f(t) : null) || (g ? g(t) : null) || BALLAT(t); }
  function BALLAT(t) { const b = ballAt(t); return [b[0], b[2]]; }

  // ---------------- ball ----------------
  const NONE = [0, -50, 0];
  const HOLD = [45.66, 0.95, 0.62];
  const ball = [
    { t0: 0, k: "at", who: "BABY", dx: 0.32, dz: 0 },
    { t0: s("s2") - 0.05, k: "rest", p: NONE },
    { t0: s("s4") - 0.05, k: "at", who: "BABY", dx: 0.32, dz: 0 },
    { t0: s("s5") - 0.05, k: "rest", p: NONE },
    { t0: s("s6") - 0.05, k: "rest", p: HOLD },
    { t0: TH, t1: IN, k: "fly", a: HOLD, b: [52.9, 1.1, 0.2], h: 0.9 },
    { t0: IN, k: "rest", p: [53.3, 0.12, 0.2] },
    { t0: s("s7") - 0.05, k: "rest", p: [0.02, 0.12, 0] },
    { t0: LOOPJ, k: "at", who: "BABY", dx: 0.32, dz: 0 },
  ];
  const seg = (t) => { let g = ball[0]; for (const b of ball) if (t >= b.t0) g = b; return g; };
  function ballAt(t) { const g = seg(t); if (g.k === "rest") return g.p; if (g.k === "fly") { const f = clamp((t - g.t0) / (g.t1 - g.t0), 0, 1);
      return [lerp(g.a[0], g.b[0], f), 0, lerp(g.a[2], g.b[2], f)]; } const p = path(A[g.who].path)(t); return [p.x, 0, p.z]; }

  // ---------------- camera ----------------
  const sh = [], add = (o) => sh.push(o);
  const cam = (t0, Pp, Tt, fov, extra = {}) => add({ t0, k: "path", P: Pp, T: Tt, fov, blur: 1.2, ...extra });
  const HOOKCAM = { k: "path", P: [[11.2, 0.85, 2.8], [17.4, 0.85, 3.2]], T: [[9.8, 0.55, 0.1], [16.2, 0.55, 0.6]], fov: [54, 52], blur: 1.0 };
  add({ t0: 0, ...HOOKCAM });
  cam(s("s2") + 0.02, [[3.8, 1.65, 6.6], [3.4, 1.6, 6.0]], [[0.7, 1.3, 0.4], [0.7, 1.3, 0.4]], [54, 50], { whip: true });
  cam(c("s2.liv"), [[3.2, 1.7, 8.2], [3.6, 1.7, 8.6]], [[-0.8, 1.2, 2.0], [-1.6, 1.2, 3.6]], [56, 54]);
  cam(s("s3") + 0.02, [[3.4, 1.15, 5.8], [3.1, 1.1, 5.2]], [[0.6, 0.85, 0.3], [0.6, 0.85, 0.3]], [54, 50]);
  cam(s("s4") + 0.02, [[22.5, 1.3, 6.2], [27.0, 1.3, 6.0]], [[22.5, 0.6, 0], [27.5, 0.6, 0]], [56, 54], { ease: "l", whip: true });
  cam(s("s5") + 0.02, [[2.0, 0.95, 3.4], [1.8, 0.9, 3.0]], [[0, 0.7, 0], [0, 0.7, 0]], [52, 48]);
  cam(s("s6") + 0.02, [[40.8, 1.3, 2.6], [41.4, 1.3, 2.4]], [[52, 1.0, 0], [52, 1.0, 0]], [54, 52]);
  cam(c("s6.hand"), [[42.8, 1.1, 3.4], [43.1, 1.05, 3.1]], [[46.3, 0.9, 0.0], [46.3, 0.9, 0.0]], [54, 50], { blend: 0.3 });
  cam(s("s7") + 0.02, [[5.5, 3.6, 7.0], [4.8, 3.2, 6.2]], [[0, 0.3, 0], [0, 0.3, 0]], [56, 54], { whip: true });
  cam(c("s7.nobody"), [[-6.0, 1.7, 4.6], [-5.4, 1.6, 4.2]], [[-1.2, 0.6, -0.6], [-1.2, 0.6, -0.6]], [54, 52]);
  cam(c("s7.ft"), [[4.2, 2.4, 6.4], [4.6, 2.6, 7.0]], [[0, 0.4, 0], [0, 0.4, 0]], [56, 56]);
  cam(s("s8") + 0.02, [[1.6, 0.7, 2.6], [1.25, 0.6, 2.0]], [[-0.1, 0.3, 0], [-0.1, 0.3, 0]], [52, 46]);
  add({ t0: LOOPJ, blend: 0.12, ...HOOKCAM });
  sh.forEach((x, i) => { x.t1 = x.t1 ?? (sh[i + 1] ? sh[i + 1].t0 : END); });
  sh[sh.length - 1].t1 = END;

  // ---------------- overlays ----------------
  const chip = (id, t0, t1, kk, v, cls = "", x = 60, y = 420) => ({ id, t0, t1, from: "right", cls: "chip " + cls, style: `left:${x}px;top:${y}px`,
    html: `<div class="ck">${kk}</div><div class="cv">${v}</div>` });
  const SIM = (id, t0, t1, kk, v, y) => chip(id, t0, t1, kk + " · SIMULATED", v, "sim", 60, y);
  const BIG = { id: "big", t0: -1, t1: c("s1.so") - 0.05, cls: "bigtext", style: "left:40px;top:330px", html: "BARCOLA<br><b>vs BABY?</b>" };
  const overlays = [
    BIG,
    chip("pin", 3.0, LOOPJ, "COMMENT 👇", "Which player should<br>a baby replace next?", "pin", 60, 1460),
    chip("c-red", Y2 + 0.2, c("s2.liv") - 0.05, "REAL LIFE · BARCOLA", "🟨 + 🟨 = 🟥", "dark"),
    chip("c-res", c("s2.liv"), s("s3") - 0.05, "REAL LIFE · 05.12.", "CHELSEA 3–0 LIVERPOOL", "red"),
    SIM("c-tk", c("s4.cant"), s("s5") - 0.05, "CAICEDO", "TACKLES ON A BABY: 0"),
    SIM("c-goal", c("s6.goal") + 0.1, s("s7") - 0.05, "SCORE", "LIVERPOOL 1–0 CHELSEA"),
    SIM("c-ft", c("s7.ft"), s("s8") - 0.05, "FULL TIME", "LIVERPOOL 1–0 CHELSEA"),
    SIM("c-baby", s("s8") + 0.05, LOOPJ, "THE BABY", "1 GOAL · 0 CARDS"),
    chip("c-bar", c("s8.better") - 0.2, LOOPJ, "REAL LIFE · BARCOLA", "0 GOALS · 2 CARDS", "red", 60, 560),
    { ...BIG, id: "big-end", t0: END - 0.3, t1: END + 1 },
  ];
  const bubbles = [
    { who: "REF", t0: Y1, t1: Y2 - 0.05, text: "🟨", cls: "big" },
    { who: "REF", t0: Y2, t1: c("s2.liv") - 0.05, text: "🟨🟥", cls: "big" },
    { who: "REF", t0: c("s3.cant") - 0.05, t1: c("s3.baby") + 0.1, text: "🟨", cls: "big" },
    { who: "BABY", t0: c("s3.baby") + 0.05, t1: s("s4") - 0.05, text: "WAAAH! 😭", cls: "small" },
    { who: "REF", t0: c("s3.baby") + 0.55, t1: s("s4") - 0.05, text: "…never mind.", cls: "small" },
    { who: "BABY", t0: c("s5.follow") + 0.05, t1: s("s6") - 0.05, text: "♥ LIKE + FOLLOW +", cls: "red follow" },
    { who: "REF", t0: c("s6.hand"), t1: c("s6.cry") - 0.05, text: "HANDBALL? 🤨", cls: "small" },
    { who: "BABY", t0: c("s6.cry"), t1: c("s6.goal") + 0.4, text: "WAAAH! 😭", cls: "small" },
    { who: "REF", t0: c("s6.goal") + 0.05, t1: s("s7") - 0.05, text: "…GOAL. 👉", cls: "small" },
    { who: "BABY", t0: SL + 0.4, t1: LOOPJ - 0.1, text: "z z z", cls: "small" },
    { who: "CAI", t0: NB + 1.1, t1: NB + 2.2, text: "…nope.", cls: "small" },
  ];
  const bursts = [];
  return {
    buildWorld: (THREE, scene) => buildStadium(THREE, scene, { crowd: [0x0a3fa0, 0x0a3fa0, 0xc8102e, 0xf4f4f2, 0x0a3fa0, 0x14141f, 0xc8102e, 0xffd23f] }),
    actors: A, ball, shots: sh, overlays, bubbles, bursts,
    grade: "contrast(1.08) saturate(1.15) brightness(1.04)",
    nets: { right: [IN], left: [] }, shake: [IN],
    crowd: (t) => (t >= c("s6.goal") && t < s("s7") ? 0.6 : t >= s("s7") && t < LOOPJ ? 0.02 : 0.15),
    flashes: (t) => (t >= c("s6.goal") && t < s("s7") ? 0.5 : 0.05),
    speedlines: (t) => Math.max(0.5 * (1 - sstep(0.3, 0.6, t)), 0.5 * sstep(END - 0.3, END - 0.15, t)),
  };
}
