// S2E17 "Could Bayern fill their injured squad with their women's team?" - Bayern men's injury list (Neuer, Kane, Olise, Musiala,
// Davies, now Laimer) vs Bayern women (11/11 league wins). DFB: not allowed in pro football; BFV: mixed teams allowed in Bavarian
// amateur football -> the only way is the Kreisliga. A small village pitch is built at x = VX (far outside the stadium, hidden by fog).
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

export default function plot(T) {
  const c = (k) => { if (!(k in T.cue)) throw new Error("cue " + k); return T.cue[k]; };
  const s = (k) => T.start[k];
  const END = T.duration, LOOPJ = END - 0.12;

  const MEN = ["NEU", "KAN", "OLI", "MUS", "DAV", "LAI"];
  const WOM = ["HAR", "BUE", "GWI", "VIG"];
  const names = [...MEN, ...WOM, "REF"];
  const W = {}; names.forEach((n) => (W[n] = []));
  const at = (n, t, x, z, e) => W[n].push([t, x, z, e]);
  const jumpAll = (t, f) => names.forEach((n) => { const p = f(n); if (p) at(n, t, p[0], p[1], "j"); });
  const OFF = (n) => [90 + names.indexOf(n) * 2, 70];

  // ---------- s1 hook: the injured men (Laimer not yet), then the women's team runs in ----------
  const ROWM = (n) => { const i = MEN.indexOf(n); return [-3.0 + i * 1.2, 0]; };
  const ROWW = (n) => { const i = WOM.indexOf(n); return [1.4 + i * 1.15, 0.4]; };
  const HOOK = (n) => (n === "LAI" ? OFF(n) : MEN.includes(n) ? [-2.4 + MEN.indexOf(n) * 1.2, 0] : WOM.includes(n) ? [9 + WOM.indexOf(n) * 1.2, 0.4] : OFF(n));
  names.forEach((n) => { const p = HOOK(n); at(n, 0, p[0], p[1]); });
  WOM.forEach((n, i) => { at(n, c("s1.women") - 1.0 + i * 0.08, 9 + i * 1.2, 0.4); at(n, c("s1.women") + 0.35, -1.8 + i * 1.2, 0.9, "o"); });

  // ---------- s2 Laimer hobbles in ----------
  jumpAll(s("s2") - 0.05, (n) => (n === "LAI" ? [7.5, 1.2] : MEN.includes(n) ? [-3.6 + MEN.indexOf(n) * 1.2, 0] : WOM.includes(n) ? [3.6 + WOM.indexOf(n) * 1.15, -2.5] : OFF(n)));
  at("LAI", c("s2.grew"), 7.5, 1.2); at("LAI", c("s2.lai") + 0.3, 2.6, 0.3, "o");

  // ---------- s3 the data: men (left, sitting on the bench of misery) vs women (right, celebrating) ----------
  jumpAll(s("s3") - 0.05, (n) => (MEN.includes(n) ? [-5.2 + (MEN.indexOf(n) % 3) * 1.25, -0.6 + Math.floor(MEN.indexOf(n) / 3) * 1.4] :
    WOM.includes(n) ? [2.6 + (WOM.indexOf(n) % 2) * 1.3, -0.4 + Math.floor(WOM.indexOf(n) / 2) * 1.4] : OFF(n)));

  // ---------- s4 the call-up: one by one they step forward ----------
  const CALL = { HAR: c("s4.har"), BUE: c("s4.bue"), GWI: c("s4.gwi"), VIG: c("s4.vig") };
  jumpAll(s("s4") - 0.05, (n) => (MEN.includes(n) ? [-4.5 + MEN.indexOf(n) * 1.0, -3.2] : WOM.includes(n) ? [-1.8 + WOM.indexOf(n) * 1.2, -1.2] : OFF(n)));
  WOM.forEach((n, i) => { at(n, CALL[n] - 0.25, -1.8 + i * 1.2, -1.2); at(n, CALL[n] + 0.25, -1.8 + i * 1.2, 0.3, "o"); });

  // ---------- s5 like + follow ----------
  jumpAll(s("s5") - 0.05, (n) => (n === "HAR" ? [0.75, 0] : n === "NEU" ? [-0.75, 0] : n === "REF" ? [0, -2.4] : OFF(n)));

  // ---------- s6 the rules: the referee with the DFB rule book ----------
  jumpAll(s("s6") - 0.05, (n) => (n === "REF" ? [0, 0] : n === "HAR" ? [1.6, -1.8] : n === "BUE" ? [2.6, -2.2] : n === "NEU" ? [-1.7, -1.8] : n === "KAN" ? [-2.7, -2.2] : OFF(n)));

  // ---------- s7 twist: Bavaria allows mixed amateur teams ----------
  jumpAll(s("s7") - 0.05, (n) => (MEN.includes(n) ? [-3.4 + MEN.indexOf(n) * 1.0, -1.6] : WOM.includes(n) ? [-1.6 + WOM.indexOf(n) * 1.1, 0.6] : OFF(n)));

  // ---------- s8 + s9 the Kreisliga (village pitch at VX) ----------
  jumpAll(s("s8") - 0.05, (n) => (MEN.includes(n) ? [VX - 1.8 + MEN.indexOf(n) * 0.75, -13.4 + (MEN.indexOf(n) % 2) * 0.4] :
    n === "HAR" ? [VX + 1.5, -1.0] : n === "BUE" ? [VX - 2.2, 1.2] : n === "GWI" ? [VX - 3.6, -2.2] : n === "VIG" ? [VX - 5, 0.6] : n === "REF" ? [VX - 6, 3] : OFF(n)));
  at("HAR", c("s8.kreis") + 0.2, VX + 1.5, -1.0); at("HAR", s("s9") - 0.2, VX + 7, -0.6, "l");
  at("BUE", c("s8.kreis") + 0.2, VX - 2.2, 1.2); at("BUE", s("s9") - 0.4, VX + 1.0, 0.8, "l");
  jumpAll(s("s9") - 0.05, (n) => (MEN.includes(n) ? [VX - 1.8 + MEN.indexOf(n) * 0.75, -13.4 + (MEN.indexOf(n) % 2) * 0.4] :
    WOM.includes(n) ? [VX - 1.7 + WOM.indexOf(n) * 1.15, 0.6] : n === "REF" ? [VX + 3.5, 2.0] : OFF(n)));

  // loop back to the hook
  names.forEach((n) => { const p = HOOK(n); at(n, LOOPJ, p[0], p[1], "j"); at(n, END, p[0], p[1]); });
  for (const n of names) W[n].sort((p, q) => p[0] - q[0]);

  // ---------------- actors ----------------
  const A = {};
  for (const n of names) {
    const ev = [];
    if (WOM.includes(n)) ev.push(["armsUp", c("s3.eleven") + 0.05 * WOM.indexOf(n), s("s4") - c("s3.eleven") - 0.15], ["armsUp", c("s7.mixed") + 0.05 * WOM.indexOf(n), 1.0],
      ["armsUp", c("s9.yn") - 0.4, 0.8]);
    if (["KAN", "OLI", "DAV"].includes(n)) ev.push(["fall", s("s3") + 0.2 + MEN.indexOf(n) * 0.1, 0, MEN.indexOf(n) % 2 ? 1 : -1], ["up", s("s4") - 0.1]);
    if (n === "NEU") ev.push(["armR", c("s3.zero") - 0.1, 1.0, 150]);
    if (MEN.includes(n)) ev.push(["armR", c("s4.vig") + 0.2 + MEN.indexOf(n) * 0.04, s("s5") - c("s4.vig") - 0.4, 120]);
    if (n === "LAI") ev.push(["dizzy", c("s2.lai") + 0.35, s("s3") - c("s2.lai") - 0.5]);
    if (n === "REF") ev.push(["armR", c("s6.pro") + 1.1, 1.2, 170]);
    if (MEN.includes(n)) ev.push(["armR", c("s7.mixed") + 0.1, 0.9, 150]);
    if (n === "HAR") ev.push(["armsUp", s("s9") - 0.1, 0.9]);
    A[n] = { path: W[n], ev, h: WOM.includes(n) ? 1.74 : 1.82, unit: 360, stride: MEN.includes(n) ? 1.1 : 1.9, autoFlip: true };
  }

  // ---------------- ball ----------------
  const SHOT = s("s9") - 0.25;
  const ball = [
    { t0: 0, k: "rest", p: [0, -50, 0] },
    { t0: s("s8") - 0.05, k: "at", who: "BUE", dx: 0.45, dz: 0 },
    { t0: c("s8.kreis") + 0.9, t1: c("s8.kreis") + 1.5, k: "fly", a: [VX - 1.6, 0, 1.1], b: [VX + 2.2, 0, -0.9], h: 0.15 },
    { t0: c("s8.kreis") + 1.5, k: "at", who: "HAR", dx: 0.45, dz: 0 },
    { t0: SHOT, t1: SHOT + 0.5, k: "fly", a: [VX + 7.4, 0, -0.6], b: [VX + 31.8, 1.2, 0.6], h: 0.4 },
    { t0: SHOT + 0.5, k: "rest", p: [VX + 32.2, 0.1, 0.6] },
    { t0: LOOPJ, k: "rest", p: [0, -50, 0] },
  ];

  // ---------------- props ----------------
  const props = {
    book: { h: 0.62, unit: 200, at: () => [0.45, 1.05, 0.35], only: [c("s6.rules") - 0.1, s("s7") - 0.05] },
    sign: { h: 1.9, unit: 340, at: () => [VX - 4.2, 0, -11], only: [s("s8") - 0.05, LOOPJ] },
    cow: { h: 1.5, unit: 300, at: () => [VX + 4.8, 0, -14], only: [s("s8") - 0.05, LOOPJ], sc: (t) => [-1, 1] },
    stand: { h: 1.6, unit: 260, at: () => [VX + 0.4, 0, -15.6], only: [s("s8") - 0.05, LOOPJ] },
  };

  // ---------------- camera ----------------
  const sh = [], add = (o) => sh.push(o);
  const HOOKCAM = { k: "path", P: [[-0.6, 1.5, 6.2], [-0.2, 1.45, 5.6]], T: [[0.4, 1.0, 0], [0.6, 1.0, 0]], fov: [50, 48], blur: 1.4 };
  add({ t0: 0, ...HOOKCAM });
  add({ t0: s("s2") + 0.05, whip: true, k: "path", P: [[-2.4, 1.5, 5.0], [0.6, 1.5, 5.0]], T: [[-1.6, 1.05, 0], [1.4, 1.05, 0]], fov: [50, 50], blur: 1.2, ease: "l" });
  add({ t0: c("s2.lai") - 0.3, blend: 0.3, k: "path", P: [[3.1, 1.35, 3.4], [2.9, 1.3, 3.0]], T: [[2.7, 1.05, 0.3], [2.7, 1.05, 0.3]], fov: [46, 42], blur: 1.6 });
  add({ t0: s("s3") + 0.05, whip: true, k: "path", P: [[-1.2, 1.5, 7.8], [-1.2, 1.5, 7.2]], T: [[-1.2, 0.9, 0], [-1.2, 0.9, 0]], fov: [52, 50], blur: 1.0 });
  add({ t0: c("s3.wom") - 0.1, blend: 0.35, k: "path", P: [[3.2, 1.4, 5.6], [3.3, 1.4, 5.2]], T: [[3.2, 0.95, 0.2], [3.3, 0.95, 0.2]], fov: [50, 48], blur: 1.2 });
  add({ t0: s("s4") + 0.05, whip: true, k: "path", P: [[0, 1.5, 6.6], [0, 1.5, 6.2]], T: [[0, 1.0, -1], [0, 1.0, -1]], fov: [52, 50], blur: 1.0 });
  WOM.forEach((n, i) => add({ t0: CALL[n] - 0.05, blend: 0.18, k: "path", P: [[-1.8 + i * 1.2, 1.35, 3.4], [-1.8 + i * 1.2, 1.35, 3.1]], T: [[-1.8 + i * 1.2, 1.1, 0.3], [-1.8 + i * 1.2, 1.1, 0.3]], fov: [46, 44], blur: 1.6 }));
  add({ t0: c("s4.vig") + 0.6, blend: 0.3, k: "path", P: [[-0.4, 1.6, 6.4], [-0.4, 1.6, 6.0]], T: [[-0.4, 0.9, -1.4], [-0.4, 0.9, -1.4]], fov: [52, 50], blur: 1.0 });
  add({ t0: s("s5") + 0.05, whip: true, k: "path", P: [[0, 1.3, 5.2], [0, 1.3, 4.7]], T: [[0, 1.25, 0], [0, 1.25, 0]], fov: [48, 44], blur: 2.0 });
  add({ t0: s("s6") + 0.05, whip: true, k: "path", P: [[0.1, 1.3, 3.8], [0.1, 1.25, 3.3]], T: [[0.2, 1.05, 0], [0.25, 1.05, 0]], fov: [48, 44], blur: 1.8 });
  add({ t0: s("s7") + 0.05, whip: true, k: "path", P: [[-0.6, 1.6, 7.0], [-0.6, 1.5, 6.4]], T: [[-0.6, 0.95, -0.5], [-0.6, 0.95, -0.5]], fov: [52, 50], blur: 1.0 });
  add({ t0: s("s8") + 0.05, whip: true, k: "path", P: [[VX - 0.5, 1.9, 10.5], [VX - 0.2, 1.8, 9.6]], T: [[VX + 0.4, 1.0, -6], [VX + 0.6, 1.0, -6]], fov: [54, 52], blur: 0.8 });
  add({ t0: c("s8.kreis") + 1.4, blend: 0.35, k: "path", P: [[VX + 2.0, 1.4, 4.0], [VX + 4.5, 1.4, 3.6]], T: [[VX + 6, 0.9, -0.8], [VX + 9, 0.9, -0.6]], fov: [52, 52], blur: 1.0, ease: "l" });
  add({ t0: s("s9") + 0.05, whip: true, k: "path", P: [[VX - 0.1, 1.5, 5.4], [VX - 0.1, 1.5, 5.0]], T: [[VX - 0.1, 1.0, 0], [VX - 0.1, 1.0, 0]], fov: [52, 50], blur: 1.2 });
  add({ t0: LOOPJ, blend: 0.12, ...HOOKCAM });
  sh.forEach((x, i) => { x.t1 = x.t1 ?? (sh[i + 1] ? sh[i + 1].t0 : END); });
  sh[sh.length - 1].t1 = END;

  // ---------------- overlays ----------------
  const chip = (id, t0, t1, kk, v, x, y, cls = "", from = "right") => ({ id, t0, t1, from, cls: "chip " + cls, style: `left:${x}px;top:${y}px`,
    html: `<div class="ck">${kk}</div><div class="cv">${v}</div>` });
  const slam = (id, t0, t1, html, top, size = 96) => ({ id, t0, t1, slam: true, cls: "slam", style: `top:${top}px;font-size:${size}px`, html });
  const stats = { id: "stats", t0: c("s3.men") - 0.05, t1: s("s4") - 0.05, cls: "statpanel", style: "left:60px;top:360px;width:960px;height:520px;opacity:0",
    html: `<div class="sp-col"><div class="sp-h">BAYERN MEN</div><div class="sp-sub">LAST 2 LEAGUE GAMES</div><div class="sp-bar"><div class="sp-fill m" id="barM"></div></div><div class="sp-n" id="numM">0</div><div class="sp-k">WINS · 1–1, 0–0</div></div>
      <div class="sp-col"><div class="sp-h">BAYERN WOMEN</div><div class="sp-sub">BUNDESLIGA 26/27</div><div class="sp-bar"><div class="sp-fill w" id="barW"></div></div><div class="sp-n" id="numW">0</div><div class="sp-k">WINS · 11/11 · 33 PTS</div></div>` };
  const overlays = [
    slam("sl-a", -1, s("s2") - 0.05, "BAYERN'S INJURY CRISIS<br><b>→</b> WOMEN'S TEAM?", 300, 80),
    chip("c-grew", c("s2.grew"), c("s2.lai") - 0.05, "BAYERN · INJURY LIST", "GROWS AGAIN", 100, 420, "red"),
    chip("c-lai", c("s2.lai"), s("s3") - 0.05, "+ LAIMER · ANKLE SURGERY", "OUT ~3 MONTHS", 80, 420, "dark"),
    stats,
    chip("c-har", CALL.HAR, CALL.BUE - 0.03, "FORWARD · DENMARK", "PERNILLE HARDER", 80, 420, "red"),
    chip("c-bue", CALL.BUE, CALL.GWI - 0.03, "WINGER · GERMANY", "KLARA BÜHL", 80, 420, "red"),
    chip("c-gwi", CALL.GWI, CALL.VIG - 0.03, "RIGHT-BACK · GERMANY", "GIULIA GWINN", 80, 420, "red"),
    chip("c-vig", CALL.VIG, c("s4.vig") + 0.95, "CENTRE-BACK · ICELAND", "GLÓDÍS VIGGÓSDÓTTIR", 50, 420, "red"),
    chip("c-rule", c("s6.pro") + 0.1, s("s7") - 0.05, "DFB · PRO FOOTBALL · MIXED TEAMS", "NOT ALLOWED", 80, 420, "red"),
    chip("c-bfv", c("s7.mixed") - 0.05, s("s8") - 0.05, "BAVARIAN FA · AMATEUR · MIXED TEAMS", "ALLOWED ✔", 80, 420, "gold"),
    chip("c-kreis", c("s8.kreis") + 0.1, s("s9") - 0.05, "FC BAYERN · NEW LEAGUE", "KREISLIGA", 120, 420, "gold"),
    chip("c-who", c("s9.cm"), LOOPJ, "COMMENT · YES or NO", "Would YOU let<br>them play?", 120, 420, "red"),
    slam("sl-end", END - 0.3, END + 1, "BAYERN'S INJURY CRISIS<br><b>→</b> WOMEN'S TEAM?", 300, 80),
  ];
  const bubbles = [
    { who: "NEU", t0: 0.3, t1: c("s1.women") - 0.2, text: "WE NEED PLAYERS.", cls: "small" },
    { who: "LAI", t0: c("s2.lai") + 0.5, t1: s("s3") - 0.1, text: "...ME TOO.", cls: "small" },
    { who: "REF", t0: c("s5.follow") + 0.05, t1: c("s5.q") - 0.05, text: "♥ LIKE + FOLLOW +", cls: "red follow" },
    { who: "HAR", t0: c("s5.q"), t1: s("s6") - 0.1, text: "YES?", cls: "fcb" },
    { who: "NEU", t0: c("s5.q") + 0.3, t1: s("s6") - 0.1, text: "NO?", cls: "" },
    { who: "REF", t0: c("s6.pro") + 1.2, t1: s("s7") - 0.1, text: "TWEEEET!", cls: "small" },
    { who: "KAN", t0: c("s8.kreis") + 0.6, t1: s("s9") - 0.1, text: "ONE BRATWURST PLEASE.", cls: "small" },
  ];
  const bursts = [{ who: "HAR", t: SHOT + 0.45, text: "GOAL!" }];

  return {
    buildWorld: (THREE, scene) => { const st = buildStadium(THREE, scene); buildVillage(THREE, scene); return st; },
    actors: A, ball, shots: sh, overlays, bubbles, bursts, props,
    grade: "contrast(1.1) saturate(1.18) brightness(0.97)",
    nets: { right: [], left: [] }, shake: [c("s6.pro") + 0.2],
    crowd: (t) => (t > c("s7.mixed") && t < s("s8") ? 0.45 : 0.12),
    flashes: (t) => (t >= s("s8") && t < LOOPJ ? 0 : 0.06),
    speedlines: (t) => 0.5 * sstep(END - 0.35, END - 0.2, t),
    custom: (t, { el }) => {
      const fm = sstep(c("s3.men") + 0.3, c("s3.zero"), t) * 0.04, fw = sstep(c("s3.wom"), c("s3.eleven") + 0.3, t);
      el("barM").style.height = `${(fm * 100).toFixed(1)}%`; el("barW").style.height = `${(fw * 100).toFixed(1)}%`;
      el("numM").textContent = "0"; el("numW").textContent = String(Math.round(fw * 11));
    },
  };
}
