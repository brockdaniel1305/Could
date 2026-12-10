// COULD? world engine: one continuous Three.js stadium, 2D SVG characters as billboards projected into it,
// a camera that moves through shots with blended transitions, and DOM overlays (HUD, slams, chips, boards).
// Everything is a pure function of time t (HyperFrames hf-seek), built from a "plot" object (see the episode's world/director.js).
import * as THREE from "../lib/three.module.min.js";
import { buildStadium } from "./stadium3d.js";
import { makeMannequin, poseMannequin } from "./mannequin.js";

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const sstep = (a, b, t) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
const EASE = { l: (f) => f, s: (f) => f * f * (3 - 2 * f), i: (f) => f * f, o: (f) => 1 - (1 - f) * (1 - f) };
// distance covered along an eased segment at fraction f (for the run cycle): len * ease(f)

// ---------------- paths ----------------
// waypoints [t, x, z, ease?] ; ease applies to the segment that ENDS at this waypoint. Same t twice = teleport.
export function path(wps) {
  // ease "j" = jump cut: hold the previous position until t, then appear at the new one
  const S = wps.map((w, i) => ({ t: w[0], x: w[1], z: w[2], j: w[3] === "j", e: EASE[w[3] === "j" ? "l" : w[3] || "s"], i })).sort((a, b) => a.t - b.t || a.i - b.i);
  const W = [];
  for (const w of S) { if (w.j && W.length) W.push({ ...W[W.length - 1], t: w.t }); W.push(w); }
  const lens = [0];
  for (let i = 1; i < W.length; i++) lens.push(lens[i - 1] + (W[i].t > W[i - 1].t ? Math.hypot(W[i].x - W[i - 1].x, W[i].z - W[i - 1].z) : 0));
  return (t) => {
    if (t <= W[0].t) return { x: W[0].x, z: W[0].z, d: 0 };
    for (let i = 1; i < W.length; i++) {
      if (t < W[i].t) {
        const a = W[i - 1], b = W[i], f = b.e((t - a.t) / (b.t - a.t));
        return { x: lerp(a.x, b.x, f), z: lerp(a.z, b.z, f), d: lens[i - 1] + (lens[i] - lens[i - 1]) * f };
      }
    }
    const L = W[W.length - 1]; return { x: L.x, z: L.z, d: lens[W.length - 1] };
  };
}

export function createWorld(plot) {
  const canvas = document.getElementById("w3-gl");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  // foreground pass: everything nearer than the closest character is drawn again on a second canvas ABOVE the 2D characters
  // (blurred), so fences, lanterns, flowers etc. frame and occlude them like real foreground objects
  const fgCanvas = document.getElementById("w3-fg");
  const fgR = fgCanvas && plot.foreground !== false ? new THREE.WebGLRenderer({ canvas: fgCanvas, antialias: true, alpha: true, preserveDrawingBuffer: true }) : null;
  if (fgR) { fgR.setPixelRatio(1); fgR.setSize(1080, 1920, false); fgR.outputColorSpace = THREE.SRGBColorSpace; fgR.setClearColor(0x000000, 0); }
  const cam = new THREE.PerspectiveCamera(58, 1080 / 1920, 0.1, 700);
  const st = (plot.buildWorld || buildStadium)(THREE, scene);

  // ---------------- actors ----------------
  const el = (id) => document.getElementById(id);
  const actors = {};
  for (const [name, a] of Object.entries(plot.actors)) {
    if (a.mesh) {   // real 3D mannequin player instead of a 2D sprite
      const m = makeMannequin(THREE, a.mesh); scene.add(m.root);
      actors[name] = { ...a, name, m3: m, node: null, pos: path(a.path), ev: a.ev || [], h: a.h || m.H, unit: 1, y: a.y || 0, legsA: [], legsB: [] };
      continue;
    }
    const node = el("w3-" + name);
    const rig = (p) => node.querySelector(`[id$="-${p}"]`);
    actors[name] = { ...a, name, node, pos: path(a.path), ev: a.ev || [],
      legL: rig("legL"), legR: rig("legR"), armL: rig("armL"), armR: rig("armR"), pupL: rig("pupL"), pupR: rig("pupR"),
      h: a.h || 1.75, unit: a.unit || 340, y: a.y || 0,
      legsA: node.querySelectorAll(".legA"), legsB: node.querySelectorAll(".legB"),
      vSide: node.querySelector(".v-side"), vFront: node.querySelector(".v-front"), stars: rig("stars"),
      mO: rig("m-o"), mSmile: rig("m-smile"), steam: node.querySelector(".v-front .steam"), nums: node.querySelectorAll(".num") };
  }
  const puffTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(214,196,160,0.9)"); gr.addColorStop(1, "rgba(214,196,160,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const puffs = [];
  for (const a of Object.values(actors)) if (a.dust) for (let k = 0; k < 9; k++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })); scene.add(sp); puffs.push({ a, k, sp }); }
  const puffsAt = (t) => { for (const p of puffs) { const age = p.k * 0.08 + ((t * 12.5) % 1) * 0.08, tp = t - age;
      const q = p.a.pos(tp), q2 = p.a.pos(tp + 0.05), v = Math.hypot(q2.x - q.x, q2.z - q.z) / 0.05;
      const on = v > 3 ? 1 : 0, f = age / 0.75;
      p.sp.visible = on > 0 && f < 1; p.sp.position.set(q.x - (q2.x - q.x) * 2, 0.25 + f * 0.5, q.z - (q2.z - q.z) * 2);
      const sc = 0.5 + f * 1.4; p.sp.scale.set(sc, sc, 1); p.sp.material.opacity = (1 - f) * 0.55; } };
  const evOf = (a, k, t) => a.ev.filter((e) => e[0] === k && t >= e[1]);
  const pA = new THREE.Vector3(), pB = new THREE.Vector3(), camDir = new THREE.Vector3(0, 0, -1);
  function project(x, y, z, hM) {
    pA.set(x, y, z).project(cam); pB.set(x, y + hM, z).project(cam);
    const vis = pA.z < 1 && pA.z > -1 && cam.position.distanceTo(new THREE.Vector3(x, y, z)) > 0.6;
    return { vis, X: (pA.x + 1) * 540, Y: (1 - pA.y) * 960, h: (pA.y - pB.y) * -960, dist: cam.position.distanceTo(new THREE.Vector3(x, y, z)) };
  }
  function actorAt(a, t) {
    const p = a.pos(t), p2 = a.pos(t + 0.05);
    const speed = Math.hypot(p2.x - p.x, p2.z - p.z) / 0.05;
    let rot = 0, sx = 1, dy = a.yAt ? a.yAt(t) : a.y, arms = null, armR = null, show = true, dizzy = false, yawn = false, legs = null;
    for (const e of a.ev) {
      const [k, t0, d = 0.6] = e;
      if (t < t0) continue;
      if (k === "spin" && t < t0 + d) sx = Math.cos(((t - t0) / d) * Math.PI * 6);
      if (k === "fall") rot = (e[3] || -1) * 80 * sstep(t0, t0 + 0.35, t);
      if (k === "up") rot *= 1 - sstep(t0, t0 + 0.4, t);
      if (k === "jump" && t < t0 + d) dy += Math.abs(Math.sin((t - t0) * 9)) * 0.35;
      if (k === "arms" && t < t0 + d) arms = e[3] == null ? 160 : e[3];        // e[3]: arm angle (Ronaldo "calma": ~40)
      if (k === "armsUp" && t < t0 + d) arms = 175;
      if (k === "hide" && t < t0 + d) show = false;
      if (k === "armR" && t < t0 + d) armR = e[3] == null ? 170 : e[3];   // one arm up (offside!); e[3]: angle
      if (k === "paw" && t < t0 + d) armR = (e[3] || 50) * sstep(t0, t0 + (e[4] || 0.5), t);   // right paw reaches out slowly (cat pushes the ball)
      if (k === "cross" && t < t0 + d) { arms = -55; armR = -55; }   // arms crossed (Mbappé celebration)
      if (k === "wide" && t < t0 + d) { arms = e[3] == null ? 92 : lerp(92, e[3], sstep(t0, t0 + d, t)); armR = arms; }  // arms spread wide (Bellingham celebration); e[3]: arms sink to this angle
      if (k === "dizzy" && t < t0 + d) dizzy = true;          // stars over the head
      if (k === "yawn" && t < t0 + d) yawn = true;            // mouth open
      if (k === "stance" && t < t0 + d) legs = 24;
      if (k === "lean" && t < t0 + d) rot = (e[3] || 20) * Math.sin(clamp((t - t0) / d, 0, 1) * Math.PI);   // forward lean (dip finish), e[3] = degrees            // legs wide (Ronaldo free-kick stance)
      if (k === "leap" && t < t0 + d) dy += Math.sin(clamp((t - t0) / d, 0, 1) * Math.PI) * (e[3] || 1);   // one big jump, e[3] = height (m)
      if (k === "charge" && t < t0 + d) dy += Math.abs(Math.sin((t - t0) * 14)) * 0.12;
      if (k === "lie" && t < t0 + d) rot = (e[3] || 1) * 90 * sstep(t0, t0 + 0.25, t);   // lie flat (3D logs stacked into a wall)
      if (k === "dive") { const f = sstep(t0, t0 + 0.3, t); rot = (e[3] || 1) * 85 * f; dy += Math.sin(Math.min(1, (t - t0) / 0.4) * Math.PI) * 0.6; }
    }
    if (a.only && !(t >= a.only[0] && t < a.only[1])) show = false;
    return { x: p.x, z: p.z, d: p.d, vx: (p2.x - p.x) / 0.05, vz: (p2.z - p.z) / 0.05, speed, rot, sx, dy, arms, armR, show, dizzy, yawn, legs };
  }
  function drawMesh(a, t) {
    const s = actorAt(a, t);
    a.m3.root.visible = s.show;
    if (!s.show) return null;
    const p0 = a.pos(t - 0.15), p1 = a.pos(t + 0.15), dx = p1.x - p0.x, dz = p1.z - p0.z;
    let heading;
    if (Math.hypot(dx, dz) > 0.12) heading = Math.atan2(dx, dz);
    else if (a.faceAt) { const f = a.faceAt(t); heading = Math.atan2(f[0] - s.x, f[1] - s.z); }
    else if (a.faceX) { const fx = typeof a.faceX === "function" ? a.faceX(t) : a.faceX; heading = fx > 0 ? Math.PI / 2 : -Math.PI / 2; }
    else { const b = ballPos(t); heading = Math.atan2(b[0] - s.x, b[2] - s.z); }
    for (const e of a.ev) if (e[0] === "turn" && t >= e[1]) heading += (e[3] ?? Math.PI * 2) * sstep(e[1], e[1] + (e[2] || 0.5), t);   // spin in place (SIUUU), e[3] = angle
    let kick = 0;
    let swing = null, six7 = null;
    for (const e of a.ev) {
      if (e[0] === "kick" && t >= e[1] && t < e[1] + (e[2] || 0.5)) kick = (t - e[1]) / (e[2] || 0.5);
      if (e[0] === "swing" && t >= e[1] && t < e[1] + (e[2] || 0.6)) swing = (t - e[1]) / (e[2] || 0.6);   // bat swing (pro / tung rigs)
      if (e[0] === "six7" && t >= e[1] && t < e[1] + (e[2] || 1)) six7 = t - e[1];                        // "6-7" see-saw hands
    }
    const run = clamp(s.speed / 3.0, 0, 1);
    poseMannequin(a.m3, { x: s.x, z: s.z, y: s.dy, heading, run, phase: (s.d / (a.stride || 1.7)) * Math.PI * 2, arms: s.arms, armR: s.armR,
      rot: s.rot, kick, legs: s.legs, t, seed: a.name.length * 1.7 + (a.seed || 0), swing, six7, yawn: s.yawn });
    return { ...s, pr: project(s.x, s.dy, s.z, a.h) };
  }
  function drawActor(a, t) {
    if (a.m3) return drawMesh(a, t);
    const s = actorAt(a, t);
    if (!s.show) { a.node.style.display = "none"; return; }
    const pr = project(s.x, s.dy, s.z, a.h);
    if (!pr.vis) { a.node.style.display = "none"; return; }
    a.node.style.display = "block";
    const k = Math.abs(pr.h) / a.unit;
    let sx = Math.abs(s.sx) < 0.12 ? 0.12 * Math.sign(s.sx || 1) : s.sx;
    // two-view sprites (bulls): head-on when running towards/away from the camera, else side view facing the way it runs
    if (a.vSide) {
      let front = a.viewAt ? a.viewAt(t) === "front" : a.view === "front";   // viewAt(t): switch views over time (e.g. a cat sits down)
      if (s.speed > 0.4) {
        const fx = camDir.x, fz = camDir.z, dot = (s.vx * fx + s.vz * fz) / (s.speed * Math.hypot(fx, fz) || 1);
        front = Math.abs(dot) > 0.72;
        if (!front) { const q = project(s.x + s.vx * 0.1, s.dy, s.z + s.vz * 0.1, a.h); sx *= q.X < pr.X ? -1 : 1; }
      } else if (a.facing) sx *= a.facing(t);
      a.vSide.style.display = front ? "none" : "inline"; a.vFront.style.display = front ? "inline" : "none";
    }
    if (!a.vSide && a.autoFlip && s.speed > 0.4) { const q = project(s.x + s.vx * 0.1, s.dy, s.z + s.vz * 0.1, a.h); if (q.X < pr.X) sx *= -1; }
    // faceX: world x-direction a standing (side-view) sprite faces (+1 / -1, or a function of t); sprites are drawn facing right
    if (!a.vSide && a.faceX && !(a.autoFlip && s.speed > 0.4)) { const fx = typeof a.faceX === "function" ? a.faceX(t) : a.faceX; const q = project(s.x + fx * 0.5, s.dy, s.z, a.h); if (q.X < pr.X) sx *= -1; }
    if (a.nums) for (const nn of a.nums) nn.style.transform = sx < 0 ? "scaleX(-1)" : "none";   // shirt numbers stay readable when mirrored
    if (a.stars) a.stars.setAttribute("opacity", s.dizzy ? "1" : "0");
    if (a.mO) { a.mO.setAttribute("opacity", s.yawn ? "1" : "0"); if (a.mSmile) a.mSmile.setAttribute("opacity", s.yawn ? "0" : "1"); }
    const run0 = clamp(s.speed / 2.5, 0, 1), ph0 = (s.d / (a.stride || 1.9)) * Math.PI * 2, seed = (a.unit * 0.37 + a.name.length) % 6.28;
    const breathe = 1 + (1 - run0) * 0.014 * Math.sin(t * 2.4 + seed);                       // idle breathing
    const bobPx = run0 * Math.abs(Math.sin(ph0)) * -0.05 * Math.abs(pr.h);                    // bounce on every stride
    let lean = 0;
    if (run0 > 0.2) { const q = project(s.x + s.vx * 0.1, s.dy, s.z + s.vz * 0.1, a.h); lean = clamp((q.X - pr.X) * 0.12, -7, 7) * run0; }
    a.node.style.transform = `translate(${pr.X.toFixed(1)}px, ${(pr.Y + bobPx).toFixed(1)}px) scale(${(k * sx).toFixed(4)}, ${(k * breathe).toFixed(4)}) rotate(${(s.rot + lean).toFixed(1)}deg)`;
    if (a.steam) { const c = ((t + seed) % 1.3) / 1.3, on = run0 < 0.6 ? 1 : 0.5;
      a.steam.style.opacity = String((1 - c) * 0.85 * on); a.steam.style.transform = `translateY(${(c * 26).toFixed(1)}px) scale(${(0.4 + c * 1.1).toFixed(2)})`; }
    a.node.style.zIndex = String(5000 - Math.round(pr.dist * 20));
    // run cycle from distance travelled; idle sway when standing
    const run = clamp(s.speed / 2.5, 0, 1), ph = (s.d / (a.stride || 1.9)) * Math.PI * 2;
    const sw = run * Math.sin(ph) * 32 + (1 - run) * Math.sin(t * 2.2 + a.unit) * 2;
    if (a.legL) { const lw = s.legs != null ? s.legs : null; a.legL.style.transform = `rotate(${lw != null ? lw : sw}deg)`; a.legR.style.transform = `rotate(${lw != null ? -lw : -sw}deg)`; }
    for (const g of a.legsA) g.style.transform = `rotate(${sw}deg)`;
    for (const g of a.legsB) g.style.transform = `rotate(${-sw}deg)`;
    if (a.armL) {
      const al = s.arms != null ? s.arms : -sw * 0.8, ar = s.armR != null ? -s.armR : s.arms != null ? -s.arms : sw * 0.8;
      a.armL.style.transform = `rotate(${al}deg)`; a.armR.style.transform = `rotate(${ar}deg)`;
    }
    if (a.pupL || a.pupR) { const look = a.look ? a.look(t) : 0; for (const p of [a.pupL, a.pupR]) if (p) p.style.transform = `translateX(${look * 5}px)`; }
    return { ...s, pr };
  }

  // ---------------- ball ----------------
  // segments: { t0, t1, k: "at", who, dx, dz, y } | { t0, t1, k: "fly", a: [x,y,z], b: [x,y,z], h } | { t0, k: "rest", p: [x,y,z] }
  const ballNode = el("w3-ball"), ballSpin = ballNode ? ballNode.querySelector('[id$="-spin"]') : null;
  if (!plot.ball) plot.ball = [{ t0: 0, k: "rest", p: [0, -50, 0] }];
  const ballPos = (t) => {
    let seg = plot.ball[0];
    for (const s of plot.ball) if (t >= s.t0) seg = s;
    if (seg.k === "rest") return seg.p;
    if (seg.k === "toss") { const a = actors[seg.who].pos(t); return [a.x + (seg.dx || 0), (seg.y || 1.9) + Math.abs(Math.sin((t - seg.t0) * (seg.f || 6))) * (seg.amp || 0.6), a.z + (seg.dz || 0.15)]; }   // tossed up from the hands (hand juggling)
    if (seg.k === "juggle") { const a = actors[seg.who].pos(t); return [a.x + 0.32, 0.12 + Math.abs(Math.sin(t * 4.4)) * 0.85, a.z + 0.25]; }
    if (seg.k === "at") {
      const a = actors[seg.who].pos(t), sp = actors[seg.who];
      const bounce = Math.abs(Math.sin((a.d / (sp.stride || 1.9)) * Math.PI * 2)) * 0.12;
      return [a.x + (seg.dx || 0), (seg.y || 0) + (seg.y ? 0 : bounce), a.z + (seg.dz || 0)];
    }
    const f = clamp((t - seg.t0) / (seg.t1 - seg.t0), 0, 1), e = seg.ease ? EASE[seg.ease](f) : f;
    return [lerp(seg.a[0], seg.b[0], e), lerp(seg.a[1], seg.b[1], e) + Math.sin(e * Math.PI) * (seg.h || 0), lerp(seg.a[2], seg.b[2], e) + Math.sin(e * Math.PI) * (seg.curve || 0)];
  };
  const posOf = (who, t) => { const p = actors[who].pos(t); return [p.x, 0, p.z]; };

  // ---------------- props (static 2D billboards: bench, sub board, flag, tumbleweed, fan sign) ----------------
  const props = Object.entries(plot.props || {}).map(([name, p]) => ({ ...p, node: el("w3-" + name) }));

  // ---------------- camera ----------------
  const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  const rollOf = (s, u) => (Array.isArray(s.roll) ? lerp(s.roll[0], s.roll[1], EASE.s(u)) : s.roll || 0);
  function shotPose(s, t) {
    const u = clamp((t - s.t0) / (s.t1 - s.t0), 0, 1);
    if (s.k === "path") {
      const e = EASE[s.ease || "s"](u);
      const n = s.P.length - 1, i = Math.min(n - 1, Math.floor(e * n)), f = e * n - i;
      const P = n === 0 ? v3(s.P[0]) : v3(s.P[i]).lerp(v3(s.P[i + 1]), EASE.s(f));
      const T = n === 0 ? v3(s.T[0]) : v3(s.T[Math.min(i, s.T.length - 2)]).lerp(v3(s.T[Math.min(i + 1, s.T.length - 1)]), EASE.s(f));
      return { P, T, fov: s.fov ? lerp(s.fov[0], s.fov[1] ?? s.fov[0], e) : 58, blur: s.blur ?? 0, roll: rollOf(s, e) };
    }
    // follow: an actor or the ball, with offsets (offsets may be [from, to] pairs over the shot)
    const tgt = s.who === "ball" ? ballPos(t) : posOf(s.who, t);
    const off = (o) => (Array.isArray(o[0]) ? [0, 1, 2].map((j) => lerp(o[0][j], o[1][j], EASE.s(u))) : o);
    const o = off(s.off), l = off(s.look || [0, 1.2, 0]);
    const lag = s.lockY != null ? s.lockY : null;
    const ry = s.rideY ? tgt[1] : 0; // rideY: the camera rises and falls with the ball (chase cam)
    const P = new THREE.Vector3(tgt[0] + o[0], (lag ?? 0) + ry + o[1], tgt[2] + o[2]);
    const T = new THREE.Vector3(tgt[0] + l[0], (s.who === "ball" && !s.flat && !s.rideY ? tgt[1] * 0.6 : ry) + l[1], tgt[2] + l[2]);
    return { P, T, fov: s.fov ? lerp(s.fov[0], s.fov[1] ?? s.fov[0], u) : 58, blur: s.blur ?? 2.2, roll: rollOf(s, u) };
  }
  function camAt(t) {
    const S = plot.shots;
    let i = 0; while (i < S.length - 1 && t >= S[i + 1].t0) i++;
    let pose = shotPose(S[i], t), whip = 0;
    // blend into the next shot over its "blend" seconds before it starts (fluid moves instead of cuts)
    const nx = S[i + 1];
    if (nx && nx.blend && t > nx.t0 - nx.blend) {
      const f = EASE.s(clamp((t - (nx.t0 - nx.blend)) / nx.blend, 0, 1)), q = shotPose(nx, nx.t0);
      pose = { P: pose.P.clone().lerp(q.P, f), T: pose.T.clone().lerp(q.T, f), fov: lerp(pose.fov, q.fov, f), blur: lerp(pose.blur, q.blur, f),
               roll: lerp(pose.roll || 0, q.roll || 0, f) };
      if (nx.whip) whip = Math.sin(f * Math.PI);
    }
    if (plot.camBounds) plot.camBounds(pose.P);   // keep the camera out of walls
    cam.position.copy(pose.P); cam.fov = pose.fov; cam.updateProjectionMatrix(); cam.lookAt(pose.T);
    if (pose.roll) cam.rotateZ((pose.roll * Math.PI) / 180);   // dutch angle
    // a little handheld drift keeps every shot alive
    cam.rotation.z += Math.sin(t * 0.9) * 0.004; cam.rotation.x += Math.sin(t * 1.3 + 1) * 0.002;
    cam.updateMatrixWorld();
    camDir.copy(pose.T).sub(pose.P);
    return { blur: pose.blur, whip };
  }

  // ---------------- overlays + bubbles are created from the plot ----------------
  const host = el("w3-ov"), chars = el("w3-chars");
  for (const o of plot.overlays || []) {
    const d = document.createElement("div"); d.id = o.id; d.className = "ov " + (o.cls || ""); d.innerHTML = o.html || "";
    if (o.style) d.setAttribute("style", o.style); host.appendChild(d);
  }
  (plot.bubbles || []).forEach((b, i) => { b.id = b.id || "w3-bub" + i; const d = document.createElement("div"); d.id = b.id;
    d.className = "bub " + (b.cls || ""); d.textContent = b.text; (el("w3-bubs") || chars).appendChild(d); });
  (plot.bursts || []).forEach((b, i) => { b.id = "w3-pow" + i; const d = document.createElement("div"); d.id = b.id; d.className = "pow";
    d.innerHTML = `<svg viewBox="-110 -80 220 160" width="260" height="190"><path d="M0,-78 L22,-36 L76,-58 L50,-12 L106,4 L52,22 L72,72 L18,42 L-6,80 L-24,40 L-80,66 L-52,18 L-108,0 L-54,-20 L-84,-62 L-28,-38 Z" fill="#ffd23f" stroke="#1a1a2e" stroke-width="7" stroke-linejoin="round"/><text x="0" y="16" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="#e0412f" stroke="#1a1a2e" stroke-width="2">${b.text}</text></svg>`;
    (el("w3-bubs") || chars).appendChild(d); });
  const speed = document.createElement("div"); speed.className = "speedlines"; el("w3").insertBefore(speed, el("w3-ov"));
  const ov = (plot.overlays || []).map((o) => ({ ...o, node: el(o.id) }));
  const shake = plot.shake || [];
  const texts = (plot.texts || []).map((x) => ({ ...x, node: el(x.id) }));

  function renderAt(t) {
    const { blur, whip } = camAt(t);
    const amp = plot.crowd ? plot.crowd(t) : 0.05;
    st.crowd(t, amp); st.boardsAt(t); st.flashAt(t, plot.flashes ? plot.flashes(t) : 0.08);
    for (const [side, times] of Object.entries(plot.nets || {})) {
      const n = st.nets[side]; let b = 0;
      for (const g of times) if (t >= g && t < g + 0.8) b = Math.max(b, Math.sin(((t - g) / 0.8) * Math.PI) * Math.exp(-(t - g) * 2));
      n.scale.x = 1 + b * 0.8; n.position.x = (side === "left" ? -1 : 1) * (52.5 + 1 + b * 0.8);
    }
    puffsAt(t);
    if (st.envAt) st.envAt(cam);
    for (const a of Object.values(actors)) if (a.m3) drawMesh(a, t);   // pose 3D players BEFORE rendering (else they lag one frame)
    if (plot.preRender) plot.preRender(t, { actors });
    renderer.render(scene, cam);
    let dmin = Infinity;
    for (const a of Object.values(actors)) { const r = drawActor(a, t); if (r && r.pr && r.pr.vis && !a.noOcclude && r.pr.X > -150 && r.pr.X < 1230 && r.pr.Y > 0 && r.pr.Y < 2300) dmin = Math.min(dmin, r.pr.dist); }
    if (fgR) {
      const far = Math.min(dmin, plot.fgMax || 12) - 0.7;   // capped: with no actor in view the whole scene would end up in the blurred foreground layer
      if (far > 0.5) {
        const bg = scene.background, hidden = [];
        scene.background = null;
        scene.traverse((o) => { if (o.userData.noFg && o.visible) { o.visible = false; hidden.push(o); } });
        const near = cam.near, f0 = cam.far; cam.near = 0.1; cam.far = far; cam.updateProjectionMatrix();
        fgR.render(scene, cam);
        cam.near = near; cam.far = f0; cam.updateProjectionMatrix();
        hidden.forEach((o) => (o.visible = true)); scene.background = bg;
        fgCanvas.style.display = "block"; fgCanvas.style.filter = `blur(${plot.fgBlur ?? 5}px)`;
      } else { fgR.clear(); fgCanvas.style.display = "none"; }
    }
    // ball
    const bp = ballPos(t), bpr = project(bp[0], bp[1], bp[2], 0.22);
    const showBall = !!ballNode && !(plot.ballHidden && plot.ballHidden(t));
    if (bpr.vis && showBall) {
      ballNode.style.display = "block";
      ballNode.style.transform = `translate(${bpr.X.toFixed(1)}px, ${bpr.Y.toFixed(1)}px) scale(${(Math.abs(bpr.h) / 76).toFixed(4)})`;
      ballNode.style.zIndex = String(5000 - Math.round(bpr.dist * 20) + 1);
      ballSpin.style.transform = `rotate(${t * 700}deg)`;
      const sh = el("w3-ballshadow"), spr = project(bp[0], 0, bp[2], 0.22);
      sh.style.transform = `translate(${spr.X.toFixed(1)}px, ${spr.Y.toFixed(1)}px) scale(${(Math.abs(spr.h) / 76).toFixed(4)})`;
      sh.style.zIndex = String(5000 - Math.round(spr.dist * 20)); sh.style.display = "block";
      sh.style.opacity = String(clamp(0.35 - bp[1] * 0.05, 0.05, 0.35));
    } else if (ballNode) { ballNode.style.display = "none"; el("w3-ballshadow").style.display = "none"; }
    // props
    for (const p of props) {
      const on = !p.only || (t >= p.only[0] && t < p.only[1]);
      const pos = p.at ? p.at(t) : p.p;
      const pr = project(pos[0], pos[1], pos[2], p.h);
      if (!on || !pr.vis) { p.node.style.display = "none"; continue; }
      p.node.style.display = "block";
      p.node.style.transform = `translate(${pr.X.toFixed(1)}px, ${pr.Y.toFixed(1)}px) scale(${(Math.abs(pr.h) / p.unit * (p.sc ? p.sc(t)[0] : 1)).toFixed(4)}, ${(Math.abs(pr.h) / p.unit * (p.sc ? p.sc(t)[1] : 1)).toFixed(4)}) rotate(${p.rot ? p.rot(t) : 0}deg)`;   // sc(t) -> [sx, sy] squash / flip
      p.node.style.zIndex = String(5000 - Math.round(pr.dist * 20));
    }
    // bubbles over actors' heads
    for (const b of plot.bubbles || []) {
      const node = el(b.id), a = actors[b.who];
      const on = t >= b.t0 && t < b.t1;
      if (!on) { node.style.display = "none"; continue; }
      const s = actorAt(a, t), pr = project(s.x, s.dy + a.h + 0.35, s.z, 0.5);
      if (!pr.vis) { node.style.display = "none"; continue; }
      const pop = sstep(b.t0, b.t0 + 0.15, t) * (1 - sstep(b.t1 - 0.12, b.t1, t));
      node.style.display = "block"; node.style.opacity = String(pop); node.style.zIndex = "6000";
      node.style.transform = `translate(${pr.X.toFixed(1)}px, ${pr.Y.toFixed(1)}px) translate(-50%, -100%) scale(${clamp(Math.abs(pr.h) / 60, 0.45, 1.6) * (0.6 + 0.4 * pop)})`;
    }
    // overlays: fade/slide in and out on their times
    for (const o of ov) {
      const on = t >= o.t0 && t < o.t1;
      if (!on) { o.node.style.opacity = "0"; continue; }
      const fin = o.slam ? sstep(o.t0, o.t0 + 0.14, t) : sstep(o.t0, o.t0 + 0.25, t), fout = 1 - sstep(o.t1 - 0.2, o.t1, t);
      const sc = o.slam ? lerp(2.1, 1, fin) : 1, dx = o.slam ? 0 : (1 - fin) * (o.from === "left" ? -700 : 700);
      o.node.style.opacity = String(Math.min(fin, fout));
      o.node.style.transform = `translateX(${dx}px) scale(${sc}) rotate(${o.slam ? -3 : 0}deg)`;
    }
    for (const x of texts) x.node.textContent = x.at(t);
    for (const b of plot.bursts || []) { const node = el(b.id), a = actors[b.who], f = (t - b.t) / 0.55;
      if (f < 0 || f > 1) { node.style.display = "none"; continue; }
      const st2 = actorAt(a, t), pr = project(st2.x, st2.dy + a.h * 0.75, st2.z, 0.5);
      node.style.display = pr.vis ? "block" : "none"; node.style.opacity = String(f < 0.8 ? 1 : (1 - f) * 5);
      node.style.transform = `translate(${pr.X.toFixed(0)}px, ${pr.Y.toFixed(0)}px) translate(-50%, -50%) scale(${(0.4 + Math.min(1, f * 5) * 0.8).toFixed(2)}) rotate(${(-8 + f * 10).toFixed(1)}deg)`; }
    const sl = plot.speedlines ? plot.speedlines(t) : 0;
    speed.style.opacity = String(sl); speed.style.transform = `rotate(${(t * 40) % 360}deg) scale(1.6)`;
    if (plot.custom) plot.custom(t, { el, sstep, clamp, lerp, st });
    // depth of field + whip blur
    const b = blur + whip * 9;
    canvas.style.filter = `blur(${b.toFixed(2)}px) ${plot.grade || "saturate(1.08)"}`;
    el("w3-chars").style.filter = (whip > 0.05 ? `blur(${(whip * 6).toFixed(2)}px) ` : "") + (plot.charGrade || "") || "none";
    // screen shake on impacts
    let sh = 0; for (const s of shake) if (t >= s && t < s + 0.3) sh = Math.max(sh, (1 - (t - s) / 0.3) * 14);
    el("w3-stage").style.transform = sh ? `translate(${(Math.sin(t * 90) * sh).toFixed(1)}px, ${(Math.cos(t * 77) * sh * 0.6).toFixed(1)}px)` : "none";
  }
  return { renderAt, actors, ballPos, posOf };
}
