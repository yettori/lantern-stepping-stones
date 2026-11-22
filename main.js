import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// ---------- 데이터 ----------
// S 시작, E 출구, # 돌, m 이끼 돌, o 빛 조각이 있는 돌, P 빛 조각이 있는 이끼 돌, . 없음
const LEVELS = [
  ['S###', '.#.#', '...o', '###E'],
  ['S##o', '#.##', '#.oE'],
  ['S##o#', '#.o#.', 'o###E'],
  ['So.#', '.#..', '#m##', 'o#.E'],
  ['S.o.', '##m#', 'o#.#', 'mo#E'],
];
const STORY = [
  '마지막 등불지기는 오늘도 강을 건넌다.',
  '밟힌 돌은 다시 떠오르지 않는다.',
  '어둠은 흩어진 불빛부터 삼킨다.',
  '이끼는 한 번 더 발을 받아 준다.',
  '건너편 등불이 조금 가까워졌다.',
];
const HINTS = [
  '옆 돌을 탭해서 건너가요. 떠난 돌은 가라앉아요.',
  '빛 조각을 모두 모아야 출구 등불이 켜져요.',
  null,
  '이끼 돌은 두 번 밟을 수 있어요.',
  null,
];
const SP = 1.1;
const BG = 0x050a14;

// ---------- 렌더러 ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(BG);
scene.fog = new THREE.Fog(BG, 9, 26);
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);

scene.add(new THREE.AmbientLight(0x9db2dd, 1.4));
const moon = new THREE.DirectionalLight(0x93aee0, 0.7);
moon.position.set(-4, 8, 3);
scene.add(moon);

function glowTexture() {
  const s = 128, cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
  return new THREE.CanvasTexture(cv);
}
const GLOW = glowTexture();
function glowSprite(color, size, opacity) {
  const m = new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
  const s = new THREE.Sprite(m); s.scale.set(size, size, 1); return s;
}

// 물
const waterMat = new THREE.ShaderMaterial({
  uniforms: {
    uT: { value: 0 }, uL: { value: new THREE.Vector3() }, uE: { value: new THREE.Vector3() },
    uEg: { value: 0.3 }, uCam: { value: new THREE.Vector3() },
  },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `
    varying vec3 vW; uniform float uT; uniform vec3 uL; uniform vec3 uE; uniform float uEg; uniform vec3 uCam;
    void main(){
      float r = sin(vW.x*2.3+uT*0.8)*sin(vW.z*2.0-uT*0.6)*0.5+0.5;
      float r2 = sin(vW.x*5.1-uT*1.3+vW.z*1.7)*0.5+0.5;
      vec3 c = mix(vec3(0.012,0.03,0.062), vec3(0.03,0.07,0.125), r*0.6+r2*0.25);
      float dl = distance(vW.xz, uL.xz);
      c += vec3(1.0,0.62,0.28)*0.5*exp(-dl*dl*0.28)*(0.7+0.3*r2);
      float de = distance(vW.xz, uE.xz);
      c += vec3(1.0,0.72,0.38)*uEg*exp(-de*de*0.2)*(0.75+0.25*r);
      float f = smoothstep(9.0, 26.0, distance(vW.xz, uCam.xz));
      c = mix(c, vec3(0.02,0.04,0.08), f);
      gl_FragColor = vec4(c,1.0);
    }`,
});
const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), waterMat);
water.rotation.x = -Math.PI / 2; water.position.y = -0.38;
scene.add(water);

// 안개 판
const mists = [];
for (let i = 0; i < 6; i++) {
  const m = glowSprite(0x5d7aa8, 9, 0.05);
  m.position.set((Math.random() - 0.5) * 12, -0.12 + i * 0.01, (Math.random() - 0.5) * 12);
  m.userData = { vx: (Math.random() - 0.5) * 0.12, vz: (Math.random() - 0.5) * 0.08 };
  scene.add(m); mists.push(m);
}
// 반딧불 입자
const FF = 70;
const ffGeo = new THREE.BufferGeometry();
const ffPos = new Float32Array(FF * 3), ffSeed = [];
for (let i = 0; i < FF; i++) {
  ffPos[i * 3] = (Math.random() - 0.5) * 14; ffPos[i * 3 + 1] = Math.random() * 2.6; ffPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
  ffSeed.push(Math.random() * 10);
}
ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
const ffPts = new THREE.Points(ffGeo, new THREE.PointsMaterial({ map: GLOW, color: 0xffd58a, size: 0.16, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
scene.add(ffPts);

// ---------- 플레이어 ----------
const player = new THREE.Group();
{
  const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.5, 14), new THREE.MeshStandardMaterial({ color: 0x232d42, roughness: 0.9 }));
  cloak.position.y = 0.25; player.add(cloak);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), new THREE.MeshStandardMaterial({ color: 0xd8c3a5, roughness: 0.8 }));
  head.position.y = 0.58; player.add(head);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0x1a2232, roughness: 0.9 }));
  hat.position.y = 0.7; player.add(hat);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd791 }));
  lamp.position.set(0.22, 0.34, 0.08); player.add(lamp);
  const lg = glowSprite(0xffb866, 0.9, 0.9); lg.position.copy(lamp.position); player.add(lg);
  const pl = new THREE.PointLight(0xffb866, 9, 10, 2); pl.position.copy(lamp.position); player.add(pl);
}
scene.add(player);

// ---------- 레벨 상태 ----------
let levelGroup = null, tiles = new Map(), exitObj = null, shardObjs = [];
let cur = null, pos = new THREE.Vector3(), moving = false, over = false;
let shardsLeft = 0, shardTotal = 0, stage = 0, gridInfo = { R: 1, C: 1 };
let sinkers = [], rings = [], bursts = [];
const camTarget = new THREE.Vector3(), camCur = new THREE.Vector3();
let camDist = 9;
const clock = new THREE.Clock();
let shardAnim = 0;

const key = (r, c) => r + ',' + c;
function tilePos(r, c) {
  return new THREE.Vector3((c - (gridInfo.C - 1) / 2) * SP, 0, (r - (gridInfo.R - 1) / 2) * SP);
}
const GRAY = 0x66748a, MOSS = 0x4a8058;

function buildLevel(i) {
  if (levelGroup) {
    scene.remove(levelGroup);
    levelGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && !o.material.map) o.material.dispose(); });
  }
  levelGroup = new THREE.Group(); scene.add(levelGroup);
  tiles = new Map(); shardObjs = []; sinkers = []; rings.forEach(r => scene.remove(r.m)); rings = [];
  bursts.forEach(b => scene.remove(b.s)); bursts = [];
  const g = LEVELS[i];
  gridInfo = { R: g.length, C: g[0].length };
  shardsLeft = 0; shardTotal = 0; moving = false; over = false; exitObj = null;
  const geo = new RoundedBoxGeometry(0.94, 0.32, 0.94, 3, 0.07);
  let start = null;
  for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) {
    const ch = g[r][c]; if (ch === '.') continue;
    const isMoss = ch === 'm' || ch === 'P';
    const isExit = ch === 'E';
    const mat = new THREE.MeshStandardMaterial({
      color: isMoss ? MOSS : (isExit ? 0x5b5148 : GRAY), roughness: 0.88, metalness: 0.04,
      emissive: 0x000000, transparent: true, opacity: 1,
    });
    const mesh = new THREE.Mesh(geo, mat);
    const p = tilePos(r, c);
    mesh.position.set(p.x, -0.16, p.z);
    mesh.rotation.y = ((r * 7 + c * 13) % 5 - 2) * 0.012;
    const t = { r, c, key: key(r, c), mesh, mat, lives: isMoss ? 2 : 1, isMoss, isExit, sunk: false, dots: [], base: p, shard: null, baseColor: mat.color.getHex() };
    mesh.userData.tile = t;
    levelGroup.add(mesh);
    if (isMoss) {
      for (let k = 0; k < 2; k++) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0x8fe39a, transparent: true }));
        d.position.set(p.x + (k ? 0.17 : -0.17), 0.04, p.z + 0.2); levelGroup.add(d); t.dots.push(d);
      }
      for (let k = 0; k < 5; k++) {
        const bump = new THREE.Mesh(new THREE.SphereGeometry(0.1 + (k % 3) * 0.02, 8, 6), new THREE.MeshStandardMaterial({ color: 0x4f8a5c, roughness: 1 }));
        bump.scale.y = 0.35; bump.position.set(p.x + (k - 2) * 0.17, 0.0, p.z - 0.15 + (k % 2) * 0.22); levelGroup.add(bump); t.dots.push({ bump, isBump: true });
      }
    }
    if (ch === 'o' || ch === 'P') {
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), new THREE.MeshBasicMaterial({ color: 0xffd98a }));
      const gl = glowSprite(0xffb85c, 0.75, 0.85);
      const grp = new THREE.Group(); grp.add(s); grp.add(gl);
      grp.position.set(p.x, 0.5, p.z); levelGroup.add(grp);
      t.shard = grp; shardObjs.push(grp); shardsLeft++; shardTotal++;
    }
    tiles.set(t.key, t);
    if (ch === 'S') start = t;
    if (isExit) {
      const grp = new THREE.Group(); grp.position.set(p.x, 0, p.z);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.95, 8), new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.8 }));
      post.position.y = 0.47; grp.add(post);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), new THREE.MeshBasicMaterial({ color: 0xffd08a }));
      orb.position.y = 1.08; grp.add(orb);
      const gl = glowSprite(0xffa850, 2.4, 0.3); gl.position.y = 1.08; grp.add(gl);
      const li = new THREE.PointLight(0xffb060, 0.8, 10, 2); li.position.y = 1.12; grp.add(li);
      levelGroup.add(grp);
      exitObj = { grp, orb, gl, li, level: 0, target: 0, pos: p.clone() };
      waterMat.uniforms.uE.value.set(p.x, 0, p.z);
    }
  }
  cur = start; pos.set(start.base.x, 0, start.base.z);
  player.position.copy(pos); player.rotation.y = 0;
  waterMat.uniforms.uEg.value = 0.15;
  updateHUD(); refreshExitState(true);
  fitCamera();
  camCur.copy(camTarget);
  const h = HINTS[i]; showToast(h);
}

function fitCamera() {
  const { R, C } = gridInfo;
  const vf = THREE.MathUtils.degToRad(camera.fov);
  const hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
  const halfW = (C * SP) / 2 + 0.9, halfD = (R * SP) / 2 + 1.1;
  camDist = Math.max(halfW / Math.tan(hf / 2), (halfD * 0.95) / Math.tan(vf / 2) * 0.82, 6);
  camDist = Math.min(camDist * 1.05, 22);
}

// ---------- 규칙 ----------
const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
function exitOpen() { return shardsLeft === 0; }
function canEnter(t) {
  if (!t || t.sunk || t.lives <= 0) return false;
  if (t.isExit && !exitOpen()) return false;
  return true;
}
function neighbors(t) {
  const out = [];
  for (const [dr, dc] of DIRS) {
    const n = tiles.get(key(t.r + dr, t.c + dc));
    if (n && canEnter(n)) out.push(n);
  }
  return out;
}
function leaveTile(t) {
  if (t.isExit) return;
  t.lives -= 1;
  if (t.lives <= 0) startSink(t);
  else if (t.isMoss) {
    const d = t.dots.find(x => !x.isBump && x.visible !== false && x.material.opacity > 0.5);
    if (d) { d.material.opacity = 0.0; d.visible = false; }
    t.mat.color.setHex(0x335a3f);
  }
}
function startSink(t) {
  t.sunk = true;
  sinkers.push({ t, age: -0.35, ringed: false });
}

function tryMove(t) {
  if (moving || over || !t || t === cur) return;
  const adj = Math.abs(t.r - cur.r) + Math.abs(t.c - cur.c) === 1;
  if (!adj) return;
  if (t.isExit && !exitOpen()) { showToast('빛 조각이 아직 남아 있어요.'); bumpExit(); return; }
  if (!canEnter(t)) return;
  const from = cur; cur = t; moving = true;
  leaveTile(from);
  const a = pos.clone(), b = new THREE.Vector3(t.base.x, 0, t.base.z);
  hop = { a, b, t: 0, dur: 0.3, target: t };
  player.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
}
let hop = null, toastT = 0;

function onArrive(t) {
  moving = false; hop = null;
  if (t.shard) {
    levelGroup.remove(t.shard); shardObjs = shardObjs.filter(s => s !== t.shard); t.shard = null;
    shardsLeft -= 1; burst(t.base.clone().setY(0.5), 0xffd98a); updateHUD(); refreshExitState();
    if (shardsLeft === 0) showToast('출구 등불이 켜졌어요.');
  }
  if (t.isExit) { win(); return; }
  if (neighbors(t).length === 0) lose();
}
function refreshExitState(instant) {
  if (!exitObj) return;
  exitObj.target = exitOpen() ? 1 : 0;
  if (instant) exitObj.level = exitObj.target;
}
function bumpExit() { if (exitObj) exitObj.bump = 0.6; }

function win() {
  over = true; exitObj.target = 2.2;
  setTimeout(() => {
    document.getElementById('storyText').textContent = STORY[stage];
    document.getElementById('clearTitle').textContent = `${stage + 1}단계 완료`;
    const last = stage === LEVELS.length - 1;
    document.getElementById('nextBtn').textContent = last ? '마무리' : '다음 단계';
    showCard('clear');
  }, 1100);
}
function lose() {
  over = true;
  setTimeout(() => showCard('fail'), 650);
}

// ---------- 효과 ----------
function ringAt(p, color = 0xffc27a, size = 1.6) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(p.x, -0.36, p.z); scene.add(m);
  rings.push({ m, age: 0, size });
}
function burst(p, color) {
  for (let i = 0; i < 12; i++) {
    const s = glowSprite(color, 0.28, 1);
    s.position.copy(p);
    const a = Math.random() * Math.PI * 2, sp = 0.8 + Math.random() * 1.2;
    scene.add(s); bursts.push({ s, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 0.6 + Math.random() * 1.2, age: 0 });
  }
  ringAt(p, 0xffd98a, 1.3);
}

// ---------- UI ----------
const $ = id => document.getElementById(id);
function updateHUD() {
  $('stageLbl').textContent = `${stage + 1} / ${LEVELS.length}`;
  const got = shardTotal - shardsLeft;
  let s = '';
  for (let i = 0; i < shardTotal; i++) s += `<i class="${i < got ? 'on' : ''}"></i>`;
  $('shards').innerHTML = s;
}
function showCard(name) {
  ['title', 'clear', 'fail', 'end'].forEach(n => $(n).classList.toggle('show', n === name));
  $('overlay').classList.add('show');
}
function hideCards() { $('overlay').classList.remove('show'); }
let toastTimer = 0;
function showToast(txt) {
  const el = $('toast');
  if (!txt) { el.classList.remove('show'); return; }
  el.textContent = txt; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
}
function startStage(i) { stage = i; hideCards(); buildLevel(i); }
$('startBtn').onclick = () => startStage(0);
$('retryBtn').onclick = () => startStage(stage);
$('restartBtn').onclick = () => { if ($('overlay').classList.contains('show') && $('title').classList.contains('show')) return; startStage(stage); };
$('nextBtn').onclick = () => { if (stage < LEVELS.length - 1) startStage(stage + 1); else { showCard('end'); } };
$('againBtn').onclick = () => startStage(0);

// ---------- 입력 ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
canvas.addEventListener('pointerdown', e => {
  if ($('overlay').classList.contains('show')) return;
  const rect = canvas.getBoundingClientRect();
  ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const meshes = [...tiles.values()].filter(t => !t.sunk).map(t => t.mesh);
  const hit = ray.intersectObjects(meshes, false)[0];
  if (hit) tryMove(hit.object.userData.tile);
  else {
    // 가장 가까운 이웃 돌 탭 보정: 레이와 y=0 평면의 교점에서 가까운 이웃
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), pt = new THREE.Vector3();
    if (ray.ray.intersectPlane(plane, pt)) {
      let best = null, bd = 0.9;
      for (const n of neighbors(cur)) { const d = Math.hypot(n.base.x - pt.x, n.base.z - pt.z); if (d < bd) { bd = d; best = n; } }
      if (best) tryMove(best);
    }
  }
});
window.addEventListener('keydown', e => {
  if ($('overlay').classList.contains('show') || !cur) return;
  const map = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], w: [-1, 0], s: [1, 0], a: [0, -1], d: [0, 1] };
  const m = map[e.key]; if (!m) return;
  tryMove(tiles.get(key(cur.r + m[0], cur.c + m[1])));
});

// ---------- 루프 ----------
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (levelGroup) fitCamera();
}
window.addEventListener('resize', resize);

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), T = clock.elapsedTime;
  waterMat.uniforms.uT.value = T;

  if (hop) {
    hop.t += dt; const k = Math.min(hop.t / hop.dur, 1), e = k * k * (3 - 2 * k);
    pos.lerpVectors(hop.a, hop.b, e); pos.y = Math.sin(k * Math.PI) * 0.28;
    player.position.copy(pos);
    if (k >= 1) { pos.y = 0; player.position.copy(pos); onArrive(hop.target); }
  } else if (cur) {
    player.position.y = Math.sin(T * 2) * 0.012;
  }
  const lampWorld = new THREE.Vector3(0.22, 0.34, 0.08).applyAxisAngle(new THREE.Vector3(0, 1, 0), player.rotation.y).add(player.position);
  waterMat.uniforms.uL.value.copy(lampWorld);

  // 가라앉는 돌
  for (let i = sinkers.length - 1; i >= 0; i--) {
    const s = sinkers[i]; s.age += dt;
    if (s.age < 0) { s.t.mat.emissive.setHex(0x000000); const sh = Math.sin(T * 40) * 0.01; s.t.mesh.position.x = s.t.base.x + sh; continue; }
    const k = Math.min(s.age / 1.9, 1), e = k * k;
    if (!s.ringed) { s.ringed = true; ringAt(s.t.base); }
    s.t.mesh.position.set(s.t.base.x, -0.16 - e * 1.1, s.t.base.z);
    s.t.mat.opacity = 1 - e; s.t.mat.color.lerp(new THREE.Color(0x1a2330), 0.08);
    s.t.dots.forEach(d => { if (d.isBump) { d.bump.visible = false; } else d.visible = false; });
    if (k >= 1) { s.t.mesh.visible = false; sinkers.splice(i, 1); }
  }
  // 물결 고리
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i]; r.age += dt; const k = r.age / 1.4;
    r.m.scale.setScalar(1 + k * r.size * 2.2); r.m.material.opacity = Math.max(0, 0.7 * (1 - k));
    if (k >= 1) { scene.remove(r.m); rings.splice(i, 1); }
  }
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i]; b.age += dt; b.vy -= 2.4 * dt;
    b.s.position.x += b.vx * dt; b.s.position.z += b.vz * dt; b.s.position.y += b.vy * dt;
    b.s.material.opacity = Math.max(0, 1 - b.age / 0.8);
    if (b.age > 0.8) { scene.remove(b.s); bursts.splice(i, 1); }
  }
  // 빛 조각
  shardObjs.forEach((g, i) => { g.rotation.y = T * 1.6 + i; g.position.y = 0.5 + Math.sin(T * 2 + i) * 0.06; });
  // 이웃 힌트
  if (cur && !over) {
    const nb = new Set(neighbors(cur).map(t => t.key));
    const pulse = 0.1 + 0.07 * Math.sin(T * 3.2);
    tiles.forEach(t => {
      if (t.sunk) return;
      t.mat.emissive.setRGB(nb.has(t.key) && !moving ? pulse * 1.3 : 0, nb.has(t.key) && !moving ? pulse * 0.85 : 0, nb.has(t.key) && !moving ? pulse * 0.4 : 0);
    });
  }
  // 출구 등불
  if (exitObj) {
    const o = exitObj; o.level += (o.target - o.level) * Math.min(1, dt * 2.2);
    const lv = o.level; let bump = 0; if (o.bump) { o.bump = Math.max(0, o.bump - dt); bump = Math.sin(o.bump * 20) * 0.15 * o.bump; }
    o.li.intensity = 0.8 + lv * 7 + bump * 6;
    o.gl.material.opacity = 0.25 + Math.min(lv, 1.4) * 0.5;
    o.gl.scale.setScalar(2.0 + lv * 1.1 + Math.sin(T * 3) * 0.08 * lv);
    o.orb.material.color.setRGB(0.32 + lv * 0.68, 0.22 + lv * 0.62, 0.12 + lv * 0.4);
    waterMat.uniforms.uEg.value = 0.12 + lv * 0.55;
  }
  // 반딧불, 안개
  for (let i = 0; i < FF; i++) {
    const s = ffSeed[i]; ffPos[i * 3 + 1] += Math.sin(T * 0.6 + s) * 0.002; ffPos[i * 3] += Math.cos(T * 0.3 + s) * 0.0025;
  }
  ffGeo.attributes.position.needsUpdate = true;
  mists.forEach(m => { m.position.x += m.userData.vx * dt; m.position.z += m.userData.vz * dt; if (Math.abs(m.position.x) > 9) m.userData.vx *= -1; if (Math.abs(m.position.z) > 9) m.userData.vz *= -1; });

  // 카메라
  if (cur) {
    camTarget.set(pos.x * 0.35, 0, pos.z * 0.35 + 0.4);
    camCur.lerp(camTarget, Math.min(1, dt * 2.5));
    const tilt = 1.0;
    camera.position.set(camCur.x, camDist * 0.82 * tilt, camCur.z + camDist * 0.62);
    camera.lookAt(camCur.x, 0, camCur.z);
    waterMat.uniforms.uCam.value.copy(camera.position);
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
resize();
// 타이틀 화면 뒤 배경으로 1단계를 미리 깔아 둔다
stage = 0; buildLevel(0); showToast(null);
showCard('title');
requestAnimationFrame(frame);
window.__game = { tryMove, tiles: () => tiles, cur: () => cur, over: () => over, stage: () => stage, startStage, LEVELS };
