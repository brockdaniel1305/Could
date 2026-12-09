// COULD? 3D mannequin players (real 3D, game look): featureless rounded head, capsule limbs, shirt/shorts/socks/boots in team
// colours, shirt number on the back, blob shadow. Built from primitives, animated procedurally by the engine.
//   makeMannequin(THREE, { shirt, sleeve, shorts, socks, boots, skin, hair, num, numColor, height, build, hairStyle })
//   poseMannequin(m, { x, y, z, heading, run, phase, arms, armR, rot, kick, legs, t, seed })
// Coordinates: feet at the group origin, forward = +z before the heading rotation (heading = atan2(fx, fz)).

const cache = new Map();
function mat(THREE, color) {
  const key = String(color);
  if (!cache.has(key)) cache.set(key, new THREE.MeshLambertMaterial({ color }));
  return cache.get(key);
}

function numTex(THREE, num, color) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d");
  g.clearRect(0, 0, 128, 128);
  g.font = "900 96px Inter, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.strokeStyle = "rgba(20,20,31,0.55)"; g.strokeText(String(num), 64, 68);
  g.fillStyle = color; g.fillText(String(num), 64, 68);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

function backTex(THREE, name, num, color) {   // name over the number, like a real shirt back
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d");
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 8; g.strokeStyle = "rgba(20,20,31,0.55)"; g.fillStyle = color;
  g.font = "900 46px Inter, Arial, sans-serif"; g.strokeText(name, 128, 42); g.fillText(name, 128, 42);
  g.font = "900 168px Inter, Arial, sans-serif"; g.lineWidth = 12; g.strokeText(String(num), 128, 160); g.fillText(String(num), 128, 160);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
const stripeCache = new Map();
function stripeTex(THREE, base, stripe) {   // vertical shirt stripes; u runs round the torso
  const key = base + "/" + stripe; if (stripeCache.has(key)) return stripeCache.get(key);
  const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d");
  const hex = (v) => "#" + v.toString(16).padStart(6, "0");
  g.fillStyle = hex(base); g.fillRect(0, 0, 256, 64); g.fillStyle = hex(stripe);
  for (let k = 0; k < 10; k++) g.fillRect(k * 25.6 + 6, 0, 12.8, 64);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; stripeCache.set(key, tx); return tx;
}
// wood: vertical grain for logs (side) and rings (end grain); cached per colour
const woodCache = new Map();
export function woodTex(THREE, base = "#a8743f", rings = false) {
  const key = base + rings; if (woodCache.has(key)) return woodCache.get(key);
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  let r = 7;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  if (rings) { g.fillStyle = "#d9b27a"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = "rgba(110,68,35,0.55)";
    for (let k = 10; k < 120; k += 9 + rnd() * 6) { g.lineWidth = 2 + rnd() * 2; g.beginPath(); g.arc(128 + rnd() * 4, 128 + rnd() * 4, k, 0, 7); g.stroke(); } }
  else for (let k = 0; k < 70; k++) { const x = rnd() * 256; g.strokeStyle = `rgba(${rnd() < 0.5 ? "80,48,22" : "200,150,95"},${0.25 + rnd() * 0.35})`;
    g.lineWidth = 1 + rnd() * 3; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 14 - 7, 90, x + rnd() * 14 - 7, 170, x + rnd() * 10 - 5, 256); g.stroke(); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; woodCache.set(key, tx); return tx;
}
// cartoon face on a sphere head or a log front: eyes (blink groups), brows, nose, mouth, ears
function addFace(THREE, parent, o) {
  const { s, yc, zf, skin, hair, eye = 0.024, gap = 0.04, ears = true, brow = hair, nose = true, mouthW = 0.048, pupil = 0.013 } = o;
  const dark = new THREE.Color(skin).multiplyScalar(0.8).getHex();
  const eyes = [];
  for (const sd of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(sd * gap * s, yc + 0.015 * s, zf - 0.012 * s); parent.add(eg); eyes.push(eg);
    const w = new THREE.Mesh(new THREE.SphereGeometry(eye * s, 14, 10), mat(THREE, 0xf7f5ef)); w.scale.set(1, 1.12, 0.55); eg.add(w);
    const p = new THREE.Mesh(new THREE.SphereGeometry(pupil * s, 10, 8), mat(THREE, 0x1a120c)); p.position.set(0, -0.002 * s, eye * 0.5 * s); eg.add(p);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(pupil * 0.35 * s, 6, 5), mat(THREE, 0xffffff)); hl.position.set(sd * -0.004 * s, 0.004 * s, eye * 0.5 * s + pupil * 0.8 * s); eg.add(hl);
    const b = new THREE.Mesh(new THREE.BoxGeometry(eye * 2.2 * s, eye * 0.5 * s, 0.014 * s), mat(THREE, brow)); b.position.set(sd * gap * s, yc + 0.015 * s + eye * 1.55 * s, zf - 0.004 * s); b.rotation.z = sd * -0.16; parent.add(b);
    if (ears) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.028 * s, 10, 8), mat(THREE, skin)); e.scale.set(0.45, 1, 0.8); e.position.set(sd * 0.112 * s, yc, 0); parent.add(e); }
  }
  if (nose) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.019 * s, 10, 8), mat(THREE, dark)); n.scale.set(0.9, 0.95, 1.1); n.position.set(0, yc - 0.014 * s, zf + 0.004 * s); parent.add(n); }
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(mouthW * s, 0.011 * s, 0.012 * s), mat(THREE, 0x4a1818)); mouth.position.set(0, yc - 0.05 * s, zf - 0.006 * s); parent.add(mouth);
  return { eyes, mouth };
}

export function makeMannequin(THREE, o = {}) {
  const H = o.height || 1.82, s = H / 1.82, b = o.build || 1;   // build: width factor (keeper / big defender > 1)
  const shirt = o.shirt ?? 0xdc052d, sleeve = o.sleeve ?? shirt, shorts = o.shorts ?? 0xffffff, socks = o.socks ?? shirt;
  const skin = o.skin ?? 0xe8c29a, boots = o.boots ?? 0x14141f, hair = o.hair ?? 0x2b1d12;
  const pro = !!o.pro, tung = o.kind === "tung";   // pro: face + better animation; tung: a wooden log with face, stick limbs and a bat
  const cap = (r, len, color, seg = 10) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, seg), mat(THREE, color));
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);                 // body: tilts for falls / leans (pivot at the feet)
  const hips = new THREE.Group(); hips.position.y = 0.95 * s; body.add(hips);

  // legs: hip pivot -> thigh (shorts on top) -> knee pivot -> shin (sock) -> boot
  const leg = (side) => {
    const hip = new THREE.Group(); hip.position.set(side * 0.1 * s * b, 0, 0); hips.add(hip);
    const thigh = cap((tung ? 0.05 : 0.085) * s, 0.3 * s, skin); thigh.position.y = -0.22 * s; hip.add(thigh);
    if (!tung) { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.115 * s, 0.105 * s, 0.24 * s, 12), mat(THREE, shorts)); sh.position.y = -0.1 * s; hip.add(sh); }
    const knee = new THREE.Group(); knee.position.y = -0.44 * s; hip.add(knee);
    const shin = cap((tung ? 0.045 : 0.072) * s, 0.3 * s, socks); shin.position.y = -0.2 * s; knee.add(shin);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.11 * s, 0.08 * s, 0.24 * s), mat(THREE, boots)); boot.position.set(0, -0.42 * s, 0.05 * s); knee.add(boot);
    return { hip, knee };
  };
  const legL = leg(-1), legR = leg(1);

  // torso, neck, head
  const chest = new THREE.Group(); hips.add(chest);
  const headG = new THREE.Group(); headG.position.y = 0.62 * s; chest.add(headG);   // neck pivot: head nods / counter-rotates (pro)
  let face = null, head = null;
  if (tung) {   // the log: bark side, end-grain top, a big wide-eyed face on the front
    const side = new THREE.MeshLambertMaterial({ map: woodTex(THREE, o.woodColor || "#a8743f") }), top = new THREE.MeshLambertMaterial({ map: woodTex(THREE, "#a8743f", true) });
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s * b, 0.215 * s * b, 1.0 * s, 22), [side, top, top]); log.position.y = 0.36 * s; chest.add(log);
    face = addFace(THREE, chest, { s, yc: 0.6 * s, zf: 0.205 * s * b, skin: 0xa8743f, eye: 0.052, gap: 0.08, pupil: 0.016, ears: false, brow: 0x5a3519, mouthW: 0.13 });
    face.mouth.position.y = 0.47 * s;
  } else {
    const torso = cap(0.17 * s, 0.32 * s, shirt, 12);
    if (o.stripes != null) torso.material = new THREE.MeshLambertMaterial({ map: stripeTex(THREE, shirt, o.stripes) });   // vertical stripes (e.g. Argentina)
    torso.scale.set(1.22 * b, 1, 0.78 * b); torso.position.y = 0.3 * s; chest.add(torso);
    const neck = cap(0.05 * s, 0.06 * s, skin); neck.position.y = 0.6 * s; chest.add(neck);
    head = new THREE.Mesh(new THREE.SphereGeometry(0.125 * s, 20, 16), mat(THREE, skin)); head.scale.set(0.92, 1.05, 1); head.position.y = 0.73 * s; chest.add(head);
    if (pro) face = addFace(THREE, chest, { s, yc: 0.73 * s, zf: 0.125 * s, skin, hair: o.brow ?? hair });
    if (o.beard != null) {   // short full beard round the jaw (below the mouth line)
      const bd = new THREE.Mesh(new THREE.SphereGeometry(0.131 * s, 20, 12, Math.PI / 2 - 1.35, 2.7, Math.PI * 0.6, Math.PI * 0.3), mat(THREE, o.beard));
      bd.scale.set(0.92, 1.05, 1); bd.position.y = 0.73 * s; chest.add(bd);
      if (o.fullBeard) {   // trimmed chin + thin moustache (Messi)
        const chin = new THREE.Mesh(new THREE.SphereGeometry(0.045 * s, 14, 10), mat(THREE, o.beard)); chin.scale.set(1.25, 0.7, 0.8); chin.position.set(0, 0.64 * s, 0.085 * s); chest.add(chin);
        const mo = new THREE.Mesh(new THREE.BoxGeometry(0.07 * s, 0.012 * s, 0.014 * s), mat(THREE, o.beard)); mo.position.set(0, 0.7 * s, 0.121 * s); chest.add(mo);
      }
    }
  }
  if (o.baby) {   // toddler: big head, dummy (pacifier), nappy bulge; use with height ~0.8
    head.scale.set(1.55, 1.6, 1.55); head.position.y = 0.8 * s;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045 * s, 0.012 * s, 8, 16), mat(THREE, o.paci ?? 0x3aa0ff)); ring.position.set(0, 0.74 * s, 0.215 * s); chest.add(ring);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * s, 0.055 * s, 0.02 * s, 16), mat(THREE, 0xf4f4f2)); shield.rotation.x = Math.PI / 2; shield.position.set(0, 0.74 * s, 0.195 * s); chest.add(shield);
    const nap = new THREE.Mesh(new THREE.SphereGeometry(0.17 * s, 14, 10), mat(THREE, 0xf4f4f2)); nap.scale.set(1.25 * b, 0.8, 1.05); nap.position.set(0, -0.08 * s, -0.02 * s); hips.add(nap);
  }
  if (o.belly) {   // dad belly: a shirt-coloured sphere pushing the torso forward
    const bl = new THREE.Mesh(new THREE.SphereGeometry(0.2 * s, 18, 14), mat(THREE, shirt)); bl.scale.set(1.05 * o.belly, 0.95, 0.95 * o.belly); bl.position.set(0, 0.18 * s, 0.08 * s * o.belly); chest.add(bl);
  }
  if (o.hat === "cap") {   // flat cap (bus driver / pensioner)
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.135 * s, 0.14 * s, 0.07 * s, 16), mat(THREE, o.hatColor ?? 0x2b2f36)); c1.position.y = 0.83 * s; chest.add(c1);
    const peak = new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 0.02 * s, 0.11 * s), mat(THREE, o.hatColor ?? 0x2b2f36)); peak.position.set(0, 0.8 * s, 0.14 * s); chest.add(peak);
  }
  if (o.hood) {   // pulled-up hoodie hood: a shell over the back/top of the head, open at the front, face shadowed
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.15 * s, 20, 14, Math.PI * 0.68, Math.PI * 1.64, 0, Math.PI * 0.72), new THREE.MeshLambertMaterial({ color: o.hood, side: THREE.DoubleSide }));
    hd.scale.set(1.0, 1.08, 1.05); hd.position.set(0, 0.74 * s, -0.01 * s); chest.add(hd);
    const shade = new THREE.Mesh(new THREE.CircleGeometry(0.1 * s, 16), mat(THREE, 0x0b0b10)); shade.position.set(0, 0.73 * s, 0.118 * s); chest.add(shade);   // anonymous face
  }
  if (o.hairStyle === "curly" && !tung) {   // short curls on top + a skin-blended fade on the sides (Barcola)
    const fade = new THREE.Color(hair).lerp(new THREE.Color(skin), 0.35).getHex();
    const hm = new THREE.Mesh(new THREE.SphereGeometry(0.129 * s, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.46), mat(THREE, fade));
    hm.scale.set(0.95, 1.05, 1.03); hm.position.set(0, 0.742 * s, -0.01 * s); hm.rotation.x = -0.5; chest.add(hm);
    let r = 11; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    for (let k = 0; k < 34; k++) {
      const th = rnd() * Math.PI * 0.36, ph = rnd() * Math.PI * 2;
      if (Math.sin(ph) > 0.3 && th > Math.PI * 0.26) continue;   // keep the forehead free
      const c = new THREE.Mesh(new THREE.SphereGeometry((0.03 + rnd() * 0.012) * s, 8, 6), mat(THREE, hair));
      c.position.set(Math.sin(th) * Math.cos(ph) * 0.118 * s, 0.75 * s + Math.cos(th) * 0.128 * s, Math.sin(th) * Math.sin(ph) * 0.12 * s - 0.012 * s); chest.add(c);
    }
  } else if (o.hairStyle === "quiff" && !tung) {   // short sides (fade) + a styled, raised front (Ronaldo)
    const fade = new THREE.Color(hair).lerp(new THREE.Color(skin), 0.3).getHex();
    const hm = new THREE.Mesh(new THREE.SphereGeometry(0.129 * s, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.46), mat(THREE, fade));
    hm.scale.set(0.95, 1.05, 1.03); hm.position.set(0, 0.742 * s, -0.01 * s); hm.rotation.x = -0.5; chest.add(hm);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.115 * s, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(THREE, hair));
    top.scale.set(0.9, 0.75, 1.0); top.position.set(0, 0.79 * s, -0.005 * s); top.rotation.x = -0.15; chest.add(top);
    const fr = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 12, 8), mat(THREE, hair)); fr.scale.set(1.5, 0.75, 0.9); fr.position.set(0, 0.855 * s, 0.07 * s); fr.rotation.x = 0.5; chest.add(fr);
  } else if (o.hairStyle === "messi" && !tung) {   // medium-length, swept back + to the side, covers the ears' tops, longer at the nape
    const hm = new THREE.Mesh(new THREE.SphereGeometry(0.136 * s, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), mat(THREE, hair));
    hm.scale.set(1.0, 1.08, 1.06); hm.position.set(0, 0.75 * s, -0.012 * s); hm.rotation.x = -0.42; chest.add(hm);
    const vol = new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(THREE, hair));
    vol.scale.set(1.05, 0.7, 1.1); vol.position.set(0.012 * s, 0.81 * s, 0.0); vol.rotation.z = -0.12; chest.add(vol);
    const sweep = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 12, 8), mat(THREE, hair)); sweep.scale.set(1.7, 0.6, 0.9); sweep.position.set(0.035 * s, 0.835 * s, 0.075 * s); sweep.rotation.set(0.45, 0, -0.35); chest.add(sweep);
    const nape = new THREE.Mesh(new THREE.SphereGeometry(0.1 * s, 14, 10), mat(THREE, hair)); nape.scale.set(1.15, 0.85, 0.7); nape.position.set(0, 0.68 * s, -0.075 * s); chest.add(nape);
  } else if (o.hairStyle !== "none" && o.hairStyle !== "bald" && !o.hood && !tung) {
    const hm = new THREE.Mesh(new THREE.SphereGeometry(0.13 * s, 20, 12, 0, Math.PI * 2, 0, Math.PI * (o.hairStyle === "long" ? 0.62 : 0.5)), mat(THREE, hair));
    hm.scale.set(0.95, 1.05, 1.03); hm.position.y = 0.745 * s; hm.position.z = -0.006 * s; hm.rotation.x = -0.25; chest.add(hm);
  }
  if (o.name && o.num != null) {
    const back = new THREE.Mesh(new THREE.PlaneGeometry(0.3 * s, 0.3 * s), new THREE.MeshBasicMaterial({ map: backTex(THREE, o.name, o.num, o.numColor || "#ffffff"), transparent: true }));
    back.position.set(0, 0.36 * s, -0.137 * s * b); back.rotation.y = Math.PI; chest.add(back);
  } else if (o.num != null && o.num !== "") {
    const back = new THREE.Mesh(new THREE.PlaneGeometry(0.24 * s, 0.24 * s), new THREE.MeshBasicMaterial({ map: numTex(THREE, o.num, o.numColor || "#ffffff"), transparent: true }));
    back.position.set(0, 0.33 * s, -0.135 * s * b); back.rotation.y = Math.PI; chest.add(back);
  }
  if (pro && !tung) {   // everything at head height hangs off the neck pivot so the head can nod / turn
    root.updateMatrixWorld(true);
    for (const ch of [...chest.children]) if (ch !== headG && ch.position.y >= 0.655 * s) headG.attach(ch);
  }
  // arms: shoulder pivot -> upper arm (sleeve) -> elbow -> forearm -> hand
  const arm = (side) => {
    const sho = new THREE.Group(); sho.position.set(side * (tung ? 0.24 : 0.235) * s * b, (tung ? 0.42 : 0.5) * s, 0); chest.add(sho);
    const up = cap((tung ? 0.035 : 0.058) * s, 0.17 * s, sleeve); up.position.y = -0.13 * s; sho.add(up);
    const elb = new THREE.Group(); elb.position.y = -0.28 * s; sho.add(elb);
    const fore = cap((tung ? 0.032 : 0.046) * s, 0.17 * s, side === 1 && o.tattoo != null ? o.tattoo : skin); fore.position.y = -0.12 * s; elb.add(fore);   // left-arm sleeve tattoo
    if (side === 1 && o.hold === "bat") {   // baseball bat in the right hand, pointing forward-up when the arm hangs
      const bat = new THREE.Group(); bat.position.set(0, -0.28 * s, 0.02 * s); bat.rotation.x = 1.25; elb.add(bat);
      const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * s, 0.022 * s, 0.85 * s, 12), new THREE.MeshLambertMaterial({ map: woodTex(THREE, "#d9b27a") }));
      bm.position.y = 0.38 * s; bat.add(bm);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03 * s, 8, 6), mat(THREE, 0xc49a60)); knob.position.y = -0.05 * s; bat.add(knob);
    }
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055 * s, 10, 8), mat(THREE, o.gloves ?? skin)); hand.position.y = -0.27 * s; elb.add(hand);
    if (side === 1 && o.hold === "beer") {   // a full pint, held upright in the right hand
      const glass = new THREE.Group(); glass.position.set(0, -0.3 * s, 0.07 * s); elb.add(glass);
      const beer = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.042 * s, 0.15 * s, 14), new THREE.MeshLambertMaterial({ color: 0xe0a020, transparent: true, opacity: 0.92 }));
      const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.052 * s, 0.05 * s, 0.035 * s, 14), mat(THREE, 0xfff6e0)); foam.position.y = 0.09 * s;
      glass.add(beer, foam); glass.userData.upright = true;
      return { sho, elb, glass };
    }
    return { sho, elb };
  };
  const armL = arm(-1), armR = arm(1);
  // blob shadow
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.42 * s, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.02; root.add(shadow);
  root.traverse((m) => { if (m.isMesh) m.userData.noFg = true; });   // never part of the blurred foreground pass
  return { root, body, hips, chest, legL, legR, armL, armR, shadow, H, pro, tung, headG, face };
}

const D = Math.PI / 180;
const sstep01 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export function poseMannequin(m, p) {
  const run = p.run || 0, ph = p.phase || 0, t = p.t || 0, seed = p.seed || 0;
  m.root.position.set(p.x, 0, p.z);
  m.root.rotation.y = p.heading || 0;
  // run cycle: thighs swing, knees bend on the back swing, arms counter-swing, body bobs and leans forward
  const sw = Math.sin(ph);
  let thL = sw * 0.75 * run, thR = -sw * 0.75 * run;
  let knL = Math.max(0, -Math.cos(ph)) * 1.1 * run + 0.06, knR = Math.max(0, Math.cos(ph)) * 1.1 * run + 0.06;
  if (p.legs != null) { thL = 0; thR = 0; m.legL.hip.rotation.z = -p.legs * D; m.legR.hip.rotation.z = p.legs * D; } else { m.legL.hip.rotation.z = 0; m.legR.hip.rotation.z = 0; }
  if (p.kick) {   // right-foot strike: wind-up back, then a big swing through
    const k = p.kick; const swing = k < 0.4 ? -0.9 * (k / 0.4) : -0.9 + 2.5 * Math.min(1, (k - 0.4) / 0.3);
    thR = -swing; knR = k < 0.4 ? 1.2 * (k / 0.4) : Math.max(0.05, 1.2 - (k - 0.4) * 4);
  }
  if (m.pro && !m.tung && !p.kick && p.legs == null) {   // athletic stride: more thigh drive, heel kick on the back swing
    thL = sw * 0.9 * run; thR = -sw * 0.9 * run;
    knL = Math.max(0, -Math.cos(ph)) * 1.55 * run + Math.max(0, sw) * 0.35 * run + 0.06; knR = Math.max(0, Math.cos(ph)) * 1.55 * run + Math.max(0, -sw) * 0.35 * run + 0.06;
  }
  if (m.tung && !p.kick) { thL = sw * 0.45 * run; thR = -sw * 0.45 * run; knL = 0.05 + Math.max(0, -Math.cos(ph)) * 0.5 * run; knR = 0.05 + Math.max(0, Math.cos(ph)) * 0.5 * run; }
  m.legL.hip.rotation.x = -thL; m.legR.hip.rotation.x = -thR;
  m.legL.knee.rotation.x = knL; m.legR.knee.rotation.x = knR;
  const idle = (1 - run) * Math.sin(t * 2.2 + seed) * 0.03;
  m.chest.rotation.x = 0.18 * run + idle * 0.5;
  m.chest.rotation.y = sw * 0.12 * run;
  // arms: p.arms / p.armR = sideways raise in degrees (175 = straight up, like the 2D rig); otherwise counter-swing
  const aL = p.arms, aR = p.armR != null ? p.armR : p.arms;
  m.armL.sho.rotation.set(aL != null ? 0 : thR * 0.9, 0, aL != null ? -aL * D : -0.12);
  m.armR.sho.rotation.set(aR != null ? 0 : thL * 0.9, 0, aR != null ? aR * D : 0.12);
  m.armL.elb.rotation.x = aL != null ? 0 : -0.5 - run * 0.5; m.armR.elb.rotation.x = aR != null ? 0 : -0.5 - run * 0.5;
  if (m.pro || m.tung) {
    m.hips.rotation.y = m.tung ? 0 : -sw * 0.1 * run; m.hips.rotation.z = Math.cos(ph) * 0.04 * run + (1 - run) * Math.sin(t * 1.1 + seed) * 0.025;
    if (m.tung) { m.chest.rotation.x = 0.04 * run; m.chest.rotation.z = Math.sin(ph) * 0.1 * run; }
    if (aL == null) { m.armL.sho.rotation.x = thR * (m.tung ? 1.2 : 0.95); m.armL.elb.rotation.x = m.tung ? -0.3 : -(0.35 + run * 1.15); m.armL.sho.rotation.z = -0.1 - (1 - run) * 0.05; }
    if (aR == null) { m.armR.sho.rotation.x = thL * (m.tung ? 1.2 : 0.95); m.armR.elb.rotation.x = m.tung ? -0.3 : -(0.35 + run * 1.15); m.armR.sho.rotation.z = 0.1 + (1 - run) * 0.05; }
    if (p.swing != null) {   // bat swing: wind up over the head, then a fast chop forward
      const k = p.swing, a = k < 0.55 ? -2.9 * sstep01(k / 0.55) : -2.9 + 3.9 * sstep01((k - 0.55) / 0.2);
      m.armR.sho.rotation.set(a, 0, 0.25); m.armR.elb.rotation.x = -0.15;
    }
    if (p.six7 != null) {   // the "6-7" hands: forearms forward, palms up, see-sawing
      const w = Math.sin(p.six7 * 15) * 0.32;
      m.armL.sho.rotation.set(-0.35 + w, 0, -0.18); m.armR.sho.rotation.set(-0.35 - w, 0, 0.18); m.armL.elb.rotation.x = -1.35; m.armR.elb.rotation.x = -1.35;
    }
    if (m.headG && !m.tung) { m.headG.rotation.x = -m.chest.rotation.x * 0.7 + Math.sin(ph * 2) * 0.03 * run; m.headG.rotation.y = -m.chest.rotation.y * 0.9; }
    if (m.face) {
      const bl = ((t + seed * 0.37) % 3.3) < 0.11 ? 0.12 : 1;
      for (const e of m.face.eyes) e.scale.y = bl;
      m.face.mouth.scale.y = p.yawn ? 5 : 1;
    }
  }
  if (m.armR.glass) { m.armR.glass.rotation.x = -(m.armR.sho.rotation.x + m.armR.elb.rotation.x + m.chest.rotation.x); m.armR.glass.rotation.z = -m.armR.sho.rotation.z; }   // the pint stays upright
  // whole-body tilt (falls, dives, slides): rot in degrees, + = forward onto the face, - = backward
  const rot = (p.rot || 0) * D;
  m.body.rotation.x = rot; m.body.position.y = (p.y || 0) + Math.abs(Math.sin(ph)) * (m.tung ? 0.16 : m.pro ? 0.07 : 0.05) * run + Math.abs(Math.sin(rot)) * 0.12;
  m.shadow.scale.set(1 + Math.abs(Math.sin(rot)) * 0.9, 1 + Math.abs(Math.sin(rot)) * 1.6, 1);
  m.shadow.material.opacity = 0.32 * Math.max(0.3, 1 - (p.y || 0) * 0.6);
}
