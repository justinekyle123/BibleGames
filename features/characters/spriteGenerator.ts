import * as THREE from 'three';

export type SpriteKind =
  | 'david'
  | 'moses'
  | 'ruth'
  | 'philistine'
  | 'goliath'
  | 'elder'
  | 'sheep';

export type SpritePose = 'idle' | 'walkA' | 'walkB' | 'jump' | 'action';

export interface SpriteSheetSet {
  idle: THREE.CanvasTexture;
  walkA: THREE.CanvasTexture;
  walkB: THREE.CanvasTexture;
  jump: THREE.CanvasTexture;
  action: THREE.CanvasTexture;
  dispose: () => void;
}

const INK = '#261a11';

function drawCutoutBackplate(
  ctx: CanvasRenderingContext2D,
  drawShape: (c: CanvasRenderingContext2D) => void
): void {
  // Subtle warm parchment border like a handcrafted 2D paper-standee cutout in 3D space
  ctx.save();
  ctx.shadowColor = 'rgba(247, 238, 216, 0.92)';
  ctx.shadowBlur = 0;
  const offsets: [number, number][] = [
    [-4, 0],
    [4, 0],
    [0, -4],
    [0, 4],
    [-3, -3],
    [3, -3],
    [-3, 3],
    [3, 3],
  ];
  for (const [ox, oy] of offsets) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.fillStyle = '#f4ead2';
    ctx.strokeStyle = '#f4ead2';
    drawShape(ctx);
    ctx.restore();
  }
  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawHeroPose(
  ctx: CanvasRenderingContext2D,
  kind: 'david' | 'moses' | 'ruth',
  pose: SpritePose
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);

  const legSwing = pose === 'walkA' ? 18 : pose === 'walkB' ? -18 : pose === 'jump' ? 20 : 0;
  const bob = pose === 'walkA' || pose === 'walkB' ? -8 : pose === 'jump' ? -16 : 0;
  const armRaise = pose === 'action' ? -1.05 : pose === 'jump' ? -0.45 : pose === 'walkA' ? 0.25 : -0.15;

  const paintCharacter = (outlineOnly: boolean) => {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.92 + bob);

    const fillAndStroke = (color: string) => {
      if (outlineOnly) {
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
    };

    const skin = '#c7936a';
    const tunic =
      kind === 'david' ? '#eadac0' : kind === 'moses' ? '#3a6973' : '#334a6b';
    const cloak =
      kind === 'david' ? '#9e382b' : kind === 'moses' ? '#c99b56' : '#d6a850';
    const sandal = '#4b311d';

    // Back leg
    ctx.save();
    ctx.translate(-12, -52);
    ctx.rotate((-legSwing * Math.PI) / 180);
    drawRoundedRect(ctx, -10, 0, 20, 48, 8);
    fillAndStroke(skin);
    drawRoundedRect(ctx, -12, 38, 28, 12, 5);
    fillAndStroke(sandal);
    ctx.restore();

    // Flowing cloak / cape behind torso
    ctx.beginPath();
    ctx.moveTo(-26, -156);
    ctx.quadraticCurveTo(-72 - (pose === 'action' ? 14 : 0), -106, -54, -44);
    ctx.lineTo(-10, -48);
    ctx.closePath();
    fillAndStroke(cloak);

    // Front leg
    ctx.save();
    ctx.translate(12, -52);
    ctx.rotate((legSwing * Math.PI) / 180);
    drawRoundedRect(ctx, -10, 0, 20, 48, 8);
    fillAndStroke(skin);
    drawRoundedRect(ctx, -10, 38, 30, 12, 5);
    fillAndStroke(sandal);
    ctx.restore();

    // Main tunic body (trapezoid silhouette)
    ctx.beginPath();
    ctx.moveTo(-34, -158);
    ctx.lineTo(34, -158);
    ctx.lineTo(44, -46);
    ctx.lineTo(-42, -46);
    ctx.closePath();
    fillAndStroke(tunic);

    // Sash / belt detail
    if (!outlineOnly) {
      drawRoundedRect(ctx, -39, -106, 78, 18, 6);
      fillAndStroke(cloak);
      ctx.fillStyle = '#e5be6a';
      ctx.beginPath();
      ctx.arc(8, -97, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Decorative hem band
      ctx.fillStyle = '#e0b865';
      ctx.fillRect(-39, -56, 79, 6);
    }

    // Back arm
    ctx.save();
    ctx.translate(-28, -148);
    ctx.rotate(pose === 'walkA' ? -0.35 : 0.25);
    drawRoundedRect(ctx, -9, 0, 18, 50, 8);
    fillAndStroke(skin);
    ctx.restore();

    // Head
    ctx.save();
    ctx.translate(2, -196);
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 34, 0, 0, Math.PI * 2);
    fillAndStroke(skin);

    if (kind === 'david') {
      // Thick dark curls + headband
      ctx.beginPath();
      ctx.arc(-4, -12, 33, Math.PI * 0.9, Math.PI * 2.08);
      ctx.quadraticCurveTo(30, -4, 24, -16);
      ctx.quadraticCurveTo(0, -24, -26, -8);
      ctx.closePath();
      fillAndStroke('#3b2718');
      drawRoundedRect(ctx, -33, -18, 66, 9, 4);
      fillAndStroke('#a63a2e');
    } else if (kind === 'moses') {
      // Hooded headscarf + flowing beard
      ctx.beginPath();
      ctx.arc(-4, -10, 35, Math.PI * 0.85, Math.PI * 2.1);
      ctx.lineTo(-22, 16);
      ctx.closePath();
      fillAndStroke('#e7dac0');
      ctx.beginPath();
      ctx.moveTo(-22, 8);
      ctx.quadraticCurveTo(2, 54, 26, 12);
      ctx.quadraticCurveTo(10, 22, -22, 8);
      ctx.closePath();
      fillAndStroke('#d5cfc3');
    } else {
      // Ruth woven linen headscarf & indigo band
      ctx.beginPath();
      ctx.arc(-4, -8, 36, Math.PI * 0.78, Math.PI * 2.12);
      ctx.lineTo(28, -4);
      ctx.lineTo(14, -14);
      ctx.lineTo(-24, 18);
      ctx.closePath();
      fillAndStroke('#f1e6ce');
      drawRoundedRect(ctx, -35, -18, 69, 9, 4);
      fillAndStroke('#334a6b');
    }

    // Crisp expressive eyes facing right (+X)
    if (!outlineOnly) {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(14, -2, 3.6, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(-2, -2, 3.2, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(15, -3.5, 1.4, 0, Math.PI * 2);
      ctx.arc(-1, -3.5, 1.2, 0, Math.PI * 2);
      ctx.fill();
      // Gentle determined brow & smile
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(8, 12);
      ctx.quadraticCurveTo(14, 16, 20, 12);
      ctx.stroke();
      // Cheek warmth
      ctx.fillStyle = 'rgba(182, 82, 62, 0.25)';
      ctx.beginPath();
      ctx.ellipse(20, 5, 6, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Front arm & signature prop
    ctx.save();
    ctx.translate(22, -148);
    ctx.rotate(armRaise);
    drawRoundedRect(ctx, -8, 0, 18, 52, 8);
    fillAndStroke(skin);

    if (kind === 'david') {
      // Braided leather sling & stone
      ctx.strokeStyle = outlineOnly ? '#f4ead2' : '#5e3920';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(4, 48);
      ctx.quadraticCurveTo(28, 72, 44, pose === 'action' ? 28 : 66);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(44, pose === 'action' ? 26 : 66, 9, 0, Math.PI * 2);
      fillAndStroke('#e2c88c');
    } else if (kind === 'moses') {
      // Tall sculpted cedar staff
      drawRoundedRect(ctx, 2, -62, 11, 152, 5);
      fillAndStroke('#6d4726');
      if (!outlineOnly && pose === 'action') {
        ctx.fillStyle = 'rgba(218, 240, 244, 0.72)';
        ctx.beginPath();
        ctx.arc(7, -64, 24, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Golden barley wheat sheaf
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(4, 46);
        ctx.lineTo(14 + i * 7, -14 + Math.abs(i) * 4);
        ctx.lineWidth = 5;
        ctx.strokeStyle = outlineOnly ? '#f4ead2' : '#c9942c';
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(14, -12, 18, 12, -0.2, 0, Math.PI * 2);
      fillAndStroke('#e3b857');
    }
    ctx.restore();

    ctx.restore();
  };

  drawCutoutBackplate(ctx, () => paintCharacter(true));
  paintCharacter(false);
}

function drawEnemyPose(
  ctx: CanvasRenderingContext2D,
  kind: 'philistine' | 'goliath',
  pose: SpritePose
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);

  const scale = kind === 'goliath' ? 1.16 : 0.92;
  const legSwing = pose === 'walkA' ? 14 : pose === 'walkB' ? -14 : 0;
  const bob = pose === 'walkA' || pose === 'walkB' ? -6 : 0;

  const paint = (outlineOnly: boolean) => {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.93 + bob);
    ctx.scale(scale, scale);

    const fillAndStroke = (color: string) => {
      if (outlineOnly) {
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
    };

    const bronze = kind === 'goliath' ? '#9e763a' : '#785a3a';
    const armorDark = kind === 'goliath' ? '#523426' : '#3d2a22';
    const plume = '#a63329';

    // Legs
    ctx.save();
    ctx.translate(-16, -54);
    ctx.rotate((-legSwing * Math.PI) / 180);
    drawRoundedRect(ctx, -12, 0, 24, 52, 7);
    fillAndStroke(bronze);
    ctx.restore();

    ctx.save();
    ctx.translate(16, -54);
    ctx.rotate((legSwing * Math.PI) / 180);
    drawRoundedRect(ctx, -12, 0, 24, 52, 7);
    fillAndStroke(bronze);
    ctx.restore();

    // Armored torso
    ctx.beginPath();
    ctx.moveTo(-48, -162);
    ctx.lineTo(48, -162);
    ctx.lineTo(40, -52);
    ctx.lineTo(-40, -52);
    ctx.closePath();
    fillAndStroke(bronze);

    if (!outlineOnly) {
      drawRoundedRect(ctx, -40, -108, 80, 18, 4);
      fillAndStroke(armorDark);
      // Scale armor lines
      ctx.strokeStyle = 'rgba(38,26,17,0.4)';
      ctx.lineWidth = 3;
      for (let y = -146; y <= -114; y += 16) {
        ctx.beginPath();
        ctx.moveTo(-42, y);
        ctx.lineTo(42, y);
        ctx.stroke();
      }
    }

    // Spear held raised when action
    ctx.save();
    ctx.translate(42, -138);
    ctx.rotate(pose === 'action' ? 0.9 : 0.25);
    drawRoundedRect(ctx, -5, -72, 10, 160, 4);
    fillAndStroke('#4c301c');
    ctx.beginPath();
    ctx.moveTo(0, -102);
    ctx.lineTo(14, -66);
    ctx.lineTo(-14, -66);
    ctx.closePath();
    fillAndStroke('#c4c8c9');
    ctx.restore();

    // Round bronze shield
    ctx.beginPath();
    ctx.ellipse(-44, -110, 24, 40, 0, 0, Math.PI * 2);
    fillAndStroke(bronze);
    if (!outlineOnly) {
      ctx.fillStyle = plume;
      ctx.beginPath();
      ctx.arc(-44, -110, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Helmet & feathered crest
    ctx.beginPath();
    ctx.moveTo(-18, -236);
    ctx.quadraticCurveTo(0, -278, 38, -234);
    ctx.lineTo(22, -218);
    ctx.closePath();
    fillAndStroke(plume);

    ctx.beginPath();
    ctx.arc(0, -196, 33, 0, Math.PI * 2);
    fillAndStroke(bronze);

    if (!outlineOnly) {
      ctx.fillStyle = '#241812';
      ctx.fillRect(-16, -206, 40, 16);
      ctx.fillStyle = '#f2be6b';
      ctx.beginPath();
      ctx.arc(10, -198, 4, 0, Math.PI * 2);
      ctx.arc(-4, -198, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  drawCutoutBackplate(ctx, () => paint(true));
  paint(false);
}

function drawSimpleCharacter(
  ctx: CanvasRenderingContext2D,
  kind: 'elder' | 'sheep'
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);

  const paint = (outlineOnly: boolean) => {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.92);
    const fillAndStroke = (color: string) => {
      if (outlineOnly) {
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
    };

    if (kind === 'sheep') {
      // Cozy woolly olive-hill sheep
      drawRoundedRect(ctx, -30, -34, 14, 34, 5);
      fillAndStroke('#3b2c22');
      drawRoundedRect(ctx, 18, -34, 14, 34, 5);
      fillAndStroke('#3b2c22');
      ctx.beginPath();
      ctx.ellipse(0, -56, 52, 34, 0, 0, Math.PI * 2);
      fillAndStroke('#f4ecda');
      ctx.beginPath();
      ctx.ellipse(48, -68, 22, 18, -0.2, 0, Math.PI * 2);
      fillAndStroke('#3b2c22');
      if (!outlineOnly) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(54, -72, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Sanctuary elder
      ctx.beginPath();
      ctx.moveTo(-36, -158);
      ctx.lineTo(36, -158);
      ctx.lineTo(44, -10);
      ctx.lineTo(-44, -10);
      ctx.closePath();
      fillAndStroke('#405d68');
      ctx.beginPath();
      ctx.arc(0, -192, 31, 0, Math.PI * 2);
      fillAndStroke('#c7936a');
      ctx.beginPath();
      ctx.arc(-4, -196, 33, Math.PI * 0.8, Math.PI * 2.15);
      ctx.fillStyle = '#e7dac0';
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  drawCutoutBackplate(ctx, () => paint(true));
  paint(false);
}

export function generateSpriteSet(
  kind: SpriteKind,
  maxAnisotropy: number
): SpriteSheetSet {
  const make = (pose: SpritePose): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 320;
    const ctx = canvas.getContext('2d')!;
    if (kind === 'david' || kind === 'moses' || kind === 'ruth') {
      drawHeroPose(ctx, kind, pose);
    } else if (kind === 'philistine' || kind === 'goliath') {
      drawEnemyPose(ctx, kind, pose);
    } else {
      drawSimpleCharacter(ctx, kind);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  };

  const idle = make('idle');
  const walkA = make('walkA');
  const walkB = make('walkB');
  const jump = make('jump');
  const action = make('action');

  return {
    idle,
    walkA,
    walkB,
    jump,
    action,
    dispose: () => {
      idle.dispose();
      walkA.dispose();
      walkB.dispose();
      jump.dispose();
      action.dispose();
    },
  };
}
