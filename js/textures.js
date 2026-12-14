import * as THREE from '../vendor/three.module.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

function finalizeTex(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random for zero flicker across renders
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Wet Jiangnan courtyard flagstones: color + roughness (mirror puddles!) + bump */
export function createFlagstoneTextures() {
  const size = 1024;
  const { c: cMap, ctx: gMap } = makeCanvas(size, size);
  const { c: cRough, ctx: gRough } = makeCanvas(size, size);
  const { c: cBump, ctx: gBump } = makeCanvas(size, size);
  const rand = mulberry32(1024);

  gMap.fillStyle = '#0d1117';
  gMap.fillRect(0, 0, size, size);
  gRough.fillStyle = '#383838';
  gRough.fillRect(0, 0, size, size);
  gBump.fillStyle = '#181818';
  gBump.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const rowH = size / rows;
  const colW = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const pad = 6;
      const shade = 22 + Math.floor(rand() * 20);
      const blueTint = 6 + Math.floor(rand() * 10);
      gMap.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + blueTint})`;
      gMap.fillRect(x + pad, y + pad, colW - pad * 2, rowH - pad * 2);

      // Subtle mottled mineral grain inside each slate slab
      for (let i = 0; i < 42; i++) {
        const gx = x + pad + rand() * (colW - pad * 2);
        const gy = y + pad + rand() * (rowH - pad * 2);
        const rad = 6 + rand() * 26;
        const delta = rand() > 0.5 ? 10 : -8;
        gMap.fillStyle = `rgba(${shade + delta}, ${shade + delta + 4}, ${shade + delta + blueTint}, 0.25)`;
        gMap.beginPath();
        gMap.arc(gx, gy, rad, 0, Math.PI * 2);
        gMap.fill();
      }

      // Bump: raised stone slabs, recessed mortar
      gBump.fillStyle = `rgb(${155 + Math.floor(rand() * 45)}, ${155 + Math.floor(rand() * 45)}, ${155 + Math.floor(rand() * 45)})`;
      gBump.fillRect(x + pad, y + pad, colW - pad * 2, rowH - pad * 2);

      // Wet slate roughness variation (lower = shinier reflection)
      const rv = 35 + Math.floor(rand() * 65);
      gRough.fillStyle = `rgb(${rv},${rv},${rv})`;
      gRough.fillRect(x + pad, y + pad, colW - pad * 2, rowH - pad * 2);
    }
  }

  // Large mirror-slick rain puddles across stones
  for (let p = 0; p < 7; p++) {
    const px = rand() * size;
    const py = rand() * size;
    const pr = 90 + rand() * 160;
    const grad = gRough.createRadialGradient(px, py, 8, px, py, pr);
    grad.addColorStop(0, 'rgba(8,8,8,0.95)');
    grad.addColorStop(0.65, 'rgba(18,18,18,0.85)');
    grad.addColorStop(1, 'rgba(90,90,90,0)');
    gRough.fillStyle = grad;
    gRough.beginPath();
    gRough.ellipse(px, py, pr * 1.2, pr * 0.8, rand() * Math.PI, 0, Math.PI * 2);
    gRough.fill();

    // Puddles darken stone color slightly
    const dGrad = gMap.createRadialGradient(px, py, 8, px, py, pr);
    dGrad.addColorStop(0, 'rgba(5,9,15,0.45)');
    dGrad.addColorStop(1, 'rgba(5,9,15,0)');
    gMap.fillStyle = dGrad;
    gMap.beginPath();
    gMap.ellipse(px, py, pr * 1.2, pr * 0.8, rand() * Math.PI, 0, Math.PI * 2);
    gMap.fill();
  }

  return {
    map: finalizeTex(cMap, { repeatX: 5, repeatY: 6, srgb: true }),
    roughnessMap: finalizeTex(cRough, { repeatX: 5, repeatY: 6, srgb: false }),
    bumpMap: finalizeTex(cBump, { repeatX: 5, repeatY: 6, srgb: false }),
  };
}

/** Crimson lacquered Chinese mansion doors with bronze studs */
export function createCrimsonDoorTexture() {
  const { c, ctx } = makeCanvas(512, 1024);
  const rand = mulberry32(2048);

  const bg = ctx.createLinearGradient(0, 0, 512, 1024);
  bg.addColorStop(0, '#4a1414');
  bg.addColorStop(0.5, '#5c1919');
  bg.addColorStop(1, '#360d0d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  // Fine vertical timber grain
  for (let i = 0; i < 240; i++) {
    const x = rand() * 512;
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(20,4,4,0.22)' : 'rgba(130,45,35,0.12)';
    ctx.lineWidth = 1 + rand() * 2.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (rand() - 0.5) * 8, 1024);
    ctx.stroke();
  }

  // Plank seams & ornate frame
  ctx.strokeStyle = '#240808';
  ctx.lineWidth = 6;
  for (let x = 128; x < 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1024);
    ctx.stroke();
  }
  ctx.strokeStyle = '#9e7438';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 464, 976);
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, 428, 940);

  // 5x7 Brass Mansion Door Studs (门钉)
  for (let r = 0; r < 6; r++) {
    for (let col = 0; col < 5; col++) {
      const sx = 92 + col * 82;
      const sy = 120 + r * 92;
      const g = ctx.createRadialGradient(sx - 5, sy - 6, 2, sx, sy, 18);
      g.addColorStop(0, '#f3d48c');
      g.addColorStop(0.55, '#a87d32');
      g.addColorStop(1, '#3b240b');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Lower threshold kickplate dark wear
  const kick = ctx.createLinearGradient(0, 820, 0, 1024);
  kick.addColorStop(0, 'rgba(12,6,6,0)');
  kick.addColorStop(1, 'rgba(8,4,4,0.72)');
  ctx.fillStyle = kick;
  ctx.fillRect(0, 820, 512, 204);

  return finalizeTex(c, { srgb: true });
}

/** Gilded black-lacquer mansion plaque (苏府 / 苏氏大堂 / 赵府) */
export function createPlaqueTexture(title) {
  const { c, ctx } = makeCanvas(1024, 384);
  ctx.fillStyle = '#0e0c0b';
  ctx.fillRect(0, 0, 1024, 384);

  // Subtle lacquer sheen
  const g = ctx.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, '#1e1916');
  g.addColorStop(0.5, '#0c0a09');
  g.addColorStop(1, '#181310');
  ctx.fillStyle = g;
  ctx.fillRect(24, 24, 976, 336);

  // Gold carved double border
  ctx.strokeStyle = '#d4a64a';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 988, 348);
  ctx.strokeStyle = '#8b6520';
  ctx.lineWidth = 4;
  ctx.strokeRect(38, 38, 948, 308);

  // Corner cloud flourishes
  ctx.fillStyle = '#c9993c';
  [[52, 52], [972, 52], [52, 332], [972, 332]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  // Gold-leaf Chinese serif calligraphy
  const tg = ctx.createLinearGradient(0, 70, 0, 310);
  tg.addColorStop(0, '#fff2c2');
  tg.addColorStop(0.45, '#e2b14f');
  tg.addColorStop(1, '#9b6d1e');
  ctx.fillStyle = tg;
  ctx.shadowColor = 'rgba(235, 178, 65, 0.45)';
  ctx.shadowBlur = 18;
  ctx.font = title.length <= 2
    ? 'bold 210px "STKaiti", "KaiTi", "FangSong", "Noto Serif SC", serif'
    : 'bold 148px "STKaiti", "KaiTi", "FangSong", "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.split('').join(' '), 512, 200);

  return finalizeTex(c, { srgb: true });
}

/** Authentic aged parchment deed (城南皮蛋摊地契) inspired directly by reference ad */
export function createDeedParchmentTexture() {
  const { c, ctx } = makeCanvas(768, 1024);
  const rand = mulberry32(4096);

  // Warm aged rice-paper gradient
  const bg = ctx.createLinearGradient(0, 0, 768, 1024);
  bg.addColorStop(0, '#dfd0ad');
  bg.addColorStop(0.45, '#d5c195');
  bg.addColorStop(1, '#baa274');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 1024);

  // Paper fibers, stains, and rainwater spots
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(92,68,36,0.06)' : 'rgba(255,245,220,0.08)';
    ctx.beginPath();
    ctx.arc(rand() * 768, rand() * 1024, 4 + rand() * 32, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fold creases
  ctx.strokeStyle = 'rgba(72,48,22,0.22)';
  ctx.lineWidth = 3;
  [256, 512, 768].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(768, y);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(384, 0);
  ctx.lineTo(384, 1024);
  ctx.stroke();

  // Traditional ink border
  ctx.strokeStyle = '#3a2818';
  ctx.lineWidth = 5;
  ctx.strokeRect(42, 42, 684, 940);
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, 660, 916);

  // Bold title header
  ctx.fillStyle = '#1f150e';
  ctx.font = 'bold 68px "STKaiti", "KaiTi", "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('城南皮蛋摊地契', 384, 152);

  ctx.strokeStyle = 'rgba(42,28,16,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(100, 192);
  ctx.lineTo(668, 192);
  ctx.stroke();

  // Traditional vertical calligraphy columns (right to left)
  const columns = [
    '立契人苏镇远今将江宁府城南',
    '菜市口东侧皮蛋小摊一处地基',
    '丈量三尺六寸全数划归原姑爷',
    '宁渊名下自此与苏氏布行再无',
    '半毫瓜葛昔日亏空悉数两清今',
    '后生死荣辱各安天命不得反悔',
    '恐口无凭特立此契存照为证。',
    '大晋戊辰年秋夜 · 苏府家主押',
  ];
  ctx.font = 'bold 34px "STKaiti", "KaiTi", "FangSong", serif';
  ctx.fillStyle = '#251911';
  columns.forEach((col, ci) => {
    const x = 640 - ci * 74;
    for (let ri = 0; ri < col.length; ri++) {
      ctx.fillText(col[ri], x, 250 + ri * 47);
    }
  });

  // Crimson cinnabar official seal (朱红官印)
  ctx.save();
  ctx.translate(185, 805);
  ctx.rotate(-0.07);
  ctx.strokeStyle = 'rgba(178, 30, 24, 0.88)';
  ctx.lineWidth = 6;
  ctx.strokeRect(-54, -54, 108, 108);
  ctx.fillStyle = 'rgba(178, 30, 24, 0.82)';
  ctx.font = 'bold 42px "STKaiti", "KaiTi", serif';
  ctx.fillText('苏氏', 0, -10);
  ctx.fillText('印信', 0, 36);
  ctx.restore();

  // Smudged rain dirt corner
  const smudge = ctx.createRadialGradient(700, 950, 20, 700, 950, 210);
  smudge.addColorStop(0, 'rgba(35,28,22,0.52)');
  smudge.addColorStop(1, 'rgba(35,28,22,0)');
  ctx.fillStyle = smudge;
  ctx.fillRect(450, 700, 318, 324);

  return finalizeTex(c, { srgb: true });
}

/** Secret burning accounting ledger (苏氏布行真账) for Act 2 bystander view */
export function createLedgerTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#d9c598';
  ctx.fillRect(0, 0, 512, 512);

  // Scorched burning bottom-right edge
  const burn = ctx.createRadialGradient(440, 440, 30, 440, 440, 280);
  burn.addColorStop(0, '#120806');
  burn.addColorStop(0.45, '#3b1507');
  burn.addColorStop(0.62, '#ff6d1f');
  burn.addColorStop(0.74, 'rgba(180,60,12,0.35)');
  burn.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = burn;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#332012';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, 460, 460);
  ctx.fillStyle = '#1c120b';
  ctx.font = 'bold 48px "STKaiti", "KaiTi", serif';
  ctx.textAlign = 'center';
  ctx.fillText('苏氏布行真账', 256, 104);
  ctx.font = 'bold 34px "STKaiti", "KaiTi", serif';
  ctx.fillStyle = '#991b1b';
  ctx.fillText('大房私挪银三万两', 256, 195);
  ctx.fillStyle = '#24170e';
  ctx.fillText('实与姑爷宁渊无涉', 256, 265);
  ctx.fillText('大房密押 · 绝密', 256, 335);

  return finalizeTex(c, { srgb: true });
}

/** Silk brocade Hanfu texture (optional baked cross-collar lapel so zero Z-fighting!) */
export function createSilkTexture(baseHex, accentHex, pattern = 'cloud', collarHex = null) {
  const { c, ctx } = makeCanvas(512, 512);
  const rand = mulberry32(baseHex.length * 1337 + pattern.length * 97);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven silk sheen bands
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.038)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(0, y, 512, 2);
  }
  for (let x = 0; x < 512; x += 6) {
    ctx.fillStyle = 'rgba(255,255,255,0.02)';
    ctx.fillRect(x, 0, 1, 512);
  }

  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.30;
  ctx.lineWidth = 2.4;
  if (pattern === 'cloud') {
    for (let i = 0; i < 20; i++) {
      const cx = rand() * 512;
      const cy = rand() * 512;
      const r = 18 + rand() * 24;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
      ctx.arc(cx + r * 0.9, cy, r * 0.72, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
  } else if (pattern === 'gold-trim') {
    for (let y = 32; y < 512; y += 96) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
      for (let x = 16; x < 512; x += 48) {
        ctx.strokeRect(x, y + 10, 22, 22);
      }
    }
  } else if (pattern === 'floral') {
    for (let i = 0; i < 26; i++) {
      const cx = rand() * 512;
      const cy = rand() * 512;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, 7, 4, a, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
  ctx.globalAlpha = 1;

  // Painted authentic Hanfu cross-collar (交领右衽) centered at u=0.5 (front +Z after -PI/2 lathe rotate)
  if (collarHex) {
    ctx.save();
    // Inner white/crimson under-collar V
    ctx.fillStyle = collarHex;
    ctx.beginPath();
    ctx.moveTo(212, 0);
    ctx.lineTo(300, 0);
    ctx.lineTo(256, 215);
    ctx.closePath();
    ctx.fill();

    // Embroidered outer lapel border straps crossing right-over-left
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(206, 0);
    ctx.lineTo(276, 265);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(306, 0);
    ctx.lineTo(234, 240);
    ctx.stroke();

    // Fine gold inner trim line
    ctx.strokeStyle = 'rgba(255, 232, 175, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(216, 0);
    ctx.lineTo(280, 250);
    ctx.moveTo(296, 0);
    ctx.lineTo(238, 228);
    ctx.stroke();
    ctx.restore();
  }

  // Hem water-dampened gradient at bottom
  const damp = ctx.createLinearGradient(0, 360, 0, 512);
  damp.addColorStop(0, 'rgba(0,0,0,0)');
  damp.addColorStop(1, 'rgba(4,6,12,0.52)');
  ctx.fillStyle = damp;
  ctx.fillRect(0, 360, 512, 152);

  return finalizeTex(c, { srgb: true });
}

/** Palace paper lantern texture */
export function createLanternTexture(char = '苏') {
  const { c, ctx } = makeCanvas(512, 512);
  const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 280);
  g.addColorStop(0, '#ffae42');
  g.addColorStop(0.45, '#d9381e');
  g.addColorStop(1, '#6e1008');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Bamboo ribs
  ctx.strokeStyle = 'rgba(65,10,5,0.45)';
  ctx.lineWidth = 4;
  for (let x = 32; x < 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  // Bold calligraphic emblem on two sides
  ctx.fillStyle = '#240705';
  ctx.font = 'bold 170px "STKaiti", "KaiTi", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char, 128, 256);
  ctx.fillText(char, 384, 256);

  return finalizeTex(c, { srgb: true });
}

/**
 * Stylized Guofeng Ink-Porcelain Chiaroscuro Face Shader Map (ZERO cartoon uncanny-valley eyes!).
 * Uses soft cinema brow-socket shadows, warm lantern cheek glow, subtle nose-bridge light,
 * and refined lip/tear accents — timeless art-house 3D cinema look from every angle.
 */
export function createFaceTexture(profile) {
  const { c, ctx } = makeCanvas(512, 512);
  const {
    skin = '#d8b79d',
    shadow = '#6f4e3d',
    mood = 'stern',
    lipColor = '#8f3439',
    tears = false,
  } = profile;

  // Ultra-smooth warm ivory-amber porcelain shading (no hard borders anywhere!)
  const bg = ctx.createRadialGradient(256, 248, 12, 256, 256, 220);
  bg.addColorStop(0, skin);
  bg.addColorStop(0.55, skin);
  bg.addColorStop(1, shadow);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Soft painterly brow-bone & eye-socket chiaroscuro hollows (moody backlit film look)
  const drawSocket = (cx) => {
    const g = ctx.createRadialGradient(cx, 238, 2, cx, 238, 20);
    g.addColorStop(0, 'rgba(26, 15, 14, 0.62)');
    g.addColorStop(0.55, 'rgba(38, 22, 18, 0.30)');
    g.addColorStop(1, 'rgba(38, 22, 18, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, 238, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawSocket(236);
  drawSocket(276);

  // Subtle calligraphic ink-brush brow strokes (refined, graceful, never cartoony)
  ctx.strokeStyle = 'rgba(28, 18, 16, 0.58)';
  ctx.lineWidth = mood === 'melancholy' ? 2.6 : 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(224, 224);
  ctx.quadraticCurveTo(236, mood === 'stern' ? 218 : 220, 247, mood === 'stern' ? 225 : 223);
  ctx.moveTo(288, 224);
  ctx.quadraticCurveTo(276, mood === 'stern' ? 218 : 220, 265, mood === 'stern' ? 225 : 223);
  ctx.stroke();

  // Delicate luminous nose-bridge & under-nose soft shadow
  const ng = ctx.createLinearGradient(252, 236, 260, 294);
  ng.addColorStop(0, 'rgba(255, 246, 235, 0.32)');
  ng.addColorStop(1, 'rgba(255, 246, 235, 0)');
  ctx.fillStyle = ng;
  ctx.fillRect(253.5, 236, 4.5, 56);
  ctx.fillStyle = 'rgba(62, 36, 26, 0.22)';
  ctx.beginPath();
  ctx.ellipse(256, 295, 7, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle tear shimmer for Wife behind the mansion gate
  if (tears) {
    const tg = ctx.createLinearGradient(0, 246, 0, 304);
    tg.addColorStop(0, 'rgba(220, 242, 255, 0.90)');
    tg.addColorStop(1, 'rgba(200, 230, 255, 0)');
    ctx.strokeStyle = tg;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(237, 246);
    ctx.lineTo(235, 302);
    ctx.stroke();
  }

  // Soft sculptural lip stroke (cinnabar blossom for noblewoman, understated shadow for men)
  if (mood === 'melancholy') {
    ctx.fillStyle = lipColor;
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.moveTo(246, 330);
    ctx.quadraticCurveTo(256, 325, 266, 330);
    ctx.quadraticCurveTo(256, 339, 246, 330);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else {
    ctx.strokeStyle = 'rgba(72, 36, 30, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(246, 330);
    ctx.quadraticCurveTo(256, mood === 'smug' ? 327 : 332, 267, mood === 'smug' ? 324 : 330);
    ctx.stroke();
  }

  return finalizeTex(c, { srgb: true });
}

/** Hand skin texture with realistic rain sheen + red/purple bruise on knuckles */
export function createBruisedHandTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  const g = ctx.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, '#dbb59a');
  g.addColorStop(0.6, '#c79b7e');
  g.addColorStop(1, '#9f755d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Bruise & scrape marks on back of hand (from being stomped in Act 1!)
  const b1 = ctx.createRadialGradient(260, 260, 12, 260, 260, 110);
  b1.addColorStop(0, 'rgba(110, 22, 30, 0.72)');
  b1.addColorStop(0.5, 'rgba(85, 34, 52, 0.42)');
  b1.addColorStop(1, 'rgba(85, 34, 52, 0)');
  ctx.fillStyle = b1;
  ctx.fillRect(100, 100, 320, 320);

  // Thin mud & blood scrape streaks
  ctx.strokeStyle = 'rgba(128, 18, 22, 0.58)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(210 + i * 16, 220 + (i % 2) * 14);
    ctx.lineTo(235 + i * 15, 285 + (i % 3) * 10);
    ctx.stroke();
  }

  return finalizeTex(c, { srgb: true });
}
