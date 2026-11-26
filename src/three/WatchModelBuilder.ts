import * as THREE from 'three';

export type BandVariant = 'woven' | 'steel';

export interface WatchRig {
  root: THREE.Group;
  groups: {
    strap: THREE.Group;
    caseShell: THREE.Group;
    bridges: THREE.Group;
    gears: THREE.Group;
    balanceCage: THREE.Group;
    dialRing: THREE.Group;
    hands: THREE.Group;
    bezel: THREE.Group;
    crystal: THREE.Group;
  };
  animated: {
    gears: Array<{ mesh: THREE.Object3D; speed: number }>;
    balanceWheel: THREE.Object3D;
    escapementWheel: THREE.Object3D;
    secondHand: THREE.Object3D;
    minuteHand: THREE.Object3D;
    hourHand: THREE.Object3D;
    rotor: THREE.Object3D;
  };
  meshCount: number;
  materials: {
    crystal: THREE.MeshPhysicalMaterial;
  };
  setBandVariant: (variant: BandVariant) => void;
  dispose: () => void;
}

let activeTextureBucket: THREE.Texture[] | null = null;
function trackTextures(...textures: THREE.Texture[]) {
  if (activeTextureBucket) {
    activeTextureBucket.push(...textures);
  }
}

function createBrushedSteelTextures(maxAnisotropy: number) {
  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#585858';
  rCtx.fillRect(0, 0, size, size);

  // Fine linear satin-brushed steel grain along bracelet length (vertical Y)
  for (let x = 0; x < size; x++) {
    const streak = ((x * 73 + (x % 5) * 19) % 44) - 22;
    const bVal = THREE.MathUtils.clamp(128 + streak, 80, 176);
    const rVal = THREE.MathUtils.clamp(92 + streak, 56, 132);
    bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.fillRect(x, 0, 1, size);
    rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    rCtx.fillRect(x, 0, 1, size);
  }

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(2, 2);
  bumpTex.anisotropy = maxAnisotropy;

  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.repeat.set(2, 2);
  roughTex.anisotropy = maxAnisotropy;

  trackTextures(bumpTex, roughTex);
  return { bumpTex, roughTex };
}

function createPerlageTextures(maxAnisotropy: number) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  cCtx.fillStyle = '#15171b';
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#888888';
  rCtx.fillRect(0, 0, size, size);

  const step = 36;
  for (let y = -step; y < size + step; y += step * 0.72) {
    for (let x = -step; x < size + step; x += step * 0.85) {
      const offsetX = Math.round(y / step) % 2 === 0 ? step * 0.42 : 0;
      const cx = x + offsetX;
      const cy = y;
      for (let r = 22; r >= 4; r -= 5) {
        cCtx.strokeStyle =
          r % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.22)';
        cCtx.lineWidth = 1.4;
        cCtx.beginPath();
        cCtx.arc(cx, cy, r, 0, Math.PI * 2);
        cCtx.stroke();

        rCtx.strokeStyle =
          r % 2 === 0 ? 'rgba(220,220,220,0.28)' : 'rgba(70,70,70,0.35)';
        rCtx.lineWidth = 1.6;
        rCtx.beginPath();
        rCtx.arc(cx, cy, r, 0, Math.PI * 2);
        rCtx.stroke();
      }
    }
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.anisotropy = maxAnisotropy;

  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.anisotropy = maxAnisotropy;

  trackTextures(colorTex, roughTex);
  return { colorTex, roughTex };
}

function drawCurvedArcText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  radius: number,
  centerAngle: number,
  letterSpacingRad: number,
  bottomSide = false
) {
  const chars = text.split('');
  const totalAngle = (chars.length - 1) * letterSpacingRad;
  for (let i = 0; i < chars.length; i++) {
    const offset = -totalAngle / 2 + i * letterSpacingRad;
    const angle = bottomSide ? centerAngle - offset : centerAngle + offset;
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.rotate(bottomSide ? angle - Math.PI / 2 : angle + Math.PI / 2);
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
  }
}

function createChapterRingTexture(maxAnisotropy: number) {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#0e0f12';
  ctx.fillRect(0, 0, size, size);

  // Subtle metallic bevel rings along rehaut edges
  ctx.strokeStyle = 'rgba(227, 170, 126, 0.35)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 496, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(244, 241, 234, 0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 412, 0, Math.PI * 2);
  ctx.stroke();

  // 60 outer minute ticks + 60 fine inner railway dots
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 5 === 0;
    const rOuter = 490;
    const rInner = isMajor ? 454 : 470;

    ctx.strokeStyle = isMajor ? '#f5f2eb' : 'rgba(245, 242, 235, 0.68)';
    ctx.lineWidth = isMajor ? 4.2 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner);
    ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter);
    ctx.stroke();

    // Fine quarter-second micro ticks on outer track
    for (let sub = 1; sub <= 3; sub++) {
      const subAngle = ((i + sub * 0.25) / 60) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = 'rgba(245, 242, 235, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(subAngle) * 480, cy + Math.sin(subAngle) * 480);
      ctx.lineTo(cx + Math.cos(subAngle) * 490, cy + Math.sin(subAngle) * 490);
      ctx.stroke();
    }

    // Inner railway dots
    ctx.fillStyle = isMajor ? '#e3aa7e' : 'rgba(244, 241, 234, 0.72)';
    ctx.beginPath();
    ctx.arc(
      cx + Math.cos(angle) * 400,
      cy + Math.sin(angle) * 400,
      isMajor ? 3.2 : 2,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Major 5-minute numerals (skip 0/60 where CLOFA ZANCAN sits)
    if (isMajor && i !== 0) {
      const label = String(i).padStart(2, '0');
      const rText = 432;
      ctx.save();
      ctx.translate(cx + Math.cos(angle) * rText, cy + Math.sin(angle) * rText);
      const isLower = i > 15 && i < 45;
      ctx.rotate(isLower ? angle - Math.PI / 2 : angle + Math.PI / 2);
      ctx.fillStyle = '#f2ede4';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 0);
      ctx.restore();
    }
  }

  // Concept brand engraving at 12 o'clock and CONCEPT at 6 o'clock
  ctx.fillStyle = '#f4f1ea';
  ctx.font = '600 18px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawCurvedArcText(ctx, 'CLOFA ZANCAN', cx, cy, 434, -Math.PI / 2, 0.042, false);

  ctx.fillStyle = 'rgba(227, 170, 126, 0.9)';
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  drawCurvedArcText(ctx, 'CONCEPT', cx, cy, 405, Math.PI / 2, 0.038, true);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  trackTextures(tex);
  return tex;
}

function createSubdialTexture(kind: 'left' | 'right', maxAnisotropy: number) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#111216';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(227, 170, 126, 0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 242, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(227, 170, 126, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 176, 0, Math.PI * 2);
  ctx.stroke();

  const totalTicks = kind === 'left' ? 30 : 24;
  for (let i = 0; i < totalTicks; i++) {
    const angle = (i / totalTicks) * Math.PI * 2 - Math.PI / 2;
    const isMajor = kind === 'left' ? i % 5 === 0 : i % 2 === 0;
    const rOut = 236;
    const rIn = isMajor ? 206 : 220;

    ctx.strokeStyle = isMajor ? '#f4f1ea' : 'rgba(244, 241, 234, 0.6)';
    ctx.lineWidth = isMajor ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * rIn, cy + Math.sin(angle) * rIn);
    ctx.lineTo(cx + Math.cos(angle) * rOut, cy + Math.sin(angle) * rOut);
    ctx.stroke();
  }

  const labels =
    kind === 'left'
      ? [
          { idx: 0, text: '30' },
          { idx: 10, text: '10' },
          { idx: 20, text: '20' },
        ]
      : [
          { idx: 0, text: '12' },
          { idx: 6, text: '3' },
          { idx: 12, text: '6' },
          { idx: 18, text: '9' },
        ];

  ctx.fillStyle = '#f2ede4';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const item of labels) {
    const a = (item.idx / totalTicks) * Math.PI * 2 - Math.PI / 2;
    const r = 192;
    ctx.fillText(item.text, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  trackTextures(tex);
  return tex;
}

function createCasebackEngravingTexture(maxAnisotropy: number) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#c98e62';
  ctx.fillRect(0, 0, size, size);

  // Subtle circular brushed texture
  for (let r = 150; r < 254; r += 2) {
    ctx.strokeStyle =
      r % 4 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(60,30,10,0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#3c2516';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawCurvedArcText(ctx, 'CLOFA ZANCAN', cx, cy, 224, -Math.PI / 2, 0.068, false);
  drawCurvedArcText(ctx, 'OPENWORKED CONCEPT', cx, cy, 224, Math.PI / 2, 0.056, true);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  trackTextures(tex);
  return tex;
}

function createSpokedGearGeometry(
  teeth: number,
  outerRadius: number,
  rimInnerRadius: number,
  hubRadius: number,
  spokes: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const rootRadius = outerRadius * 0.875;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.16;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.64;
    const a4 = a0 + step * 0.8;

    const p0x = Math.cos(a0) * rootRadius;
    const p0y = Math.sin(a0) * rootRadius;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootRadius, Math.sin(a1) * rootRadius);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * rootRadius, Math.sin(a4) * rootRadius);
  }
  shape.closePath();

  if (rimInnerRadius > hubRadius + 0.015 && spokes >= 3) {
    const spokeGapAngle = (Math.PI * 2) / spokes;
    const armHalfAngle = Math.min(0.15, spokeGapAngle * 0.17);

    for (let s = 0; s < spokes; s++) {
      const startA = s * spokeGapAngle + armHalfAngle;
      const endA = (s + 1) * spokeGapAngle - armHalfAngle;
      if (endA <= startA + 0.05) continue;

      const hole = new THREE.Path();
      const segs = 12;
      hole.moveTo(Math.cos(startA) * hubRadius, Math.sin(startA) * hubRadius);
      for (let k = 0; k <= segs; k++) {
        const a = THREE.MathUtils.lerp(startA, endA, k / segs);
        hole.lineTo(Math.cos(a) * rimInnerRadius, Math.sin(a) * rimInnerRadius);
      }
      for (let k = segs; k >= 0; k--) {
        const a = THREE.MathUtils.lerp(startA, endA, k / segs);
        hole.lineTo(Math.cos(a) * hubRadius, Math.sin(a) * hubRadius);
      }
      hole.closePath();
      shape.holes.push(hole);
    }
  }

  const bore = new THREE.Path();
  bore.absarc(0, 0, hubRadius * 0.34, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.16,
    bevelSize: outerRadius * 0.012,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

function createCurvedRibGeometry(
  p0: [number, number],
  ctrl: [number, number],
  p1: [number, number],
  halfWidth: number,
  depth: number
): THREE.ExtrudeGeometry {
  const segs = 16;
  const leftPts: THREE.Vector2[] = [];
  const rightPts: THREE.Vector2[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const omt = 1 - t;
    const x = omt * omt * p0[0] + 2 * omt * t * ctrl[0] + t * t * p1[0];
    const y = omt * omt * p0[1] + 2 * omt * t * ctrl[1] + t * t * p1[1];

    const dx = 2 * omt * (ctrl[0] - p0[0]) + 2 * t * (p1[0] - ctrl[0]);
    const dy = 2 * omt * (ctrl[1] - p0[1]) + 2 * t * (p1[1] - ctrl[1]);
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    leftPts.push(new THREE.Vector2(x + nx * halfWidth, y + ny * halfWidth));
    rightPts.push(new THREE.Vector2(x - nx * halfWidth, y - ny * halfWidth));
  }

  const shape = new THREE.Shape();
  shape.moveTo(leftPts[0].x, leftPts[0].y);
  for (let i = 1; i < leftPts.length; i++) {
    shape.lineTo(leftPts[i].x, leftPts[i].y);
  }
  for (let i = rightPts.length - 1; i >= 0; i--) {
    shape.lineTo(rightPts[i].x, rightPts[i].y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.0055,
    bevelSize: 0.0045,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function createAnnulusExtrudeGeometry(
  innerR: number,
  outerR: number,
  depth: number,
  bevelSize = 0.0045
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 48,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function createLugGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.105, -0.01);
  shape.lineTo(0.092, -0.01);
  shape.quadraticCurveTo(0.112, 0.19, 0.055, 0.37);
  shape.lineTo(-0.072, 0.37);
  shape.quadraticCurveTo(-0.11, 0.18, -0.105, -0.01);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.145,
    bevelEnabled: true,
    bevelThickness: 0.026,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 20,
  });
  geo.center();
  return geo;
}

function createCrownGuardGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.04);
  shape.lineTo(0.13, -0.025);
  shape.quadraticCurveTo(0.165, 0.01, 0.125, 0.048);
  shape.lineTo(0, 0.055);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.center();
  return geo;
}

function createSkeletonPlateGeometry(): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  outer.absarc(0, 0, 0.565, 0, Math.PI * 2, false);

  const apertures: Array<{ x: number; y: number; r: number }> = [
    { x: 0, y: 0.275, r: 0.155 },
    { x: -0.245, y: 0.04, r: 0.155 },
    { x: 0.245, y: 0.04, r: 0.155 },
    { x: 0, y: -0.27, r: 0.185 },
    { x: -0.23, y: -0.22, r: 0.078 },
    { x: 0.23, y: -0.22, r: 0.078 },
    { x: -0.21, y: 0.28, r: 0.072 },
    { x: 0.21, y: 0.28, r: 0.072 },
    { x: 0, y: 0.02, r: 0.078 },
  ];

  for (const ap of apertures) {
    const hole = new THREE.Path();
    hole.absarc(ap.x, ap.y, ap.r, 0, Math.PI * 2, true);
    outer.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 48,
  });
  geo.center();
  return geo;
}

function createKeystoneBridgeGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.088, 0.185);
  shape.lineTo(0.088, 0.185);
  shape.lineTo(0.068, 0.085);
  shape.quadraticCurveTo(0.082, 0.01, 0.055, -0.05);
  shape.lineTo(-0.055, -0.05);
  shape.quadraticCurveTo(-0.082, 0.01, -0.068, 0.085);
  shape.closePath();

  const innerCut = new THREE.Path();
  innerCut.absarc(0, 0.07, 0.036, 0, Math.PI * 2, true);
  shape.holes.push(innerCut);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.translate(0, 0, -0.013);
  return geo;
}

function createTourbillonYBridgeGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Sleek 3-pointed tri-star carriage bridge
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const aPrev = a - 0.18;
    const aNext = a + 0.18;
    const rOuter = 0.158;
    const rMid = 0.046;
    if (i === 0) shape.moveTo(Math.cos(aPrev) * rMid, Math.sin(aPrev) * rMid);
    else shape.lineTo(Math.cos(aPrev) * rMid, Math.sin(aPrev) * rMid);
    shape.lineTo(Math.cos(a - 0.05) * rOuter, Math.sin(a - 0.05) * rOuter);
    shape.lineTo(Math.cos(a + 0.05) * rOuter, Math.sin(a + 0.05) * rOuter);
    shape.lineTo(Math.cos(aNext) * rMid, Math.sin(aNext) * rMid);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.008);
  return geo;
}

function createSpiralSpringGeometry(
  innerR: number,
  outerR: number,
  turns: number,
  tubeRadius: number
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = Math.floor(turns * 28);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * turns * Math.PI * 2;
    const r = THREE.MathUtils.lerp(innerR, outerR, t);
    pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, steps, tubeRadius, 6, false);
}

function createChamferedBlockGeometry(
  width: number,
  height: number,
  depth: number,
  bevel = 0.012
): THREE.ExtrudeGeometry {
  const hw = Math.max(width * 0.5 - bevel, 0.005);
  const hh = Math.max(height * 0.5 - bevel, 0.005);
  const r = Math.min(bevel * 0.8, hw * 0.35, hh * 0.35);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  shape.closePath();

  const innerDepth = Math.max(depth - bevel * 2, 0.01);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

function createBallisticWeaveTextures(maxAnisotropy: number) {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#151517';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#505050';
  bCtx.fillRect(0, 0, size, size);

  const cell = 16;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const alt = ((x / cell + y / cell) & 1) === 0;
      if (alt) {
        cCtx.fillStyle = '#242529';
        cCtx.fillRect(x + 1, y + 3, cell - 2, cell - 6);
        bCtx.fillStyle = '#dcdcdc';
        bCtx.fillRect(x + 1, y + 3, cell - 2, cell - 6);
      } else {
        cCtx.fillStyle = '#1d1e22';
        cCtx.fillRect(x + 3, y + 1, cell - 6, cell - 2);
        bCtx.fillStyle = '#c4c4c4';
        bCtx.fillRect(x + 3, y + 1, cell - 6, cell - 2);
      }
      cCtx.fillStyle = 'rgba(0,0,0,0.45)';
      cCtx.fillRect(x, y, cell, 1);
      cCtx.fillRect(x, y, 1, cell);
    }
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.repeat.set(3, 8);
  colorTex.anisotropy = maxAnisotropy;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(3, 8);
  bumpTex.anisotropy = maxAnisotropy;

  trackTextures(colorTex, bumpTex);
  return { colorTex, bumpTex };
}

function createSculptedStrapGeometry(isUpper: boolean): THREE.BufferGeometry {
  const length = 1.15;
  const segY = 24;
  const geo = new THREE.BoxGeometry(1, length, 1, 6, segY, 2);
  const pos = geo.attributes.position;
  const dir = isUpper ? 1 : -1;

  for (let i = 0; i < pos.count; i++) {
    const xNorm = pos.getX(i); // -0.5..0.5
    const yLocal = pos.getY(i); // -length/2..length/2
    const zNorm = pos.getZ(i); // -0.5..0.5

    const t = THREE.MathUtils.clamp(
      isUpper ? (yLocal + length * 0.5) / length : (length * 0.5 - yLocal) / length,
      0,
      1
    );

    const width = THREE.MathUtils.lerp(0.6, 0.45, t);
    const thick = THREE.MathUtils.lerp(0.115, 0.088, Math.pow(t, 0.7));
    const edgeRound = Math.sqrt(Math.max(0.55, 1 - Math.pow(xNorm * 2, 2) * 0.42));

    const yPos = dir * (0.67 + t * length);
    const zCurve = -0.025 - t * t * 0.29;

    pos.setXYZ(i, xNorm * width, yPos, zCurve + zNorm * thick * edgeRound);
  }
  geo.computeVertexNormals();
  return geo;
}

function createWovenStrapSide(
  isUpper: boolean,
  strapMat: THREE.Material,
  stitchMat: THREE.Material,
  keeperMat: THREE.Material,
  buckleMat: THREE.Material
): THREE.Group {
  const sideGroup = new THREE.Group();
  const dir = isUpper ? 1 : -1;

  const strapGeo = createSculptedStrapGeometry(isUpper);
  const strapMesh = new THREE.Mesh(strapGeo, strapMat);
  sideGroup.add(strapMesh);

  // Subtle dark perimeter edge stitching along strap flanks
  const stitchCount = 12;
  const stitchGeo = new THREE.BoxGeometry(0.011, 0.044, 0.012);
  for (let i = 1; i < stitchCount; i++) {
    const t = i / stitchCount;
    const w = THREE.MathUtils.lerp(0.6, 0.45, t) * 0.43;
    const yPos = dir * (0.67 + t * 1.08);
    const thick = THREE.MathUtils.lerp(0.115, 0.088, Math.pow(t, 0.7));
    const zPos = -0.025 - t * t * 0.29 + thick * 0.48;
    const slopeAngle = dir * Math.atan(-2 * t * 0.29);

    for (const sx of [-w, w]) {
      const sMesh = new THREE.Mesh(stitchGeo, stitchMat);
      sMesh.position.set(sx, yPos, zPos);
      sMesh.rotation.x = slopeAngle;
      sideGroup.add(sMesh);
    }
  }

  // Dual woven keeper loops + rose-gold pin buckle on lower strap
  if (!isUpper) {
    for (const [yK, zK, tilt] of [
      [-1.02, -0.098, 0.2],
      [-1.18, -0.152, 0.28],
    ]) {
      const keeper = new THREE.Mesh(
        new THREE.BoxGeometry(0.555, 0.068, 0.135),
        keeperMat
      );
      keeper.position.set(0, yK, zK);
      keeper.rotation.x = tilt;
      sideGroup.add(keeper);
    }

    const buckleGroup = new THREE.Group();
    buckleGroup.position.set(0, -1.78, -0.34);
    buckleGroup.rotation.x = 0.5;

    const barTop = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.036, 0.036), buckleMat);
    barTop.position.set(0, -0.085, 0);
    const barLeft = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.17, 0.036), buckleMat);
    barLeft.position.set(-0.227, 0, 0);
    const barRight = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.17, 0.036), buckleMat);
    barRight.position.set(0.227, 0, 0);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.15, 0.024), buckleMat);
    tongue.position.set(0, -0.01, 0.012);
    buckleGroup.add(barTop, barLeft, barRight, tongue);
    sideGroup.add(buckleGroup);
  }

  return sideGroup;
}

function createSteelBraceletSide(
  isUpper: boolean,
  brushedSteelMat: THREE.Material,
  polishedSteelMat: THREE.Material,
  darkRecessMat: THREE.Material
): THREE.Group {
  const sideGroup = new THREE.Group();
  const dir = isUpper ? 1 : -1;

  // Integrated curved steel end-link nestled snugly between the broader rose-gold lugs
  const endLinkGroup = new THREE.Group();
  endLinkGroup.position.set(0, dir * 0.745, -0.02);
  endLinkGroup.rotation.x = -dir * 0.06;

  const endOuter = new THREE.Mesh(
    createChamferedBlockGeometry(0.635, 0.165, 0.112, 0.014),
    brushedSteelMat
  );
  const endCenter = new THREE.Mesh(
    createChamferedBlockGeometry(0.228, 0.175, 0.12, 0.012),
    polishedSteelMat
  );
  endLinkGroup.add(endOuter, endCenter);
  sideGroup.add(endLinkGroup);

  // Broad articulated tapered 3-link brushed + polished steel bracelet segments
  const linkCount = 7;
  const curveRadius = 1.52;
  const maxTheta = 0.6;
  const pinGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.02, 12);
  pinGeo.rotateZ(Math.PI / 2);

  for (let i = 0; i < linkCount; i++) {
    const t = (i + 0.5) / linkCount;
    const theta = t * maxTheta;

    const y = dir * (0.845 + Math.sin(theta) * curveRadius);
    const z = -0.024 - (1 - Math.cos(theta)) * curveRadius;

    const linkWidth = THREE.MathUtils.lerp(0.78, 0.58, t);
    const linkThick = THREE.MathUtils.lerp(0.108, 0.09, t);
    const linkLen = 0.114;

    const centerWidth = linkWidth * 0.355;
    const gap = 0.01;
    const sideWidth = (linkWidth - centerWidth - gap * 2) * 0.5;
    const sideOffset = (centerWidth + sideWidth) * 0.5 + gap;

    const linkRow = new THREE.Group();
    linkRow.position.set(0, y, z);
    linkRow.rotation.x = -dir * theta;

    // Brushed steel outer H-link flanks
    const sideGeo = createChamferedBlockGeometry(
      sideWidth,
      linkLen,
      linkThick,
      0.012
    );
    const leftLink = new THREE.Mesh(sideGeo, brushedSteelMat);
    leftLink.position.x = -sideOffset;
    const rightLink = new THREE.Mesh(sideGeo, brushedSteelMat);
    rightLink.position.x = sideOffset;

    // Polished steel raised center inter-link
    const centerLink = new THREE.Mesh(
      createChamferedBlockGeometry(
        centerWidth,
        linkLen + 0.012,
        linkThick + 0.008,
        0.011
      ),
      polishedSteelMat
    );

    // Subtle dark articulation bar inside the link gap
    const innerPinBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.013, linkWidth * 0.94, 10),
      darkRecessMat
    );
    innerPinBar.rotation.z = Math.PI / 2;
    innerPinBar.position.y = -dir * (linkLen * 0.52);

    // Exposed polished steel side screw pins on outer link edges
    const leftPin = new THREE.Mesh(pinGeo, polishedSteelMat);
    leftPin.position.x = -linkWidth * 0.502;
    const rightPin = new THREE.Mesh(pinGeo, polishedSteelMat);
    rightPin.position.x = linkWidth * 0.502;

    linkRow.add(leftLink, rightLink, centerLink, innerPinBar, leftPin, rightPin);
    sideGroup.add(linkRow);
  }

  // Broad folding deployant steel clasp at the bottom tip of the lower bracelet
  if (!isUpper) {
    const claspTheta = maxTheta + 0.065;
    const claspY = -(0.845 + Math.sin(claspTheta) * curveRadius);
    const claspZ = -0.024 - (1 - Math.cos(claspTheta)) * curveRadius;

    const claspGroup = new THREE.Group();
    claspGroup.position.set(0, claspY, claspZ);
    claspGroup.rotation.x = claspTheta;

    const claspPlate = new THREE.Mesh(
      createChamferedBlockGeometry(0.6, 0.22, 0.102, 0.014),
      brushedSteelMat
    );
    const claspCenterRail = new THREE.Mesh(
      createChamferedBlockGeometry(0.212, 0.226, 0.112, 0.011),
      polishedSteelMat
    );
    const releaseButtonGeo = createChamferedBlockGeometry(0.032, 0.072, 0.046, 0.006);
    const leftBtn = new THREE.Mesh(releaseButtonGeo, polishedSteelMat);
    leftBtn.position.set(-0.312, 0, 0);
    const rightBtn = new THREE.Mesh(releaseButtonGeo, polishedSteelMat);
    rightBtn.position.set(0.312, 0, 0);

    claspGroup.add(claspPlate, claspCenterRail, leftBtn, rightBtn);
    sideGroup.add(claspGroup);
  }

  return sideGroup;
}

function createSkeletonRotorGeometry(): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  const startA = -Math.PI * 0.82;
  const endA = -Math.PI * 0.18;
  outer.absarc(0, 0, 0.48, startA, endA, false);
  outer.lineTo(Math.cos(endA) * 0.11, Math.sin(endA) * 0.11);
  outer.absarc(0, 0, 0.11, endA, startA, true);
  outer.closePath();

  // Openworked twin rotor windows
  for (const [sa, ea] of [
    [-Math.PI * 0.76, -Math.PI * 0.54],
    [-Math.PI * 0.46, -Math.PI * 0.24],
  ]) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.37, sa, ea, false);
    hole.lineTo(Math.cos(ea) * 0.17, Math.sin(ea) * 0.17);
    hole.absarc(0, 0, 0.17, ea, sa, true);
    hole.closePath();
    outer.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 32,
  });
  geo.translate(0, 0, -0.011);
  return geo;
}

function createSwordHandGeometry(
  length: number,
  baseWidth: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -length * 0.18);
  shape.lineTo(baseWidth * 0.5, 0);
  shape.lineTo(baseWidth * 0.42, length * 0.78);
  shape.lineTo(0, length);
  shape.lineTo(-baseWidth * 0.42, length * 0.78);
  shape.lineTo(-baseWidth * 0.5, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.32,
    bevelSize: baseWidth * 0.08,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

function createSlopedChapterRingGeometry(): THREE.RingGeometry {
  const innerR = 0.445;
  const outerR = 0.588;
  const geo = new THREE.RingGeometry(innerR, outerR, 96, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.hypot(x, y);
    const t = THREE.MathUtils.clamp((r - innerR) / (outerR - innerR), 0, 1);
    pos.setZ(i, t * 0.05);
  }
  geo.computeVertexNormals();
  return geo;
}

function createSlottedScrewMesh(
  radius: number,
  headMat: THREE.Material,
  slotMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 0.92, 0.008, 16),
    headMat
  );
  head.rotation.x = Math.PI / 2;

  const slot = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 1.65, radius * 0.28, 0.004),
    slotMat
  );
  slot.position.z = 0.0035;
  g.add(head, slot);
  return g;
}

export function buildSkeletonWatchModel(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  initialBand: BandVariant = 'woven'
): WatchRig {
  const root = new THREE.Group();
  root.name = 'ClofaZancanSkeletonChronograph';

  const strapGroup = new THREE.Group();
  strapGroup.name = 'StrapGroup';
  const caseGroup = new THREE.Group();
  caseGroup.name = 'CaseGroup';
  const bridgesGroup = new THREE.Group();
  bridgesGroup.name = 'BridgesGroup';
  const gearTrainGroup = new THREE.Group();
  gearTrainGroup.name = 'GearTrainGroup';
  const balanceCageGroup = new THREE.Group();
  balanceCageGroup.name = 'BalanceCageGroup';
  const dialRingGroup = new THREE.Group();
  dialRingGroup.name = 'DialRingGroup';
  const handsGroup = new THREE.Group();
  handsGroup.name = 'HandsGroup';
  const bezelGroup = new THREE.Group();
  bezelGroup.name = 'BezelGroup';
  const crystalGroup = new THREE.Group();
  crystalGroup.name = 'CrystalGroup';

  root.add(
    strapGroup,
    caseGroup,
    bridgesGroup,
    gearTrainGroup,
    balanceCageGroup,
    dialRingGroup,
    handsGroup,
    bezelGroup,
    crystalGroup
  );

  // Procedural Haute-Horlogerie Textures (scoped to this rig instance)
  const instanceTextures: THREE.Texture[] = [];
  activeTextureBucket = instanceTextures;
  let strapTex: THREE.CanvasTexture;
  let strapBump: THREE.CanvasTexture;
  let steelBump: THREE.CanvasTexture;
  let steelRough: THREE.CanvasTexture;
  let perlageTex: THREE.CanvasTexture;
  let perlageRough: THREE.CanvasTexture;
  let chapterTex: THREE.CanvasTexture;
  let subdialLeftTex: THREE.CanvasTexture;
  let subdialRightTex: THREE.CanvasTexture;
  let casebackTex: THREE.CanvasTexture;
  try {
    ({ colorTex: strapTex, bumpTex: strapBump } =
      createBallisticWeaveTextures(maxAnisotropy));
    ({ bumpTex: steelBump, roughTex: steelRough } =
      createBrushedSteelTextures(maxAnisotropy));
    ({ colorTex: perlageTex, roughTex: perlageRough } =
      createPerlageTextures(maxAnisotropy));
    chapterTex = createChapterRingTexture(maxAnisotropy);
    subdialLeftTex = createSubdialTexture('left', maxAnisotropy);
    subdialRightTex = createSubdialTexture('right', maxAnisotropy);
    casebackTex = createCasebackEngravingTexture(maxAnisotropy);
  } finally {
    activeTextureBucket = null;
  }

  const wovenStrapMat = new THREE.MeshStandardMaterial({
    map: strapTex,
    bumpMap: strapBump,
    bumpScale: 0.014,
    roughness: 0.86,
    metalness: 0.04,
    envMapIntensity: 0.35,
  });

  const strapStitchMat = new THREE.MeshStandardMaterial({
    color: 0x2f3035,
    roughness: 0.68,
    metalness: 0.08,
  });

  const strapKeeperMat = new THREE.MeshStandardMaterial({
    color: 0x16171a,
    roughness: 0.82,
    metalness: 0.06,
  });

  // Calibrated PBR Material Library
  const brushedSteelBandMat = new THREE.MeshPhysicalMaterial({
    color: 0xc8cdd5,
    bumpMap: steelBump,
    bumpScale: 0.003,
    roughnessMap: steelRough,
    roughness: 0.34,
    metalness: 0.94,
    anisotropy: 0.7,
    envMapIntensity: 1.3,
  });

  const polishedSteelBandMat = new THREE.MeshPhysicalMaterial({
    color: 0xdce1e8,
    roughness: 0.09,
    metalness: 0.97,
    clearcoat: 0.4,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.48,
  });

  const roseGoldBrushedMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc9f72,
    roughness: 0.28,
    metalness: 0.94,
    anisotropy: 0.65,
    envMapIntensity: 1.35,
  });

  const roseGoldPolishedMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6af84,
    roughness: 0.11,
    metalness: 0.97,
    clearcoat: 0.35,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.45,
  });

  const champagneGoldMat = new THREE.MeshStandardMaterial({
    color: 0xe3bf82,
    roughness: 0.22,
    metalness: 0.92,
    envMapIntensity: 1.25,
  });

  const rhodiumSteelMat = new THREE.MeshPhysicalMaterial({
    color: 0xcfd3d9,
    roughness: 0.18,
    metalness: 0.95,
    anisotropy: 0.45,
    envMapIntensity: 1.25,
  });

  const darkPvdMidMat = new THREE.MeshStandardMaterial({
    color: 0x16171a,
    roughness: 0.42,
    metalness: 0.74,
    envMapIntensity: 0.9,
  });

  const perlagePlateMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: perlageTex,
    roughnessMap: perlageRough,
    roughness: 0.58,
    metalness: 0.68,
    envMapIntensity: 0.9,
  });

  const chapterRingMat = new THREE.MeshStandardMaterial({
    map: chapterTex,
    roughness: 0.36,
    metalness: 0.18,
    envMapIntensity: 0.75,
  });

  const subdialLeftMat = new THREE.MeshStandardMaterial({
    map: subdialLeftTex,
    roughness: 0.34,
    metalness: 0.22,
    envMapIntensity: 0.75,
  });

  const subdialRightMat = new THREE.MeshStandardMaterial({
    map: subdialRightTex,
    roughness: 0.34,
    metalness: 0.22,
    envMapIntensity: 0.75,
  });

  const casebackEngravedMat = new THREE.MeshStandardMaterial({
    map: casebackTex,
    roughness: 0.3,
    metalness: 0.9,
    envMapIntensity: 1.2,
  });

  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: 0xa80f3c,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.5,
  });

  const handLumeMat = new THREE.MeshStandardMaterial({
    color: 0xf7f3eb,
    roughness: 0.34,
    metalness: 0.12,
    envMapIntensity: 0.7,
  });

  const screwSlotMat = new THREE.MeshStandardMaterial({
    color: 0x0b0c0e,
    roughness: 0.7,
    metalness: 0.2,
  });

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.03,
    metalness: 0.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.14 : 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    ior: 1.76,
    reflectivity: 0.92,
    envMapIntensity: 1.55,
    depthWrite: false,
  });

  // 1. DUAL BAND RIGS: BLACK WOVEN STRAP (MATCHES STUDIO PHOTOS) & BROAD BRUSHED STEEL BRACELET
  const wovenBandGroup = new THREE.Group();
  wovenBandGroup.name = 'WovenStrapVariant';
  wovenBandGroup.add(
    createWovenStrapSide(
      true,
      wovenStrapMat,
      strapStitchMat,
      strapKeeperMat,
      roseGoldPolishedMat
    )
  );
  wovenBandGroup.add(
    createWovenStrapSide(
      false,
      wovenStrapMat,
      strapStitchMat,
      strapKeeperMat,
      roseGoldPolishedMat
    )
  );

  const steelBandGroup = new THREE.Group();
  steelBandGroup.name = 'SteelBraceletVariant';
  steelBandGroup.add(
    createSteelBraceletSide(
      true,
      brushedSteelBandMat,
      polishedSteelBandMat,
      darkPvdMidMat
    )
  );
  steelBandGroup.add(
    createSteelBraceletSide(
      false,
      brushedSteelBandMat,
      polishedSteelBandMat,
      darkPvdMidMat
    )
  );

  strapGroup.add(wovenBandGroup, steelBandGroup);

  // 2. ARCHITECTURAL MULTI-PIECE CASE, BLACK MID-BAND, FACETED LUGS, CROWN & PUSHERS
  const caseLathePoints = [
    new THREE.Vector2(0.57, -0.17),
    new THREE.Vector2(0.67, -0.13),
    new THREE.Vector2(0.715, -0.075),
    new THREE.Vector2(0.692, -0.065),
    new THREE.Vector2(0.692, 0.075),
    new THREE.Vector2(0.72, 0.095),
    new THREE.Vector2(0.695, 0.14),
    new THREE.Vector2(0.585, 0.14),
    new THREE.Vector2(0.585, -0.17),
  ];
  const caseBodyGeo = new THREE.LatheGeometry(caseLathePoints, 84);
  caseBodyGeo.rotateX(Math.PI / 2);
  const caseBody = new THREE.Mesh(caseBodyGeo, roseGoldBrushedMat);
  caseGroup.add(caseBody);

  // Black PVD mid-case recessed band visible between lugs and under bezel
  const midCaseBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.706, 0.706, 0.125, 72, 1, true),
    darkPvdMidMat
  );
  midCaseBand.rotation.x = Math.PI / 2;
  midCaseBand.position.z = 0.005;
  caseGroup.add(midCaseBand);

  // Exhibition sapphire caseback bezel ring + engraved rim + 6 screws + sapphire back
  const casebackRing = new THREE.Mesh(
    new THREE.RingGeometry(0.47, 0.61, 64),
    casebackEngravedMat
  );
  casebackRing.rotation.y = Math.PI;
  casebackRing.position.z = -0.172;
  caseGroup.add(casebackRing);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const screw = createSlottedScrewMesh(0.022, rhodiumSteelMat, screwSlotMat);
    screw.rotation.y = Math.PI;
    screw.rotation.z = a * 0.7;
    screw.position.set(Math.cos(a) * 0.54, Math.sin(a) * 0.54, -0.174);
    caseGroup.add(screw);
  }

  const rearCrystal = new THREE.Mesh(
    new THREE.CircleGeometry(0.475, 48),
    crystalMat
  );
  rearCrystal.rotation.y = Math.PI;
  rearCrystal.position.z = -0.168;
  rearCrystal.renderOrder = 4;
  caseGroup.add(rearCrystal);

  // 4 faceted integrated lugs tailored cleanly to each band stance
  const lugGeo = createLugGeometry();
  const buildLugPairGroup = (xDist: number, yDist: number, barLen: number) => {
    const g = new THREE.Group();
    const specs = [
      { x: -xDist, y: yDist, flipX: false, flipY: false },
      { x: xDist, y: yDist, flipX: true, flipY: false },
      { x: -xDist, y: -yDist, flipX: false, flipY: true },
      { x: xDist, y: -yDist, flipX: true, flipY: true },
    ];
    for (const spec of specs) {
      const lugHolder = new THREE.Group();
      lugHolder.position.set(spec.x, spec.y, -0.015);
      lugHolder.rotation.x = spec.flipY ? 0.14 : -0.14;

      const lug = new THREE.Mesh(lugGeo, roseGoldBrushedMat);
      if (spec.flipX && spec.flipY) {
        lug.rotation.z = Math.PI;
      } else if (spec.flipX) {
        lug.rotation.y = Math.PI;
      } else if (spec.flipY) {
        lug.rotation.x = Math.PI;
      }
      lugHolder.add(lug);
      g.add(lugHolder);
    }

    for (const yBar of [0.68, -0.68]) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, barLen, 16),
        rhodiumSteelMat
      );
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, yBar, -0.025);
      g.add(bar);
    }
    return g;
  };

  const wovenLugsGroup = buildLugPairGroup(0.37, 0.64, 0.62);
  const steelLugsGroup = buildLugPairGroup(0.43, 0.64, 0.74);
  caseGroup.add(wovenLugsGroup, steelLugsGroup);

  const setBandVariant = (variant: BandVariant) => {
    const isSteel = variant === 'steel';
    wovenBandGroup.visible = !isSteel;
    wovenLugsGroup.visible = !isSteel;
    steelBandGroup.visible = isSteel;
    steelLugsGroup.visible = isSteel;
  };
  setBandVariant(initialBand);

  // Sculpted crown guards & 24-flute rose-gold crown at 3 o'clock
  const guardGeo = createCrownGuardGeometry();
  for (const ySign of [1, -1]) {
    const guardHolder = new THREE.Group();
    guardHolder.position.set(0.71, ySign * 0.13, 0.01);
    guardHolder.rotation.z = ySign > 0 ? -0.36 : 0.36;
    const guardMesh = new THREE.Mesh(guardGeo, roseGoldBrushedMat);
    if (ySign < 0) guardMesh.rotation.x = Math.PI;
    guardHolder.add(guardMesh);
    caseGroup.add(guardHolder);
  }

  const crownGroup = new THREE.Group();
  crownGroup.position.set(0.805, 0, 0.01);

  const crownCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.05, 24),
    darkPvdMidMat
  );
  crownCollar.rotation.z = Math.PI / 2;
  crownCollar.position.x = -0.06;

  const crownCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.092, 0.092, 0.125, 36),
    roseGoldPolishedMat
  );
  crownCore.rotation.z = Math.PI / 2;

  const crownCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    roseGoldPolishedMat
  );
  crownCap.rotation.z = -Math.PI / 2;
  crownCap.scale.set(1, 0.3, 1);
  crownCap.position.x = 0.062;
  crownGroup.add(crownCollar, crownCore, crownCap);

  const fluteGeo = new THREE.BoxGeometry(0.105, 0.011, 0.014);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const rib = new THREE.Mesh(fluteGeo, roseGoldBrushedMat);
    rib.position.set(0, Math.cos(a) * 0.094, Math.sin(a) * 0.094);
    rib.rotation.x = -a;
    crownGroup.add(rib);
  }
  caseGroup.add(crownGroup);

  // Dual sculpted chronograph pushers (2 o'clock and 4 o'clock) with black PVD collars
  for (const angleDeg of [28, -28]) {
    const rad = THREE.MathUtils.degToRad(angleDeg);
    const pusherGroup = new THREE.Group();
    pusherGroup.position.set(Math.cos(rad) * 0.72, Math.sin(rad) * 0.72, 0.01);
    pusherGroup.rotation.z = rad - Math.PI / 2;

    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.056, 0.05, 24),
      darkPvdMidMat
    );
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.04, 0.085, 20),
      roseGoldBrushedMat
    );
    stem.position.y = 0.02;

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.115, 0.052, 0.085),
      roseGoldPolishedMat
    );
    cap.position.y = 0.062;
    pusherGroup.add(collar, stem, cap);
    caseGroup.add(pusherGroup);
  }

  // 3. DOUBLE-STEPPED ROSE-GOLD BEZEL
  const bezelLathe = [
    new THREE.Vector2(0.57, 0.14),
    new THREE.Vector2(0.715, 0.14),
    new THREE.Vector2(0.715, 0.175),
    new THREE.Vector2(0.675, 0.222),
    new THREE.Vector2(0.64, 0.242),
    new THREE.Vector2(0.585, 0.242),
    new THREE.Vector2(0.58, 0.205),
    new THREE.Vector2(0.57, 0.14),
  ];
  const bezelGeo = new THREE.LatheGeometry(bezelLathe, 84);
  bezelGeo.rotateX(Math.PI / 2);
  const bezelMesh = new THREE.Mesh(bezelGeo, roseGoldBrushedMat);
  bezelGroup.add(bezelMesh);

  const polishedBezelLip = new THREE.Mesh(
    new THREE.TorusGeometry(0.614, 0.016, 16, 84),
    roseGoldPolishedMat
  );
  polishedBezelLip.position.z = 0.236;
  bezelGroup.add(polishedBezelLip);

  // 4. OPENWORKED ARCHITECTURAL LATTICE, PERLAGE MAINPLATE, RUBY JEWELS & OSCILLATING ROTOR
  const mainPlate = new THREE.Mesh(
    createSkeletonPlateGeometry(),
    perlagePlateMat
  );
  mainPlate.position.z = -0.025;
  bridgesGroup.add(mainPlate);

  // Lower anthracite & rhodium recessed movement bridges
  const lowerBridges = [
    {
      p0: [-0.42, 0.15] as [number, number],
      ctrl: [-0.15, 0.24] as [number, number],
      p1: [0.32, 0.2] as [number, number],
      w: 0.028,
      z: 0.048,
      mat: rhodiumSteelMat,
    },
    {
      p0: [-0.36, -0.18] as [number, number],
      ctrl: [0.0, -0.08] as [number, number],
      p1: [0.36, -0.18] as [number, number],
      w: 0.026,
      z: 0.046,
      mat: darkPvdMidMat,
    },
    {
      p0: [-0.12, 0.34] as [number, number],
      ctrl: [0.0, 0.05] as [number, number],
      p1: [0.12, -0.22] as [number, number],
      w: 0.024,
      z: 0.054,
      mat: rhodiumSteelMat,
    },
  ];
  for (const lb of lowerBridges) {
    const mesh = new THREE.Mesh(
      createCurvedRibGeometry(lb.p0, lb.ctrl, lb.p1, lb.w, 0.018),
      lb.mat
    );
    mesh.position.z = lb.z;
    bridgesGroup.add(mesh);
  }

  // Signature symmetrical rose-gold openworked bridge lattice (matching hero watch)
  const latticeRing = new THREE.Mesh(
    createAnnulusExtrudeGeometry(0.432, 0.456, 0.022, 0.004),
    roseGoldPolishedMat
  );
  latticeRing.position.z = 0.102;
  bridgesGroup.add(latticeRing);

  const symmetricRibPairs: Array<{
    p0: [number, number];
    ctrl: [number, number];
    p1: [number, number];
    w: number;
  }> = [
    // 12 o'clock V-yoke sweeping around center keystone
    { p0: [0.095, 0.435], ctrl: [0.085, 0.28], p1: [0.055, 0.185], w: 0.015 },
    // Upper arched ribs from 1-2 o'clock down to 3 o'clock subdial
    { p0: [0.22, 0.39], ctrl: [0.16, 0.25], p1: [0.19, 0.155], w: 0.014 },
    { p0: [0.355, 0.265], ctrl: [0.29, 0.21], p1: [0.275, 0.155], w: 0.014 },
    // Bridge tie from V-yoke to subdial rim
    { p0: [0.065, 0.23], ctrl: [0.12, 0.22], p1: [0.155, 0.145], w: 0.014 },
    // Lower sweeping ribs framing 6 o'clock balance cage
    { p0: [0.38, -0.21], ctrl: [0.27, -0.19], p1: [0.148, -0.235], w: 0.014 },
    { p0: [0.24, -0.37], ctrl: [0.18, -0.31], p1: [0.13, -0.31], w: 0.014 },
    // Mid-waist diagonal rib from center pinion to subdial and balance
    { p0: [0.04, 0.02], ctrl: [0.11, -0.05], p1: [0.13, -0.145], w: 0.014 },
  ];

  for (const rib of symmetricRibPairs) {
    // Right side
    const rMesh = new THREE.Mesh(
      createCurvedRibGeometry(rib.p0, rib.ctrl, rib.p1, rib.w, 0.022),
      roseGoldPolishedMat
    );
    rMesh.position.z = 0.102;
    // Mirrored left side (positive determinant by mirroring 2D coordinates)
    const lMesh = new THREE.Mesh(
      createCurvedRibGeometry(
        [-rib.p0[0], rib.p0[1]],
        [-rib.ctrl[0], rib.ctrl[1]],
        [-rib.p1[0], rib.p1[1]],
        rib.w,
        0.022
      ),
      roseGoldPolishedMat
    );
    lMesh.position.z = 0.102;
    bridgesGroup.add(rMesh, lMesh);
  }

  // Dark brushed 12-o'clock keystone bridge + 2 slotted steel screws
  const keystoneBridge = new THREE.Mesh(
    createKeystoneBridgeGeometry(),
    darkPvdMidMat
  );
  keystoneBridge.position.set(0, 0.255, 0.106);
  bridgesGroup.add(keystoneBridge);

  for (const sx of [-0.044, 0.044]) {
    const kScrew = createSlottedScrewMesh(0.014, rhodiumSteelMat, screwSlotMat);
    kScrew.position.set(sx, 0.415, 0.122);
    kScrew.rotation.z = sx * 12;
    bridgesGroup.add(kScrew);
  }

  // Synthetic crimson ruby bearings + chamfered gold chatons
  const jewelCoords = [
    { x: 0, y: 0.23, z: 0.116, r: 0.021 },
    { x: -0.235, y: 0.03, z: 0.092, r: 0.018 },
    { x: 0.235, y: 0.03, z: 0.092, r: 0.018 },
    { x: -0.09, y: -0.06, z: 0.092, r: 0.017 },
    { x: 0.1, y: -0.07, z: 0.092, r: 0.017 },
    { x: -0.22, y: 0.25, z: 0.088, r: 0.016 },
    { x: 0.22, y: 0.25, z: 0.088, r: 0.016 },
    { x: -0.23, y: -0.22, z: 0.088, r: 0.016 },
    { x: 0.23, y: -0.22, z: 0.088, r: 0.016 },
  ];
  for (const jc of jewelCoords) {
    const rubyGeo = new THREE.CylinderGeometry(jc.r, jc.r, 0.014, 16);
    rubyGeo.rotateX(Math.PI / 2);
    const ruby = new THREE.Mesh(rubyGeo, rubyMat);
    ruby.position.set(jc.x, jc.y, jc.z);
    const chaton = new THREE.Mesh(
      new THREE.TorusGeometry(jc.r * 1.18, 0.0045, 8, 18),
      champagneGoldMat
    );
    chaton.position.set(jc.x, jc.y, jc.z + 0.004);
    bridgesGroup.add(ruby, chaton);
  }

  // Exhibition caseback openworked rose-gold oscillating rotor (visible from back)
  const rotorPivot = new THREE.Group();
  rotorPivot.position.set(0, 0, -0.135);
  const rotorBody = new THREE.Mesh(
    createSkeletonRotorGeometry(),
    roseGoldPolishedMat
  );
  const rotorHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.078, 0.078, 0.032, 24),
    rhodiumSteelMat
  );
  rotorHub.rotation.x = Math.PI / 2;
  const rotorCenterRuby = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.036, 16),
    rubyMat
  );
  rotorCenterRuby.rotation.x = Math.PI / 2;
  rotorPivot.add(rotorBody, rotorHub, rotorCenterRuby);
  bridgesGroup.add(rotorPivot);

  // 5. MULTI-LAYER TOOTHED SKELETON GEAR TRAIN & MAINSPRING BARREL
  const animatedGears: Array<{ mesh: THREE.Object3D; speed: number }> = [];
  const gearSpecs = [
    // Mainspring ratchet wheel at 12-1 o'clock
    { x: 0.08, y: 0.26, z: 0.018, r: 0.145, teeth: 32, spokes: 6, speed: 0.18, mat: rhodiumSteelMat },
    // Great wheel at 11 o'clock
    { x: -0.16, y: 0.24, z: 0.026, r: 0.135, teeth: 28, spokes: 5, speed: -0.28, mat: champagneGoldMat },
    // Left chronograph wheel behind 9 o'clock subdial
    { x: -0.235, y: 0.03, z: 0.038, r: 0.14, teeth: 26, spokes: 5, speed: 0.42, mat: rhodiumSteelMat },
    // Right chronograph wheel behind 3 o'clock subdial
    { x: 0.235, y: 0.03, z: 0.038, r: 0.14, teeth: 26, spokes: 5, speed: -0.42, mat: champagneGoldMat },
    // Center pinion wheel
    { x: 0, y: 0.04, z: 0.032, r: 0.105, teeth: 22, spokes: 5, speed: 0.56, mat: roseGoldPolishedMat },
    // Lower intermediate wheel left
    { x: -0.14, y: -0.15, z: 0.022, r: 0.105, teeth: 22, spokes: 4, speed: -0.64, mat: rhodiumSteelMat },
    // Lower intermediate wheel right
    { x: 0.14, y: -0.15, z: 0.026, r: 0.11, teeth: 24, spokes: 4, speed: 0.58, mat: champagneGoldMat },
  ];

  for (const g of gearSpecs) {
    const gearHolder = new THREE.Group();
    gearHolder.position.set(g.x, g.y, g.z);
    const gearMesh = new THREE.Mesh(
      createSpokedGearGeometry(g.teeth, g.r, g.r * 0.72, g.r * 0.24, g.spokes, 0.018),
      g.mat
    );
    const arbor = new THREE.Mesh(
      new THREE.CylinderGeometry(g.r * 0.12, g.r * 0.12, 0.032, 16),
      rhodiumSteelMat
    );
    arbor.rotation.x = Math.PI / 2;
    gearHolder.add(gearMesh, arbor);
    gearTrainGroup.add(gearHolder);
    animatedGears.push({ mesh: gearHolder, speed: g.speed });
  }

  // Visible dark coiled mainspring spiral inside 12 o'clock barrel
  const mainspringCoil = new THREE.Mesh(
    createSpiralSpringGeometry(0.035, 0.115, 3.2, 0.004),
    darkPvdMidMat
  );
  mainspringCoil.position.set(0.08, 0.26, 0.004);
  gearTrainGroup.add(mainspringCoil);

  // 6. 6-O'CLOCK OPENWORKED TOURBILLON / BALANCE CAGE & ARCHIMEDES HAIRSPRING
  balanceCageGroup.position.set(0, -0.265, 0.078);

  const balanceOuterBezel = new THREE.Mesh(
    createAnnulusExtrudeGeometry(0.148, 0.176, 0.02, 0.004),
    roseGoldPolishedMat
  );
  balanceCageGroup.add(balanceOuterBezel);

  // Escapement wheel shimmering beneath balance wheel
  const escapementWheel = new THREE.Mesh(
    createSpokedGearGeometry(15, 0.092, 0.068, 0.024, 3, 0.012),
    champagneGoldMat
  );
  escapementWheel.position.set(0.055, 0.03, -0.025);
  balanceCageGroup.add(escapementWheel);

  const balanceWheelGroup = new THREE.Group();
  const balanceRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.128, 0.012, 10, 40),
    champagneGoldMat
  );
  const balanceSpokes = new THREE.Mesh(
    createSpokedGearGeometry(24, 0.122, 0.098, 0.028, 3, 0.01),
    roseGoldPolishedMat
  );
  balanceWheelGroup.add(balanceRim, balanceSpokes);

  // 8 gold inertia timing screws around balance wheel rim
  const weightGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.016, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const w = new THREE.Mesh(weightGeo, roseGoldPolishedMat);
    w.position.set(Math.cos(a) * 0.132, Math.sin(a) * 0.132, 0);
    w.rotation.z = a - Math.PI / 2;
    balanceWheelGroup.add(w);
  }

  // Real Archimedes spiral hairspring
  const hairspring = new THREE.Mesh(
    createSpiralSpringGeometry(0.022, 0.076, 3.8, 0.0024),
    rhodiumSteelMat
  );
  hairspring.position.z = 0.014;
  balanceWheelGroup.add(hairspring);
  balanceCageGroup.add(balanceWheelGroup);

  // 3-arm polished rhodium tourbillon carriage bridge + ruby + gold chaton
  const yBridge = new THREE.Mesh(createTourbillonYBridgeGeometry(), rhodiumSteelMat);
  yBridge.position.z = 0.028;
  const cageRuby = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.014, 16).rotateX(Math.PI / 2),
    rubyMat
  );
  cageRuby.position.z = 0.036;
  const cageChaton = new THREE.Mesh(
    new THREE.TorusGeometry(0.022, 0.0045, 8, 18),
    roseGoldPolishedMat
  );
  cageChaton.position.z = 0.039;

  for (const sx of [-0.16, 0.16]) {
    const bScrew = createSlottedScrewMesh(0.011, rhodiumSteelMat, screwSlotMat);
    bScrew.position.set(sx, 0, 0.022);
    balanceCageGroup.add(bScrew);
  }
  balanceCageGroup.add(yBridge, cageRuby, cageChaton);

  // 7. SLOPED BLACK CHAPTER RING, 12 FACETED INDICES & TWIN OPEN SUBDIALS
  const chapterRing = new THREE.Mesh(
    createSlopedChapterRingGeometry(),
    chapterRingMat
  );
  chapterRing.position.z = 0.146;
  dialRingGroup.add(chapterRing);

  // Inner dial flange wall connecting chapter ring down to mainplate
  const chapterWall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.445, 0.06, 64, 1, true),
    darkPvdMidMat
  );
  chapterWall.rotation.x = Math.PI / 2;
  chapterWall.position.z = 0.118;
  dialRingGroup.add(chapterWall);

  // 12 Applied faceted rose-gold baton hour indices tilted flush with sloped rehaut
  const indexSingleGeo = new THREE.BoxGeometry(0.022, 0.062, 0.02);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.rotation.z = -angle;
    if (i === 0) {
      for (const offset of [-0.017, 0.017]) {
        const marker = new THREE.Mesh(indexSingleGeo, roseGoldPolishedMat);
        marker.position.set(offset, 0.468, 0.166);
        marker.rotation.x = 0.33;
        holder.add(marker);
      }
    } else {
      const marker = new THREE.Mesh(indexSingleGeo, roseGoldPolishedMat);
      marker.position.set(0, 0.468, 0.166);
      marker.rotation.x = 0.33;
      holder.add(marker);
    }
    dialRingGroup.add(holder);
  }

  // Twin openworked chronograph subdials (9 o'clock & 3 o'clock)
  const subdialConfigs: Array<{ x: number; mat: THREE.Material; handAngle: number }> = [
    { x: -0.235, mat: subdialLeftMat, handAngle: 0.55 },
    { x: 0.235, mat: subdialRightMat, handAngle: -0.82 },
  ];
  for (const sd of subdialConfigs) {
    // Chamfered outer rose-gold subdial frame
    const subFrame = new THREE.Mesh(
      createAnnulusExtrudeGeometry(0.132, 0.156, 0.02, 0.004),
      roseGoldPolishedMat
    );
    subFrame.position.set(sd.x, 0.03, 0.122);
    dialRingGroup.add(subFrame);

    // Printed black chronograph subdial track ring (open center shows spinning gears)
    const subTrack = new THREE.Mesh(
      new THREE.RingGeometry(0.095, 0.135, 48),
      sd.mat
    );
    subTrack.position.set(sd.x, 0.03, 0.134);
    dialRingGroup.add(subTrack);

    // Tiny slotted screws at top/bottom of subdial ring
    for (const sy of [0.144, -0.084]) {
      const sdScrew = createSlottedScrewMesh(0.009, rhodiumSteelMat, screwSlotMat);
      sdScrew.position.set(sd.x, sy, 0.136);
      dialRingGroup.add(sdScrew);
    }

    // Subdial hand + cap
    const subHand = new THREE.Mesh(
      createSwordHandGeometry(0.1, 0.018, 0.008),
      handLumeMat
    );
    subHand.position.set(sd.x, 0.03, 0.144);
    subHand.rotation.z = sd.handAngle;

    const subCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.018, 0.016, 16).rotateX(Math.PI / 2),
      rhodiumSteelMat
    );
    subCap.position.set(sd.x, 0.03, 0.146);
    dialRingGroup.add(subHand, subCap);
  }

  // 8. FACETED OPENWORKED SWORD HANDS & MULTI-TIER COAXIAL PINION
  const hourHandPivot = new THREE.Group();
  hourHandPivot.position.set(0, 0, 0.168);
  const hourBody = new THREE.Mesh(
    createSwordHandGeometry(0.31, 0.048, 0.014),
    rhodiumSteelMat
  );
  const hourLume = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.17, 0.008),
    handLumeMat
  );
  hourLume.position.set(0, 0.155, 0.008);
  hourHandPivot.add(hourBody, hourLume);
  hourHandPivot.rotation.z = THREE.MathUtils.degToRad(56);

  const minuteHandPivot = new THREE.Group();
  minuteHandPivot.position.set(0, 0, 0.186);
  const minuteBody = new THREE.Mesh(
    createSwordHandGeometry(0.445, 0.038, 0.012),
    rhodiumSteelMat
  );
  const minuteLume = new THREE.Mesh(
    new THREE.BoxGeometry(0.011, 0.25, 0.007),
    handLumeMat
  );
  minuteLume.position.set(0, 0.23, 0.007);
  minuteHandPivot.add(minuteBody, minuteLume);
  minuteHandPivot.rotation.z = THREE.MathUtils.degToRad(-58);

  const secondHandPivot = new THREE.Group();
  secondHandPivot.position.set(0, 0, 0.202);
  const secondNeedle = new THREE.Mesh(
    createSwordHandGeometry(0.485, 0.013, 0.006),
    rhodiumSteelMat
  );
  const secondCounterweight = new THREE.Mesh(
    new THREE.TorusGeometry(0.022, 0.005, 8, 20),
    rhodiumSteelMat
  );
  secondCounterweight.position.set(0, -0.07, 0);
  secondHandPivot.add(secondNeedle, secondCounterweight);
  secondHandPivot.rotation.z = THREE.MathUtils.degToRad(-146);

  // Coaxial cannon pinion stack
  const pinionBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.048, 0.04, 24).rotateX(Math.PI / 2),
    rhodiumSteelMat
  );
  pinionBase.position.z = 0.184;
  const pinionCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.026, 0.024, 20).rotateX(Math.PI / 2),
    roseGoldPolishedMat
  );
  pinionCap.position.z = 0.206;

  handsGroup.add(
    hourHandPivot,
    minuteHandPivot,
    secondHandPivot,
    pinionBase,
    pinionCap
  );

  // 9. DOMED ANTI-REFLECTIVE SAPPHIRE CRYSTAL
  const crystalDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.96, 56, 28, 0, Math.PI * 2, 0, 0.65),
    crystalMat
  );
  crystalDome.rotation.x = Math.PI / 2;
  crystalDome.position.z = -0.545;
  crystalDome.renderOrder = 10;
  crystalGroup.add(crystalDome);

  let meshCount = 0;
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) meshCount += 1;
  });

  const dispose = () => {
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });
    for (const tex of instanceTextures) {
      tex.dispose();
    }
    instanceTextures.length = 0;
  };

  return {
    root,
    groups: {
      strap: strapGroup,
      caseShell: caseGroup,
      bridges: bridgesGroup,
      gears: gearTrainGroup,
      balanceCage: balanceCageGroup,
      dialRing: dialRingGroup,
      hands: handsGroup,
      bezel: bezelGroup,
      crystal: crystalGroup,
    },
    animated: {
      gears: animatedGears,
      balanceWheel: balanceWheelGroup,
      escapementWheel,
      secondHand: secondHandPivot,
      minuteHand: minuteHandPivot,
      hourHand: hourHandPivot,
      rotor: rotorPivot,
    },
    meshCount,
    materials: {
      crystal: crystalMat,
    },
    setBandVariant,
    dispose,
  };
}
