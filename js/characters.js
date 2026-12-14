import * as THREE from '../vendor/three.module.js';
import {
  createSilkTexture,
  createFaceTexture,
  createBruisedHandTexture,
  createDeedParchmentTexture,
  createLedgerTexture,
} from './textures.js';

/**
 * Builds an articulated, sculpted Chinese historical cinema character
 * (flared multi-layer Hanfu robe via LatheGeometry, cross-collar torso,
 * wide draped sleeves, sculpted jawline head + expressive face map +
 * ornate coiffure/beard/crown, and articulated stomping legs).
 */
export function createHanfuCharacter(cfg) {
  const {
    name = 'char',
    height = 1.78,
    robeColor = '#28364a',
    robeAccent = '#c5a25b',
    robePattern = 'cloud',
    innerColor = '#d8d4cb',
    sashColor = '#8c2a24',
    skinColor = '#dfb99a',
    mood = 'stern',
    hairStyle = 'topknot', // 'topknot' | 'patriarch' | 'official' | 'noblewoman' | 'scholar' | 'servant'
    slim = false,
    broad = false,
    tears = false,
    holdProp = null, // 'fan' | 'umbrella' | 'silverPurse' | 'giftBox' | 'letterJade' | 'burningLedger'
  } = cfg;

  const root = new THREE.Group();
  root.name = name;

  const scaleH = height / 1.78;
  const widthMul = slim ? 0.84 : broad ? 1.24 : 1.0;

  const robeTex = createSilkTexture(robeColor, robeAccent, robePattern);
  const torsoTex = createSilkTexture(robeColor, robeAccent, robePattern, innerColor);
  const robeMat = new THREE.MeshStandardMaterial({
    map: robeTex,
    roughness: 0.54,
    metalness: 0.08,
  });
  const torsoMat = new THREE.MeshStandardMaterial({
    map: torsoTex,
    roughness: 0.54,
    metalness: 0.08,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: innerColor,
    roughness: 0.65,
    metalness: 0.04,
  });
  const sashMat = new THREE.MeshStandardMaterial({
    color: sashColor,
    roughness: 0.42,
    metalness: 0.16,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#d9ae55',
    roughness: 0.28,
    metalness: 0.78,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: hairStyle === 'patriarch' ? '#cfd4dc' : '#141316',
    roughness: 0.45,
    metalness: 0.08,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: skinColor,
    roughness: 0.52,
    metalness: 0.02,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: '#171519',
    roughness: 0.32,
    metalness: 0.18,
  });

  // --- LOWER FLOWING HANFU SKIRT (LatheGeometry silhouette) ---
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skirtPts = [
    new THREE.Vector2(0.32 * widthMul, 0.04),
    new THREE.Vector2(0.29 * widthMul, 0.28),
    new THREE.Vector2(0.24 * widthMul, 0.62),
    new THREE.Vector2(0.18 * widthMul, 0.94),
    new THREE.Vector2(0.16 * widthMul, 1.04),
  ];
  const skirtGeo = new THREE.LatheGeometry(skirtPts, 28);
  // Subtle organic cloth pleats
  const sPos = skirtGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const y = sPos.getY(i);
    const z = sPos.getZ(i);
    const ang = Math.atan2(z, x);
    const pleat = 1 + Math.sin(ang * 8) * 0.038 * (1 - y);
    sPos.setX(i, x * pleat);
    sPos.setZ(i, z * pleat * 0.84);
  }
  skirtGeo.computeVertexNormals();
  const skirt = new THREE.Mesh(skirtGeo, robeMat);
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  bodyGroup.add(skirt);

  // --- UPPER TORSO + CONTINUOUS SILK SHOULDER MANTLE (云肩披帛 — ZERO WOODEN DOLL JOINTS!) ---
  const torsoPts = [
    new THREE.Vector2(0.155 * widthMul, 0.98),
    new THREE.Vector2(0.190 * widthMul, 1.18),
    new THREE.Vector2(0.242 * widthMul, 1.38),
    new THREE.Vector2(0.195 * widthMul, 1.46),
    new THREE.Vector2(0.085, 1.50),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 32);
  torsoGeo.rotateY(-Math.PI / 2); // Align painted front collar directly toward +Z!
  torsoGeo.scale(1, 1, 0.72);
  const torso = new THREE.Mesh(torsoGeo, torsoMat);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Sleek tapered shoulder mantle smoothly hugging torso silhouette (ZERO mushroom ledge!)
  const shawlPts = [
    new THREE.Vector2(0.185 * widthMul, 1.18),
    new THREE.Vector2(0.228 * widthMul, 1.32),
    new THREE.Vector2(0.222 * widthMul, 1.40),
    new THREE.Vector2(0.170 * widthMul, 1.46),
    new THREE.Vector2(0.082, 1.495),
  ];
  const shawlGeo = new THREE.LatheGeometry(shawlPts, 28);
  shawlGeo.scale(1, 1, 0.72);
  const shawl = new THREE.Mesh(shawlGeo, robeMat);
  shawl.castShadow = true;
  bodyGroup.add(shawl);

  // Embroidered waist sash & hanging jade pendant
  const sash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.168 * widthMul, 0.175 * widthMul, 0.10, 24),
    sashMat
  );
  sash.scale.set(1, 1, 0.78);
  sash.position.set(0, 1.03, 0);
  bodyGroup.add(sash);

  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.065, 0.025), goldMat);
  beltBuckle.position.set(0, 1.03, 0.145 * widthMul);
  bodyGroup.add(beltBuckle);

  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.38, 0.014), sashMat);
  ribbon.position.set(0.05, 0.82, 0.16 * widthMul);
  ribbon.rotation.x = -0.06;
  bodyGroup.add(ribbon);

  // --- NECK & SCULPTED HEAD ---
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.12, 16), skinMat);
  neck.position.set(0, 1.51, 0);
  bodyGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.63, 0.01);
  bodyGroup.add(headGroup);

  const faceTex = createFaceTexture({
    skin: skinColor,
    mood,
    wrinkles: hairStyle === 'patriarch',
    tears,
    lipColor: slim ? '#b54046' : '#85443d',
  });
  const headMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.48,
    metalness: 0.03,
  });

  // Sculpted graceful oval cranium with gentle jawline taper (no protruding cone nose!)
  const headGeo = new THREE.SphereGeometry(0.114, 32, 26);
  headGeo.scale(0.84, 1.07, 0.90);
  // Subtle chin taper on lower half vertices
  const hp = headGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const y = hp.getY(i);
    if (y < -0.02) {
      const f = 1 - Math.min(0.24, (-y - 0.02) * 2.1);
      hp.setX(i, hp.getX(i) * f);
    }
  }
  headGeo.computeVertexNormals();
  // Rotate so UV center (u=0.5) faces +Z directly!
  headGeo.rotateY(-Math.PI / 2);
  const headMesh = new THREE.Mesh(headGeo, headMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Hair cap swept cleanly ABOVE the brow line so eyes & eyebrows are 100% open and expressive!
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.120, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.43),
    hairMat
  );
  hairCap.scale.set(0.91, 1.07, 0.98);
  hairCap.position.set(0, 0.024, -0.012);
  hairCap.rotation.x = -0.38;
  headGroup.add(hairCap);

  // Sculpted back crown shell covering rear skull neatly
  const hairRear = new THREE.Mesh(
    new THREE.SphereGeometry(0.120, 22, 16, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.25, Math.PI * 0.55),
    hairMat
  );
  hairRear.scale.set(0.91, 1.06, 0.98);
  hairRear.rotation.y = Math.PI;
  headGroup.add(hairRear);

  // Back long falling hair drape
  const backHair = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.112, hairStyle === 'noblewoman' ? 0.56 : 0.34, 16),
    hairMat
  );
  backHair.scale.set(1, 1, 0.48);
  backHair.position.set(0, hairStyle === 'noblewoman' ? -0.22 : -0.14, -0.075);
  headGroup.add(backHair);

  // Side framing temple hair locks tucked neatly beside cheekbones
  [-1, 1].forEach((s) => {
    const lock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.008, hairStyle === 'noblewoman' ? 0.24 : 0.15, 8),
      hairMat
    );
    lock.position.set(s * 0.095, -0.055, 0.024);
    headGroup.add(lock);
  });

  // Character-specific crown / bun / beard
  if (hairStyle === 'topknot' || hairStyle === 'scholar') {
    const bun = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.075, 16), hairMat);
    bun.position.set(0, 0.145, -0.01);
    headGroup.add(bun);
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.046, 0.05, 16),
      hairStyle === 'topknot' ? goldMat : innerMat
    );
    crown.position.set(0, 0.145, -0.01);
    headGroup.add(crown);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 8), goldMat);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(0, 0.15, -0.01);
    headGroup.add(pin);
  } else if (hairStyle === 'patriarch') {
    const bun = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 0.08, 16), hairMat);
    bun.position.set(0, 0.148, -0.01);
    headGroup.add(bun);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.06, 16), goldMat);
    crown.position.set(0, 0.152, -0.01);
    headGroup.add(crown);
    // Flowing silver patriarch beard & mustache
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.28, 14), hairMat);
    beard.rotation.x = Math.PI;
    beard.scale.set(1.0, 1.0, 0.45);
    beard.position.set(0, -0.185, 0.078);
    headGroup.add(beard);
    [-1, 1].forEach((s) => {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.045, 4, 8), hairMat);
      m.position.set(s * 0.034, -0.042, 0.095);
      m.rotation.z = s * 1.15;
      headGroup.add(m);
    });
  } else if (hairStyle === 'official') {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, 0.085, 18), bootMat);
    cap.position.set(0, 0.135, -0.005);
    headGroup.add(cap);
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), goldMat);
    gem.position.set(0, 0.14, 0.078);
    headGroup.add(gem);
    const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.11, 10), hairMat);
    goatee.rotation.x = Math.PI;
    goatee.position.set(0, -0.13, 0.085);
    headGroup.add(goatee);
  } else if (hairStyle === 'noblewoman') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.064, 18, 16), hairMat);
    bun.position.set(0, 0.135, -0.025);
    headGroup.add(bun);
    const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.009, 10, 24, Math.PI), goldMat);
    tiara.position.set(0, 0.11, 0.028);
    tiara.rotation.x = -0.35;
    headGroup.add(tiara);
    // Dangling pearl hairpins (步摇)
    const pearlMat = new THREE.MeshStandardMaterial({
      color: '#fff6ea',
      emissive: '#382a1c',
      roughness: 0.2,
      metalness: 0.3,
    });
    [-1, 1].forEach((s) => {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.13, 8), goldMat);
      pin.position.set(s * 0.065, 0.135, -0.01);
      pin.rotation.z = s * -0.55;
      headGroup.add(pin);
      const tassel = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 10), pearlMat);
      tassel.position.set(s * 0.105, 0.075, 0.008);
      headGroup.add(tassel);
    });
  }

  // --- ARTICULATED WIDE-SLEEVE ARMS (Tucked seamlessly under Silk Shoulder Mantle — ZERO ball joints or flat discs!) ---
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.175 * widthMul, 1.36, 0);

    const sleevePts = [
      new THREE.Vector2(0.052, 0.02),
      new THREE.Vector2(0.068, -0.14),
      new THREE.Vector2(0.092, -0.35),
      new THREE.Vector2(0.108, -0.49),
      new THREE.Vector2(0.095, -0.51),
    ];
    const sleeveGeo = new THREE.LatheGeometry(sleevePts, 20);
    const sleeve = new THREE.Mesh(sleeveGeo, robeMat);
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), skinMat);
    hand.scale.set(0.82, 1.18, 0.62);
    hand.position.set(0, -0.535, 0.02);
    shoulder.add(hand);

    bodyGroup.add(shoulder);
    return shoulder;
  }

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // --- ARTICULATED LEGS & EMBROIDERED BOOTS (Key for Act 1 Boot Stomp!) ---
  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.10, 0.56, 0);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.48, 12), bootMat);
    shin.position.set(0, -0.24, 0);
    hip.add(shin);

    const foot = new THREE.Group();
    foot.position.set(0, -0.49, 0.05);
    const bootBody = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.08, 0.24), bootMat);
    bootBody.castShadow = true;
    foot.add(bootBody);
    const goldSole = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.022, 0.245), innerMat);
    goldSole.position.set(0, -0.04, 0);
    foot.add(goldSole);
    const toeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.025, 0.06), goldMat);
    toeTrim.position.set(0, 0.01, 0.095);
    foot.add(toeTrim);
    hip.add(foot);
    bodyGroup.add(hip);
    return hip;
  }

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // --- OPTIONAL HELD PROPS ---
  if (holdProp === 'fan') {
    const fan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.02, 0.01, 14, 1, false, -0.7, 1.4),
      new THREE.MeshStandardMaterial({ color: '#e8dcc2', roughness: 0.7 })
    );
    fan.rotation.x = Math.PI / 2;
    fan.position.set(0, -0.58, 0.11);
    rightArm.add(fan);
  } else if (holdProp === 'silverPurse') {
    const purse = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 14, 12),
      new THREE.MeshStandardMaterial({
        color: '#c99b3c',
        emissive: '#4d320a',
        emissiveIntensity: 0.55,
        roughness: 0.35,
        metalness: 0.5,
      })
    );
    purse.scale.set(0.9, 1.15, 0.85);
    purse.position.set(0, -0.57, 0.08);
    rightArm.add(purse);
  } else if (holdProp === 'giftBox') {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.14, 0.19),
      new THREE.MeshStandardMaterial({
        color: '#7a1914',
        emissive: '#2c0704',
        roughness: 0.35,
        metalness: 0.2,
      })
    );
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.20), goldMat);
    box.add(clasp);
    box.position.set(0, -0.56, 0.14);
    rightArm.add(box);
  } else if (holdProp === 'burningLedger') {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.28, 0.024),
      new THREE.MeshStandardMaterial({
        map: createLedgerTexture(),
        emissive: '#ff5214',
        emissiveIntensity: 0.45,
        roughness: 0.8,
      })
    );
    led.position.set(0, -0.56, 0.12);
    led.rotation.x = 0.5;
    rightArm.add(led);
  } else if (holdProp === 'letterJade') {
    const letter = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.20, 0.012),
      new THREE.MeshStandardMaterial({
        color: '#efe3c6',
        emissive: '#4a3514',
        emissiveIntensity: 0.45,
        roughness: 0.7,
      })
    );
    const seal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.016, 14),
      new THREE.MeshStandardMaterial({ color: '#b91c1c', emissive: '#660a0a', roughness: 0.3 })
    );
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, 0, 0.008);
    letter.add(seal);
    letter.position.set(0, -0.56, 0.12);
    rightArm.add(letter);

    const jade = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.012, 10, 20),
      new THREE.MeshStandardMaterial({
        color: '#86efac',
        emissive: '#10b981',
        emissiveIntensity: 0.9,
        roughness: 0.18,
      })
    );
    jade.position.set(0, -0.56, 0.11);
    leftArm.add(jade);
  }

  root.scale.setScalar(scaleH);

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
  };
}

/**
 * Builds the ultra-detailed First-Person Hands, Sleeves & Foreground Props Rig
 * mounted directly in First-Person POV camera space!
 */
export function createFirstPersonRig() {
  const rig = new THREE.Group();
  rig.name = 'FirstPersonRig';

  const handTex = createBruisedHandTexture();
  const handMat = new THREE.MeshStandardMaterial({
    map: handTex,
    roughness: 0.52,
    metalness: 0.03,
  });
  const sleeveTex = createSilkTexture('#3b4656', '#8d9cb0', 'cloud');
  const sleeveMat = new THREE.MeshStandardMaterial({
    map: sleeveTex,
    roughness: 0.68,
    metalness: 0.04,
  });
  const cuffMat = new THREE.MeshStandardMaterial({ color: '#c8c4bc', roughness: 0.75 });

  function makeHand(side) {
    const group = new THREE.Group();

    // Draped forearm sleeve extending toward bottom edge
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.088, 0.42, 16), sleeveMat);
    sleeve.rotation.x = Math.PI * 0.48;
    sleeve.position.set(0, -0.02, 0.25);
    group.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.035, 16), cuffMat);
    cuff.rotation.x = Math.PI * 0.48;
    cuff.position.set(0, -0.005, 0.048);
    group.add(cuff);

    // Sculpted palm
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.026, 0.095), handMat);
    palm.position.set(0, 0, -0.02);
    group.add(palm);

    // 4 articulated fingers + thumb
    const fingers = [];
    for (let i = 0; i < 4; i++) {
      const fPivot = new THREE.Group();
      const fx = (-0.031 + i * 0.021) * (side < 0 ? 1 : -1);
      fPivot.position.set(fx, 0, -0.065);
      const len = i === 1 ? 0.072 : i === 2 ? 0.066 : i === 0 ? 0.060 : 0.050;
      const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0082, len * 0.52, 5, 8), handMat);
      seg1.rotation.x = Math.PI / 2;
      seg1.position.set(0, 0, -len * 0.34);
      fPivot.add(seg1);

      const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0072, len * 0.44, 5, 8), handMat);
      seg2.rotation.x = Math.PI / 2 + 0.16;
      seg2.position.set(0, -0.006, -len * 0.78);
      fPivot.add(seg2);

      group.add(fPivot);
      fingers.push(fPivot);
    }

    const thumbPivot = new THREE.Group();
    thumbPivot.position.set(side < 0 ? 0.045 : -0.045, -0.004, -0.015);
    thumbPivot.rotation.y = side < 0 ? -0.58 : 0.58;
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0092, 0.042, 5, 8), handMat);
    thumb.rotation.x = Math.PI / 2;
    thumb.position.set(0, 0, -0.025);
    thumbPivot.add(thumb);
    group.add(thumbPivot);

    return { group, fingers, thumbPivot };
  }

  const leftHand = makeHand(-1);
  const rightHand = makeHand(1);
  rig.add(leftHand.group);
  rig.add(rightHand.group);

  // Foreground 3D Curved Deed Parchment (`城南皮蛋摊地契`) held in both hands!
  const deedTex = createDeedParchmentTexture();
  const deedGeo = new THREE.PlaneGeometry(0.30, 0.40, 12, 16);
  const dp = deedGeo.attributes.position;
  for (let i = 0; i < dp.count; i++) {
    const x = dp.getX(i);
    const y = dp.getY(i);
    dp.setZ(i, Math.cos(x * 7.5) * 0.012 + Math.sin(y * 8) * 0.005);
  }
  deedGeo.computeVertexNormals();
  const deedMesh = new THREE.Mesh(
    deedGeo,
    new THREE.MeshStandardMaterial({
      map: deedTex,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  deedMesh.visible = false;
  rig.add(deedMesh);

  // Foreground 3D Evidence Bundle (True Ledger + Wax-Sealed Letter + Jade) for Table-Flip Ending
  const evidenceGroup = new THREE.Group();
  const evLedger = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.24, 0.016),
    new THREE.MeshStandardMaterial({
      map: createLedgerTexture(),
      emissive: '#ff6a1a',
      emissiveIntensity: 0.35,
      roughness: 0.65,
    })
  );
  evidenceGroup.add(evLedger);
  const evJade = new THREE.Mesh(
    new THREE.TorusGeometry(0.036, 0.011, 10, 22),
    new THREE.MeshStandardMaterial({
      color: '#6ee7b7',
      emissive: '#10b981',
      emissiveIntensity: 1.1,
      roughness: 0.15,
    })
  );
  evJade.position.set(0.095, 0.06, 0.018);
  evidenceGroup.add(evJade);
  evidenceGroup.visible = false;
  rig.add(evidenceGroup);

  // Local warm rim light so first-person hands & calligraphy deed ALWAYS stay crisp and readable!
  const handKeyLight = new THREE.PointLight('#ffcb8b', 1.15, 2.2);
  handKeyLight.position.set(0.18, 0.14, 0.02);
  rig.add(handKeyLight);

  return {
    rig,
    leftHand,
    rightHand,
    deedMesh,
    evidenceGroup,
    handKeyLight,
  };
}
