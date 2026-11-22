import * as THREE from 'three';

// ---------- 데이터 ----------
// S 시작 돌, E 나루터, # 돌, m 이끼 돌, o 유등이 놓인 돌, P 유등이 놓인 이끼 돌, . 물
// S 시작 돌, E 나루터, # 돌, m 이끼 돌, i 얼음 돌, f 반딧불 돌, o 유등 돌, P 유등 이끼 돌, . 물
const LEVELS = [["S###", ".#.#", "...o", "###E"], ["S##o", "#.##", "#.oE"], ["S##o#", "#.o#.", "o###E"], ["So.#", ".#..", "#m##", "o#.E"], ["S.o.", "##m#", "o#.#", "mo#E"], ["#.##S", "##m##", "#..#o", "E.om#"], ["##S##", ".#P.#", "#m##o", "#...#", "#moE#"], ["#S##", "...#", "o###", "#i#E"], ["S##.#", "oi##o", ".####", "i##..", "E.###"], ["S####", ".#o.o", "#####", "i..mi", "E##.#"], ["#oS#.", "o#.#i", "#mio.", ".#i..", "#.#E."], ["#oSf", "#.##", "#.o#", "E.#."], ["ofSo", "####", ".o.#", "E#.."], ["f#S#", "#.o#", "o##f", "#.o.", "E###"], ["#.#S.", "oo#.#", "#.f##", "####m", ".E#.o"], ["oSfo.", "####.", "m.o##", "##..f", "#.E##"], ["oiS#", "#.f#", "#.##", "#.o#", "#Eo#"], [".#S..", "##.##", "####.", "i#oi#", "oEmfo"], ["#.oSo", "#oif#", ".##.#", "##m##", "i##mE"], ["o#S##", "#m#o.", "#i.iP", "f#f##", "Eo.#."]];
const HINTS = [
  '옆 돌을 톡 누르면 건너가. 내가 떠난 돌은 가라앉으니까 조심!',
  '유등을 다 주워야 나루터 큰 등에 불이 들어와.',
  '길이 꼬였네… 한 번 밟은 돌로는 못 돌아가.',
  '이끼 돌은 두 번까진 버텨 줘. 세 번은 양심이 없지.',
  '여기서 미끄러지면 할머니가 바로 아실 거야. 집중.',
  '이끼 돌을 언제 두 번째로 밟을지가 문제야.',
  '유등이 이끼 돌 위에 얹혀 있네. 누가 놓았담.',
  '앗, 얼음 돌이다! 밟으면 미끄러져서 한 칸 더 가.',
  '얼음은 내 맘대로 안 멈춰. 미끄러질 칸이 막혀 있으면 그때 멈추고.',
  '얼음, 이끼, 유등. 오늘 밤 왜 이렇게 바쁘지.',
  '이 나루는 얼음판이네. 신발 끈 꽉.',
  '반딧불 돌이다! 밟으면 바로 옆에 가라앉은 돌이 다시 떠올라.',
  '반딧불한테 부탁하면 왔던 길로 되돌아갈 수도 있어.',
  '반딧불 돌이 두 개! 순서가 중요하겠는데.',
  '반딧불이 잠들기 전에 얼른 건너자.',
  '저 멀리 축제 무대가 보인다. 거의 다 왔어.',
  '얼음이랑 반딧불이 같이 있네. 이거 함정 아니야?',
  '누가 강에다 돌을 이렇게 어지럽게 놨대.',
  '닭이 울기 전에 끝내야 해.',
  '마지막 나루! 이것만 넘으면 완전 범죄다.',
];
const CLEAR = [
  '하나 건졌다! 아직 한참 남았지만.',
  '됐다, 두 개 더. 할머니는 아직 주무시겠지?',
  '발이 좀 젖었다. 비밀로 하자.',
  '이끼야 고마워. 앞으로 안 밟을게. 아마도.',
  '휴, 큰일 날 뻔했다.',
  '이끼 돌 다루는 데는 내가 선수야.',
  '유등 냄새… 아니 그냥 강 냄새네.',
  '미끄러진 게 아니라 일부러 그런 거야.',
  '얼음 위에서 춤춘 것 같았어.',
  '손이 꽁꽁 얼었다. 유등에 좀 녹이자.',
  '얼음 나루 통과! 엉덩방아는 안 찧었어. 한 번만.',
  '반딧불아, 고마워. 너 진짜 착하다.',
  '되돌아가는 길도 길이다.',
  '반딧불 둘이서 사이좋게 도와줬어.',
  '반딧불이 하품한다. 나도 졸려.',
  '무대 앞 등까지 다 찾았다!',
  '함정 맞았어. 그래도 넘었지.',
  '정리 좀 하고 살자, 강아.',
  '닭아, 조금만 더 자 줘.',
  '다 찾았다!!',
];
const LCOL = [0xff7a6b, 0xffb84d, 0xff9fc2, 0xffd36b];
const SP = 1.15;

// ---------- 렌더러 ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
const CAM_DIR = new THREE.Vector3(3.2, 10.5, 11.5).normalize();

scene.add(new THREE.HemisphereLight(0x9aa0ff, 0x3a2a55, 1.5));
const moon = new THREE.DirectionalLight(0xc8ccff, 1.4);
moon.position.set(-6, 12, 4); moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
Object.assign(moon.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
moon.shadow.bias = -0.0015; moon.shadow.radius = 4;
scene.add(moon);

const flat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, metalness: 0, ...extra });
function shadowy(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }
function glowTex() {
  const s = 128, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s); return new THREE.CanvasTexture(cv);
}
const GLOW = glowTex();
function glow(color, size, op) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.set(size, size, 1); return s;
}
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function yudeung(color, scale = 1, withLight = false) {
  const g = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const pet = shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 4), flat(i % 2 ? 0xf29bb3 : 0xf7b8c8)));
    const a = i / 8 * Math.PI * 2;
    pet.position.set(Math.cos(a) * 0.24, 0.08, Math.sin(a) * 0.24);
    pet.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
    g.add(pet);
  }
  g.add(shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.03, 10), flat(0x4f8a6a))));
  const bodyMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5, flatShading: true, roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.42, 0.3), bodyMat);
  body.position.y = 0.32; g.add(body);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.05, 0.33), flat(0x5a3a3a)); frame.position.y = 0.55; g.add(frame);
  const knob = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 4), flat(0x5a3a3a)); knob.position.y = 0.62; g.add(knob);
  const gl = glow(color, 1.8, 0.65); gl.position.y = 0.32; g.add(gl);
  let light = null;
  if (withLight) { light = new THREE.PointLight(color, 2.6, 3.4, 2); light.position.y = 0.45; g.add(light); }
  g.scale.setScalar(scale);
  g.userData = { bodyMat, gl, light };
  return g;
}

// ---------- 견습생 보리 ----------
const kid = new THREE.Group();
{
  const skirt = shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.5, 8), flat(0x5b7bd6))); skirt.position.y = 0.25; kid.add(skirt);
  const jacket = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.26, 8), flat(0xf2c14e))); jacket.position.y = 0.55; kid.add(jacket);
  const head = shadowy(new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), flat(0xf5d2b5))); head.position.y = 0.88; kid.add(head);
  const hair = shadowy(new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), flat(0x2b2240)));
  hair.position.y = 0.9; hair.rotation.x = -0.35; kid.add(hair);
  const bun = shadowy(new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), flat(0x2b2240))); bun.position.set(0, 1.08, -0.16); kid.add(bun);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), new THREE.MeshBasicMaterial({ color: 0x1a1426 }));
    eye.position.set(s * 0.09, 0.88, 0.22); kid.add(eye);
  }
  const stick = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 5), flat(0x7a5a46)));
  stick.position.set(0.32, 0.75, 0.05); stick.rotation.z = -0.35; kid.add(stick);
  const hand = yudeung(0xff7a6b, 0.42, true); hand.position.set(0.5, 0.95, 0.08); kid.add(hand);
}
kid.scale.setScalar(0.9);
scene.add(kid);

// 반딧불
const FF = 40, ffGeo = new THREE.BufferGeometry(), ffPos = new Float32Array(FF * 3), ffSeed = [];
for (let i = 0; i < FF; i++) { ffPos[i * 3] = (Math.random() - .5) * 9; ffPos[i * 3 + 1] = Math.random() * 2.5; ffPos[i * 3 + 2] = (Math.random() - .5) * 9; ffSeed.push(Math.random() * 10); }
ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
scene.add(new THREE.Points(ffGeo, new THREE.PointsMaterial({ map: GLOW, color: 0xfff1a8, size: 0.22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })));

// ---------- 레벨 ----------
let dio = null, tiles = new Map(), cur = null, stage = 0, over = false, moving = false, hop = null;
let gridR = 1, gridC = 1, riverHalf = 2, BX = 6, BZ = 8;
let totalLan = 0, leftLan = 0, water = null, waterBase = null, floaters = [], rings = [], sinkers = [], flyers = [], sparks = [];
let bigLantern = null, exitLevel = 0;
const key = (r, c) => r + ',' + c;
// r=0 이 화면 앞쪽(카메라 쪽) 둑에 붙도록 z를 뒤집는다
const tilePos = (r, c) => new THREE.Vector3((c - (gridC - 1) / 2) * SP, -0.3, ((gridR - 1) / 2 - r) * SP);

function disposeTree(o) {
  o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material.map !== GLOW) m.material.dispose?.(); });
}
function tree(x, z, s) {
  const g = new THREE.Group();
  const trunk = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.5, 5), flat(0x6a4a44))); trunk.position.y = 0.25; g.add(trunk);
  for (let i = 0; i < 3; i++) {
    const c = shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.5 - i * 0.12, 0.6, 6), flat([0x2f6b6a, 0x357a72, 0x3e8a78][i])));
    c.position.y = 0.6 + i * 0.32; g.add(c);
  }
  g.position.set(x, 0.3, z); g.scale.setScalar(s); dio.add(g);
}
function house(x, z, rot) {
  const g = new THREE.Group();
  const wall = shadowy(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.6, 0.8), flat(0xe9dccb))); wall.position.y = 0.3; g.add(wall);
  const roof = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.0001, 0.9, 0.5, 4, 1), flat(0x37375e)));
  roof.scale.set(1.0, 1, 0.75); roof.rotation.y = Math.PI / 4; roof.position.y = 0.82; g.add(roof);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.22), new THREE.MeshBasicMaterial({ color: 0xffd27a })); win.position.set(0.2, 0.33, 0.401); g.add(win);
  const wg = glow(0xffc066, 0.9, 0.5); wg.position.set(0.2, 0.33, 0.5); g.add(wg);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.34), new THREE.MeshBasicMaterial({ color: 0x5a3a30 })); door.position.set(-0.25, 0.17, 0.401); g.add(door);
  g.position.set(x, 0.3, z); g.rotation.y = rot; dio.add(g);
}

function buildLevel(i) {
  if (dio) { scene.remove(dio); disposeTree(dio); }
  [...rings, ...sparks].forEach(o => scene.remove(o.m || o.s)); rings = []; sparks = []; flyers.forEach(f => scene.remove(f.g)); flyers = [];
  dio = new THREE.Group(); scene.add(dio);
  seed = 7 + i * 31;
  const g = LEVELS[i]; gridR = g.length; gridC = g[0].length;
  riverHalf = (gridR * SP) / 2 + 0.35;
  BX = gridC * SP + 1.3; BZ = riverHalf * 2 + 2.6;
  const bank = (BZ / 2 - riverHalf);
  tiles = new Map(); sinkers = []; floaters = []; over = false; moving = false; hop = null; exitLevel = 0;
  totalLan = 0; leftLan = 0;

  // 받침
  const soil = shadowy(new THREE.Mesh(new THREE.BoxGeometry(BX, 1.6, BZ), flat(0x5b3f4a))); soil.position.y = -1.5; dio.add(soil);
  const soil2 = shadowy(new THREE.Mesh(new THREE.BoxGeometry(BX - 0.4, 0.6, BZ - 0.4), flat(0x48323f))); soil2.position.y = -2.55; dio.add(soil2);
  const bed = shadowy(new THREE.Mesh(new THREE.BoxGeometry(BX, 0.3, riverHalf * 2), flat(0x3c3a63))); bed.position.set(0, -0.85, 0); dio.add(bed);
  for (const sgn of [1, -1]) {
    const zc = sgn * (riverHalf + bank / 2);
    const b = shadowy(new THREE.Mesh(new THREE.BoxGeometry(BX, 1.0, bank), flat(0x4f8a72))); b.position.set(0, -0.2, zc); dio.add(b);
    const e = shadowy(new THREE.Mesh(new THREE.BoxGeometry(BX, 0.35, bank), flat(0x5b4552))); e.position.set(0, -0.62, zc); dio.add(e);
  }
  const wg = new THREE.PlaneGeometry(BX, riverHalf * 2, Math.round(BX * 2), Math.round(riverHalf * 3));
  waterBase = Float32Array.from(wg.attributes.position.array);
  water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: 0x3a5888, flatShading: true, roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.92 }));
  water.rotation.x = -Math.PI / 2; water.position.y = -0.38; water.receiveShadow = true; dio.add(water);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(riverHalf * 2, 0.55), new THREE.MeshStandardMaterial({ color: 0x3a6fb5, transparent: true, opacity: 0.55, roughness: 0.3 }));
  side.rotation.y = Math.PI / 2; side.position.set(BX / 2 + 0.001, -0.66, 0); dio.add(side);

  // 돌
  const stoneMat = () => flat(0x9b97b8, { emissive: 0x000000 });
  let li = 0, start = null;
  for (let r = 0; r < gridR; r++) for (let c = 0; c < gridC; c++) {
    const ch = g[r][c]; if (ch === '.') continue;
    const p = tilePos(r, c);
    const t = { r, c, key: key(r, c), base: p, lives: 1, isMoss: false, isExit: false, sunk: false, lantern: null, extra: [] };
    if (ch === 'E') {
      t.isExit = true; t.lives = 999;
      const dock = new THREE.Group(); dock.position.set(p.x, 0, p.z);
      for (let k = 0; k < 4; k++) {
        const plank = shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 0.22), flat(0x9a6b4f)));
        plank.position.set(0, -0.22, 0.36 - k * 0.24); dock.add(plank);
      }
      for (const x of [-0.45, 0.45]) {
        const post = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 6), flat(0x6e4a3a))); post.position.set(x, -0.15, 0.4); dock.add(post);
      }
      // 나루터에서 둑까지 이어지는 판자
      const run = riverHalf - Math.abs(p.z) + 0.2;
      const walk = shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, run), flat(0x8a5e45)));
      walk.position.set(0, -0.2, -0.5 - run / 2 + 0.3); dock.add(walk);
      dio.add(dock); t.mesh = dock;
      bigLantern = yudeung(0xffb84d, 1.6, true);
      bigLantern.position.set(p.x, 0.3, -riverHalf - 0.5); bigLantern.userData.baseY = 0.3; dio.add(bigLantern);
    } else {
      const isMoss = ch === 'm' || ch === 'P';
      const kind = isMoss ? 'm' : ch === 'i' ? 'i' : ch === 'f' ? 'f' : 'g';
      const mat = kind === 'm' ? flat(0x7fa58a, { emissive: 0x000000 })
        : kind === 'i' ? new THREE.MeshStandardMaterial({ color: 0xc9ecff, flatShading: true, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.9, emissive: 0x000000 })
        : kind === 'f' ? flat(0x8a8fb0, { emissive: 0x000000 }) : stoneMat();
      const st = shadowy(new THREE.Mesh(kind === 'i' ? new THREE.OctahedronGeometry(0.55, 0) : new THREE.DodecahedronGeometry(0.5, 0), mat));
      st.scale.set(1.0, kind === 'i' ? 0.3 : 0.42, 0.95); st.rotation.y = rnd() * 3; st.position.copy(p); dio.add(st);
      t.mesh = st; t.mat = mat; t.isMoss = isMoss; t.kind = kind; t.lives = isMoss ? 2 : 1; t.flies = [];
      if (isMoss) for (let k = 0; k < 4; k++) {
        const b = shadowy(new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), flat(0x8fd19a)));
        b.scale.y = 0.5; b.position.set(p.x + (rnd() - .5) * 0.5, p.y + 0.2, p.z + (rnd() - .5) * 0.45); dio.add(b); t.extra.push(b);
      }
      if (kind === 'i') { const sh = glow(0xe8f8ff, 0.7, 0.8); sh.position.set(p.x - 0.15, p.y + 0.2, p.z + 0.1); dio.add(sh); t.extra.push(sh); }
      if (kind === 'f') for (let k = 0; k < 5; k++) { const f = glow(0xd8ff7a, 0.32, 0.95); f.userData.ph = rnd() * 6; dio.add(f); t.flies.push(f); }
      if (ch === 'o' || ch === 'P') {
        const y = yudeung(LCOL[li++ % 4], 0.95, true); y.position.set(p.x, p.y + 0.14, p.z); y.rotation.y = 0.4; dio.add(y);
        t.lantern = y; totalLan++; leftLan++;
      }
    }
    t.mesh.userData.tile = t;
    tiles.set(t.key, t);
    if (ch === 'S') start = t;
  }

  // 둑 꾸미기
  const nearZ = riverHalf + bank / 2, farZ = -(riverHalf + bank / 2);
  const exitX = [...tiles.values()].find(t => t.isExit).base.x;
  for (const hx of [-BX / 2 + 1.1, -BX / 2 + 2.9]) if (hx < BX / 2 - 0.8 && Math.abs(hx - exitX) > 0.9) house(hx, farZ - 0.2, (rnd() - 0.5) * 0.2);
  if (Math.abs(BX / 2 - 0.8 - exitX) > 0.7) tree(BX / 2 - 0.8, farZ - 0.2, 0.9);
  tree(-BX / 2 + 0.6, nearZ + 0.2, 0.8);
  tree(BX / 2 - 0.7, nearZ + 0.25, 0.9);
  for (let k = 0; k < 24; k++) {
    const sgn = k % 2 ? 1 : -1, x = (rnd() - 0.5) * (BX - 0.4);
    const z = sgn > 0 ? riverHalf + 0.12 + rnd() * 0.25 : -riverHalf - 0.12 - rnd() * 0.25;
    const h = 0.35 + rnd() * 0.35;
    const reed = shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.035, h, 4), flat(0x6fae7d)));
    reed.position.set(x, 0.3 + h / 2, z); reed.rotation.z = (rnd() - .5) * 0.3; dio.add(reed);
  }
  // 줄등
  const lineZ = -riverHalf - 0.35, x0 = -BX / 2 + 0.3, x1 = BX / 2 - 0.3;
  for (const x of [x0, x1]) { const p = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.8, 6), flat(0x6e4a3a))); p.position.set(x, 1.2, lineZ); dio.add(p); }
  const N = Math.round(BX * 1.6), pts = [];
  for (let k = 0; k < N; k++) {
    const t = k / (N - 1), x = x0 + t * (x1 - x0), y = 2.0 - Math.sin(t * Math.PI) * 0.45; pts.push(new THREE.Vector3(x, y + 0.12, lineZ));
    const c = LCOL[k % 4];
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4, flatShading: true }));
    b.scale.y = 1.25; b.position.set(x, y, lineZ); dio.add(b);
    const gl = glow(c, 0.7, 0.45); gl.position.copy(b.position); dio.add(gl);
  }
  dio.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x2a2236 })));
  // 떠내려가는 장식 유등
  for (let k = 0; k < 4; k++) {
    const y = yudeung(LCOL[k], 0.55, false);
    const z = (rnd() < 0.5 ? -1 : 1) * (riverHalf - 0.25);
    y.position.set(-BX / 2 + rnd() * BX, -0.38, z); y.rotation.y = rnd() * 3; dio.add(y);
    floaters.push({ g: y, sp: 0.12 + rnd() * 0.1, ph: rnd() * 6 });
  }

  cur = start;
  kid.position.set(start.base.x, standY(start), start.base.z); kid.rotation.y = Math.PI * 0.85;
  fitCamera(); updateHUD();
  say(HINTS[i]);
}
const standY = t => (t.isExit ? -0.18 : -0.09);

// ---------- 규칙 ----------
const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const exitOpen = () => leftLan === 0;
function canEnter(t) { return t && !t.sunk && t.lives > 0 && !(t.isExit && !exitOpen()); }
function neighbors(t) {
  const out = [];
  for (const [dr, dc] of DIRS) { const n = tiles.get(key(t.r + dr, t.c + dc)); if (n && canEnter(n)) out.push(n); }
  return out;
}
function leaveTile(t) {
  if (t.isExit) return;
  t.lives--;
  if (t.lives <= 0) { t.sunk = true; sinkers.push({ t, age: -0.3, ringed: false }); }
  else if (t.isMoss) { const b = t.extra.pop(); if (b) b.visible = false; const b2 = t.extra.pop(); if (b2) b2.visible = false; t.mat.color.setHex(0x6a8a74); }
}
function startHop(t, slide) {
  const a = kid.position.clone(), b = new THREE.Vector3(t.base.x, standY(t), t.base.z);
  cur = t; moving = true;
  hop = { a, b, t: 0, dur: slide ? 0.26 : 0.32, target: t, slide };
  kid.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
}
let lastDir = [0, 0];
function tryMove(t) {
  if (moving || over || !t || t === cur) return;
  if (Math.abs(t.r - cur.r) + Math.abs(t.c - cur.c) !== 1) return;
  if (t.isExit && !exitOpen()) { say('유등이 아직 남았어. 빈손으로 가면 혼나!'); return; }
  if (!canEnter(t)) return;
  lastDir = [t.r - cur.r, t.c - cur.c];
  leaveTile(cur); startHop(t, false);
}
function revive(t) {
  t.sunk = false; t.lives = 1; t.kind = 'g'; t.isMoss = false;
  sinkers = sinkers.filter(s => s.t !== t);
  t.extra.forEach(b => b.visible = false);
  t.mat.color.setHex(0x9b97b8); t.mat.opacity = 1;
  t.mesh.visible = true; t.mesh.rotation.z = 0;
  t.rise = 0;
  burst(t.base.clone().setY(0), 0xd8ff7a);
}
function onArrive(t) {
  moving = false; hop = null;
  if (t.lantern) {
    const l = t.lantern; t.lantern = null; leftLan--;
    flyers.push({ g: l, age: 0, from: l.position.clone() });
    burst(l.position.clone().add(new THREE.Vector3(0, 0.3, 0)), 0xffd98a);
    updateHUD();
    if (leftLan === 0) say('다 주웠다! 나루터 큰 등에 불이 들어왔어.');
  }
  if (t.isExit) { win(); return; }
  if (t.kind === 'f') {
    let any = false;
    for (const [dr, dc] of DIRS) { const q = tiles.get(key(t.r + dr, t.c + dc)); if (q && q.sunk && !q.isExit) { revive(q); any = true; } }
    t.flies.forEach(f => { f.userData.gone = 0; });
    if (any && !reviveTold) { reviveTold = true; say('반딧불아 고마워! 돌이 다시 떠올랐어.'); }
  }
  if (t.kind === 'i') {
    const q = tiles.get(key(t.r + lastDir[0], t.c + lastDir[1]));
    if (q && canEnter(q)) { leaveTile(t); startHop(q, true); return; }
  }
  if (neighbors(t).length === 0) { over = true; setTimeout(() => { sinkKid = 0; }, 400); setTimeout(() => showCard('fail'), 1400); }
}
let reviveTold = false;
function win() {
  over = true;
  const first = !cleared.has(stage); cleared.add(stage); saveProgress();
  $('clearText').textContent = CLEAR[stage];
  $('clearTitle').textContent = `${stage + 1}번 나루 통과`;
  $('nextBtn').textContent = stage === LEVELS.length - 1 ? '끝!' : '다음 나루로';
  setTimeout(() => showCard('clear'), 900);
  void first;
}
let sinkKid = -1;

// ---------- 효과 ----------
function ringAt(p, size = 1) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.56, 28), new THREE.MeshBasicMaterial({ color: 0xdbe9ff, transparent: true, opacity: 0.7, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(p.x, -0.36, p.z); scene.add(m); rings.push({ m, age: 0, size });
}
function burst(p, color) {
  for (let i = 0; i < 12; i++) {
    const s = glow(color, 0.3, 1); s.position.copy(p); scene.add(s);
    const a = Math.random() * Math.PI * 2, sp = 0.7 + Math.random();
    sparks.push({ s, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 0.8 + Math.random(), age: 0 });
  }
}

// ---------- 진행 저장 ----------
let cleared = new Set();
try { cleared = new Set(JSON.parse(localStorage.getItem('lantern.cleared') || '[]')); } catch (e) {}
function saveProgress() { try { localStorage.setItem('lantern.cleared', JSON.stringify([...cleared])); } catch (e) {} }
const unlocked = i => i === 0 || cleared.has(i - 1) || cleared.has(i);
function nextStage() { for (let i = 0; i < LEVELS.length; i++) if (!cleared.has(i)) return i; return LEVELS.length - 1; }
function openSelect() {
  const box = $('stages'); box.innerHTML = '';
  LEVELS.forEach((_, i) => {
    const b = document.createElement('button');
    b.className = 'st' + (cleared.has(i) ? ' done' : '') + (unlocked(i) ? '' : ' lock');
    b.textContent = unlocked(i) ? i + 1 : '·';
    b.onclick = () => { if (unlocked(i)) startStage(i); };
    box.appendChild(b);
  });
  showCard('select');
}

// ---------- UI ----------
const $ = id => document.getElementById(id);
function updateHUD() {
  $('stageLbl').textContent = `${stage + 1}번 나루`;
  let s = ''; for (let k = 0; k < totalLan; k++) s += `<span class="lan ${k < totalLan - leftLan ? '' : 'off'}"></span>`;
  $('lans').innerHTML = s;
}
let sayT = 0;
function say(t) {
  const b = $('bubble'); if (!t) { b.classList.remove('show'); return; }
  $('bubbleText').textContent = t; b.classList.add('show');
  clearTimeout(sayT); sayT = setTimeout(() => b.classList.remove('show'), 4200);
}
$('bubble').addEventListener('pointerdown', () => $('bubble').classList.remove('show'));
function showCard(n) { ['title', 'clear', 'fail', 'end', 'select'].forEach(x => $(x).classList.toggle('show', x === n)); $('overlay').classList.add('show'); say(null); }
function hideCards() { $('overlay').classList.remove('show'); }
function startStage(i) { stage = i; sinkKid = -1; kid.visible = true; hideCards(); buildLevel(i); }
$('startBtn').onclick = () => startStage(nextStage());
$('selectBtn').onclick = openSelect;
$('stageLbl').onclick = () => { if (!$('overlay').classList.contains('show')) openSelect(); };
$('closeSelect').onclick = () => { if (cur && !over) hideCards(); else startStage(nextStage()); };
$('retryBtn').onclick = () => startStage(stage);
$('restartBtn').onclick = () => { if (!$('overlay').classList.contains('show')) startStage(stage); };
$('nextBtn').onclick = () => stage < LEVELS.length - 1 ? startStage(stage + 1) : showCard('end');
$('againBtn').onclick = openSelect;

// ---------- 입력 ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
canvas.addEventListener('pointerdown', e => {
  if ($('overlay').classList.contains('show') || !cur) return;
  const rect = canvas.getBoundingClientRect();
  ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.2), pt = new THREE.Vector3();
  if (!ray.ray.intersectPlane(plane, pt)) return;
  let best = null, bd = 0.85;
  for (const n of neighbors(cur)) { const d = Math.hypot(n.base.x - pt.x, n.base.z - pt.z); if (d < bd) { bd = d; best = n; } }
  if (best) tryMove(best);
  else if (cur) {
    // 막힌 칸을 눌렀을 때 반응
    for (const [dr, dc] of DIRS) {
      const n = tiles.get(key(cur.r + dr, cur.c + dc));
      if (n && n.isExit && Math.hypot(n.base.x - pt.x, n.base.z - pt.z) < 0.7 && !exitOpen()) say('유등이 아직 남았어. 빈손으로 가면 혼나!');
    }
  }
});
addEventListener('keydown', e => {
  if ($('overlay').classList.contains('show') || !cur) return;
  const m = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
  if (m) tryMove(tiles.get(key(cur.r + m[0], cur.c + m[1])));
});

// ---------- 카메라 ----------
function fitCamera() {
  const w = innerWidth, h = innerHeight, aspect = w / h;
  camera.position.copy(CAM_DIR).multiplyScalar(30); camera.lookAt(0, -0.9, 0); camera.updateMatrixWorld();
  const inv = camera.matrixWorldInverse; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const x of [-BX / 2, BX / 2]) for (const y of [-2.85, 2.3]) for (const z of [-BZ / 2, BZ / 2]) {
    const v = new THREE.Vector3(x, y, z).applyMatrix4(inv);
    x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
  }
  // 위 HUD 9%, 아래 말풍선 16% 비워 둠
  const topPad = 0.1, botPad = 0.16, side = 0.02;
  let halfW = (x1 - x0) / 2 / (1 - 2 * side), usableH = 1 - topPad - botPad;
  let halfH = (y1 - y0) / 2 / usableH;
  if (halfW / halfH > aspect) halfH = halfW / aspect; else halfW = halfH * aspect;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + (botPad - topPad) * halfH;
  camera.left = cx - halfW; camera.right = cx + halfW; camera.top = cy + halfH; camera.bottom = cy - halfH;
  camera.updateProjectionMatrix();
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); if (dio) fitCamera(); }
addEventListener('resize', resize);

// ---------- 루프 ----------
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), T = clock.elapsedTime;
  // 물결
  if (water) {
    const pa = water.geometry.attributes.position;
    for (let k = 0; k < pa.count; k++) { const x = waterBase[k * 3], y = waterBase[k * 3 + 1]; pa.setZ(k, Math.sin(x * 2.1 + T * 1.3) * 0.03 + Math.cos(y * 2.7 - T * 1.1) * 0.03); }
    pa.needsUpdate = true; water.geometry.computeVertexNormals();
  }
  // 이동
  if (hop) {
    hop.t += dt; const k = Math.min(hop.t / hop.dur, 1), e = k * k * (3 - 2 * k);
    kid.position.lerpVectors(hop.a, hop.b, hop.slide ? k : e); if (!hop.slide) kid.position.y += Math.sin(k * Math.PI) * 0.4; else kid.rotation.z = Math.sin(k * Math.PI) * 0.25;
    if (k >= 1) { kid.position.copy(hop.b); kid.rotation.z = 0; onArrive(hop.target); }
  } else if (cur && sinkKid < 0) kid.position.y = standY(cur) + Math.abs(Math.sin(T * 3)) * 0.015;
  if (sinkKid >= 0) {
    sinkKid += dt; kid.position.y -= dt * 1.2; kid.rotation.z = Math.sin(sinkKid * 18) * 0.2;
    if (sinkKid > 0.05 && sinkKid < 0.07) ringAt(kid.position, 1.4);
    if (kid.position.y < -1.2) kid.visible = false;
  }
  // 가라앉는 돌
  for (let k = sinkers.length - 1; k >= 0; k--) {
    const s = sinkers[k]; s.age += dt;
    if (s.age < 0) { s.t.mesh.position.x = s.t.base.x + Math.sin(T * 50) * 0.02; continue; }
    if (!s.ringed) { s.ringed = true; ringAt(s.t.base); }
    const q = Math.min(s.age / 1.4, 1);
    s.t.mesh.position.set(s.t.base.x, s.t.base.y - q * q * 0.9, s.t.base.z); s.t.mesh.rotation.z = q * 0.3;
    s.t.extra.forEach(b => b.visible = false);
    if (q >= 1) { s.t.mesh.visible = false; sinkers.splice(k, 1); }
  }
  tiles.forEach(t => {
    if (t.rise !== undefined) { t.rise = Math.min(1, t.rise + dt / 0.6); const e = 1 - Math.pow(1 - t.rise, 3); t.mesh.position.set(t.base.x, t.base.y - 0.9 * (1 - e), t.base.z); if (t.rise >= 1) delete t.rise; }
    t.flies && t.flies.forEach((f, k) => {
      if (f.userData.gone !== undefined) { f.userData.gone += dt; f.position.y += dt * 1.2; f.material.opacity = Math.max(0, 0.95 - f.userData.gone); return; }
      const a = T * 1.4 + f.userData.ph; f.position.set(t.base.x + Math.cos(a) * 0.42, t.base.y + 0.35 + Math.sin(T * 3 + k) * 0.1, t.base.z + Math.sin(a) * 0.36);
    });
  });
  // 갈 수 있는 돌 표시
  const nb = (!moving && !over && cur) ? new Set(neighbors(cur).map(t => t.key)) : new Set();
  const pulse = 0.12 + 0.08 * Math.sin(T * 4);
  tiles.forEach(t => { if (t.mat && !t.sunk) t.mat.emissive.setRGB(nb.has(t.key) ? pulse * 1.4 : 0, nb.has(t.key) ? pulse * 1.0 : 0, nb.has(t.key) ? pulse * 0.5 : 0); });
  // 유등
  tiles.forEach(t => { if (t.lantern) { t.lantern.position.y = t.base.y + 0.14 + Math.sin(T * 2 + t.c) * 0.04; t.lantern.rotation.y += dt * 0.4; } });
  for (let k = flyers.length - 1; k >= 0; k--) {
    const f = flyers[k]; f.age += dt; const q = Math.min(f.age / 0.7, 1);
    f.g.position.set(f.from.x, f.from.y + q * 1.6, f.from.z); f.g.scale.setScalar(0.95 * (1 - q));
    if (q >= 1) { dio.remove(f.g); flyers.splice(k, 1); }
  }
  floaters.forEach(f => {
    f.g.position.x += f.sp * dt; if (f.g.position.x > BX / 2 - 0.3) f.g.position.x = -BX / 2 + 0.3;
    f.g.position.y = -0.38 + Math.sin(T * 1.6 + f.ph) * 0.03; f.g.rotation.z = Math.sin(T * 1.2 + f.ph) * 0.08;
  });
  // 나루터 큰 등
  if (bigLantern) {
    exitLevel += ((exitOpen() ? 1 : 0) - exitLevel) * Math.min(1, dt * 2.5);
    const u = bigLantern.userData, L = 0.12 + exitLevel * 0.88;
    u.bodyMat.emissiveIntensity = 0.2 + exitLevel * 1.6; u.gl.material.opacity = 0.1 + exitLevel * 0.7;
    u.gl.scale.setScalar(1.8 + exitLevel * 0.8 + Math.sin(T * 3) * 0.1 * exitLevel); u.light.intensity = 0.3 + L * 4;
    bigLantern.position.y = bigLantern.userData.baseY + Math.sin(T * 1.3) * 0.02;
  }
  // 물결 고리, 불꽃, 반딧불
  for (let k = rings.length - 1; k >= 0; k--) {
    const r = rings[k]; r.age += dt; const q = r.age / 1.3;
    r.m.scale.setScalar(1 + q * 1.6 * r.size); r.m.material.opacity = Math.max(0, 0.7 * (1 - q));
    if (q >= 1) { scene.remove(r.m); rings.splice(k, 1); }
  }
  for (let k = sparks.length - 1; k >= 0; k--) {
    const s = sparks[k]; s.age += dt; s.vy -= 2.2 * dt;
    s.s.position.x += s.vx * dt; s.s.position.y += s.vy * dt; s.s.position.z += s.vz * dt;
    s.s.material.opacity = Math.max(0, 1 - s.age / 0.8); if (s.age > 0.8) { scene.remove(s.s); sparks.splice(k, 1); }
  }
  for (let k = 0; k < FF; k++) { ffPos[k * 3 + 1] += Math.sin(T * 0.7 + ffSeed[k]) * 0.002; ffPos[k * 3] += Math.cos(T * 0.4 + ffSeed[k]) * 0.002; }
  ffGeo.attributes.position.needsUpdate = true;
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
resize(); stage = nextStage(); buildLevel(stage); say(null); showCard('title');
if (cleared.size) $('startBtn').textContent = '이어서 가기';
requestAnimationFrame(frame);
window.__game = { tryMove: (r, c) => tryMove(tiles.get(key(r, c))), over: () => over, busy: () => moving, stage: () => stage };
