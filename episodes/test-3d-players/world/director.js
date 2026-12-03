// 3D mannequin test: red #9 dribbles at goal (camera behind him), shoots, keeper dives, goal, team-mates run in to celebrate.
import { path, sstep } from "./engine.js";
import { buildStadium } from "./stadium3d.js";
export default function plot(T) {
  const END = T.duration;
  const RED = { shirt: 0xda291c, shorts: 0xf4f4f2, socks: 0x14141f }, BLUE = { shirt: 0x1f2a5a, shorts: 0xf4f4f2, socks: 0x1f2a5a };
  const SKIN = [0xe8c29a, 0x8d5a3b, 0xc68863, 0xf1c9a5, 0x5a3825];
  const A = {};
  const add = (n, kit, num, skin, pathPts, ev = [], extra = {}) => (A[n] = { mesh: { ...kit, num, skin, ...extra }, path: pathPts, ev, stride: 1.7 });
  const SHOT = 2.3, GOAL = 2.85;
  add("R9", RED, 9, SKIN[0], [[0, 30, 1], [SHOT, 41.5, 0.4, "l"], [SHOT + 0.6, 42.5, 0.3, "o"], [4.0, 38, 6, "s"], [END, 37.5, 6.4]],
    [["kick", SHOT - 0.35, 0.6], ["armsUp", GOAL + 0.3, 3], ["leap", GOAL + 0.4, 0.5, 0.4]]);
  add("R7", RED, 7, SKIN[1], [[0, 27, -6], [3.0, 36, -3, "l"], [4.3, 37.2, 5.4, "o"], [END, 37.4, 5.6]], [["armsUp", 4.3, 2]]);
  add("R10", RED, 10, SKIN[2], [[0, 25, 7], [3.2, 34, 6, "l"], [4.4, 36.6, 6.9, "o"], [END, 36.8, 7]], [["armsUp", 4.4, 2]]);
  add("B4", BLUE, 4, SKIN[3], [[0, 36, -2], [SHOT, 40, -0.6, "l"], [SHOT + 0.3, 40.4, -0.2, "o"], [END, 41, -1]], [["fall", SHOT - 0.05, 0, 1]]);
  add("B5", BLUE, 5, SKIN[4], [[0, 38, 4], [SHOT, 41, 2.2, "l"], [END, 42, 3]]);
  add("GK", { shirt: 0xffd23f, shorts: 0x14141f, socks: 0xffd23f, gloves: 0x14141f }, 1, SKIN[3], [[0, 51.5, 0], [SHOT + 0.1, 51.5, -0.6], [GOAL, 51.5, -2.0, "o"], [END, 51.5, -2.0]],
    [["fall", SHOT + 0.15, 0, 1]], { build: 1.08 });
  const ball = [
    { t0: 0, k: "at", who: "R9", dx: 0.45, dz: 0.05 },
    { t0: SHOT, t1: GOAL, k: "fly", a: [41.9, 0.1, 0.45], b: [53.0, 1.4, 1.8], h: 0.4 },
    { t0: GOAL, k: "rest", p: [53.6, 0.12, 1.8] },
  ];
  const cam = (P, Tt, fov) => ({ k: "path", P, T: Tt, fov, blur: 1.2 });
  const shots = [
    { t0: 0, t1: 1.6, k: "follow", who: "R9", off: [[-4.6, 1.9, 0.6], [-4.2, 1.8, 0.5]], look: [6, 0.9, -0.1], fov: [52, 52], blur: 1.0 },
    { t0: 1.6, t1: GOAL + 0.3, ...cam([[37.3, 1.5, 1.6], [38.2, 1.4, 1.5]], [[46, 1.0, 0], [48, 1.0, 0]], [54, 50]) },
    { t0: GOAL + 0.3, t1: END, blend: 0.4, ...cam([[33.5, 1.5, 10.5], [34.2, 1.5, 10.0]], [[37.6, 1.1, 6.0], [37.6, 1.1, 6.0]], [48, 44]) },
  ];
  const overlays = [
    { id: "hud", t0: -1, t1: END + 1, cls: "hud", html: `<span class="t">RED</span><span class="sc"><b id="hs">0</b>–<b>0</b></span><span class="t">BLU</span><span class="mn" id="mn">89:12</span>` },
  ];
  return {
    buildWorld: (THREE, scene) => buildStadium(THREE, scene, { crowd: [0xda291c, 0xda291c, 0xda291c, 0xf4f4f2, 0xf4f4f2, 0x14141f, 0xda291c, 0xffd23f] }),
    actors: A, ball, shots, overlays, nets: { right: [GOAL], left: [] }, shake: [GOAL],
    crowd: (t) => (t > GOAL ? 0.5 : 0.15),
    custom: (t, { el }) => { el("hs").textContent = t >= GOAL ? "1" : "0"; const sec = 12 + Math.floor(t * 4); el("mn").textContent = `89:${String(sec).padStart(2, "0")}`; },
  };
}
