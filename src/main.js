import "./style.css";
import * as THREE from "three";

/**
 * Reda Daalabi - playful 3D portfolio
 * Inspired by the interactive 3D feel of bruno-simon.com,
 * with Reda's own content.
 */

const canvas = document.getElementById("scene");
const panel = document.getElementById("panel");
const btnMenu = document.getElementById("btn-menu");
const btnClose = document.getElementById("btn-close");
const btnSound = document.getElementById("btn-sound");
const hint = document.getElementById("hint");
const mobileOpen = document.getElementById("mobile-open");
const mobileAbout = document.getElementById("mobile-about");
const mobileContact = document.getElementById("mobile-contact");
const goContact = document.getElementById("go-contact");
const form = document.getElementById("contact-form");
const formNote = document.getElementById("form-note");

const state = {
  soundOn: false,
  audioCtx: null,
  master: null,
  openedOnce: false,
  // pointer/orbit
  isDragging: false,
  pointerX: 0,
  pointerY: 0,
  targetAzimuth: 0.55,
  targetPolar: 1.05,
  azimuth: 0.55,
  polar: 1.05,
  targetDistance: 14,
  distance: 14,
  // auto drift
  time: 0,
};

/* -------------------- UI -------------------- */
function openPanel(sectionId) {
  panel.classList.add("is-open");
  panel.setAttribute("aria-hidden", "false");
  btnMenu.setAttribute("aria-expanded", "true");
  if (sectionId) showSection(sectionId);
  state.openedOnce = true;
  hint.classList.add("hidden");
  playTone(520, 0.06, 0.08);
}
function closePanel() {
  panel.classList.remove("is-open");
  panel.setAttribute("aria-hidden", "true");
  btnMenu.setAttribute("aria-expanded", "false");
  playTone(320, 0.05, 0.06);
}
function showSection(id) {
  document.querySelectorAll(".nav-pill").forEach((b) => {
    const on = b.dataset.target === id;
    b.classList.toggle("is-active", on);
  });
  document.querySelectorAll(".panel-section").forEach((s) => {
    s.classList.toggle("is-active", s.id === `section-${id}`);
  });
}

btnMenu.addEventListener("click", () => {
  if (panel.classList.contains("is-open")) closePanel();
  else openPanel();
});
btnClose.addEventListener("click", closePanel);
mobileOpen.addEventListener("click", () => openPanel("about"));
mobileAbout.addEventListener("click", () => openPanel("about"));
mobileContact.addEventListener("click", () => openPanel("contact"));
goContact.addEventListener("click", (e) => {
  e.preventDefault();
  openPanel("contact");
});

document.querySelectorAll(".nav-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    showSection(btn.dataset.target);
    playTone(440, 0.03, 0.05);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closePanel();
});

/* -------------------- SOUND (tiny synth, no external files) -------------------- */
function ensureAudio() {
  if (state.audioCtx) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  state.audioCtx = new Ctx();
  state.master = state.audioCtx.createGain();
  state.master.gain.value = 0.25;
  state.master.connect(state.audioCtx.destination);
}
function playTone(freq, duration = 0.08, volume = 0.08) {
  if (!state.soundOn) return;
  ensureAudio();
  if (!state.audioCtx || !state.master) return;
  if (state.audioCtx.state === "suspended") state.audioCtx.resume();
  const t = state.audioCtx.currentTime;
  const osc = state.audioCtx.createOscillator();
  const gain = state.audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain);
  gain.connect(state.master);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}
function playChord() {
  playTone(261.63, 0.25, 0.05);
  setTimeout(() => playTone(329.63, 0.25, 0.04), 40);
  setTimeout(() => playTone(392.0, 0.3, 0.035), 80);
}

btnSound.addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  btnSound.classList.toggle("muted", !state.soundOn);
  btnSound.setAttribute("aria-pressed", String(state.soundOn));
  if (state.soundOn) {
    ensureAudio();
    if (state.audioCtx && state.audioCtx.state === "suspended") state.audioCtx.resume();
    playChord();
  }
});

/* -------------------- CONTACT FORM (mailto fallback) -------------------- */
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const message = String(data.get("message") || "").trim();
  const subject = encodeURIComponent(`Portfolio message from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  window.location.href = `mailto:daalabireda@gmail.com?subject=${subject}&body=${body}`;
  formNote.textContent = "Opening your email app with the message...";
  formNote.classList.remove("error");
  playTone(660, 0.08, 0.06);
});
/* -------------------- THREE.JS SCENE -------------------- */
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0xdfeee3, 1);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfeee3);
scene.fog = new THREE.Fog(0xdfeee3, 28, 55);

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(12, 10, 14);

const ambient = new THREE.AmbientLight(0xffffff, 0.95);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xfff6e6, 1.25);
sun.position.set(8, 14, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -12;
sun.shadow.camera.right = 12;
sun.shadow.camera.top = 12;
sun.shadow.camera.bottom = -12;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 35;
sun.shadow.bias = -0.0005;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xd8e8ff, 0.4);
fill.position.set(-8, 6, -4);
scene.add(fill);

/* ---------- Materials ---------- */
const matGround = new THREE.MeshStandardMaterial({ color: 0xb9d9a6, roughness: 1 });
const matGround2 = new THREE.MeshStandardMaterial({ color: 0xa9cc93, roughness: 1 });
const matGrassDark = new THREE.MeshStandardMaterial({ color: 0x8fbc78, roughness: 1 });
const matDesk = new THREE.MeshStandardMaterial({ color: 0xe8dccb, roughness: 0.85 });
const matDeskLeg = new THREE.MeshStandardMaterial({ color: 0xd8c7ad, roughness: 0.9 });
const matScreen = new THREE.MeshStandardMaterial({ color: 0x2f3a3f, roughness: 0.35, metalness: 0.1 });
const matScreenGlow = new THREE.MeshStandardMaterial({ color: 0x9fd7c8, emissive: 0x7fcfb8, emissiveIntensity: 0.9, roughness: 0.4 });
const matAccent = new THREE.MeshStandardMaterial({ color: 0xe86f4a, roughness: 0.6 });
const matDark = new THREE.MeshStandardMaterial({ color: 0x3a3430, roughness: 0.7 });
const matWhite = new THREE.MeshStandardMaterial({ color: 0xfffaf3, roughness: 0.8 });
const matBook1 = new THREE.MeshStandardMaterial({ color: 0xf2a65a, roughness: 0.85 });
const matBook2 = new THREE.MeshStandardMaterial({ color: 0x7a8a6a, roughness: 0.85 });
const matBook3 = new THREE.MeshStandardMaterial({ color: 0xe86f4a, roughness: 0.85 });
const matPlant = new THREE.MeshStandardMaterial({ color: 0x6ea06a, roughness: 0.9 });
const matPot = new THREE.MeshStandardMaterial({ color: 0xd8a07a, roughness: 0.85 });
const matCloud = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
const matPath = new THREE.MeshStandardMaterial({ color: 0xe6d9c6, roughness: 1 });
const matWood = new THREE.MeshStandardMaterial({ color: 0xcaa77a, roughness: 0.9 });
const matFence = new THREE.MeshStandardMaterial({ color: 0xe9dcc8, roughness: 0.9 });
const matWater = new THREE.MeshStandardMaterial({ color: 0xaed7ea, roughness: 0.25, metalness: 0.05 });

const interactive = [];

/* ---------- Ground (island) ---------- */
const ground = new THREE.Mesh(new THREE.CylinderGeometry(22, 24, 2.2, 64), matGround);
ground.position.y = -1.1;
ground.receiveShadow = true;
scene.add(ground);

const groundTop = new THREE.Mesh(new THREE.CylinderGeometry(21.2, 21.2, 0.25, 64), matGround2);
groundTop.position.y = 0.02;
groundTop.receiveShadow = true;
scene.add(groundTop);

const grassPatch1 = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 0.06, 48), matGrassDark);
grassPatch1.position.set(-8, 0.16, -6);
grassPatch1.receiveShadow = true;
scene.add(grassPatch1);
const grassPatch2 = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 0.06, 48), matGrassDark);
grassPatch2.position.set(9, 0.16, 5);
grassPatch2.receiveShadow = true;
scene.add(grassPatch2);

const path = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 12), matPath);
path.position.set(0, 0.09, 7.2);
path.receiveShadow = true;
scene.add(path);
const path2 = new THREE.Mesh(new THREE.BoxGeometry(8, 0.06, 2.6), matPath);
path2.position.set(-2.5, 0.09, 1.8);
path2.rotation.y = 0.08;
path2.receiveShadow = true;
scene.add(path2);

// Water ring around the island
const water = new THREE.Mesh(new THREE.RingGeometry(22.5, 40, 80), matWater);
water.rotation.x = -Math.PI / 2;
water.position.y = -1.35;
scene.add(water);
const waterBed = new THREE.Mesh(new THREE.CircleGeometry(40, 80), new THREE.MeshStandardMaterial({ color: 0xcfe6f2, roughness: 1 }));
waterBed.rotation.x = -Math.PI / 2;
waterBed.position.y = -1.45;
waterBed.receiveShadow = true;
scene.add(waterBed);

// Soft shadow catcher
const shadowCatcher = new THREE.Mesh(
  new THREE.CircleGeometry(22, 64),
  new THREE.ShadowMaterial({ opacity: 0.10 })
);
shadowCatcher.rotation.x = -Math.PI / 2;
shadowCatcher.position.y = -1.0;
shadowCatcher.receiveShadow = true;
scene.add(shadowCatcher);

/* ---------- Desk island ---------- */
const deskGroup = new THREE.Group();
deskGroup.position.set(0, 0, 0);
scene.add(deskGroup);

function box(w, h, d, mat, x, y, z, rx=0, ry=0, rz=0, cast=true, receive=true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}
function cyl(rt, rb, h, seg, mat, x, y, z, cast=true) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  return m;
}
function sphere(r, seg, mat, x, y, z, cast=true) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  return m;
}

// desk top
const deskTop = box(5.6, 0.28, 3.2, matDesk, 0, 1.9, 0);
deskGroup.add(deskTop);
// legs
[[-2.4, -1.3], [2.4, -1.3], [-2.4, 1.3], [2.4, 1.3]].forEach(([x,z]) => {
  const leg = box(0.22, 1.8, 0.22, matDeskLeg, x, 0.95, z);
  deskGroup.add(leg);
});
// mat
const deskMat = box(2.2, 0.03, 1.2, matPaperLike(), 0.4, 2.06, 0.5);
deskMat.receiveShadow = true;
deskGroup.add(deskMat);

function matPaperLike() {
  return new THREE.MeshStandardMaterial({ color: 0xf6efe3, roughness: 0.95 });
}

// monitor
const monitorStand = box(0.25, 0.7, 0.18, matDark, -0.6, 2.4, -0.6);
deskGroup.add(monitorStand);
const monitorBase = box(0.9, 0.08, 0.5, matDark, -0.6, 2.08, -0.6);
deskGroup.add(monitorBase);
const monitorFrame = box(2.6, 1.6, 0.16, matDark, -0.6, 3.25, -0.7);
deskGroup.add(monitorFrame);
const monitorScreen = box(2.35, 1.35, 0.06, matScreenGlow, -0.6, 3.25, -0.62);
deskGroup.add(monitorScreen);

// little code lines on screen (simple planes)
const codeMat = new THREE.MeshBasicMaterial({ color: 0xe8f7f2, transparent: true, opacity: 0.85 });
for (let i = 0; i < 5; i++) {
  const w = 0.6 + Math.random() * 1.1;
  const line = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.06), codeMat);
  line.position.set(-1.35 + w / 2 + (i % 2) * 0.2, 3.65 - i * 0.2, -0.585);
  deskGroup.add(line);
}

// laptop base
const laptopBase = box(1.4, 0.08, 1.0, matDark, 1.6, 2.08, 0.4, 0, -0.25, 0);
deskGroup.add(laptopBase);
const laptopKeys = box(1.2, 0.02, 0.75, new THREE.MeshStandardMaterial({color:0x5a5a62, roughness:0.7}), 1.6, 2.13, 0.42, 0, -0.25, 0);
deskGroup.add(laptopKeys);
const laptopScreen = box(1.35, 0.9, 0.06, matDark, 1.6, 2.62, -0.02, -0.18, -0.25, 0);
deskGroup.add(laptopScreen);
const laptopGlow = box(1.15, 0.72, 0.02, new THREE.MeshStandardMaterial({color:0xf2b38a, emissive:0xf0a86f, emissiveIntensity:0.7, roughness:0.5}), 1.6, 2.62, 0.01, -0.18, -0.25, 0);
deskGroup.add(laptopGlow);

// mug
const mug = cyl(0.22, 0.2, 0.42, 20, matWhite, -2.1, 2.27, 0.8);
deskGroup.add(mug);
const mugInner = cyl(0.16, 0.16, 0.05, 20, new THREE.MeshStandardMaterial({color:0x6b4a3a, roughness:0.6}), -2.1, 2.47, 0.8);
deskGroup.add(mugInner);
const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 12, 24, Math.PI), matWhite);
handle.position.set(-2.32, 2.27, 0.8);
handle.rotation.y = Math.PI / 2;
handle.rotation.z = Math.PI / 2;
handle.castShadow = true;
deskGroup.add(handle);

// books
const book1 = box(0.9, 0.12, 0.7, matBook1, -2.0, 2.1, -0.6, 0, 0.15, 0);
deskGroup.add(book1);
const book2 = box(0.85, 0.12, 0.65, matBook2, -2.0, 2.22, -0.6, 0, 0.05, 0);
deskGroup.add(book2);
const book3 = box(0.8, 0.1, 0.6, matBook3, -2.0, 2.33, -0.58, 0, -0.08, 0);
deskGroup.add(book3);

// plant
const pot = cyl(0.32, 0.24, 0.5, 16, matPot, 2.3, 2.31, -0.8);
deskGroup.add(pot);
const soil = cyl(0.26, 0.26, 0.06, 16, new THREE.MeshStandardMaterial({color:0x5a3f2f, roughness:1}), 2.3, 2.56, -0.8);
deskGroup.add(soil);
const stem = cyl(0.04, 0.05, 0.7, 10, new THREE.MeshStandardMaterial({color:0x5a8a52, roughness:1}), 2.3, 2.9, -0.8);
deskGroup.add(stem);
const leafPositions = [
  [0, 0.4, 0, 0.4, 0.8, 0.2],
  [0.15, 0.25, 0.1, -0.2, 0.6, 0.6],
  [-0.18, 0.2, -0.05, 0.3, 0.5, -0.5],
  [0.05, 0.55, -0.12, -0.5, 0.2, -0.2],
  [-0.05, 0.5, 0.14, 0.5, 0.3, 0.5],
];
leafPositions.forEach(([dx,dy,dz,rx,ry,rz]) => {
  const leaf = sphere(0.26, 10, matPlant, 2.3 + dx, 2.9 + dy, -0.8 + dz);
  leaf.scale.set(1, 0.45, 0.7);
  leaf.rotation.set(rx, ry, rz);
  deskGroup.add(leaf);
});
/* ---------- Character (simple playful person) ---------- */
const charGroup = new THREE.Group();
charGroup.position.set(0.3, 0.12, 4.2);
charGroup.rotation.y = Math.PI;
scene.add(charGroup);

const skin = new THREE.MeshStandardMaterial({ color: 0xe7c3a3, roughness: 0.8 });
const shirtMat = new THREE.MeshStandardMaterial({ color: 0x3f6fb0, roughness: 0.85 });
const pantsMat = new THREE.MeshStandardMaterial({ color: 0x4a4a55, roughness: 0.9 });
const shoeMat = new THREE.MeshStandardMaterial({ color: 0x3a3430, roughness: 0.8 });
const hairMat = new THREE.MeshStandardMaterial({ color: 0x2f2520, roughness: 0.95 });

const torso = box(0.7, 0.75, 0.38, shirtMat, 0, 1.25, 0);
charGroup.add(torso);
const neck = cyl(0.1, 0.12, 0.12, 12, skin, 0, 1.7, 0);
charGroup.add(neck);
const head = sphere(0.32, 18, skin, 0, 2.02, 0);
charGroup.add(head);
const hair = sphere(0.34, 18, hairMat, 0, 2.12, -0.02);
hair.scale.set(1, 0.7, 1);
charGroup.add(hair);
const eyeMat = new THREE.MeshStandardMaterial({ color: 0x2a2520 });
const eye1 = sphere(0.035, 8, eyeMat, -0.1, 2.02, 0.28);
const eye2 = sphere(0.035, 8, eyeMat, 0.1, 2.02, 0.28);
charGroup.add(eye1, eye2);
const smile = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.015, 8, 16, Math.PI), eyeMat);
smile.position.set(0, 1.92, 0.28);
smile.rotation.x = Math.PI;
charGroup.add(smile);

const armGeo = new THREE.BoxGeometry(0.18, 0.65, 0.18);
const armL = new THREE.Mesh(armGeo, shirtMat);
armL.position.set(-0.46, 1.2, 0);
armL.rotation.z = 0.25;
armL.castShadow = true;
charGroup.add(armL);
const armR = new THREE.Mesh(armGeo, shirtMat);
armR.position.set(0.46, 1.2, 0);
armR.rotation.z = -0.25;
armR.castShadow = true;
charGroup.add(armR);
const handL = sphere(0.1, 10, skin, -0.55, 0.86, 0.05);
const handR = sphere(0.1, 10, skin, 0.55, 0.86, 0.05);
charGroup.add(handL, handR);

const legGeo = new THREE.BoxGeometry(0.22, 0.75, 0.22);
const legL = new THREE.Mesh(legGeo, pantsMat);
legL.position.set(-0.16, 0.55, 0);
legL.castShadow = true;
charGroup.add(legL);
const legR = new THREE.Mesh(legGeo, pantsMat);
legR.position.set(0.16, 0.55, 0);
legR.castShadow = true;
charGroup.add(legR);
const shoeL = box(0.24, 0.14, 0.34, shoeMat, -0.16, 0.12, 0.05);
const shoeR = box(0.24, 0.14, 0.34, shoeMat, 0.16, 0.12, 0.05);
charGroup.add(shoeL, shoeR);

/* ---------- Name sign (3D text-like blocks) ---------- */
function makeSign() {
  const g = new THREE.Group();
  g.position.set(-6.5, 0, -1.5);
  g.rotation.y = 0.55;

  const post1 = cyl(0.1, 0.12, 2.2, 12, matWood, -1.3, 1.1, 0);
  const post2 = cyl(0.1, 0.12, 2.2, 12, matWood, 1.3, 1.1, 0);
  g.add(post1, post2);

  const board = box(3.4, 1.2, 0.14, matWhite, 0, 2.1, 0);
  g.add(board);
  const boardBorder = box(3.55, 1.35, 0.08, matAccent, 0, 2.1, -0.04);
  g.add(boardBorder);

  // "REDA" as simple 3D letters made of boxes (stylized)
  const letterMat = new THREE.MeshStandardMaterial({ color: 0x3a3430, roughness: 0.7 });
  const accentMat2 = new THREE.MeshStandardMaterial({ color: 0xe86f4a, roughness: 0.6 });
  const letters = new THREE.Group();
  letters.position.set(-0.2, 2.1, 0.1);

  function addBlock(x,y,z,w,h,d,mat=letterMat){
    const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
    m.position.set(x,y,z);
    m.castShadow = true;
    letters.add(m);
  }
  // R
  addBlock(-1.2, 0, 0, 0.1, 0.6, 0.08);
  addBlock(-1.05, 0.25, 0, 0.25, 0.1, 0.08);
  addBlock(-1.05, 0.0, 0, 0.25, 0.1, 0.08);
  addBlock(-0.92, 0.13, 0, 0.1, 0.25, 0.08);
  addBlock(-1.0, -0.2, 0, 0.1, 0.3, 0.08, accentMat2);
  // E
  addBlock(-0.6, 0, 0, 0.1, 0.6, 0.08);
  addBlock(-0.45, 0.25, 0, 0.25, 0.1, 0.08);
  addBlock(-0.47, 0.0, 0, 0.2, 0.1, 0.08);
  addBlock(-0.45, -0.25, 0, 0.25, 0.1, 0.08);
  // D
  addBlock(-0.1, 0, 0, 0.1, 0.6, 0.08);
  addBlock(0.05, 0.25, 0, 0.25, 0.1, 0.08);
  addBlock(0.05, -0.25, 0, 0.25, 0.1, 0.08);
  addBlock(0.18, 0, 0, 0.1, 0.45, 0.08);
  // A
  addBlock(0.5, 0, 0, 0.1, 0.6, 0.08);
  addBlock(0.75, 0, 0, 0.1, 0.6, 0.08);
  addBlock(0.625, 0.25, 0, 0.3, 0.1, 0.08);
  addBlock(0.625, -0.02, 0, 0.25, 0.1, 0.08, accentMat2);

  g.add(letters);

  // subtitle plank
  const sub = box(2.6, 0.32, 0.1, matPaperLike(), 0, 1.35, 0.05);
  g.add(sub);
  return g;
}
scene.add(makeSign());
/* ---------- Environment decorations ---------- */
function addTree(x, z, scale=1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  const trunk = cyl(0.22, 0.28, 1.2, 10, matWood, 0, 0.6, 0);
  g.add(trunk);
  const foliage1 = sphere(0.95, 12, new THREE.MeshStandardMaterial({color:0x7fb06b, roughness:1}), 0, 1.8, 0);
  const foliage2 = sphere(0.75, 12, new THREE.MeshStandardMaterial({color:0x72a45f, roughness:1}), -0.45, 1.45, 0.25);
  const foliage3 = sphere(0.7, 12, new THREE.MeshStandardMaterial({color:0x8abb74, roughness:1}), 0.5, 1.45, -0.2);
  g.add(foliage1, foliage2, foliage3);
  scene.add(g);
}
addTree(-10.5, -5.5, 1.2);
addTree(-7.5, -8.5, 0.9);
addTree(8.5, -7.5, 1.1);
addTree(10.5, -2.5, 0.95);
addTree(8.8, 6.5, 1.0);
addTree(-9.5, 6.5, 0.9);
addTree(-5.5, 9.5, 0.75);
addTree(5.5, 9.5, 0.8);

function addCloud(x,y,z,s=1) {
  const g = new THREE.Group();
  g.position.set(x,y,z);
  g.scale.setScalar(s);
  const p1 = sphere(0.8, 12, matCloud, 0,0,0,false);
  const p2 = sphere(0.65, 12, matCloud, 0.8,0.1,0,false);
  const p3 = sphere(0.55, 12, matCloud, -0.75,0.05,0.1,false);
  const p4 = sphere(0.5, 12, matCloud, 0.1,-0.1,0.4,false);
  [p1,p2,p3,p4].forEach(m => { m.castShadow = false; m.receiveShadow = false; g.add(m); });
  scene.add(g);
  return g;
}
const cloud1 = addCloud(-8, 8.5, -8, 1.4);
const cloud2 = addCloud(9, 9.2, -6, 1.1);
const cloud3 = addCloud(2, 7.8, -12, 1.0);
const cloud4 = addCloud(-14, 9.5, 2, 0.9);

function addRock(x,z,s=1) {
  const r = sphere(0.45*s, 8, new THREE.MeshStandardMaterial({color:0xbdb5a8, roughness:1}), x, 0.18*s, z);
  r.scale.y = 0.6;
  scene.add(r);
}
addRock(-5.5, 3.5, 1);
addRock(5.8, 3.2, 0.8);
addRock(4.5, 7.2, 1.2);
addRock(-4.8, 7.8, 0.7);
addRock(10.5, 1.5, 0.9);
addRock(-11, 0.5, 1.1);

function addFlower(x,z,color) {
  const g = new THREE.Group();
  g.position.set(x, 0.1, z);
  const stemM = new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,0.35,6), new THREE.MeshStandardMaterial({color:0x6a9a5a, roughness:1}));
  stemM.position.y = 0.18;
  g.add(stemM);
  const petal = new THREE.Mesh(new THREE.SphereGeometry(0.08,8,8), new THREE.MeshStandardMaterial({color, roughness:0.9}));
  petal.position.y = 0.38;
  petal.scale.y = 0.5;
  g.add(petal);
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.035,8,8), new THREE.MeshStandardMaterial({color:0xf6d36a, roughness:0.9}));
  center.position.y = 0.4;
  g.add(center);
  scene.add(g);
}
[[ -2.2, 5.5, 0xf2a6b5],[ -1.6, 6.2, 0xf6d36a],[ 2.4, 5.8, 0xf2a6b5],[ 3.0, 6.8, 0xffffff],[ -5.5, 0.5, 0xf6d36a],[ 5.8, 0.8, 0xf2a6b5],
 [-7.5, 3.5, 0xffffff],[7.5, 3.5, 0xf2a6b5],[-8.5, -1.5, 0xf6d36a],[8.2, -1.2, 0xffffff],[-3.5, 8.5, 0xf2a6b5],[4.2, 9.0, 0xf6d36a]
].forEach(a => addFlower(...a));

// Simple fence pieces
function addFence(x, z, ry=0, count=4) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  for (let i = 0; i < count; i++) {
    const post = box(0.12, 0.8, 0.12, matFence, i * 0.7, 0.4, 0);
    const rail1 = box(count * 0.7, 0.08, 0.06, matFence, (count * 0.7) / 2 - 0.35, 0.6, 0.04);
    const rail2 = box(count * 0.7, 0.08, 0.06, matFence, (count * 0.7) / 2 - 0.35, 0.3, 0.04);
    g.add(post);
    if (i === 0) { g.add(rail1, rail2); }
  }
  const postEnd = box(0.12, 0.8, 0.12, matFence, count * 0.7, 0.4, 0);
  g.add(postEnd);
  scene.add(g);
}
addFence(-11, 4, 0.3, 4);
addFence(7, 8.5, -0.2, 3);

// Small bench
function addBench(x, z, ry=0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  const seat = box(1.8, 0.12, 0.7, matWood, 0, 0.55, 0);
  const back = box(1.8, 0.7, 0.1, matWood, 0, 0.95, -0.28);
  const leg1 = box(0.1, 0.55, 0.6, matDark, -0.7, 0.275, 0);
  const leg2 = box(0.1, 0.55, 0.6, matDark, 0.7, 0.275, 0);
  g.add(seat, back, leg1, leg2);
  scene.add(g);
}
addBench(-7.5, 3.5, 0.6);
addBench(6.5, -2.5, -0.4);

/* ---------- Interactive mail box (opens contact) ---------- */
const mailbox = new THREE.Group();
mailbox.position.set(4.8, 0, 1.8);
mailbox.rotation.y = -0.5;
scene.add(mailbox);
const post = cyl(0.1, 0.12, 1.8, 10, matWood, 0, 0.9, 0);
mailbox.add(post);
const boxBody = box(0.9, 0.55, 0.55, matAccent, 0, 1.85, 0);
mailbox.add(boxBody);
const boxDoor = box(0.86, 0.5, 0.05, new THREE.MeshStandardMaterial({color:0xd85f3b, roughness:0.6}), 0, 1.85, 0.28);
mailbox.add(boxDoor);
const flagPole = box(0.04, 0.4, 0.04, matDark, 0.5, 2.0, 0);
mailbox.add(flagPole);
const flag = box(0.28, 0.16, 0.03, matWhite, 0.64, 2.15, 0);
mailbox.add(flag);
// little label
const mailLabel = box(0.4, 0.16, 0.02, matWhite, 0, 1.85, 0.31);
mailbox.add(mailLabel);

mailbox.userData.action = () => openPanel("contact");
mailbox.traverse((c) => { if (c.isMesh) { c.userData.action = mailbox.userData.action; interactive.push(c); } });

/* ---------- Interactive screen (opens projects) ---------- */
const screenHit = box(2.35, 1.35, 0.1, new THREE.MeshBasicMaterial({visible:false}), -0.6, 3.25, -0.6);
screenHit.userData.action = () => { openPanel("work"); playChord(); };
deskGroup.add(screenHit);
interactive.push(screenHit);

/* ---------- Camera / controls ---------- */
const target = new THREE.Vector3(0, 1.8, 0);
const minPolar = 0.6;
const maxPolar = 1.35;
const minDist = 9;
const maxDist = 20;

function updateCamera() {
  const x = target.x + state.distance * Math.sin(state.polar) * Math.sin(state.azimuth);
  const y = target.y + state.distance * Math.cos(state.polar);
  const z = target.z + state.distance * Math.sin(state.polar) * Math.cos(state.azimuth);
  camera.position.set(x, y, z);
  camera.lookAt(target);
}

canvas.addEventListener("pointerdown", (e) => {
  state.isDragging = true;
  state.pointerX = e.clientX;
  state.pointerY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  if (!state.isDragging) return;
  const dx = e.clientX - state.pointerX;
  const dy = e.clientY - state.pointerY;
  state.pointerX = e.clientX;
  state.pointerY = e.clientY;
  state.targetAzimuth -= dx * 0.005;
  state.targetPolar -= dy * 0.004;
  state.targetPolar = Math.max(minPolar, Math.min(maxPolar, state.targetPolar));
});
function endDrag(e) {
  if (!state.isDragging) return;
  state.isDragging = false;
  if (e && e.pointerId !== undefined) {
    try { canvas.releasePointerCapture(e.pointerId); } catch {}
  }
}
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointerleave", endDrag);
canvas.addEventListener("pointercancel", endDrag);

canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  state.targetDistance += e.deltaY * 0.01;
  state.targetDistance = Math.max(minDist, Math.min(maxDist, state.targetDistance));
}, { passive: false });

/* ---------- Raycast click ---------- */
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = null;
canvas.addEventListener("pointerdown", (e) => { downPos = {x: e.clientX, y: e.clientY}; }, { capture: true });
canvas.addEventListener("pointerup", (e) => {
  if (!downPos) return;
  const dx = e.clientX - downPos.x;
  const dy = e.clientY - downPos.y;
  downPos = null;
  if (Math.sqrt(dx*dx + dy*dy) > 6) return; // it was a drag
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactive, false);
  if (hits.length > 0 && hits[0].object.userData.action) {
    hits[0].object.userData.action();
  }
});

/* ---------- Resize ---------- */
function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  // adjust distance on small screens so scene fits
  if (w < 500) {
    state.targetDistance = 18;
  } else if (w < 800) {
    state.targetDistance = 16;
  } else {
    state.targetDistance = 14;
  }
}
window.addEventListener("resize", onResize);
onResize();

/* ---------- Animation ---------- */
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  state.time += dt;

  // gentle auto drift when not dragging and panel closed
  if (!state.isDragging && !panel.classList.contains("is-open")) {
    state.targetAzimuth += dt * 0.03;
  }

  state.azimuth += (state.targetAzimuth - state.azimuth) * 0.05;
  state.polar += (state.targetPolar - state.polar) * 0.05;
  state.distance += (state.targetDistance - state.distance) * 0.05;

  // bob character slightly
  charGroup.position.y = 0.12 + Math.sin(state.time * 1.5) * 0.015;
  // cloud drift
  cloud1.position.x += dt * 0.08;
  if (cloud1.position.x > 16) cloud1.position.x = -16;
  cloud2.position.x += dt * 0.05;
  if (cloud2.position.x > 16) cloud2.position.x = -16;
  cloud3.position.x += dt * 0.06;
  if (cloud3.position.x > 16) cloud3.position.x = -16;
  cloud4.position.x += dt * 0.04;
  if (cloud4.position.x > 16) cloud4.position.x = -16;

  updateCamera();
  renderer.render(scene, camera);
}
updateCamera();
animate();

// Hide hint after first interaction
function hideHintSoon() {
  setTimeout(() => { if (state.openedOnce || state.isDragging) hint.classList.add("hidden"); }, 4000);
}
canvas.addEventListener("pointerdown", hideHintSoon, { once: true });
setTimeout(() => { hint.classList.add("hidden"); }, 7000);

// expose for quick sanity
window.__portfolio = { openPanel, closePanel, showSection };
