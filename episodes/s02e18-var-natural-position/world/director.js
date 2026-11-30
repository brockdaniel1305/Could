// S2E18 "How obvious does a handball have to be for VAR?" - Arsenal 2-2 Man City: the Gyökeres handball (VAR: natural position,
// "tucked in") and the Donnarumma corner (VAR: no foul on the goalkeeper), escalated level by level.
// Arsenal's goal x = -52.5 (the handball happens in Arsenal's box), City's goal x = +52.5 (Donnarumma).
// NEW HOOK RULES: frame 0 = Gyökeres is already catching the ball, no title slam, voice from 0.02 s.
import { path, sstep, clamp, lerp } from "./engine.js";

export default function plot(T) {
  const c = (k) => { if (!(k in T.cue)) throw new Error("cue " + k); return T.cue[k]; };
  const s = (k) => T.start[k];
  const END = T.duration, LOOPJ = END - 0.12;

  const ARS = ["GYO", "TIM", "A3", "A4", "A5"], CTY = ["GVA", "C2", "C3", "C4", "DON"];
  const names = [...ARS, ...CTY, "MGR", "REF"];
  const W = {}; names.forEach((n) => (W[n] = []));
  const at = (n, t, x, z, e) => W[n].push([t, x, z, e]);
  const jumpAll = (t, f) => names.forEach((n) => { const p = f(n); if (p) at(n, t, p[0], p[1], "j"); });
  const OFF = (n) => [90 + names.indexOf(n) * 2, 70];

  // ---------- s1 hook: in Arsenal's box, Gyökeres catches a City cross like a goalkeeper ----------
  const CATCH = 0.35;
  const HOOK = (n) => ({ GYO: [-47.2, 0.6], GVA: [-45.4, -1.2], C2: [-44.2, 1.8], C3: [-44.0, -3.4], TIM: [-49.0, -1.8], REF: [-41, 6] }[n] || OFF(n));
  names.forEach((n) => { const p = HOOK(n); at(n, 0, p[0], p[1]); });

  // ---------- s2 what really happened: the header hits his arm ----------
  const ARM = c("s2.arm") + 0.05;
  jumpAll(s("s2") - 0.05, (n) => ({ GYO: [-47.4, 0.4], GVA: [-45.0, -0.6], C2: [-44.6, 2.2], TIM: [-48.8, -1.8], C3: [-43.6, -2.6], REF: [-40, 7] }[n] ||
    (n === "MGR" ? [-38, 30.5] : OFF(n))));
  at("GVA", ARM - 0.7, -44.0, -0.4); at("GVA", ARM - 0.25, -45.0, -0.6, "o");

  // ---------- s3 / s4 the level ladder starts: hand juggling ----------
  jumpAll(s("s3") - 0.05, (n) => ({ GYO: [-46.8, 0.4], GVA: [-45.0, -1.6], C2: [-44.4, 1.9], REF: [-42, 4] }[n] || OFF(n)));

  // ---------- s5 level three: a throw-in into City's goal ----------
  jumpAll(s("s5") - 0.05, (n) => ({ GYO: [43.5, 1.5], DON: [51.4, 0.2], C4: [46.5, -2.5], C2: [45.5, 3.4], REF: [40, 8] }[n] || OFF(n)));
  const THROW = c("s5.thr") + 0.25;

  // ---------- s6 face to face ----------
  jumpAll(s("s6") - 0.05, (n) => ({ GYO: [-0.65, 0], GVA: [0.65, 0], REF: [0, -2.4] }[n] || OFF(n)));

  // ---------- s7 Donnarumma: the corner (real), then level four: Arsenal carry him out of his goal ----------
  const CORNER = c("s7.city") - 0.3, HEAD = c("s7.city") + 0.9, CARRY0 = c("s7.carry") - 0.1, TAP = c("s7.var") - 0.55;
  jumpAll(s("s7") - 0.05, (n) => ({ DON: [51.6, 0.3], TIM: [48.6, 0.8], A3: [50.4, 1.4], A4: [49.6, -1.0], A5: [48.0, -2.4], C2: [47.5, -3.2], C4: [46.6, -1.4], REF: [42, 8] }[n] || OFF(n)));
  at("TIM", HEAD - 0.4, 48.6, 0.8); at("TIM", HEAD, 49.8, 0.4, "o");
  // the carry: three Arsenal players pick him up and walk him out of the goal
  const CX = (t) => [lerp(51.6, 47.2, sstep(CARRY0 + 0.3, c("s7.var") - 0.1, t)), lerp(0.3, 4.8, sstep(CARRY0 + 0.3, c("s7.var") - 0.1, t))];
  at("A3", CARRY0, 51.2, 0.9); at("A4", CARRY0, 51.6, -0.3); at("A5", CARRY0, 52.0, 0.9);
  at("A3", c("s7.var") - 0.1, 46.8, 5.4, "s"); at("A4", c("s7.var") - 0.1, 47.2, 4.2, "s"); at("A5", c("s7.var") - 0.1, 47.6, 5.4, "s");
  at("DON", CARRY0 + 0.3, 51.6, 0.3); at("DON", c("s7.var") - 0.1, 47.2, 4.8, "s");
  at("TIM", TAP - 0.5, 49.0, 0.2); at("TIM", TAP, 51.0, 0.0, "o");

  // ---------- s8 level five: the ball goes in his bag, he walks home past the empty VAR room ----------
  jumpAll(s("s8") - 0.05, (n) => ({ GYO: [-1.0, 24.0], MGR: [4.2, 30.4], REF: [-6, 20] }[n] || OFF(n)));
  at("GYO", c("s8.bag") + 0.6, -1.0, 24.0); at("GYO", s("s9") - 0.1, 2.0, 31.5, "l");

  // ---------- s9 the question ----------
  // ---------- s9 the twist: a City finger touches the ball -> instant penalty for Arsenal ----------
  const FING = c("s9.finger") + 0.8;
  jumpAll(s("s9") - 0.05, (n) => ({ C2: [47.2, 0.9], C3: [48.6, -1.6], C4: [46.2, -2.2], GVA: [49.2, 2.0], DON: [51.6, 0.2], GYO: [45.4, -2.9], TIM: [44.8, -1.4], REF: [46.0, -3.9] }[n] || OFF(n)));
  jumpAll(s("s10") - 0.05, (n) => ({ GYO: [0, 0], GVA: [1.5, -1.2], C2: [2.6, -1.6], TIM: [-1.5, -1.2] }[n] || OFF(n)));

  // loop back into the hook
  names.forEach((n) => { const p = HOOK(n); at(n, LOOPJ, p[0], p[1], "j"); at(n, END, p[0], p[1]); });
  for (const n of names) W[n].sort((p, q) => p[0] - q[0]);

  // ---------------- actors ----------------
  const A = {};
  for (const n of names) {
    const ev = [];
    if (n === "GYO") ev.push(["armsUp", 0, s("s2") - 0.05], ["armsUp", LOOPJ, 1],
      ["arms", c("s4.jug") - 0.1, s("s5") - c("s4.jug"), 150], ["armsUp", c("s5.thr") - 0.4, 0.75], ["arms", s("s10") - 0.1, END - s("s10") - 0.2, 40], ["armsUp", c("s9.ars") - 0.1, 1.0]);
    if (["GVA", "C2", "C3"].includes(n)) ev.push(["armR", 0.9 + CTY.indexOf(n) * 0.1, s("s2") - 1.0, 160], ["armR", c("s4.nat") - 0.1, s("s5") - c("s4.nat"), 160]);
    if (n === "GVA") ev.push(["leap", ARM - 0.35, 0.5, 0.45], ["arms", c("s6.worse"), s("s7") - c("s6.worse") - 0.1, 150]);
    if (n === "C2") ev.push(["armR", FING - 0.3, 1.2, 75]);
    if (["C2", "C3", "C4", "GVA"].includes(n)) ev.push(["fall", c("s9.ars") + 0.05 * CTY.indexOf(n), 0, CTY.indexOf(n) % 2 ? 1 : -1], ["up", s("s10") - 0.1]);
    if (n === "REF") ev.push(["armR", c("s9.pen") - 0.1, s("s10") - c("s9.pen"), 60]);
    if (n === "MGR") ev.push(["armsUp", c("s2.nopen"), 1.0], ["fall", c("s8.nat") - 0.2, 0, 1]);
    if (n === "DON") ev.push(["fall", CARRY0 + 0.25, 0, 1], ["up", s("s8") - 0.1], ["armR", s("s5") - 0.05, 0.1, 0]);
    if (["A3", "A4", "A5"].includes(n)) ev.push(["armsUp", CARRY0 + 0.2, c("s7.var") - CARRY0]);
    if (n === "TIM") ev.push(["leap", HEAD - 0.3, 0.5, 0.5], ["armsUp", TAP + 0.3, 1.0]);
    A[n] = { path: W[n], ev, h: n === "DON" ? 1.98 : 1.82, unit: 360, stride: 1.9, autoFlip: true,
      yAt: n === "DON" ? (t) => (t > CARRY0 + 0.25 && t < s("s8") ? 1.05 * sstep(CARRY0 + 0.25, CARRY0 + 0.5, t) : 0) : undefined };
  }

  // ---------------- ball ----------------
  const ball = [
    { t0: 0, t1: CATCH, k: "fly", a: [-46.7, 2.45, 0.45], b: [-47.2, 2.05, 0.8], h: 0.05 },
    { t0: CATCH, k: "at", who: "GYO", dx: 0.0, dz: 0.2, y: 2.05 },
    { t0: s("s2") - 0.05, k: "rest", p: [-38, 2.6, -1.0] },
    { t0: s("s2") + 0.3, t1: ARM - 0.3, k: "fly", a: [-38, 2.6, -1.0], b: [-45.0, 2.3, -0.6], h: 1.0 },
    { t0: ARM - 0.3, t1: ARM, k: "fly", a: [-45.0, 2.3, -0.6], b: [-47.2, 1.3, 0.55], h: 0.05 },
    { t0: ARM, t1: ARM + 0.6, k: "fly", a: [-47.2, 1.3, 0.55], b: [-48.0, 0, 1.6], h: 0.3, ease: "o" },
    { t0: ARM + 0.6, k: "rest", p: [-48.0, 0, 1.6] },
    { t0: s("s3") - 0.05, k: "at", who: "GYO", dx: 0.45, dz: 0.1 },
    { t0: c("s4.jug") - 0.1, k: "toss", who: "GYO", y: 1.95, amp: 0.7, f: 5.5, dz: 0.18 },
    { t0: s("s5") - 0.05, k: "at", who: "GYO", dx: 0, dz: 0.18, y: 2.2 },
    { t0: THROW, t1: THROW + 0.55, k: "fly", a: [43.5, 2.2, 1.7], b: [53.2, 1.4, 0.8], h: 0.8 },
    { t0: THROW + 0.55, k: "rest", p: [53.4, 0.1, 0.8] },
    { t0: s("s6") - 0.05, k: "rest", p: [0, 0, 0.6] },
    { t0: s("s7") - 0.05, k: "rest", p: [52.5, 0, -10] },
    { t0: CORNER, t1: HEAD, k: "fly", a: [52.5, 0, -10], b: [49.9, 2.0, 0.4], h: 3.0 },
    { t0: HEAD, t1: HEAD + 0.6, k: "fly", a: [49.9, 2.0, 0.4], b: [50.9, 0, 0.4], h: 0.2 },
    { t0: HEAD + 0.6, k: "rest", p: [50.9, 0, 0.4] },
    { t0: TAP, t1: TAP + 0.35, k: "fly", a: [51.2, 0, 0.1], b: [53.4, 0.3, 0.3], h: 0.1 },
    { t0: TAP + 0.35, k: "rest", p: [53.5, 0.1, 0.3] },
    { t0: s("s8") - 0.05, k: "at", who: "GYO", dx: 0.45, dz: 0.1 },
    { t0: c("s8.bag") + 0.45, k: "rest", p: [0, -50, 0] },
    { t0: s("s9") - 0.05, k: "rest", p: [43.5, 0, -1.2] },
    { t0: c("s9.finger") - 0.3, t1: FING, k: "fly", a: [43.5, 0, -1.2], b: [48.0, 1.42, 1.35], h: 0.8 },
    { t0: FING, t1: FING + 0.6, k: "fly", a: [48.0, 1.42, 1.35], b: [48.6, 0, 1.9], h: 0.2, ease: "o" },
    { t0: FING + 0.6, k: "rest", p: [48.2, 0, 1.8] },
    { t0: c("s9.pen") + 0.3, k: "rest", p: [41.5, 0, 0] },
    { t0: s("s10") - 0.05, k: "rest", p: [0, -50, 0] },
    { t0: LOOPJ, k: "rest", p: [-46.7, 2.45, 0.45] },
  ];

  // ---------------- props ----------------
  const PS = {}; const pos = (n, t) => { const p = (PS[n] = PS[n] || path(A[n].path))(t); return [p.x, p.z]; };
  const props = {
    bag: { h: 0.55, unit: 170, at: (t) => { const p = pos("GYO", t); return [p[0] + 0.42, 0.35, p[1] + 0.15]; }, only: [s("s8") - 0.05, LOOPJ] },
    varroom: { h: 1.8, unit: 360, at: () => [-0.2, 0, 32.6], only: [s("s8") - 0.05, LOOPJ] },
  };

  // ---------------- camera ----------------
  const sh = [], add = (o) => sh.push(o);
  const HOOKCAM = { k: "path", P: [[-45.2, 1.75, 3.6], [-45.6, 1.75, 3.2]], T: [[-47.2, 1.75, 0.6], [-47.2, 1.75, 0.6]], fov: [50, 46], blur: 1.4 };
  add({ t0: 0, ...HOOKCAM });
  add({ t0: s("s2") + 0.05, whip: true, k: "path", P: [[-41.0, 2.2, 6.5], [-41.8, 2.0, 5.6]], T: [[-46.0, 1.3, 0], [-46.4, 1.3, 0]], fov: [52, 50], blur: 1.0 });
  add({ t0: ARM - 0.35, blend: 0.3, k: "path", P: [[-45.2, 1.5, 3.0], [-45.4, 1.5, 2.8]], T: [[-47.2, 1.3, 0.5], [-47.2, 1.3, 0.5]], fov: [44, 40], blur: 1.8 });
  add({ t0: c("s2.nopen") - 0.05, whip: true, k: "path", P: [[-36.2, 1.6, 34.0], [-36.4, 1.6, 33.6]], T: [[-38, 1.3, 30.5], [-38, 1.3, 30.5]], fov: [46, 42], blur: 1.8 });
  add({ t0: s("s3") + 0.05, whip: true, k: "path", P: [[-45.6, 1.6, 3.6], [-45.9, 1.6, 3.1]], T: [[-46.8, 1.5, 0.4], [-46.8, 1.55, 0.4]], fov: [46, 42], blur: 1.8 });
  add({ t0: s("s4") + 0.05, blend: 0.3, k: "path", P: [[-44.4, 1.7, 4.6], [-44.8, 1.7, 4.2]], T: [[-46.4, 1.6, 0.4], [-46.4, 1.6, 0.4]], fov: [50, 48], blur: 1.4 });
  add({ t0: s("s5") + 0.05, whip: true, k: "path", P: [[39.5, 1.9, 2.4], [40.2, 1.9, 2.2]], T: [[50, 1.2, 0.8], [50.5, 1.2, 0.6]], fov: [54, 52], blur: 1.0 });
  add({ t0: s("s6") + 0.05, whip: true, k: "path", P: [[0, 1.3, 5.2], [0, 1.3, 4.7]], T: [[0, 1.25, 0], [0, 1.25, 0]], fov: [48, 44], blur: 2.0 });
  add({ t0: s("s7") + 0.05, whip: true, k: "path", P: [[44.6, 2.0, 4.8], [45.2, 1.9, 4.4]], T: [[50.8, 1.1, 0.2], [50.8, 1.1, 0.2]], fov: [54, 52], blur: 1.0 });
  add({ t0: CARRY0 - 0.05, whip: true, k: "path", P: [[44.0, 1.6, 9.5], [43.6, 1.6, 9.8]], T: [[49.4, 1.1, 2.2], [47.8, 1.1, 3.8]], fov: [54, 54], blur: 1.0, ease: "l" });
  add({ t0: s("s8") + 0.05, whip: true, k: "follow", who: "GYO", off: [[-1.6, 1.6, -4.6], [-1.6, 1.6, -4.8]], look: [0.6, 1.0, 3.0], fov: [54, 54], blur: 1.2 });
  add({ t0: s("s9") + 0.05, whip: true, k: "path", P: [[43.2, 1.6, 4.6], [43.8, 1.6, 4.2]], T: [[47.6, 1.1, 0.4], [47.6, 1.1, 0.4]], fov: [52, 50], blur: 1.2 });
  add({ t0: FING - 0.15, blend: 0.2, k: "path", P: [[45.0, 1.5, 4.0], [45.2, 1.5, 3.7]], T: [[47.4, 1.15, 0.9], [47.4, 1.15, 0.9]], fov: [46, 42], blur: 2.0 });
  add({ t0: c("s9.pen") - 0.05, whip: true, k: "path", P: [[42.6, 1.8, 6.2], [42.2, 1.9, 6.8]], T: [[47.6, 0.9, 0.2], [47.6, 0.9, 0.2]], fov: [54, 56], blur: 1.0 });
  add({ t0: s("s10") + 0.05, whip: true, k: "path", P: [[0, 1.4, 5.0], [0, 1.4, 4.4]], T: [[0.3, 1.15, -0.6], [0.3, 1.15, -0.6]], fov: [52, 48], blur: 1.6 });
  add({ t0: LOOPJ, blend: 0.12, ...HOOKCAM });
  sh.forEach((x, i) => { x.t1 = x.t1 ?? (sh[i + 1] ? sh[i + 1].t0 : END); });
  sh[sh.length - 1].t1 = END;

  // ---------------- overlays ----------------
  const chip = (id, t0, t1, kk, v, x, y, cls = "", from = "right") => ({ id, t0, t1, from, cls: "chip " + cls, style: `left:${x}px;top:${y}px`,
    html: `<div class="ck">${kk}</div><div class="cv">${v}</div>` });
  const VARC = (id, t0, t1, v) => chip(id, t0, t1, "VAR ✅ CHECK COMPLETE", v, 90, 420, "var");
  const LVL = (id, t0, t1, n, v) => chip(id, t0, t1, `LEVEL ${n}`, v, 60, 610, "lvl", "left");
  const slam = (id, t0, t1, html, top, size = 96) => ({ id, t0, t1, slam: true, cls: "slam", style: `top:${top}px;font-size:${size}px`, html });
  const overlays = [
    { id: "top", t0: -1, t1: s("s2") - 0.05, cls: "topline", style: "left:60px;top:330px", html: "ARSENAL vs <b>CITY</b> · VAR" },
    VARC("v1", c("s1.var") - 0.05, s("s2") - 0.05, "NATURAL POSITION"),
    chip("c-stop", c("s2.stop"), c("s2.arm") - 0.05, "ARSENAL 2–2 CITY", "90+' · STOPPAGE TIME", 60, 420, "dark"),
    chip("c-arm", c("s2.arm"), c("s2.tuck") - 0.05, "GVARDIOL HEADER", "→ GYÖKERES' ARM", 60, 420, "dark"),
    chip("c-tuck", c("s2.tuck"), c("s2.nopen") - 0.05, "VAR DECISION", "ARM \"TUCKED IN\"", 80, 420, "var"),
    chip("c-nopen", c("s2.nopen"), s("s3") - 0.05, "CITY: VERY DISAPPOINTED", "NO PENALTY", 100, 420, "red"),
    LVL("l1", c("s3.how"), s("s4") - 0.05, 1, "REAL LIFE ✅"),
    LVL("l2", c("s4.l2"), s("s5") - 0.05, 2, "HAND JUGGLING"),
    VARC("v2", c("s4.nat") - 0.05, s("s5") - 0.05, "NATURAL POSITION"),
    LVL("l3", c("s5.l3"), s("s6") - 0.05, 3, "THROW-IN GOAL"),
    VARC("v3", c("s5.nat") - 0.05, s("s6") - 0.05, "NATURAL POSITION"),
    chip("c-don", c("s7.city"), CARRY0 - 0.05, "SAME GAME · CORNER", "FOUL ON DONNARUMMA?", 40, 420, "dark"),
    LVL("l4", CARRY0, s("s8") - 0.05, 4, "CARRY THE KEEPER"),
    VARC("v4", c("s7.nofoul") - 0.05, s("s8") - 0.05, "NO FOUL ON THE GOALKEEPER"),
    LVL("l5", c("s8.l5"), s("s9") - 0.05, 5, "BALL IN THE BAG"),
    VARC("v5", c("s8.nat") - 0.05, s("s9") - 0.05, "NATURAL POSITION"),
    chip("c-exp", c("s3.exp"), c("s3.how") - 0.05, "THE COULD? LAB", "VAR EXPERIMENT 🧪", 80, 420, "gold"),
    chip("c-fing", c("s9.finger") + 0.2, c("s9.pen") - 0.05, "99' · CITY PLAYER", "1 FINGER → BALL", 80, 420, "dark"),
    { id: "vpen", t0: c("s9.pen") - 0.05, t1: s("s10") - 0.05, from: "right", cls: "chip varred", style: "left:80px;top:420px",
      html: `<div class="ck">VAR ❌ CHECK COMPLETE</div><div class="cv">PENALTY · ARSENAL</div>` },
    chip("c-who", c("s10.cm"), LOOPJ, "COMMENT · YES or NO", "PENALTY or NOT?", 100, 420, "red"),
  ];
  // the VAR chip with the long text needs a smaller font
  overlays.find((o) => o.id === "v4").html = `<div class="ck">VAR ✅ CHECK COMPLETE</div><div class="cv" style="font-size:46px">NO FOUL ON THE GOALKEEPER</div>`;
  const bubbles = [
    { who: "C2", t0: 0.9, t1: c("s1.var") - 0.1, text: "HANDBALL!!", cls: "city small" },
    { who: "GYO", t0: c("s3.how") + 0.2, t1: s("s4") - 0.1, text: "HEH.", cls: "ars small" },
    { who: "REF", t0: c("s6.follow") + 0.05, t1: c("s6.worse") - 0.05, text: "♥ LIKE + FOLLOW +", cls: "red follow" },
    { who: "GVA", t0: c("s6.worse"), t1: s("s7") - 0.1, text: "PENALTY!", cls: "city" },
    { who: "GYO", t0: c("s6.worse") + 0.3, t1: s("s7") - 0.1, text: "NO!", cls: "ars" },
    { who: "DON", t0: CARRY0 + 0.6, t1: c("s7.var") - 0.1, text: "HELLO?!", cls: "city small" },
    { who: "GYO", t0: c("s8.home") + 0.2, t1: s("s9") - 0.1, text: "BYE!", cls: "ars small" },
    { who: "C2", t0: FING + 0.3, t1: c("s9.pen") - 0.1, text: "OOPS?", cls: "city small" },
    { who: "GYO", t0: c("s9.ars") + 0.1, t1: s("s10") - 0.1, text: "FINALLY!", cls: "ars small" },
  ];
  const bursts = [{ who: "GYO", t: CATCH, text: "CATCH!" }, { who: "GYO", t: ARM, text: "ARM?" }];

  return {
    actors: A, ball, shots: sh, overlays, bubbles, bursts, props,
    grade: "contrast(1.12) saturate(1.2) brightness(0.97)",
    nets: { right: [THROW + 0.5, TAP + 0.3, HEAD + 0.5], left: [] }, shake: [CATCH, ARM],
    crowd: (t) => (t < 1.5 || (t > THROW && t < THROW + 2) || (t > TAP && t < TAP + 2) ? 0.45 : 0.15),
    flashes: (t) => 0.06,
    speedlines: (t) => Math.max(0.5 * (1 - sstep(0.25, 0.45, t)), 0.5 * sstep(END - 0.3, END - 0.15, t)),
  };
}
