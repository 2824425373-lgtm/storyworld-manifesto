import * as THREE from '../vendor/three.module.js';
import {
  createFlagstoneTextures,
  createCrimsonDoorTexture,
  createPlaqueTexture,
  createLanternTexture,
  createDeedParchmentTexture,
  createLedgerTexture,
} from './textures.js';
import { createHanfuCharacter, createFirstPersonRig } from './characters.js';

function makeGlowTexture(innerRgba, outerRgba) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.42, outerRgba);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const LANTERN_HALO_TEX = makeGlowTexture('rgba(255, 175, 85, 0.72)', 'rgba(220, 55, 18, 0.22)');

function makeLantern(char = '苏', intensity = 3.2) {
  const g = new THREE.Group();
  const capMat = new THREE.MeshStandardMaterial({ color: '#1a120d', roughness: 0.4, metalness: 0.4 });
  const bodyMat = new THREE.MeshStandardMaterial({
    map: createLanternTexture(char),
    emissive: '#ff4d1a',
    emissiveIntensity: 1.45,
    roughness: 0.45,
  });
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.55, 6), capMat);
  cord.position.y = 0.27;
  g.add(cord);

  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), bodyMat);
  globe.scale.set(0.92, 1.18, 0.92);
  globe.position.y = -0.18;
  g.add(globe);

  // Volumetric soft amber bloom halo around palace lantern!
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: LANTERN_HALO_TEX,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  halo.scale.set(1.85, 1.85, 1);
  halo.position.y = -0.18;
  g.add(halo);

  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.06, 14), capMat);
  topCap.position.y = 0.08;
  g.add(topCap);
  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.06, 14), capMat);
  botCap.position.y = -0.45;
  g.add(botCap);

  const tassel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.03, 0.30, 8),
    new THREE.MeshStandardMaterial({ color: '#c41e1e', roughness: 0.7 })
  );
  tassel.position.y = -0.62;
  g.add(tassel);

  const light = new THREE.PointLight('#ff7733', intensity, 11, 1.5);
  light.position.y = -0.18;
  g.add(light);

  return { group: g, light };
}

function makeMansionGate(plaqueText, doorTex) {
  const gate = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: '#242933', roughness: 0.82, metalness: 0.05 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#3b1010', roughness: 0.52, metalness: 0.1 });
  const roofMat = new THREE.MeshStandardMaterial({ color: '#171c24', roughness: 0.46, metalness: 0.22 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#d8ab4c', roughness: 0.3, metalness: 0.78 });
  const doorMat = new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.42, metalness: 0.14 });

  // Stone elevated platform steps
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 1.6), wallMat);
  step1.position.set(0, 0.08, 0.4);
  step1.receiveShadow = true;
  gate.add(step1);
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 1.0), wallMat);
  step2.position.set(0, 0.24, 0.1);
  step2.receiveShadow = true;
  gate.add(step2);

  // Flanking mansion compound walls
  [-1, 1].forEach((s) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4.5, 4.4, 0.65), wallMat);
    wall.position.set(s * 3.55, 2.2, 0);
    wall.receiveShadow = true;
    gate.add(wall);

    // Towering crimson pillars framing doorway
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 4.2, 18), woodMat);
    pillar.position.set(s * 1.38, 2.1, 0.28);
    pillar.castShadow = true;
    gate.add(pillar);

    // Carved stone base under pillar
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.32, 14), wallMat);
    base.position.set(s * 1.38, 0.22, 0.28);
    gate.add(base);
  });

  // Upper beam & upturned Chinese flying eave roof
  const beam = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.52, 0.95), woodMat);
  beam.position.set(0, 4.05, 0.15);
  gate.add(beam);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 1.35, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.45, 0.85, 0.62);
  roof.position.set(0, 4.85, 0.15);
  gate.add(roof);

  // Ornate gilded plaque (`苏府` / `赵府`)
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.78, 0.10),
    new THREE.MeshStandardMaterial({
      map: createPlaqueTexture(plaqueText),
      roughness: 0.32,
      metalness: 0.35,
      emissive: '#3b2608',
      emissiveIntensity: 0.45,
    })
  );
  plaque.position.set(0, 3.62, 0.56);
  gate.add(plaque);

  // Hinged Double Crimson Doors (physically pivot open & slam shut!)
  const makeDoorLeaf = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 1.24, 0.32, 0.08);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.23, 3.35, 0.12), doorMat);
    leaf.position.set(-side * 0.615, 1.675, 0);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    pivot.add(leaf);

    // Brass lion knocker ring
    const ringBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.04, 16), goldMat);
    ringBase.rotation.x = Math.PI / 2;
    ringBase.position.set(-side * 0.92, 1.48, 0.08);
    pivot.add(ringBase);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.015, 10, 20), goldMat);
    ring.position.set(-side * 0.92, 1.39, 0.10);
    pivot.add(ring);

    gate.add(pivot);
    return pivot;
  };

  const doorLeft = makeDoorLeaf(-1);
  const doorRight = makeDoorLeaf(1);

  // Swaying red palace lanterns on both eaves
  const lChar = plaqueText.charAt(0) || '苏';
  const lanternL = makeLantern(lChar, 3.4);
  lanternL.group.position.set(-1.72, 3.45, 0.85);
  gate.add(lanternL.group);
  const lanternR = makeLantern(lChar, 3.4);
  lanternR.group.position.set(1.72, 3.45, 0.85);
  gate.add(lanternR.group);

  return { gate, doorLeft, doorRight, lanterns: [lanternL, lanternR] };
}

export function createStoryWorld(scene) {
  // Deep rainstorm indigo atmosphere + exponential depth fog
  scene.background = new THREE.Color('#060911');
  scene.fog = new THREE.FogExp2('#070b14', 0.072);

  // Global cinematic storm lighting
  const hemi = new THREE.HemisphereLight('#5c7ba8', '#151218', 0.82);
  scene.add(hemi);

  const moonDir = new THREE.DirectionalLight('#7ea7e8', 1.35);
  moonDir.position.set(-5, 11, 6);
  moonDir.castShadow = true;
  moonDir.shadow.mapSize.set(1024, 1024);
  moonDir.shadow.camera.near = 1;
  moonDir.shadow.camera.far = 26;
  moonDir.shadow.camera.left = -8;
  moonDir.shadow.camera.right = 8;
  moonDir.shadow.camera.top = 8;
  moonDir.shadow.camera.bottom = -8;
  scene.add(moonDir);

  // Subtle rim light from behind courtyard for film-noir character edge separation
  const backRim = new THREE.DirectionalLight('#f29c52', 0.85);
  backRim.position.set(3, 5, -7);
  scene.add(backRim);

  // Lightning flash light
  const lightningLight = new THREE.DirectionalLight('#d8ecff', 0);
  lightningLight.position.set(2, 12, 4);
  scene.add(lightningLight);

  // Shared PBR wet flagstone courtyard ground
  const stoneTex = createFlagstoneTextures();
  const groundMat = new THREE.MeshStandardMaterial({
    map: stoneTex.map,
    roughnessMap: stoneTex.roughnessMap,
    bumpMap: stoneTex.bumpMap,
    bumpScale: 0.035,
    roughness: 0.36,
    metalness: 0.22,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const doorTex = createCrimsonDoorTexture();
  const allLanterns = [];

  // =========================================================================
  // GLOBAL VOLUMETRIC RAIN PARTICLES + EXPANDING PUDDLE RIPPLES
  // =========================================================================
  const RAIN_COUNT = 2000;
  const rainPos = new Float32Array(RAIN_COUNT * 6);
  const rainSeeds = new Float32Array(RAIN_COUNT * 4);
  for (let i = 0; i < RAIN_COUNT; i++) {
    const rx = ((i * 73.137) % 14) - 7;
    const ry = ((i * 31.719) % 8.5) + 0.2;
    const rz = ((i * 53.911) % 14) - 7;
    const spd = 8.5 + ((i * 19.3) % 4.5);
    rainSeeds[i * 4] = rx;
    rainSeeds[i * 4 + 1] = ry;
    rainSeeds[i * 4 + 2] = rz;
    rainSeeds[i * 4 + 3] = spd;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: '#a8c7ee',
    transparent: true,
    opacity: 0.34,
  });
  const rainMesh = new THREE.LineSegments(rainGeo, rainMat);
  scene.add(rainMesh);

  // Expanding puddle ripple rings on wet flagstones
  const ripples = [];
  const rippleGeo = new THREE.RingGeometry(0.04, 0.055, 20);
  rippleGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 24; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: '#a8c8f0',
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(rippleGeo, mat);
    const rx = (((i * 29.7) % 7.5) - 3.75);
    const rz = (((i * 43.1) % 6.5) - 2.6);
    m.position.set(rx, 0.014, rz);
    scene.add(m);
    ripples.push({ mesh: m, mat, phase: (i / 24) * 1.4 });
  }

  // Fine translucent micro-water splash droplets (for Act 1 Boot Stomp!)
  const splashGroup = new THREE.Group();
  const splashDrops = [];
  const dropGeo = new THREE.SphereGeometry(0.006, 6, 6);
  dropGeo.scale(0.65, 2.2, 0.65);
  const dropMat = new THREE.MeshBasicMaterial({ color: '#d8ecff', transparent: true, opacity: 0.72 });
  for (let i = 0; i < 32; i++) {
    const d = new THREE.Mesh(dropGeo, dropMat);
    const ang = (i / 32) * Math.PI * 2 + (i % 3) * 0.2;
    const spd = 0.55 + (i % 5) * 0.22;
    splashGroup.add(d);
    splashDrops.push({ mesh: d, vx: Math.cos(ang) * spd, vy: 0.65 + (i % 4) * 0.28, vz: Math.sin(ang) * spd });
  }
  splashGroup.position.set(0.02, 0.04, 0.68);
  splashGroup.visible = false;
  scene.add(splashGroup);

  // =========================================================================
  // ACT 0 SET: 雨院踩手 (Su Mansion Rain Courtyard + Veranda Bribe Conspiracy)
  // =========================================================================
  const act0 = new THREE.Group();
  scene.add(act0);

  const gate0 = makeMansionGate('苏府', doorTex);
  gate0.gate.position.set(0, 0, -3.2);
  act0.add(gate0.gate);
  allLanterns.push(...gate0.lanterns);

  // Left crimson corridor pillars (foreground occluder for Bystander Camera!)
  const pillarMat = new THREE.MeshStandardMaterial({ color: '#461111', roughness: 0.48, metalness: 0.12 });
  [-1.9, 0.5, 2.6].forEach((z) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 4.2, 16), pillarMat);
    p.position.set(-2.95, 2.1, z);
    p.castShadow = true;
    act0.add(p);
  });
  const corrBeam = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.32, 6.2), pillarMat);
  corrBeam.position.set(-3.4, 3.85, 0.3);
  act0.add(corrBeam);

  // Glinting brass coin in rain puddle!
  const coin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 0.008, 22),
    new THREE.MeshStandardMaterial({
      color: '#f2c95d',
      emissive: '#754e0b',
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.92,
    })
  );
  coin.position.set(0, 0.015, 0.78);
  act0.add(coin);
  const coinSpot = new THREE.PointLight('#ffd67a', 1.2, 2.2);
  coinSpot.position.set(0, 0.45, 0.78);
  act0.add(coinSpot);

  // Dedicated high-detail Embroidered Stomping Boot extending smoothly off top of frame with silk trouser cuff!
  const stompBoot = new THREE.Group();
  const sbDark = new THREE.MeshStandardMaterial({ color: '#14131a', roughness: 0.28, metalness: 0.22 });
  const sbRobe = new THREE.MeshStandardMaterial({ color: '#cfc8ba', roughness: 0.52, metalness: 0.1 });
  const sbGold = new THREE.MeshStandardMaterial({ color: '#deb255', roughness: 0.28, metalness: 0.82 });
  const sbSole = new THREE.MeshStandardMaterial({ color: '#d8d2c6', roughness: 0.6 });
  const sbLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.056, 1.45, 18), sbDark);
  sbLeg.position.set(0, 0.76, -0.04);
  stompBoot.add(sbLeg);
  const sbHem = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.105, 0.78, 18), sbRobe);
  sbHem.position.set(0, 0.88, -0.04);
  stompBoot.add(sbHem);
  const sbFoot = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.095, 0.29), sbDark);
  sbFoot.position.set(0, 0.055, 0.04);
  stompBoot.add(sbFoot);
  const sbSoleMesh = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.028, 0.30), sbSole);
  sbSoleMesh.position.set(0, 0.014, 0.04);
  stompBoot.add(sbSoleMesh);
  const sbToe = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.032, 0.07), sbGold);
  sbToe.position.set(0, 0.072, 0.15);
  stompBoot.add(sbToe);
  stompBoot.position.set(0.08, 0.65, 0.72);
  stompBoot.visible = false;
  act0.add(stompBoot);

  // Characters in Act 0
  const hero0 = createHanfuCharacter({
    name: 'hero0',
    robeColor: '#374252',
    robeAccent: '#8697ad',
    innerColor: '#cbd0d6',
    sashColor: '#252d3a',
    mood: 'hero',
    hairStyle: 'scholar',
  });
  hero0.root.position.set(0, 0, 1.32);
  hero0.root.rotation.y = Math.PI; // faces -Z toward cousin & gate
  act0.add(hero0.root);

  const cousin0 = createHanfuCharacter({
    name: 'cousin0',
    height: 1.83,
    robeColor: '#d9d4c9',
    robeAccent: '#c49b44',
    robePattern: 'gold-trim',
    innerColor: '#8d211d',
    sashColor: '#a67b2a',
    mood: 'smug',
    hairStyle: 'topknot',
    holdProp: 'fan',
  });
  cousin0.root.position.set(0.18, 0, 0.24);
  act0.add(cousin0.root);

  const wife0 = createHanfuCharacter({
    name: 'wife0',
    height: 1.68,
    robeColor: '#e8d7d3',
    robeAccent: '#d6a49d',
    robePattern: 'floral',
    innerColor: '#fff6f2',
    sashColor: '#c98883',
    mood: 'melancholy',
    hairStyle: 'noblewoman',
    slim: true,
  });
  wife0.root.position.set(-0.55, 0, -1.25);
  act0.add(wife0.root);

  const guard0L = createHanfuCharacter({
    name: 'guard0L',
    robeColor: '#262d38',
    robeAccent: '#616f82',
    sashColor: '#4a1b1b',
    mood: 'smug',
    hairStyle: 'servant',
  });
  guard0L.root.position.set(-1.25, 0, -0.75);
  guard0L.root.rotation.y = 0.45;
  act0.add(guard0L.root);

  const guard0R = createHanfuCharacter({
    name: 'guard0R',
    robeColor: '#262d38',
    robeAccent: '#616f82',
    sashColor: '#4a1b1b',
    mood: 'smug',
    hairStyle: 'servant',
  });
  guard0R.root.position.set(1.22, 0, -0.58);
  guard0R.root.rotation.y = -0.42;
  act0.add(guard0R.root);

  // SECRET BYSTANDER CONSPIRACY (Act 0): Steward bribing thug behind left corridor pillar!
  const steward0 = createHanfuCharacter({
    name: 'steward0',
    robeColor: '#3a2224',
    robeAccent: '#b88b3d',
    sashColor: '#7a1f1f',
    mood: 'sly',
    hairStyle: 'official',
    holdProp: 'silverPurse',
  });
  steward0.root.position.set(-2.35, 0, -0.15);
  steward0.root.rotation.y = Math.PI * 0.52;
  act0.add(steward0.root);

  const thug0 = createHanfuCharacter({
    name: 'thug0',
    robeColor: '#1f232b',
    robeAccent: '#4b5563',
    sashColor: '#3f2e1f',
    mood: 'sly',
    hairStyle: 'servant',
    broad: true,
  });
  thug0.root.position.set(-1.68, 0, -0.05);
  thug0.root.rotation.y = -Math.PI * 0.48;
  act0.add(thug0.root);

  const bribeLight = new THREE.PointLight('#ff9d3b', 2.4, 4.5);
  bribeLight.position.set(-2.05, 1.85, 0.25);
  act0.add(bribeLight);

  // =========================================================================
  // ACT 1 SET: 中堂甩契 (Su Ancestral Hall + Burning True Ledger Behind Screen)
  // =========================================================================
  const act1 = new THREE.Group();
  act1.visible = false;
  scene.add(act1);

  const hallWallMat = new THREE.MeshStandardMaterial({ color: '#1b1412', roughness: 0.76, metalness: 0.08 });
  const hallBack = new THREE.Mesh(new THREE.BoxGeometry(11, 5.2, 0.4), hallWallMat);
  hallBack.position.set(0, 2.6, -3.5);
  act1.add(hallBack);
  [-1, 1].forEach((s) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, 9.5), hallWallMat);
    sw.position.set(s * 4.8, 2.6, 0.5);
    act1.add(sw);
  });

  // Grand `苏氏大堂` plaque
  const hallPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.92, 0.12),
    new THREE.MeshStandardMaterial({
      map: createPlaqueTexture('苏氏大堂'),
      emissive: '#3a2406',
      emissiveIntensity: 0.55,
      roughness: 0.3,
      metalness: 0.35,
    })
  );
  hallPlaque.position.set(0, 3.65, -3.25);
  act1.add(hallPlaque);

  // Raised patriarch dais & carved rosewood chair
  const dais = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.28, 2.1),
    new THREE.MeshStandardMaterial({ color: '#2b1411', roughness: 0.52 })
  );
  dais.position.set(0, 0.14, -2.1);
  act1.add(dais);

  const chairMat = new THREE.MeshStandardMaterial({ color: '#3b1510', roughness: 0.38, metalness: 0.12 });
  const throneSeat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.72), chairMat);
  throneSeat.position.set(0, 0.54, -2.38);
  act1.add(throneSeat);
  const throneBack = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.38, 0.12), chairMat);
  throneBack.position.set(0, 1.25, -2.72);
  act1.add(throneBack);

  // Tall hall candle lanterns
  const hallLanternL = makeLantern('苏', 3.6);
  hallLanternL.group.position.set(-1.95, 3.25, -1.6);
  act1.add(hallLanternL.group);
  const hallLanternR = makeLantern('苏', 3.6);
  hallLanternR.group.position.set(1.95, 3.25, -1.6);
  act1.add(hallLanternR.group);
  allLanterns.push(hallLanternL, hallLanternR);

  // Characters in Act 1
  const patriarch1 = createHanfuCharacter({
    name: 'patriarch1',
    height: 1.88,
    robeColor: '#1a1718',
    robeAccent: '#d4a64a',
    robePattern: 'gold-trim',
    innerColor: '#85221d',
    sashColor: '#b5842a',
    mood: 'stern',
    hairStyle: 'patriarch',
    broad: true,
  });
  patriarch1.root.position.set(0, 0.28, -1.35);
  act1.add(patriarch1.root);

  const hero1 = createHanfuCharacter({
    name: 'hero1',
    robeColor: '#374252',
    robeAccent: '#8697ad',
    innerColor: '#cbd0d6',
    sashColor: '#252d3a',
    mood: 'hero',
    hairStyle: 'scholar',
  });
  hero1.root.position.set(0, 0, 1.25);
  hero1.root.rotation.y = Math.PI;
  act1.add(hero1.root);

  // Flying / Fallen Deed Scroll prop in Act 1
  const flyingDeed = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.54),
    new THREE.MeshStandardMaterial({
      map: createDeedParchmentTexture(),
      roughness: 0.72,
      side: THREE.DoubleSide,
    })
  );
  flyingDeed.position.set(0, 0.03, 0.35);
  flyingDeed.rotation.x = -Math.PI / 2;
  act1.add(flyingDeed);

  // Dedicated Patriarch warm rim spotlight so black-gold robes pop against ancestral hall!
  const hallRimLight = new THREE.PointLight('#ffb866', 4.6, 8.5);
  hallRimLight.position.set(0, 2.55, -0.35);
  act1.add(hallRimLight);

  // Carved Wooden Lattice Screen (雕花木屏风 — foreground occluder for Act 1 Bystander Camera!)
  const screenGroup = new THREE.Group();
  const screenWood = new THREE.MeshStandardMaterial({ color: '#381910', roughness: 0.45 });
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.8, 0.07), screenWood);
    slat.position.set(1.65, 1.4, -1.8 + i * 0.42);
    screenGroup.add(slat);
  }
  [0.6, 1.4, 2.2, 2.75].forEach((y) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.4), screenWood);
    bar.position.set(1.65, y, -0.75);
    screenGroup.add(bar);
  });
  act1.add(screenGroup);

  // SECRET BYSTANDER CONSPIRACY (Act 1): Burning true ledger in bronze fire brazier behind screen!
  const brazier = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.24, 0.42, 16),
    new THREE.MeshStandardMaterial({ color: '#261b17', roughness: 0.5, metalness: 0.7 })
  );
  brazier.position.set(2.55, 0.21, -0.65);
  act1.add(brazier);

  // Multi-layered volumetric-feel brazier flame + warm embers
  const fireCore = new THREE.Group();
  const flameOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.44, 14),
    new THREE.MeshBasicMaterial({ color: '#ea580c', transparent: true, opacity: 0.62 })
  );
  const flameInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.32, 12),
    new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.85 })
  );
  flameInner.position.y = -0.05;
  fireCore.add(flameOuter, flameInner);
  fireCore.position.set(2.55, 0.50, -0.65);
  act1.add(fireCore);

  const burningPage = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.36),
    new THREE.MeshStandardMaterial({
      map: createLedgerTexture(),
      emissive: '#ff5514',
      emissiveIntensity: 0.72,
      side: THREE.DoubleSide,
    })
  );
  burningPage.position.set(2.55, 0.50, -0.62);
  burningPage.rotation.set(-0.6, -0.4, 0.25);
  act1.add(burningPage);

  const fireLight = new THREE.PointLight('#ff5a14', 4.5, 6.5);
  fireLight.position.set(2.55, 0.95, -0.65);
  act1.add(fireLight);

  const confidant1 = createHanfuCharacter({
    name: 'confidant1',
    robeColor: '#2a1d1f',
    robeAccent: '#b88538',
    sashColor: '#691c18',
    mood: 'sly',
    hairStyle: 'servant',
    holdProp: 'burningLedger',
  });
  confidant1.root.position.set(3.05, 0, -1.15);
  confidant1.root.rotation.y = -0.55;
  act1.add(confidant1.root);

  // =========================================================================
  // ACT 2 SET: 故交闭门 (Zhao Mansion Rain Alley + Side-Alley Su Carriage Bribe)
  // =========================================================================
  const act2 = new THREE.Group();
  act2.visible = false;
  scene.add(act2);

  const gate2 = makeMansionGate('赵府', doorTex);
  gate2.gate.position.set(0, 0, -1.1);
  act2.add(gate2.gate);
  allLanterns.push(...gate2.lanterns);

  // Warm banquet interior light behind Zhao's crimson doors (cuts off instantly when slammed!)
  const interiorGlow2 = new THREE.PointLight('#ffbe63', 5.2, 8.5);
  interiorGlow2.position.set(0, 2.2, -2.2);
  act2.add(interiorGlow2);

  const zhaoBack = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 4.2),
    new THREE.MeshStandardMaterial({ color: '#3b2414', emissive: '#593312', emissiveIntensity: 0.65 })
  );
  zhaoBack.position.set(0, 2.1, -3.4);
  act2.add(zhaoBack);

  const friend2 = createHanfuCharacter({
    name: 'friend2',
    height: 1.78,
    robeColor: '#3d2a4c',
    robeAccent: '#d9b159',
    robePattern: 'gold-trim',
    innerColor: '#f2e6cf',
    sashColor: '#a87d28',
    mood: 'sly',
    hairStyle: 'official',
    broad: true,
  });
  friend2.root.position.set(0, 0.26, -1.75);
  act2.add(friend2.root);

  const hero2 = createHanfuCharacter({
    name: 'hero2',
    robeColor: '#374252',
    robeAccent: '#8697ad',
    innerColor: '#cbd0d6',
    sashColor: '#252d3a',
    mood: 'hero',
    hairStyle: 'scholar',
  });
  hero2.root.position.set(0, 0, 0.55);
  hero2.root.rotation.y = Math.PI;
  act2.add(hero2.root);

  // SECRET BYSTANDER CONSPIRACY (Act 2): Side-alley gilded Su carriage + bribe gift box!
  const carriage = new THREE.Group();
  const cab = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.35, 1.9),
    new THREE.MeshStandardMaterial({ color: '#261314', roughness: 0.42, metalness: 0.18 })
  );
  cab.position.set(0, 1.25, 0);
  carriage.add(cab);
  const cabRoof = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.18, 2.15),
    new THREE.MeshStandardMaterial({ color: '#14171f', roughness: 0.4 })
  );
  cabRoof.position.set(0, 2.0, 0);
  carriage.add(cabRoof);
  [-0.82, 0.82].forEach((x) => {
    const wheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.055, 8, 20),
      new THREE.MeshStandardMaterial({ color: '#472814', roughness: 0.6 })
    );
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(x, 0.48, 0);
    carriage.add(wheel);
  });
  const carLantern = makeLantern('苏', 3.0);
  carLantern.group.position.set(-0.92, 2.28, 0.95);
  carriage.add(carLantern.group);
  allLanterns.push(carLantern);
  carriage.position.set(-3.25, 0, 0.05);
  carriage.rotation.y = 0.35;
  act2.add(carriage);

  const steward2 = createHanfuCharacter({
    name: 'steward2',
    robeColor: '#3a2224',
    robeAccent: '#b88b3d',
    sashColor: '#7a1f1f',
    mood: 'sly',
    hairStyle: 'official',
    holdProp: 'giftBox',
  });
  steward2.root.position.set(-1.62, 0, 0.55);
  steward2.root.rotation.y = 0.42;
  act2.add(steward2.root);

  // Oil-paper umbrella foreground occluder for Act 2 Bystander Camera!
  const umbrellaRim = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 0.24, 16, 1, true),
    new THREE.MeshStandardMaterial({
      color: '#b89458',
      roughness: 0.65,
      side: THREE.DoubleSide,
    })
  );
  umbrellaRim.position.set(-2.95, 1.96, 2.55);
  umbrellaRim.rotation.z = -0.18;
  act2.add(umbrellaRim);

  // =========================================================================
  // ACT 3 SET: 朱门诀别 & 掀桌终局 (Monumental Su Gate + Behind-Gate Secret Letter!)
  // =========================================================================
  const act3 = new THREE.Group();
  act3.visible = false;
  scene.add(act3);

  const gate3 = makeMansionGate('苏府', doorTex);
  gate3.gate.position.set(0, 0, -2.25);
  act3.add(gate3.gate);
  allLanterns.push(...gate3.lanterns);

  // Stone guard lions flanking Su Gate
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#383f4a', roughness: 0.68 });
  [-1, 1].forEach((s) => {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.68), stoneMat);
    ped.position.set(s * 2.15, 0.36, -1.25);
    act3.add(ped);
    const lion = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), stoneMat);
    lion.position.set(s * 2.15, 0.96, -1.25);
    act3.add(lion);
  });

  // Hero standing outside gate (visible in Third-Person & Bystander)
  const hero3 = createHanfuCharacter({
    name: 'hero3',
    robeColor: '#374252',
    robeAccent: '#8697ad',
    innerColor: '#cbd0d6',
    sashColor: '#252d3a',
    mood: 'hero',
    hairStyle: 'scholar',
  });
  hero3.root.position.set(0, 0, 1.25);
  hero3.root.rotation.y = Math.PI;
  act3.add(hero3.root);

  // Wife outside walking into Su Gate
  const wife3 = createHanfuCharacter({
    name: 'wife3',
    height: 1.68,
    robeColor: '#e9deda',
    robeAccent: '#cfa39b',
    robePattern: 'floral',
    innerColor: '#fff9f5',
    sashColor: '#b97a75',
    mood: 'melancholy',
    hairStyle: 'noblewoman',
    slim: true,
  });
  wife3.root.position.set(0, 0, -0.35);
  act3.add(wife3.root);

  // SECRET BYSTANDER CONSPIRACY (Act 3): Inside the Su Mansion gate — tearful Wife passing secret wax-sealed letter & jade!
  const innerLantern3 = makeLantern('苏', 3.6);
  innerLantern3.group.position.set(-0.95, 2.85, -3.55);
  act3.add(innerLantern3.group);
  allLanterns.push(innerLantern3);

  const innerFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 5),
    new THREE.MeshStandardMaterial({ color: '#1b1d24', roughness: 0.42 })
  );
  innerFloor.rotation.x = -Math.PI / 2;
  innerFloor.position.set(0, 0.02, -4.4);
  act3.add(innerFloor);

  const wifeSecret3 = createHanfuCharacter({
    name: 'wifeSecret3',
    height: 1.68,
    robeColor: '#e9deda',
    robeAccent: '#cfa39b',
    robePattern: 'floral',
    innerColor: '#fff9f5',
    sashColor: '#b97a75',
    mood: 'melancholy',
    hairStyle: 'noblewoman',
    slim: true,
    tears: true,
    holdProp: 'letterJade',
  });
  wifeSecret3.root.position.set(0.15, 0.25, -2.72);
  wifeSecret3.root.rotation.y = Math.PI - 0.35; // faces back toward inner gate guard!
  act3.add(wifeSecret3.root);

  // Subtle warm amber rim light inside mansion gate (no radioactive green chest wash!)
  const secretSpotlight = new THREE.PointLight('#ffcf87', 2.1, 4.5);
  secretSpotlight.position.set(0.35, 1.85, -3.35);
  act3.add(secretSpotlight);

  // Cousin & Patriarch waiting inside gate (visible during Table-Flip Ending when doors blow wide open!)
  const cousinEnd = createHanfuCharacter({
    name: 'cousinEnd',
    height: 1.83,
    robeColor: '#d9d4c9',
    robeAccent: '#c49b44',
    robePattern: 'gold-trim',
    innerColor: '#8d211d',
    sashColor: '#a67b2a',
    mood: 'smug',
    hairStyle: 'topknot',
  });
  cousinEnd.root.position.set(0.75, 0.28, -3.85);
  cousinEnd.root.visible = false;
  act3.add(cousinEnd.root);

  const patriarchEnd = createHanfuCharacter({
    name: 'patriarchEnd',
    height: 1.88,
    robeColor: '#1a1718',
    robeAccent: '#d4a64a',
    robePattern: 'gold-trim',
    innerColor: '#85221d',
    sashColor: '#b5842a',
    mood: 'stern',
    hairStyle: 'patriarch',
    broad: true,
  });
  patriarchEnd.root.position.set(-0.85, 0.28, -4.15);
  patriarchEnd.root.visible = false;
  act3.add(patriarchEnd.root);

  const goldenEndingLight = new THREE.PointLight('#ffcb6b', 0, 14);
  goldenEndingLight.position.set(0, 2.8, -3.2);
  act3.add(goldenEndingLight);

  // =========================================================================
  // THREE TRUE 3D CAMERAS + FIRST-PERSON RIG
  // =========================================================================
  const povCam = new THREE.PerspectiveCamera(56, 9 / 16, 0.05, 60);
  const cinemaCam = new THREE.PerspectiveCamera(44, 9 / 16, 0.1, 60);
  const bystanderCam = new THREE.PerspectiveCamera(52, 9 / 16, 0.08, 60);

  const fpRig = createFirstPersonRig();
  povCam.add(fpRig.rig);
  scene.add(povCam);
  scene.add(cinemaCam);
  scene.add(bystanderCam);

  // =========================================================================
  // DETERMINISTIC PER-FRAME UPDATE FOR RAIN, LANTERNS, FIRE & SPLASH
  // =========================================================================
  function updateAtmosphere(globalTime, isIndoor, slowMoFactor = 1.0) {
    rainMesh.visible = !isIndoor;
    const pos = rainGeo.attributes.position.array;
    const tRain = globalTime * slowMoFactor;
    for (let i = 0; i < RAIN_COUNT; i++) {
      const rx = rainSeeds[i * 4];
      const ry0 = rainSeeds[i * 4 + 1];
      const rz = rainSeeds[i * 4 + 2];
      const spd = rainSeeds[i * 4 + 3];
      const y = ((ry0 - tRain * spd) % 8.5 + 8.5) % 8.5;
      const len = 0.28;
      const idx = i * 6;
      pos[idx] = rx;
      pos[idx + 1] = y;
      pos[idx + 2] = rz;
      pos[idx + 3] = rx - 0.04;
      pos[idx + 4] = y + len;
      pos[idx + 5] = rz - 0.02;
    }
    rainGeo.attributes.position.needsUpdate = true;

    ripples.forEach((r) => {
      r.mesh.visible = !isIndoor;
      const cyc = ((tRain * 1.15 + r.phase) % 1.0 + 1.0) % 1.0;
      const sc = 0.35 + cyc * 3.8;
      r.mesh.scale.setScalar(sc);
      r.mat.opacity = (1 - cyc) * 0.36;
    });

    // Gentle wind sway on all glowing palace lanterns
    allLanterns.forEach((l, idx) => {
      l.group.rotation.z = Math.sin(globalTime * 1.8 + idx * 1.3) * 0.075;
      l.group.rotation.x = Math.cos(globalTime * 1.4 + idx * 0.9) * 0.045;
      l.light.intensity = 3.1 + Math.sin(globalTime * 7.5 + idx * 2.1) * 0.28;
    });

    // Flickering fire in Act 1 brazier
    fireCore.scale.set(
      0.92 + Math.sin(globalTime * 14) * 0.14,
      0.85 + Math.cos(globalTime * 19) * 0.22,
      0.92 + Math.sin(globalTime * 11) * 0.14
    );
    fireLight.intensity = 4.2 + Math.sin(globalTime * 17) * 0.9;

    // Periodic dramatic lightning flash in outdoor acts
    const lCycle = globalTime % 11.5;
    if (!isIndoor && ((lCycle > 4.92 && lCycle < 5.06) || (lCycle > 5.14 && lCycle < 5.22))) {
      lightningLight.intensity = 3.8;
    } else {
      lightningLight.intensity = 0;
    }
  }

  function updateSplash(dtSinceStomp) {
    if (dtSinceStomp >= 0 && dtSinceStomp < 0.72) {
      splashGroup.visible = true;
      dropMat.opacity = Math.max(0, 1 - dtSinceStomp / 0.72);
      splashDrops.forEach((d) => {
        d.mesh.position.set(
          d.vx * dtSinceStomp,
          Math.max(0, d.vy * dtSinceStomp - 2.6 * dtSinceStomp * dtSinceStomp),
          d.vz * dtSinceStomp
        );
      });
    } else {
      splashGroup.visible = false;
    }
  }

  return {
    sets: [act0, act1, act2, act3],
    cameras: { pov: povCam, cam: cinemaCam, bystander: bystanderCam },
    fpRig,
    actors: {
      hero0, cousin0, wife0, guard0L, guard0R, steward0, thug0, coin, stompBoot,
      patriarch1, hero1, flyingDeed, confidant1, burningPage,
      friend2, hero2, steward2, gate2, interiorGlow2,
      hero3, wife3, wifeSecret3, gate3, cousinEnd, patriarchEnd, goldenEndingLight,
    },
    updateAtmosphere,
    updateSplash,
  };
}
