// S2E21 "How many new coaches does Man United need to finally win a game?" - 3D mannequin look (as S2E20).
// Every coach stands in the technical area at TA (near touchline, facing the pitch); a SACKED stamp + a coach counter carry
// the story. Real facts first (Pochettino 3 games, 3 defeats, 1-10; director of football sacked), then SIMULATED coaches
// #13-#41 until Sunday-League Dave wins 1-0 via a De Ligt deflection. United attack +x (goal x = +52.5), own goal x = -52.5.
import { path, sstep, clamp, lerp } from "./engine.js";
import { buildStadium } from "./stadium3d.js";

const TA = [0, 31.5];           // technical area spot
const PROPS = {};
function canvasTex(THREE, w, h, draw) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d"), w, h);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
function buildProps(THREE, scene) {
  const m = (c) => new THREE.MeshLambertMaterial({ color: c });
  // laptop on a stand (data scientist): screen faces the pitch (-z)
  const lap = new THREE.Group(); lap.position.set(0.7, 0, 31.2); scene.add(lap);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 8), m(0x333333)); pole.position.y = 0.5; lap.add(pole);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.36), m(0x2a2a2a)); base.position.y = 1.02; lap.add(base);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34), new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 512, 348, (g, w, h) => {
    g.fillStyle = "#0b1020"; g.fillRect(0, 0, w, h); g.fillStyle = "#2bb673"; g.font = "900 64px Inter, Arial"; g.textAlign = "center";
    g.fillText("xG 4.7", w / 2, 110); g.fillStyle = "#e3242b"; g.fillText("GOALS 0", w / 2, 210);
    g.strokeStyle = "#ffd23f"; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 320); for (let k = 0; k < 10; k++) g.lineTo(40 + k * 48, 320 - k * 8 - (k % 2) * 20); g.stroke();
  }) }));
  scr.position.set(0, 1.2, -0.17); scr.rotation.set(-0.25, Math.PI, 0); lap.add(scr);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.36, 0.02), m(0x9aa0a8)); back.position.set(0, 1.2, -0.155); back.rotation.x = 0.25; lap.add(back);
  PROPS.lap = lap;
  // goat
  const goat = new THREE.Group(); goat.position.set(TA[0], 0, TA[1]); goat.rotation.y = Math.PI; scene.add(goat);
  const fur = m(0xe8e4da), dark = m(0x3a3530);
  const gb = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.5, 4, 12), fur); gb.rotation.x = Math.PI / 2; gb.position.y = 0.62; goat.add(gb);
  for (const [x, z] of [[-0.12, 0.26], [0.12, 0.26], [-0.12, -0.26], [0.12, -0.26]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.45, 8), fur); l.position.set(x, 0.24, z); goat.add(l);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.07), dark); h.position.set(x, 0.025, z); goat.add(h); }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.3, 10), fur); neck.position.set(0, 0.85, 0.36); neck.rotation.x = -0.5; goat.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.17, 0.3), fur); head.position.set(0, 1.0, 0.5); goat.add(head);
  for (const s of [-1, 1]) { const horn = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.2, 8), dark); horn.position.set(s * 0.06, 1.15, 0.42); horn.rotation.x = -0.6; goat.add(horn);
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.06), fur); ear.position.set(s * 0.13, 1.04, 0.42); ear.rotation.z = s * -0.4; goat.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), dark); eye.position.set(s * 0.07, 1.05, 0.63); goat.add(eye); }
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 8), fur); beard.position.set(0, 0.86, 0.6); beard.rotation.x = Math.PI; goat.add(beard);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.02), m(0xda291c)); tie.position.set(0, 0.72, 0.5); tie.rotation.x = -0.3; goat.add(tie);   // goat in a club tie
  PROPS.goat = goat;
  // cardboard cutout of a generic coach in a suit
  const cut = new THREE.Group(); cut.position.set(TA[0], 0, TA[1]); scene.add(cut);
  const card = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.9, 0.02), [m(0xb08a5a), m(0xb08a5a), m(0xb08a5a), m(0xb08a5a),
    new THREE.MeshLambertMaterial({ color: 0xb08a5a }), new THREE.MeshLambertMaterial({ map: canvasTex(THREE, 256, 540, (g, w, h) => {
      g.fillStyle = "#b08a5a"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#1b2233"; g.beginPath(); g.ellipse(w / 2, 300, 95, 140, 0, 0, Math.PI * 2); g.fill(); g.fillRect(w / 2 - 70, 300, 140, 240);
      g.fillStyle = "#f1c9a5"; g.beginPath(); g.arc(w / 2, 110, 58, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 25, 175); g.lineTo(w / 2 + 25, 175); g.lineTo(w / 2, 260); g.fill();
      g.fillStyle = "#da291c"; g.fillRect(w / 2 - 8, 185, 16, 80);
      g.fillStyle = "#14141f"; g.font = "900 44px Inter, Arial"; g.textAlign = "center"; g.fillText("COACH", w / 2, 515); }) })]);
  card.rotation.y = Math.PI; card.position.y = 0.95; cut.add(card);   // front (+z face) turned toward the pitch
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.2, 0.05), m(0x8a6a3a)); leg.position.set(0, 0.6, 0.35); leg.rotation.x = -0.3; cut.add(leg);
  PROPS.cut = cut;
  // laundry basket (kit man)
  const basket = new THREE.Group(); basket.position.set(0.95, 0, 31.4); scene.add(basket);
  const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.34, 16), m(0x8a6a3a)); bk.position.y = 0.17; basket.add(bk);
  const sh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), m(0xda291c)); sh.scale.y = 0.45; sh.position.y = 0.36; basket.add(sh);
  PROPS.basket = basket;
  // ride-on mower
  const mow = new THREE.Group(); scene.add(mow);
  const mb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 0.9), m(0x2f8a3a)); mb.position.y = 0.42; mow.add(mb);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.8), m(0x2f8a3a)); hood.position.set(0.5, 0.75, 0); mow.add(hood);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.5), m(0x111111)); seat.position.set(-0.25, 0.72, 0); mow.add(seat);
  const wheel = (x, z, r) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.14, 14), m(0x111111)); w.rotation.x = Math.PI / 2; w.position.set(x, r, z); mow.add(w); };
  wheel(0.5, 0.48, 0.17); wheel(0.5, -0.48, 0.17); wheel(-0.5, 0.5, 0.26); wheel(-0.5, -0.5, 0.26);
  const wheelS = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 16), m(0x111111)); wheelS.position.set(0.15, 1.0, 0); wheelS.rotation.y = Math.PI / 2; wheelS.rotation.x = 0.5; mow.add(wheelS);
  PROPS.mow = mow;
}

export default function plot(T) {
  const c = (k) => { if (!(k in T.cue)) throw new Error("cue " + k); return T.cue[k]; };
  const s = (k) => T.start[k];
  const END = T.duration, LOOPJ = END - 0.12;

  const MUN = { shirt: 0xda291c, shorts: 0xf4f4f2, socks: 0x14141f };
  const SK = { a: 0xf1c9a5, b: 0xe0ac7e, c: 0xc68863, d: 0x8d5a3b, e: 0x5a3825 };
  const SUIT = (col, o = {}) => ({ shirt: col, sleeve: col, shorts: col, socks: col, boots: 0x111111, skin: SK.a, hair: 0x3a2a1a, ...o });
  const A = {}, W = {};
  const P = (n, mesh, extra = {}) => { W[n] = []; A[n] = { mesh, path: W[n], ev: [], stride: 1.7, ...extra }; };
  // coaches / staff
  P("POC", SUIT(0x1a2440, { skin: SK.b, hair: 0x8a8a8a }));
  P("ST1", SUIT(0xd8ff3a, { shorts: 0x14141f, socks: 0x14141f, skin: SK.a, hairStyle: "bald", build: 1.1 }));
  P("ST2", SUIT(0xd8ff3a, { shorts: 0x14141f, socks: 0x14141f, skin: SK.c, hair: 0x14141f, build: 1.1 }));
  P("DOF", SUIT(0x3a3f4a, { skin: SK.a, hair: 0x6b4a2a }));
  P("C13", SUIT(0xf4f4f2, { shorts: 0x3a3f4a, socks: 0x3a3f4a, skin: SK.a, hair: 0x2b1d12 }));
  P("C14", SUIT(0xffd23f, { skin: SK.d, hair: 0x14141f }));
  P("C15", SUIT(0x556b2f, { skin: SK.a, hairStyle: "bald", hat: "cap", hatColor: 0x3e4f22, build: 1.15 }));
  P("GEN1", SUIT(0x6a3fa0, { skin: SK.a, hair: 0xa08060 }));
  P("GEN2", SUIT(0x2f6fb0, { skin: SK.c, hair: 0x14141f }));
  P("GEN3", SUIT(0x8a1a2a, { skin: SK.b, hairStyle: "bald" }));
  P("KIT", SUIT(0x1a2440, { shorts: 0x1a2440, skin: SK.a, hair: 0x8a8a8a, belly: 0.9 }));
  P("MOW", SUIT(0x2f6f3a, { skin: SK.a, hair: 0x6b4a2a, hat: "cap", hatColor: 0xda291c }), { yAt: (t) => 0.42 });
  P("DAVE", { shirt: 0x1f6f3a, shorts: 0x14141f, socks: 0x1f6f3a, num: 9, skin: SK.a, hairStyle: "bald", belly: 1.3, hold: "beer", build: 1.14 });
  // players
  P("ZIR", { ...MUN, num: 11, skin: SK.a, hair: 0x3a2a1a });
  P("DLI", { ...MUN, num: 4, skin: SK.a, hair: 0x6b4a2a, build: 1.08 });
  P("BRU", { ...MUN, num: 8, skin: SK.b, hair: 0x2b1d12 });
  P("MAI", { ...MUN, num: 37, skin: SK.e, hair: 0x14141f });
  P("SHA", { ...MUN, num: 23, skin: SK.a, hair: 0x6b4a2a });
  P("LAM", { shirt: 0x2bb673, shorts: 0x2bb673, socks: 0x2bb673, gloves: 0xf4f4f2, num: 1, skin: SK.a, hair: 0x6b4a2a, build: 1.06 });
  P("OPP", { shirt: 0x6a3fa0, shorts: 0x6a3fa0, socks: 0xf4f4f2, num: 9, skin: SK.c, hair: 0x14141f });
  P("GK2", { shirt: 0xffd23f, shorts: 0x14141f, socks: 0xffd23f, gloves: 0x14141f, num: 1, skin: SK.a, hair: 0x3a2a1a, build: 1.06 });
  P("FAN", { shirt: 0xda291c, shorts: 0x14141f, socks: 0x14141f, skin: SK.a, hair: 0x6b4a2a });
  const names = Object.keys(A);
  const at = (n, t, x, z, e) => W[n].push([t, x, z, e]);
  const jumpAll = (t, f) => names.forEach((n) => { const p = f(n); if (p) at(n, t, p[0], p[1], "j"); });
  const OFF = (n) => [150 + names.indexOf(n) * 3, 90];
  const ev = (n, ...e) => A[n].ev.push(...e);
  const faceFn = {};   // per-actor facing overrides: (t) => [x, z] | null
  const pitchward = (n, t0, t1) => { const f = faceFn[n]; faceFn[n] = (t) => (t >= t0 && t < t1 ? [TA[0], 0] : f ? f(t) : null); };

  // ---------- s1 hook: Pochettino carried off by two stewards, coach #13 already walking in ----------
  const LIFT = 0.5, CARRY0 = 0.95, CARRY1 = 3.9;
  const HOOK = (n) => ({ POC: [TA[0], TA[1]], ST1: [TA[0] + 0.9, TA[1] + 0.05], ST2: [TA[0] - 0.9, TA[1] + 0.05], C13: [-6, 32.0] }[n] || OFF(n));
  names.forEach((n) => { const p = HOOK(n); at(n, 0, p[0], p[1]); });
  for (const [n, dx] of [["POC", 0], ["ST1", 0.9], ["ST2", -0.9]]) { at(n, CARRY0, TA[0] + dx, TA[1] + 0.05); at(n, CARRY1, TA[0] + 4.2 + dx, TA[1] + 0.4, "l"); }
  ev("POC", ["fall", LIFT, 0, -1]); A.POC.yAt = (t) => (t < LIFT || t > s("s2") - 0.1 ? 0 : 0.95 * sstep(LIFT, LIFT + 0.3, t));
  ev("ST1", ["arms", 0.25, CARRY1, 70]); ev("ST2", ["arms", 0.25, CARRY1, 70]);
  faceFn.ST1 = (t) => (t < CARRY0 ? [TA[0], TA[1]] : null); faceFn.ST2 = (t) => (t < CARRY0 ? [TA[0], TA[1]] : null);
  at("C13", 2.6, -6, 32.0); at("C13", 5.4, TA[0] - 0.4, TA[1], "l");
  pitchward("POC", 0, LIFT);
  // ---------- s2 real: three defeats (two goals shown), then the director of football is sacked ----------
  const G1 = c("s2.three") + 0.45, G2 = c("s2.ten") + 0.35;
  jumpAll(s("s2") - 0.05, (n) => ({ OPP: [-41, 3.2], LAM: [-51.4, 0.3], DLI: [-44, -3.5], SHA: [-45.5, 5.5] }[n] || OFF(n)));
  at("OPP", G1 - 0.7, -41, 3.2); at("OPP", G1 - 0.05, -42.6, 2.6, "o"); at("OPP", G1 + 1.0, -41.5, 6, "s"); at("OPP", G2 - 0.8, -40.5, 2.4, "j"); at("OPP", G2 - 0.05, -42.4, 2.0, "o");
  at("OPP", G2 + 1.0, -41, 5.5, "s");
  ev("OPP", ["kick", G1 - 0.35, 0.45], ["kick", G2 - 0.35, 0.45], ["armsUp", G1 + 0.2, 0.9], ["armsUp", G2 + 0.2, 0.9]);
  ev("LAM", ["fall", G1 - 0.05, 0, -1], ["up", G1 + 0.9], ["fall", G2 - 0.05, 0, 1], ["up", c("s2.dof") - 0.1]);
  const DOFST = c("s2.dsk") + 0.35;
  jumpAll(c("s2.dof") - 0.05, (n) => ({ DOF: [TA[0], TA[1]] }[n] || OFF(n)));
  at("DOF", DOFST + 0.3, TA[0], TA[1]); at("DOF", s("s3") - 0.05, TA[0] + 4.5, TA[1] + 0.8, "l");
  pitchward("DOF", c("s2.dof") - 0.1, DOFST + 0.3);
  // ---------- s3 coach 13: data scientist + Zirkzee xG 4.7 ----------
  const ZK = c("s3.xg") + 0.35, SK13 = c("s3.sk") + 0.1;
  jumpAll(s("s3") - 0.05, (n) => ({ C13: [TA[0] - 0.4, TA[1]] }[n] || OFF(n)));
  ev("C13", ["armR", c("s3.c13") + 0.3, 1.6, 80]);
  pitchward("C13", s("s3") - 0.1, SK13 + 0.3);
  jumpAll(c("s3.xg") - 0.05, (n) => ({ ZIR: [48.4, 1.6], GK2: [51.6, -2.2] }[n] || OFF(n)));
  at("ZIR", ZK - 0.6, 48.4, 1.6); at("ZIR", ZK, 49.6, 1.4, "o");
  ev("ZIR", ["kick", ZK - 0.32, 0.45], ["arms", ZK + 0.9, 2.4, 160]); ev("GK2", ["fall", ZK + 0.3, 0, -1]);
  jumpAll(c("s3.sk") - 0.05, (n) => ({ C13: [TA[0] - 0.4, TA[1]] }[n] || OFF(n)));
  at("C13", SK13 + 0.4, TA[0] - 0.4, TA[1]); at("C13", s("s4") - 0.05, TA[0] + 3.5, TA[1] + 0.7, "l");
  // ---------- s4 coach 14: motivational speaker; Bruno shoots from halfway into a fan ----------
  const BK = c("s4.shoot") + 0.4, HIT = BK + 1.35, SK14 = c("s4.sk") + 0.1;
  jumpAll(s("s4") - 0.05, (n) => ({ C14: [TA[0], TA[1]] }[n] || OFF(n)));
  for (let k = 0; k < 3; k++) ev("C14", ["armsUp", s("s4") + 0.2 + k * 0.85, 0.5]);
  pitchward("C14", s("s4") - 0.1, s("s5"));
  jumpAll(c("s4.bel") - 0.05, (n) => ({ BRU: [-0.6, 0.6], FAN: [58.2, 1.2] }[n] || OFF(n)));
  ev("BRU", ["arms", c("s4.bel") + 0.05, 1.0, 165], ["kick", BK - 0.32, 0.45], ["wide", HIT + 0.2, 1.2]);
  at("BRU", BK - 0.55, -0.6, 0.6); at("BRU", BK, 0.1, 0.5, "o");
  ev("FAN", ["armsUp", c("s4.bel"), HIT - c("s4.bel")], ["fall", HIT, 0, -1]);
  jumpAll(c("s4.sk") - 0.05, (n) => ({ C14: [TA[0], TA[1]] }[n] || OFF(n)));
  at("C14", SK14 + 0.4, TA[0], TA[1]); at("C14", s("s5") - 0.05, TA[0] + 3.5, TA[1] + 0.7, "l");
  // ---------- s5 coach 15: drill sergeant; De Ligt's own goal during a push-up ----------
  const OGH = c("s5.og") + 0.45, OGN = OGH + 0.3;
  jumpAll(s("s5") - 0.05, (n) => ({ C15: [TA[0], TA[1]] }[n] || OFF(n)));
  ev("C15", ["wide", s("s5") + 0.3, c("s5.push") - s("s5") - 0.4]);
  pitchward("C15", s("s5") - 0.1, END);
  const PUSH = ["DLI", "MAI", "BRU"];
  jumpAll(c("s5.push") - 0.05, (n) => ({ DLI: [-51.2, 0.5], MAI: [-48.9, 0.5], BRU: [-46.6, 0.5], OPP: [-47, -12] }[n] || OFF(n)));
  PUSH.forEach((n, i) => { ev(n, ["fall", c("s5.push") - 0.04, 0, 0.88]); A[n].yAt = (t) => (t > c("s5.push") - 0.1 && t < s("s6") ? 0.06 + 0.1 * Math.abs(Math.sin((t + i * 0.3) * 4.2)) : 0);
    const f = faceFn[n]; faceFn[n] = (t) => (t > c("s5.push") - 0.1 && t < s("s6") ? [-60, 0.5] : f ? f(t) : null); });
  at("OPP", OGH - 0.9, -47, -12); at("OPP", OGH - 0.55, -47.6, -10.6, "o");
  ev("OPP", ["kick", OGH - 0.85, 0.45]);
  ev("DLI", ["up", s("s6")]); ev("MAI", ["up", s("s6")]); ev("BRU", ["up", s("s6")]);
  // ---------- s6 follow: the sergeant shouts it ----------
  jumpAll(s("s6") - 0.05, (n) => ({ C15: [TA[0], TA[1]] }[n] || OFF(n)));
  ev("C15", ["armR", s("s6") + 0.1, 2.3, 150]);
  // ---------- s7 montage: coaches 16-40 ----------
  const S7 = s("s7"), KIT = c("s7.kit"), GOAT = c("s7.goat"), CARD = c("s7.card"), MOWT = c("s7.mow"), ZERO = c("s7.zero");
  const g3 = (KIT - S7) / 3;
  jumpAll(S7 - 0.05, (n) => ({ GEN1: [TA[0], TA[1]], GEN2: [TA[0], TA[1]], GEN3: [TA[0], TA[1]], KIT: [TA[0] - 0.2, TA[1]] }[n] || OFF(n)));
  A.GEN1.only = [0, S7 + g3]; A.GEN2.only = [S7 + g3, S7 + 2 * g3]; A.GEN3.only = [S7 + 2 * g3, KIT];
  A.KIT.only = [KIT, GOAT];
  ["GEN1", "GEN2", "GEN3", "KIT"].forEach((n) => pitchward(n, S7 - 0.1, GOAT));
  ev("GEN1", ["armsUp", S7 + 0.05, 0.3]); ev("GEN3", ["wide", S7 + 2 * g3 + 0.05, 0.4]);
  jumpAll(MOWT - 0.05, (n) => ({ MOW: [TA[0] - 2.4, TA[1] + 2.2] }[n] || null));
  at("MOW", MOWT + 0.1, TA[0] - 2.4, TA[1] + 2.2); at("MOW", ZERO + 0.6, TA[0] + 3.2, TA[1] + 2.2, "l");
  A.MOW.only = [MOWT - 0.06, ZERO + 0.6];
  ev("MOW", ["arms", MOWT, 3, 35]);
  // ---------- s8 coach 41: Dave ----------
  jumpAll(s("s8") - 0.05, (n) => ({ DAVE: [TA[0] - 4.5, TA[1] + 0.4] }[n] || OFF(n)));
  at("DAVE", s("s8") + 0.1, TA[0] - 4.5, TA[1] + 0.4); at("DAVE", c("s8.c41") + 1.3, TA[0], TA[1], "s");
  ev("DAVE", ["armR", c("s8.lion") + 0.2, 1.0, 150], ["armR", c("s8.just") - 0.1, s("s9") - c("s8.just"), 95]);
  pitchward("DAVE", c("s8.c41") + 1.2, END);
  // ---------- s9 the win: long ball, Zirkzee misses, off De Ligt into the other goal ----------
  const LB = c("s9.long") + 0.1, ZM = c("s9.miss") + 0.35, DH = c("s9.bounce") + 0.55, IN = c("s9.other") + 0.4;
  jumpAll(s("s9") - 0.05, (n) => ({ MAI: [24, 1.0], ZIR: [40.2, 2.6], DLI: [46.6, 0.0], GK2: [51.7, 0.6], BRU: [36, -4.5], SHA: [34, 6] }[n] || OFF(n)));
  at("MAI", LB - 0.5, 23.2, 1.0); at("MAI", LB, 24, 1.0, "o"); ev("MAI", ["kick", LB - 0.3, 0.45]);
  at("ZIR", ZM - 0.6, 40.2, 2.6); at("ZIR", ZM, 41.0, 1.6, "o"); ev("ZIR", ["kick", ZM - 0.35, 0.5], ["arms", ZM + 0.3, 1.2, 160]);
  at("DLI", DH - 0.5, 46.6, 0.0); at("DLI", DH, 47.0, 0.15, "o"); ev("DLI", ["leap", DH - 0.25, 0.5, 0.35]);
  ev("GK2", ["up", s("s9") - 0.1], ["fall", c("s9.other"), 0, -1]);
  A.GK2.faceAt = (t) => (t > s("s9") ? [40, 0] : null);
  const CEL = c("s9.win") - 0.1, CP = [[47.6, 1.4], [46.4, 2.6], [48.6, 2.8], [47.2, 3.9], [45.8, 0.8]];
  ["DLI", "ZIR", "BRU", "MAI", "SHA"].forEach((n, i) => { at(n, CEL, ...W[n][W[n].length - 1].slice(1, 3)); at(n, CEL + 1.1, CP[i][0], CP[i][1], "s"); ev(n, ["armsUp", CEL + 1.1, s("s10") - CEL - 1.2]); });
  // ---------- s10 Dave sacked anyway ----------
  jumpAll(s("s10") - 0.05, (n) => ({ DAVE: [TA[0], TA[1]] }[n] || OFF(n)));
  const SKD = c("s10.board") + 0.75;
  ev("DAVE", ["armR", c("s10.pint"), c("s10.cm") - c("s10.pint"), 150]);
  // loop back to the hook
  names.forEach((n) => { const p = HOOK(n); at(n, LOOPJ, p[0], p[1], "j"); at(n, END, p[0], p[1]); });
  ["DLI", "MAI", "BRU", "ZIR", "LAM", "GK2", "POC", "FAN"].forEach((n) => ev(n, ["up", LOOPJ - 0.05]));
  for (const n of names) W[n].sort((p, q) => p[0] - q[0]);
  for (const n of names) { const f = faceFn[n], g = A[n].faceAt; if (f || g) A[n].faceAt = (t) => (f ? f(t) : null) || (g ? g(t) : null) || BALLAT(t); }
  function BALLAT(t) { const b = ballAt(t); return [b[0], b[2]]; }

  // ---------------- ball ----------------
  const NONE = [0, -50, 0];
  const ball = [
    { t0: 0, k: "rest", p: NONE },
    { t0: s("s2") - 0.05, k: "rest", p: [-42.2, 0.1, 2.8] },
    { t0: G1 - 0.05, t1: G1 + 0.4, k: "fly", a: [-42.2, 0.1, 2.8], b: [-53.3, 0.7, -1.4], h: 0.3 },
    { t0: G1 + 0.4, k: "rest", p: [-53.4, 0.1, -1.4] },
    { t0: G2 - 0.8, k: "rest", p: [-42.0, 0.1, 2.2] },
    { t0: G2 - 0.05, t1: G2 + 0.4, k: "fly", a: [-42.0, 0.1, 2.2], b: [-53.3, 1.2, 1.6], h: 0.5 },
    { t0: G2 + 0.4, k: "rest", p: [-53.4, 0.1, 1.6] },
    { t0: c("s2.dof") - 0.05, k: "rest", p: NONE },
    { t0: c("s3.xg") - 0.05, k: "at", who: "ZIR", dx: 0.45, dz: 0 },
    { t0: ZK, t1: ZK + 0.7, k: "fly", a: [50.1, 0.1, 1.4], b: [56.5, 1.2, 7.5], h: 0.6 },
    { t0: ZK + 0.7, k: "rest", p: [57, 0.1, 8] },
    { t0: c("s3.sk") - 0.05, k: "rest", p: NONE },
    { t0: c("s4.bel") - 0.05, k: "rest", p: [0, 0.1, 0.5] },
    { t0: BK, t1: HIT, k: "fly", a: [0.3, 0.1, 0.5], b: [58.0, 1.7, 1.2], h: 9, ease: "l" },
    { t0: HIT, t1: HIT + 0.6, k: "fly", a: [58.0, 1.7, 1.2], b: [55.5, 0.1, 3.0], h: 1.0 },
    { t0: HIT + 0.6, k: "rest", p: NONE },
    { t0: c("s5.push") - 0.05, k: "rest", p: NONE },
    { t0: OGH - 0.55, t1: OGH, k: "fly", a: [-47.4, 0.1, -10.2], b: [-50.9, 0.55, 0.5], h: 2.2 },
    { t0: OGH, t1: OGN, k: "fly", a: [-50.9, 0.55, 0.5], b: [-53.3, 0.3, 0.9], h: 0.3 },
    { t0: OGN, k: "rest", p: [-53.4, 0.1, 0.9] },
    { t0: s("s6") - 0.05, k: "rest", p: NONE },
    { t0: s("s9") - 0.05, k: "at", who: "MAI", dx: 0.45, dz: 0 },
    { t0: LB, t1: ZM, k: "fly", a: [24.5, 0.1, 1.0], b: [41.3, 0.5, 1.5], h: 9 },
    { t0: ZM, t1: DH, k: "fly", a: [41.3, 0.5, 1.5], b: [47.2, 1.85, 0.2], h: 1.6 },
    { t0: DH, t1: IN, k: "fly", a: [47.2, 1.85, 0.2], b: [53.2, 0.9, -1.0], h: 0.8, ease: "l" },
    { t0: IN, k: "rest", p: [53.4, 0.1, -1.0] },
    { t0: s("s10") - 0.05, k: "rest", p: NONE },
  ];
  const seg = (t) => { let g = ball[0]; for (const b of ball) if (t >= b.t0) g = b; return g; };
  function ballAt(t) { const g = seg(t); if (g.k === "rest") return g.p; if (g.k === "fly") { const f = clamp((t - g.t0) / (g.t1 - g.t0), 0, 1);
      return [lerp(g.a[0], g.b[0], f), 0, lerp(g.a[2], g.b[2], f)]; } const p = path(A[g.who].path)(t); return [p.x, 0, p.z]; }

  // ---------------- camera ----------------
  const sh = [], add = (o) => sh.push(o);
  const cam = (t0, Pp, Tt, fov, extra = {}) => add({ t0, k: "path", P: Pp, T: Tt, fov, blur: 1.2, ...extra });
  const COACH = (t0, push = 0.6, extra = {}) => cam(t0, [[0.5, 1.6, 27.2], [0.5, 1.6, 27.2 + push]], [[0, 1.2, TA[1]], [0, 1.2, TA[1]]], [54, 52], extra);
  const HOOKCAM = { k: "path", P: [[0.0, 1.7, 26.2], [2.6, 1.8, 26.0]], T: [[0, 1.3, TA[1]], [3.6, 1.4, TA[1]]], fov: [56, 56], blur: 1.0 };
  add({ t0: 0, t1: 3.7, ...HOOKCAM });
  cam(3.7, [[-1.2, 1.6, 27.4], [-0.6, 1.6, 27.6]], [[-2.4, 1.2, TA[1]], [-0.6, 1.2, TA[1]]], [54, 54], { blend: 0.5 });
  cam(s("s2") + 0.02, [[-35.5, 1.8, 4.6], [-36.5, 1.8, 4.2]], [[-50, 1.0, 0.2], [-50, 1.0, 0.2]], [56, 54], { whip: true });
  COACH(c("s2.dof"));
  COACH(s("s3") + 0.02, 0.8);
  cam(c("s3.xg"), [[43.2, 1.6, 3.0], [44.0, 1.6, 2.8]], [[52.5, 1.2, 1.6], [53, 1.2, 2.4]], [56, 54]);
  COACH(c("s3.sk"), 0.4);
  COACH(s("s4") + 0.02, 0.8);
  cam(c("s4.bel"), [[4.2, 1.6, 1.8], [3.8, 1.6, 1.6]], [[-0.6, 1.3, 0.6], [-0.6, 1.3, 0.6]], [52, 50]);
  cam(BK - 0.3, [[-4.5, 2.2, 1.1], [49, 1.9, 2.4]], [[20, 2.5, 0.8], [58.2, 1.3, 1.2]], [56, 50], { ease: "l" });
  COACH(c("s4.sk"), 0.4);
  COACH(s("s5") + 0.02, 0.8);
  cam(c("s5.push"), [[-42.2, 1.5, 4.2], [-42.8, 1.4, 3.9]], [[-51, 0.4, 0.4], [-51.2, 0.4, 0.4]], [56, 54]);
  cam(s("s6") + 0.02, [[0.3, 1.6, 28.2], [0.3, 1.6, 28.6]], [[0, 1.4, TA[1]], [0, 1.4, TA[1]]], [52, 48]);
  COACH(S7 + 0.02, 0.5);
  cam(s("s8") + 0.02, [[0.0, 1.6, 27.0], [0.4, 1.6, 27.9]], [[-1.5, 1.2, TA[1]], [0, 1.25, TA[1]]], [54, 50]);
  cam(c("s8.just") - 0.1, [[0.6, 1.5, 29.0], [0.5, 1.5, 29.3]], [[0, 1.4, TA[1]], [0, 1.4, TA[1]]], [50, 46], { blend: 0.3 });
  cam(s("s9") + 0.02, [[26, 7, 16], [32, 6, 14]], [[34, 1, 2], [41, 1, 1.5]], [56, 54], { ease: "l" });
  cam(ZM + 0.25, [[41.8, 1.7, 4.4], [42.6, 1.6, 4.1]], [[49.5, 1.3, 0.2], [50.5, 1.2, 0]], [56, 54]);
  cam(c("s9.win"), [[43.6, 1.6, 6.6], [44.2, 1.6, 6.0]], [[47.4, 1.4, 2.0], [47.4, 1.4, 2.0]], [54, 52], { blend: 0.4 });
  COACH(s("s10") + 0.02, 0.8);
  add({ t0: LOOPJ, blend: 0.12, ...HOOKCAM });
  sh.forEach((x, i) => { x.t1 = x.t1 ?? (sh[i + 1] ? sh[i + 1].t0 : END); });
  sh[sh.length - 1].t1 = END;

  // ---------------- overlays ----------------
  const chip = (id, t0, t1, kk, v, cls = "", x = 60, y = 420) => ({ id, t0, t1, from: "right", cls: "chip " + cls, style: `left:${x}px;top:${y}px`,
    html: `<div class="ck">${kk}</div><div class="cv">${v}</div>` });
  const SIM = (id, t0, t1, kk, v) => chip(id, t0, t1, kk + " · SIMULATED", v, "sim");
  const BIG = { id: "big", t0: -1, t1: c("s1.sack") - 0.05, cls: "bigtext", style: "left:40px;top:330px", html: "UNITED:<br><b>0 WINS IN 11</b>" };
  const overlays = [
    BIG,
    { id: "ctr", t0: -1, t1: LOOPJ + 0.2, cls: "ctr", style: "left:730px;top:560px",
      html: `<div class="ck">UNITED · COACH</div><div class="cn" id="cn">#12</div><div class="cw" id="cw">WINS: 0</div>` },
    { id: "stamp", t0: -1, t1: END + 1, cls: "stamp", style: "left:160px;top:700px", html: "SACKED" },
    chip("c-liv", c("s2.poch"), G1 + 0.6, "REAL LIFE · POCHETTINO", "LIVERPOOL 4–0 UNITED", "dark"),
    chip("c-bre", G1 + 0.6, c("s2.one"), "REAL LIFE · POCHETTINO", "UNITED 0–4 BRENTFORD", "dark"),
    chip("c-new", c("s2.one"), c("s2.ten"), "REAL LIFE · POCHETTINO", "NEWCASTLE 2–1 UNITED", "dark"),
    chip("c-agg", c("s2.ten"), c("s2.dof") - 0.05, "3 GAMES · AGGREGATE", "1–10", "red"),
    chip("c-dof", c("s2.dof") + 0.1, s("s3") - 0.05, "REAL LIFE · THIS WEEK", "DIRECTOR OF FOOTBALL", "dark"),
    chip("c-13", c("s3.c13") + 0.2, c("s3.xg") - 0.05, "COACH #13", "DATA SCIENTIST 💻", "gold"),
    SIM("c-xg", ZK + 0.3, c("s3.act") - 0.05, "ZIRKZEE", "xG 4.7"),
    SIM("c-act", c("s3.act"), s("s4") - 0.05, "ZIRKZEE", "ACTUAL GOALS: 0"),
    chip("c-14", c("s4.c14") + 0.2, c("s4.bel") - 0.05, "COACH #14", "MOTIVATIONAL SPEAKER", "gold"),
    SIM("c-fan", HIT + 0.1, s("s5") - 0.05, "BRUNO", "GOALS 0 · FANS HIT 1"),
    chip("c-15", c("s5.c15") + 0.2, c("s5.push") - 0.05, "COACH #15", "DRILL SERGEANT", "gold"),
    SIM("c-og", OGN + 0.1, s("s6") - 0.05, "DE LIGT", "OWN GOAL · MID PUSH-UP"),
    chip("c-zero", ZERO, s("s8") - 0.05, "COACHES 16–40", "WINS: 0", "red"),
    chip("c-41", c("s8.c41") + 0.5, c("s8.just") - 0.1, "COACH #41", "DAVE · THE RED LION 🍺", "gold"),
    chip("c-win", c("s9.win"), c("s9.first") - 0.05, "FULL TIME · COACH #41", "UNITED 1–0 ✅", "red"),
    SIM("c-first", c("s9.first"), s("s10") - 0.05, "DE LIGT", "1ST GOAL IN THE RIGHT NET"),
    chip("c-who", c("s10.cm"), LOOPJ, "COMMENT A NUMBER 👇", "How many coaches<br>would YOU give them?", "red"),
    { ...BIG, id: "big-end", t0: END - 0.3, t1: END + 1 },
  ];
  const bubbles = [
    { who: "C13", t0: c("s3.c13") + 0.4, t1: c("s3.xg") - 0.1, text: "TRUST THE DATA.", cls: "small" },
    { who: "C14", t0: c("s4.c14") + 0.4, t1: c("s4.bel") - 0.1, text: "BELIEVE!!", cls: "small" },
    { who: "C15", t0: c("s5.c15") + 0.4, t1: c("s5.push") - 0.1, text: "200 PUSH-UPS! NOW!", cls: "small" },
    { who: "C15", t0: c("s6.follow") + 0.05, t1: s("s7") - 0.05, text: "♥ LIKE + FOLLOW +", cls: "red follow" },
    { who: "DAVE", t0: c("s8.just") - 0.05, t1: s("s9") - 0.1, text: "JUST KICK IT FORWARD, LADS!", cls: "small" },
    { who: "DAVE", t0: c("s10.pint") + 0.1, t1: c("s10.cm") - 0.05, text: "PINT AT HALF TIME? 🍺", cls: "small" },
  ];
  const bursts = [{ who: "FAN", t: HIT, text: "BONK!" }, { who: "DLI", t: DH, text: "BOING!" }];

  // stamp + counter timelines
  const STAMPS = [0.3, DOFST, SK13, SK14, KIT + 0.5, GOAT + 0.45, CARD + 0.9, MOWT + 1.2, SKD];
  const coachNo = (t) => {
    if (t < c("s1.sack")) return "#12";
    if (t < s("s2")) return "#" + (13 + Math.floor((t - c("s1.sack")) * 14) % 29);
    if (t < s("s3")) return "#12";
    if (t < s("s4")) return "#13";
    if (t < s("s5")) return "#14";
    if (t < S7) return "#15";
    if (t < s("s8")) return "#" + Math.min(40, Math.floor(lerp(16, 40.99, clamp((t - S7) / (ZERO - S7), 0, 1))));
    if (t < LOOPJ) return "#41";
    return "#12";
  };
  return {
    buildWorld: (THREE, scene) => { const st = buildStadium(THREE, scene, { crowd: [0xda291c, 0xda291c, 0xda291c, 0xf4f4f2, 0xf4f4f2, 0x14141f, 0xda291c, 0xffd23f] });
      buildProps(THREE, scene); return st; },
    actors: A, ball, shots: sh, overlays, bubbles, bursts,
    grade: "contrast(1.08) saturate(1.15) brightness(1.0)",
    nets: { right: [IN], left: [G1 + 0.35, G2 + 0.35, OGN] }, shake: [0.3, G1 + 0.35, G2 + 0.35, HIT, OGN, IN],
    crowd: (t) => (t >= c("s9.win") && t < s("s10") ? 0.6 : 0.12),
    flashes: (t) => (t >= c("s9.win") && t < s("s10") ? 0.5 : 0.05),
    speedlines: (t) => Math.max(0.5 * (1 - sstep(0.3, 0.6, t)), 0.5 * sstep(END - 0.3, END - 0.15, t)),
    preRender: (t) => {
      if (!PROPS.lap) return;
      PROPS.lap.visible = t >= s("s3") - 0.05 && t < c("s3.xg") || (t >= c("s3.sk") - 0.05 && t < s("s4"));
      PROPS.basket.visible = t >= KIT - 0.05 && t < GOAT;
      PROPS.goat.visible = t >= GOAT && t < CARD;
      PROPS.goat.rotation.y = Math.PI + Math.sin(t * 3) * 0.15;
      PROPS.cut.visible = t >= CARD && t < MOWT;
      PROPS.cut.rotation.z = t >= CARD + 0.9 ? -Math.min(1.45, (t - CARD - 0.9) * 6) : 0;   // knocked over by the stamp
      const mv = t >= MOWT - 0.06 && t < ZERO + 0.6; PROPS.mow.visible = mv;
      if (mv) { const p = path(A.MOW.path)(t); PROPS.mow.position.set(p.x + 0.25, 0, p.z); }
    },
    custom: (t, { el }) => {
      el("cn").textContent = coachNo(t);
      const won = t >= IN && t < LOOPJ; const cw = el("cw"); cw.textContent = won ? "WINS: 1 ✅" : "WINS: 0"; cw.className = "cw" + (won ? " win" : "");
      const ctr = el("ctr"); if (ctr) { let pop = 0; for (const x of [s("s3"), s("s4"), s("s5"), S7, s("s8"), IN]) if (t >= x && t < x + 0.35) pop = Math.sin(((t - x) / 0.35) * Math.PI); ctr.style.transform = `scale(${1 + pop * 0.14})`; }
      const stp = el("stamp"); if (stp) { let last = -9; for (const x of STAMPS) if (t >= x) last = x; const d = t - last, on = d >= 0 && d < 1.0;
        stp.style.opacity = on ? String(Math.min(1, d / 0.06) * (d > 0.8 ? (1 - d) / 0.2 : 1)) : "0";
        stp.style.transform = on ? `rotate(-12deg) scale(${lerp(1.9, 1, sstep(0, 0.12, d))})` : "none"; }
    },
  };
}
