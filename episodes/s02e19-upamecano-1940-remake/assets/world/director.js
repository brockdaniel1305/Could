// S2E19 "Could Dayot Upamecano have stopped the 1940 invasion of France?" (remake of 004/011) - Ardennes forest with chalk
// pitch lines, a column of neutral grey tanks and soldiers driving west (-x) on a forest road (z ~ 0), the Maginot Line north of the road.
// Upamecano defends France (west). Hook: frame 0 he is already sliding into a tank. A spoken fact/gag at least every ~5 s.
import { path, sstep, clamp, lerp } from "./engine.js";

function buildForest(THREE, scene) {
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rnd = mulberry(7);
  // sky: early-morning gradient
  { const c = document.createElement("canvas"); c.width = 64; c.height = 512; const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5e7fa8"); gr.addColorStop(0.6, "#a9bfd0"); gr.addColorStop(1, "#d9d2bd");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 512); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; scene.background = tx; }
  scene.fog = new THREE.Fog(0xb8c3c4, 40, 150);
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3d4a2a, 0.7));
  const key = new THREE.DirectionalLight(0xfff0d8, 1.0); key.position.set(-30, 60, 40); scene.add(key);
  // ground: forest floor with a dirt road along x and chalk "pitch" lines in the clearing
  const cv = document.createElement("canvas"); cv.width = 2048; cv.height = 1024; const x = cv.getContext("2d");
  x.fillStyle = "#4f6b34"; x.fillRect(0, 0, 2048, 1024);
  for (let k = 0; k < 2600; k++) { x.fillStyle = ["rgba(70,90,40,0.5)", "rgba(110,95,55,0.35)", "rgba(40,60,30,0.4)"][k % 3]; x.fillRect(rnd() * 2048, rnd() * 1024, 6 + rnd() * 18, 4 + rnd() * 10); }
  const S = 2048 / 200;   // px per metre (ground is 200 x 100 m)
  const gx = (m) => 1024 + m * S, gz = (m) => 512 + m * S;
  x.fillStyle = "#8a7550"; x.fillRect(0, gz(-3.2), 2048, 6.4 * S);
  x.fillStyle = "rgba(60,45,30,0.5)"; for (let k = 0; k < 400; k++) x.fillRect(rnd() * 2048, gz(-3) + rnd() * 6 * S, 14, 3);
  x.strokeStyle = "rgba(245,245,240,0.92)"; x.lineWidth = 0.18 * S;
  x.strokeRect(gx(-30), gz(-12), 34 * S, 24 * S); x.beginPath(); x.moveTo(gx(4), gz(-12)); x.lineTo(gx(4), gz(12)); x.stroke();
  x.beginPath(); x.arc(gx(4), gz(0), 5 * S, 0, Math.PI * 2); x.stroke(); x.strokeRect(gx(-30), gz(-6), 8 * S, 12 * S);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshLambertMaterial({ map: tx })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), mat(0x3f5a2c)); far.rotation.x = -Math.PI / 2; far.position.y = -0.05; scene.add(far);
  // trees: everywhere except the road and the clearing
  const trunkG = new THREE.CylinderGeometry(0.25, 0.35, 4, 6), crownG = new THREE.ConeGeometry(2.2, 7, 7);
  const greens = [0x2f5a2a, 0x3a6a30, 0x2a4f26, 0x41733a];
  for (let k = 0; k < 700; k++) {
    const tx0 = -110 + rnd() * 220, tz = -70 + rnd() * 140;
    if (Math.abs(tz) < 5.5) continue;                                   // road
    if (tx0 > -32 && tx0 < 8 && Math.abs(tz) < 14) continue;            // clearing (the "pitch")
    if (tx0 > 8 && tx0 < 34 && tz < -10 && tz > -26) continue;          // in front of the Maginot Line
    const s = 0.8 + rnd() * 0.7;
    const tr = new THREE.Mesh(trunkG, mat(0x5a3a20)); tr.position.set(tx0, 2 * s, tz); tr.scale.set(s, s, s); scene.add(tr);
    const cr = new THREE.Mesh(crownG, mat(greens[k % 4])); cr.position.set(tx0, (4 + 3.5) * s, tz); cr.scale.set(s, s, s); scene.add(cr);
  }
  return { crowd: () => {}, flashAt: () => {}, boardsAt: () => {}, nets: {} };
}

export default function plot(T) {
  const c = (k) => { if (!(k in T.cue)) throw new Error("cue " + k); return T.cue[k]; };
  const s = (k) => T.start[k];
  const END = T.duration, LOOPJ = END - 0.12;

  const TK = ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8"], SO = ["S1", "S2", "S3", "S4", "S5", "S6"];
  const names = ["UPA", ...TK, ...SO, "REF", "LIN"];
  const W = {}; names.forEach((n) => (W[n] = []));
  const at = (n, t, x, z, e) => W[n].push([t, x, z, e]);
  const jumpAll = (t, f) => names.forEach((n) => { const p = f(n); if (p) at(n, t, p[0], p[1], "j"); });
  const OFF = (n) => [150 + names.indexOf(n) * 3, 80];
  const COL = (n, x0) => { const i = TK.indexOf(n), j = SO.indexOf(n);   // the marching column: tanks on the road, soldiers beside it
    if (i >= 0) return [x0 + i * 9, (i % 2 ? 0.8 : -0.8)]; if (j >= 0) return [x0 + 3 + j * 6, j % 2 ? 4.4 : -4.4]; return null; };

  // ---------- s1 hook: frame 0 = Upamecano already sliding into the first tank; then the endless column behind it ----------
  const HIT = 0.5;
  const HOOK = (n) => (n === "UPA" ? [-1.2, 0.4] : n === "T1" ? [2.6, -0.2] : COL(n, 13) || OFF(n));
  names.forEach((n) => { const p = HOOK(n); at(n, 0, p[0], p[1]); });
  at("UPA", HIT, 0.5, 0.4, "o"); at("UPA", HIT + 0.5, 0.8, 0.4, "o");
  TK.slice(1).forEach((n) => { const p = COL(n, 13); at(n, s("s2") - 0.05, p[0] - 4, p[1], "l"); });
  SO.forEach((n) => { const p = COL(n, 13); at(n, s("s2") - 0.05, p[0] - 4, p[1], "l"); });

  // ---------- s2 quick facts: the column rolls west through the forest ----------
  jumpAll(s("s2") - 0.04, (n) => COL(n, 30) || OFF(n));
  names.forEach((n) => { const p = COL(n, 30); if (p) at(n, s("s3") - 0.05, p[0] - 22, p[1], "l"); });

  // ---------- s3 the Maginot Line (north of the road) - the column simply drives around it ----------
  jumpAll(s("s3") - 0.04, (n) => COL(n, 40) || OFF(n));
  names.forEach((n) => { const p = COL(n, 40); if (p) at(n, s("s4") - 0.05, p[0] - 30, p[1], "l"); });

  // ---------- s4 defending France: one man ----------
  const LINEUP = (n) => { const i = TK.indexOf(n), j = SO.indexOf(n);
    if (i >= 0) return [6 + Math.floor(i / 4) * 9, -6 + (i % 4) * 4]; if (j >= 0) return [4.5 + (j % 2) * 9, -7 + Math.floor(j / 2) * 7]; return null; };
  jumpAll(s("s4") - 0.04, (n) => (n === "UPA" ? [-14, 0] : LINEUP(n) || (n === "REF" ? [-8, 9] : OFF(n))));
  at("UPA", c("s4.upa") - 0.4, -14, 0); at("UPA", c("s4.upa") + 0.8, -6, 0, "o");

  // ---------- s5 phase one: a high line across the whole forest (he shuffles side to side, the tanks stop) ----------
  jumpAll(s("s5") - 0.04, (n) => (n === "UPA" ? [-5, 0] : LINEUP(n) || OFF(n)));
  [[c("s5.line"), -5, -7], [c("s5.forest") - 0.2, -5, 7], [c("s5.forest") + 1.1, -5, -7], [c("s5.none") - 0.1, -5, 6], [s("s6") - 0.2, -5, 0]]
    .forEach(([t, x, z]) => at("UPA", t, x, z, "s"));
  TK.slice(0, 4).forEach((n, i) => { const p = LINEUP(n); at(n, c("s5.line") + 0.2, p[0] - 4, p[1], "s"); at(n, c("s5.none"), p[0], p[1], "o"); });

  // ---------- s6 phase two: twenty tonnes vs ninety kilos - sliding tackle, the tank is booked ----------
  const SLIDE = c("s6.slide") + 0.05, TIP = SLIDE + 0.35;
  jumpAll(s("s6") - 0.04, (n) => (n === "UPA" ? [-6, 0.4] : n === "T2" ? [2.5, -0.3] : n === "REF" ? [-9, 7] : OFF(n)));
  at("T2", c("s6.t20"), 2.5, -0.3); at("T2", SLIDE + 0.2, 0.4, -0.3, "l");
  at("UPA", SLIDE - 0.25, -6, 0.4); at("UPA", TIP, -0.6, 0.4, "o"); at("UPA", TIP + 0.4, -0.2, 0.4, "o");
  at("REF", c("s6.booked") - 0.6, -9, 7); at("REF", c("s6.booked") - 0.05, -1.5, 2.6, "o");

  // ---------- s7 like + follow ----------
  jumpAll(s("s7") - 0.04, (n) => (n === "UPA" ? [-0.7, 0] : n === "REF" ? [0.8, -0.4] : OFF(n)));

  // ---------- s8 phase three: the offside trap - the army in a line, he steps up, the linesman's flag goes up ----------
  const OFFL = (n) => { const i = TK.indexOf(n), j = SO.indexOf(n);
    if (i >= 0) return [5 + (i % 2) * 6, -9 + i * 2.5]; if (j >= 0) return [2.2, -8 + j * 3.2]; return null; };
  jumpAll(s("s8") - 0.04, (n) => (n === "UPA" ? [-2, 0.6] : n === "LIN" ? [1.6, 12.5] : OFFL(n) || OFF(n)));
  at("UPA", c("s8.trap") + 0.2, -2, 0.6); at("UPA", c("s8.trap") + 1.1, 4.0, 0.6, "o");

  // ---------- s9 so yes, he stops them... then one simple pass under zero pressure ----------
  const PASS = c("s9.pass") + 0.5;
  jumpAll(s("s9") - 0.04, (n) => (n === "UPA" ? [-8, 0.3] : n === "S1" ? [3, 3.5] : TK.includes(n) ? [12 + TK.indexOf(n) * 9, TK.indexOf(n) % 2 ? 0.8 : -0.8] : OFF(n)));

  // ---------- s10 ...and the entire army walks past him ----------
  jumpAll(s("s10") - 0.04, (n) => (n === "UPA" ? [-8, 0.3] : COL(n, 2) || OFF(n)));
  names.forEach((n) => { const p = COL(n, 2); if (p) at(n, s("s11") - 0.05, p[0] - 26, p[1], "l"); });

  // ---------- s11 the question ----------
  jumpAll(s("s11") - 0.04, (n) => (n === "UPA" ? [-0.4, 0] : n === "T1" ? [5, -1.5] : n === "S1" ? [2.4, 1.8] : OFF(n)));

  // loop back into the hook
  names.forEach((n) => { const p = HOOK(n); at(n, LOOPJ, p[0], p[1], "j"); at(n, END, p[0], p[1]); });
  for (const n of names) W[n].sort((p, q) => p[0] - q[0]);

  // ---------------- actors ----------------
  const A = {};
  for (const n of names) {
    const ev = [], isTank = TK.includes(n);
    if (n === "UPA") ev.push(["fall", -0.4, 0, 1], ["up", HIT + 0.55], ["wide", HIT + 1.0, 1.6],
      ["stance", c("s4.upa") + 0.8, s("s5") - c("s4.upa") - 0.8], ["arms", c("s4.best"), 1.2, 60],
      ["fall", SLIDE - 0.1, 0, 1], ["up", TIP + 0.6], ["armsUp", c("s6.all"), 0.9],
      ["armR", c("s8.trap"), 0.9, 170], ["arms", c("s9.yes"), 1.0, 40],
      ["armsUp", c("s10.army") + 0.2, s("s11") - c("s10.army") - 0.3], ["dizzy", c("s10.army") + 0.4, s("s11") - c("s10.army") - 0.5],
      ["fall", LOOPJ - 0.36, 0, 1]);
    if (n === "T1") ev.push(["fall", HIT, 0, 1], ["up", s("s2") - 0.1], ["fall", LOOPJ + 0.12 + HIT, 0, 1]);
    if (n === "T2") ev.push(["fall", TIP, 0, -1], ["up", s("s7") - 0.1]);
    if (n === "REF") ev.push(["armR", c("s6.booked"), s("s7") - c("s6.booked") - 0.05, 170]);
    if (n === "LIN") ev.push(["armR", c("s8.off") - 0.1, s("s9") - c("s8.off"), 170]);
    if (SO.includes(n)) ev.push(["arms", c("s8.off") + 0.1 + SO.indexOf(n) * 0.05, 1.2, 150]);
    if (n === "S1") ev.push(["armsUp", PASS + 0.8, 1.2]);
    A[n] = isTank
      ? { path: W[n], ev, h: 2.6, unit: 300, stride: 3, autoFlip: true, faceX: -1, dust: true }
      : { path: W[n], ev, h: n === "UPA" ? 1.86 : 1.8, unit: 360, stride: 1.9, autoFlip: true, faceX: n === "UPA" ? 1 : -1 };
  }

  // ---------------- ball ----------------
  const ball = [
    { t0: 0, t1: HIT, k: "fly", a: [-0.6, 0, 0.6], b: [0.9, 0, 0.7], h: 0.05 },
    { t0: HIT, t1: HIT + 0.9, k: "fly", a: [0.9, 0, 0.7], b: [-2.8, 0, 2.6], h: 0.9, ease: "o" },
    { t0: HIT + 0.9, k: "rest", p: [-2.8, 0, 2.6] },
    { t0: s("s2") - 0.05, k: "rest", p: [0, -50, 0] },
    { t0: s("s6") - 0.05, k: "rest", p: [1.6, 0, 0.2] },
    { t0: SLIDE + 0.1, t1: TIP + 0.5, k: "fly", a: [0.2, 0, 0.3], b: [-4, 0, 2.4], h: 0.6, ease: "o" },
    { t0: TIP + 0.5, k: "rest", p: [-4, 0, 2.4] },
    { t0: s("s7") - 0.05, k: "rest", p: [0, -50, 0] },
    { t0: s("s9") - 0.05, k: "at", who: "UPA", dx: 0.5, dz: 0 },
    { t0: PASS, t1: PASS + 2.2, k: "fly", a: [-7.5, 0, 0.3], b: [2.6, 0, 3.4], h: 0.02, ease: "o" },     // the slowest pass in history
    { t0: PASS + 2.2, k: "at", who: "S1", dx: 0.5, dz: 0 },
    { t0: s("s10") - 0.05, k: "rest", p: [0, -50, 0] },
    { t0: LOOPJ, t1: END + HIT, k: "fly", a: [-0.6, 0, 0.6], b: [1.2, 0, 0.7], h: 0.05 },
  ];

  // ---------------- props ----------------
  const PS = {}; const pos = (n, t) => { const p = (PS[n] = PS[n] || path(A[n].path))(t); return [p.x, p.z]; };
  const props = {
    wall: { h: 3.2, unit: 280, at: () => [21, 0, -19], only: [s("s3") - 0.05, s("s4") - 0.05] },
    card: { h: 0.4, unit: 120, at: (t) => { const p = pos("REF", t); return [p[0] + 0.55, 2.15, p[1] + 0.1]; }, only: [c("s6.booked"), s("s7") - 0.05] },
  };

  // ---------------- camera ----------------
  const sh = [], add = (o) => sh.push(o);
  const HOOKCAM = { k: "path", P: [[-0.4, 1.1, 9.6], [0.0, 1.1, 8.8]], T: [[0.7, 0.9, 0.2], [0.8, 0.9, 0.2]], fov: [56, 54], blur: 1.2 };
  add({ t0: 0, ...HOOKCAM });
  add({ t0: c("s1.could") - 0.1, blend: 0.5, k: "path", P: [[-2, 3.0, 10], [-3, 4.2, 12]], T: [[3, 0.9, 0], [5, 0.9, 0]], fov: [56, 56], blur: 0.8 });
  add({ t0: s("s2") + 0.05, whip: true, k: "path", P: [[22, 2.2, 9], [8, 2.2, 9]], T: [[26, 1.0, 0], [12, 1.0, 0]], fov: [54, 54], blur: 0.8, ease: "l" });
  add({ t0: s("s3") + 0.05, whip: true, k: "path", P: [[13, 2.4, -6.5], [14, 2.4, -7.5]], T: [[21, 1.8, -19], [21, 1.8, -19]], fov: [52, 50], blur: 1.0 });
  add({ t0: c("s3.so") - 0.05, blend: 0.5, k: "path", P: [[12, 3.2, 5], [8, 3.2, 5]], T: [[24, 1.0, -5], [20, 1.0, -5]], fov: [54, 54], blur: 0.6, ease: "l" });
  add({ t0: c("s3.ard") - 0.05, blend: 0.4, k: "path", P: [[-8, 9, 10], [-6, 7, 8]], T: [[14, 0.5, 0], [12, 0.5, 0]], fov: [54, 52], blur: 0.6 });
  add({ t0: s("s4") + 0.05, whip: true, k: "path", P: [[-22, 1.4, 3.6], [-20, 1.4, 3.2]], T: [[-12, 1.2, 0], [-10, 1.2, 0]], fov: [50, 48], blur: 1.2, ease: "l" });
  add({ t0: c("s4.upa") + 0.5, blend: 0.4, k: "path", P: [[-1.6, 1.4, 2.6], [-2.0, 1.4, 2.3]], T: [[-6, 1.15, 0], [-6, 1.15, 0]], fov: [48, 44], blur: 1.6 });
  add({ t0: s("s5") + 0.05, whip: true, k: "path", P: [[-27, 11, 0], [-25, 10, 0]], T: [[0, 0, 0], [0, 0, 0]], fov: [54, 52], blur: 0.6 });
  add({ t0: s("s6") + 0.05, whip: true, k: "path", P: [[-2.0, 1.2, 6.0], [-1.8, 1.2, 5.6]], T: [[0.5, 1.0, 0], [0.5, 1.0, 0]], fov: [56, 54], blur: 1.0 });
  add({ t0: SLIDE - 0.3, blend: 0.25, k: "path", P: [[-1.0, 0.9, 4.6], [-0.6, 0.9, 4.4]], T: [[0.6, 0.8, 0], [0.4, 0.8, 0]], fov: [54, 52], blur: 1.2 });
  add({ t0: c("s6.booked") - 0.2, blend: 0.3, k: "path", P: [[-3.6, 1.6, 6.2], [-3.4, 1.6, 6.0]], T: [[-0.6, 1.4, 1.2], [-0.6, 1.4, 1.2]], fov: [52, 50], blur: 1.2 });
  add({ t0: s("s7") + 0.05, whip: true, k: "path", P: [[0, 1.3, 5.0], [0, 1.3, 4.5]], T: [[0, 1.2, 0], [0, 1.2, 0]], fov: [48, 44], blur: 2.0 });
  add({ t0: s("s8") + 0.05, whip: true, k: "path", P: [[3.2, 3.0, 17], [3.2, 3.0, 16]], T: [[3.2, 0.6, 0], [3.2, 0.6, 0]], fov: [54, 52], blur: 0.6 });
  add({ t0: s("s9") + 0.05, whip: true, k: "path", P: [[-11, 1.6, 4.2], [-11.4, 1.6, 3.8]], T: [[-7, 1.0, 0.4], [-7, 1.0, 0.4]], fov: [50, 48], blur: 1.4 });
  add({ t0: PASS - 0.1, blend: 0.4, k: "path", P: [[-12, 2.6, 6], [-11, 2.6, 7]], T: [[-1, 0.4, 2], [1, 0.4, 2.6]], fov: [54, 54], blur: 0.8, ease: "l" });
  add({ t0: s("s10") + 0.05, whip: true, k: "path", P: [[-12.6, 1.6, 5.4], [-12.8, 1.6, 5.8]], T: [[-6, 1.2, 0], [-6, 1.2, 0]], fov: [56, 56], blur: 1.0 });
  add({ t0: s("s11") + 0.05, whip: true, k: "path", P: [[0.4, 1.5, 5.6], [0.4, 1.5, 5.0]], T: [[0.2, 1.1, -0.4], [0.2, 1.1, -0.4]], fov: [52, 48], blur: 1.6 });
  add({ t0: LOOPJ, blend: 0.12, ...HOOKCAM });
  sh.forEach((x, i) => { x.t1 = x.t1 ?? (sh[i + 1] ? sh[i + 1].t0 : END); });
  sh[sh.length - 1].t1 = END;

  // ---------------- overlays ----------------
  const chip = (id, t0, t1, kk, v, x, y, cls = "", from = "right") => ({ id, t0, t1, from, cls: "chip " + cls, style: `left:${x}px;top:${y}px`,
    html: `<div class="ck">${kk}</div><div class="cv">${v}</div>` });
  const LVL = (id, t0, t1, kk, v) => chip(id, t0, t1, kk, v, 60, 600, "lvl", "left");
  const BIG = { id: "big", t0: -1, t1: c("s1.could") - 0.05, cls: "bigtext", style: "left:40px;top:300px", html: "UPAMECANO<br>vs. <b>3,000,000</b><br>SOLDIERS" };
  const overlays = [
    BIG,
    chip("c-1940", c("s1.could") + 0.2, s("s2") - 0.05, "THE QUESTION", "STOP THE 1940 INVASION?", 40, 420, "dark"),
    chip("c-may", c("s2.may"), c("s2.men") - 0.05, "FRANCE", "MAY 1940", 120, 420, "dark"),
    chip("c-men", c("s2.men"), c("s2.tanks") - 0.05, "SOLDIERS", "≈ 3,000,000", 120, 420, "red"),
    chip("c-tank", c("s2.tanks"), s("s3") - 0.05, "TANKS", "≈ 2,500", 120, 420, "red"),
    chip("c-mag", c("s3.fr"), c("s3.so") - 0.05, "FRANCE BUILT", "THE MAGINOT LINE", 60, 420, "dark"),
    chip("c-around", c("s3.so"), c("s3.ard") - 0.05, "THE PLAN", "DRIVE AROUND IT", 80, 420, "gold"),
    chip("c-ard", c("s3.ard"), s("s4") - 0.05, "ROUTE", "THE ARDENNES 🌲", 100, 420, "gold"),
    chip("c-upa", c("s4.upa"), s("s5") - 0.05, "DEFENDING FRANCE · 1.86 M", "DAYOT UPAMECANO", 40, 420, "dark"),
    LVL("p1", c("s5.p1"), s("s6") - 0.05, "PHASE 1", "HIGH LINE"),
    chip("c-none", c("s5.none"), s("s6") - 0.05, "TANKS THROUGH", "0", 120, 420, "gold"),
    LVL("p2", c("s6.p2"), s("s7") - 0.05, "PHASE 2", "SLIDING TACKLE"),
    chip("c-20t", c("s6.t20"), c("s6.u90") - 0.05, "TANK", "20,000 KG", 120, 420, "red"),
    chip("c-90", c("s6.u90"), c("s6.slide") - 0.05, "UPAMECANO", "90 KG", 120, 420, "dark"),
    chip("c-all", c("s6.all"), c("s6.booked") - 0.05, "VAR ✅", "ALL BALL", 120, 420, "gold"),
    chip("c-book", c("s6.booked"), s("s7") - 0.05, "🟨 BOOKED", "TANK · DIVING", 80, 420, "gold"),
    LVL("p3", c("s8.p3"), s("s9") - 0.05, "PHASE 3", "OFFSIDE TRAP"),
    chip("c-3m", c("s8.three"), c("s8.off") - 0.05, "SOLDIERS", "3,000,000", 100, 420, "red"),
    chip("c-off", c("s8.off"), c("s8.var") - 0.05, "LINESMAN 🚩", "ALL OFFSIDE", 80, 420, "gold"),
    chip("c-var", c("s8.var"), s("s9") - 0.05, "VAR CHECK", "6 WEEKS ⏳", 120, 420, "dark"),
    chip("c-safe", c("s9.stops"), c("s9.then") - 0.05, "FRANCE", "SAFE ✅", 140, 420, "gold"),
    chip("c-press", c("s9.then"), s("s10") - 0.05, "PRESSURE", "0 %", 140, 420, "dark"),
    chip("c-pc", c("s10.army") + 0.3, s("s11") - 0.05, "PASS COMPLETION", "0 %", 100, 420, "red"),
    chip("c-who", c("s11.cm"), LOOPJ, "COMMENT · YES or NO", "Trust Upamecano<br>with France?", 80, 420, "red"),
    { ...BIG, id: "big-end", t0: END - 0.3, t1: END + 1 },
  ];
  const bubbles = [
    { who: "UPA", t0: c("s4.best") + 0.3, t1: s("s5") - 0.1, text: "COME ON THEN.", cls: "fra small" },
    { who: "REF", t0: c("s7.follow") + 0.05, t1: c("s7.best") - 0.05, text: "♥ LIKE + FOLLOW +", cls: "red follow" },
    { who: "UPA", t0: c("s7.best"), t1: s("s8") - 0.1, text: "EASY.", cls: "fra" },
    { who: "S1", t0: PASS + 2.3, t1: s("s10") - 0.1, text: "...DANKE.", cls: "small" },
    { who: "T3", t0: c("s10.like") + 0.2, t1: s("s11") - 0.1, text: "👍 LIKE", cls: "small" },
  ];
  const bursts = [{ who: "T1", t: HIT, text: "CLANG!" }, { who: "T2", t: TIP, text: "CLANG!" }];

  return {
    buildWorld: buildForest,
    actors: A, ball, shots: sh, overlays, bubbles, bursts, props,
    grade: "contrast(1.08) saturate(1.12) brightness(1.0)",
    shake: [HIT, TIP],
    speedlines: (t) => Math.max(0.5 * (1 - sstep(0.4, 0.7, t)), 0.5 * sstep(END - 0.3, END - 0.15, t)),
  };
}
