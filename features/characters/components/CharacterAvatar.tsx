'use client';

import { useEffect, useRef } from 'react';
import { AvatarCustomization } from '@/features/persistence/schema';

interface CharacterAvatarProps {
  avatar: AvatarCustomization;
  variant?: 'portrait' | 'full';
  size?: number;
  className?: string;
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

function drawCharacter(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  avatar: AvatarCustomization,
  variant: 'portrait' | 'full'
) {
  ctx.clearRect(0, 0, w, h);

  // Subtle warm painted vignette backdrop
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, w * 0.08, w * 0.5, h * 0.5, w * 0.72);
  if (variant === 'portrait') {
    bg.addColorStop(0, '#f3e5c3');
    bg.addColorStop(0.65, '#cbb182');
    bg.addColorStop(1, '#5e4327');
  } else {
    bg.addColorStop(0, '#f8eed6');
    bg.addColorStop(0.68, '#dfd0ae');
    bg.addColorStop(1, '#b89b6d');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  if (variant === 'portrait') {
    ctx.translate(w * 0.5, h * 0.74);
    const s = (w / 100) * 1.48;
    ctx.scale(s, s);
  } else {
    // Ground contact shadow on parchment pedestal
    ctx.fillStyle = 'rgba(42, 28, 14, 0.22)';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.89, w * 0.24, h * 0.036, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(w * 0.5, h * 0.87);
    const s = Math.min(w, h) / 145;
    ctx.scale(s, s);
  }

  const ink = '#24180f';
  const robe = avatar.robe_color || '#8f3427';
  const robeDark = shadeHex(robe, 0.72);
  const robeLight = shadeHex(robe, 1.16);
  const cloak = avatar.cloak_color || '#d4a24c';
  const cloakDark = shadeHex(cloak, 0.76);
  const skin = avatar.skin_tone || '#d4a37a';
  const skinDark = shadeHex(skin, 0.82);
  const hair = avatar.hair_color || '#3d2817';
  const isBearded = avatar.avatar_preset === 'deliverer' || avatar.avatar_preset === 'scribe';
  const isGleaner = avatar.avatar_preset === 'gleaner';

  // Crisp paper-standee outer halo stroke
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Back flowing cloak tail
  ctx.fillStyle = cloakDark;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-18, -72);
  ctx.quadraticCurveTo(-31, -40, -28, -10);
  ctx.lineTo(-10, -14);
  ctx.lineTo(-6, -68);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sandals & legs (visible in full variant)
  if (variant === 'full') {
    ctx.fillStyle = skinDark;
    ctx.fillRect(-10, -18, 7, 13);
    ctx.fillRect(4, -18, 7, 13);
    ctx.fillStyle = '#4a3019';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-13, -7, 13, 6, 3);
    ctx.roundRect(2, -7, 13, 6, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Main tunic / robe silhouette
  ctx.fillStyle = robe;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-15, -72);
  ctx.lineTo(15, -72);
  ctx.lineTo(isGleaner ? 24 : 21, -15);
  ctx.quadraticCurveTo(0, -10, isGleaner ? -24 : -21, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Painted robe fold highlights
  ctx.fillStyle = robeLight;
  ctx.beginPath();
  ctx.moveTo(-6, -70);
  ctx.lineTo(2, -70);
  ctx.lineTo(4, -16);
  ctx.lineTo(-8, -17);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = robeDark;
  ctx.beginPath();
  ctx.moveTo(8, -68);
  ctx.lineTo(14, -68);
  ctx.lineTo(19, -17);
  ctx.lineTo(10, -16);
  ctx.closePath();
  ctx.fill();

  // Embroidered hem border
  ctx.fillStyle = cloak;
  ctx.fillRect(-19, -23, 38, 4.5);

  // Diagonal cloak sash across shoulder
  ctx.fillStyle = cloak;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-16, -73);
  ctx.lineTo(-4, -73);
  ctx.lineTo(19, -39);
  ctx.lineTo(11, -33);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Waist belt / cord
  ctx.fillStyle = '#3b2514';
  ctx.fillRect(-16, -48, 32, 5.5);
  ctx.fillStyle = '#e5be6a';
  ctx.fillRect(-3.5, -48.5, 7, 6.5);

  // Left arm & right arm
  ctx.fillStyle = robe;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.roundRect(-24, -71, 10, 26, 4);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(14, -71, 10, 26, 4);
  ctx.fill();
  ctx.stroke();

  // Hands
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(-19, -43, 4.2, 0, Math.PI * 2);
  ctx.arc(19, -43, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Neck
  ctx.fillStyle = skinDark;
  ctx.fillRect(-5, -79, 10, 9);

  // Head
  ctx.fillStyle = skin;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.ellipse(0, -90, 14.5, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Back hair under headwear
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.ellipse(0, -95, 15, 12, 0, Math.PI * 0.92, Math.PI * 2.08);
  ctx.fill();
  if (isGleaner) {
    ctx.beginPath();
    ctx.roundRect(-15, -94, 7, 22, 3);
    ctx.roundRect(8, -94, 7, 22, 3);
    ctx.fill();
  }

  // Eyes, brows, and warm expression
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(-5.2, -89.5, 1.85, 0, Math.PI * 2);
  ctx.arc(5.2, -89.5, 1.85, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff9ee';
  ctx.beginPath();
  ctx.arc(-5.8, -90.1, 0.65, 0, Math.PI * 2);
  ctx.arc(4.6, -90.1, 0.65, 0, Math.PI * 2);
  ctx.fill();

  // Soft cheeks
  ctx.fillStyle = 'rgba(180, 92, 68, 0.22)';
  ctx.beginPath();
  ctx.ellipse(-8.5, -85, 3, 1.6, 0, 0, Math.PI * 2);
  ctx.ellipse(8.5, -85, 3, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Brows
  ctx.strokeStyle = shadeHex(hair, 0.85);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-8.5, -93.5);
  ctx.lineTo(-2.5, -93);
  ctx.moveTo(2.5, -93);
  ctx.lineTo(8.5, -93.5);
  ctx.stroke();

  // Beard for Deliverer / Scribe presets
  if (isBearded) {
    ctx.fillStyle = hair;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-11, -84);
    ctx.quadraticCurveTo(0, -68, 11, -84);
    ctx.quadraticCurveTo(6, -79, 0, -79);
    ctx.quadraticCurveTo(-6, -79, -11, -84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Gentle smile
  ctx.strokeStyle = shadeHex(skinDark, 0.68);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -83.5, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Headwear styles
  if (avatar.headwear_style === 'headcloth') {
    ctx.fillStyle = '#efe3c6';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-16, -96);
    ctx.quadraticCurveTo(0, -112, 16, -96);
    ctx.lineTo(18, -74);
    ctx.lineTo(13, -78);
    ctx.lineTo(12, -93);
    ctx.quadraticCurveTo(0, -100, -12, -93);
    ctx.lineTo(-13, -78);
    ctx.lineTo(-18, -74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Woven headcord band
    ctx.fillStyle = cloak;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(-15, -102, 30, 5, 2.5);
    ctx.fill();
    ctx.stroke();
  } else if (avatar.headwear_style === 'turban') {
    ctx.fillStyle = cloak;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, -101, 17, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#efe2be';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-14, -100);
    ctx.quadraticCurveTo(0, -109, 14, -99);
    ctx.moveTo(-13, -104);
    ctx.quadraticCurveTo(0, -96, 13, -104);
    ctx.stroke();
  } else if (avatar.headwear_style === 'circlet') {
    ctx.fillStyle = '#e6be62';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-15, -100, 30, 5, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3b92a1';
    ctx.beginPath();
    ctx.moveTo(0, -102.5);
    ctx.lineTo(3.5, -97.5);
    ctx.lineTo(0, -93.5);
    ctx.lineTo(-3.5, -97.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Carried Accessories (drawn on right side)
  if (avatar.accessory_style === 'staff') {
    ctx.strokeStyle = '#6b4726';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(26, -6);
    ctx.lineTo(24, -106);
    ctx.quadraticCurveTo(24, -116, 14, -114);
    ctx.stroke();
    ctx.strokeStyle = '#c59c63';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(25.2, -10);
    ctx.lineTo(23.2, -104);
    ctx.stroke();
  } else if (avatar.accessory_style === 'scroll') {
    ctx.fillStyle = '#f2e4bf';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(14, -56, 16, 20, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9c6e2c';
    ctx.fillRect(12, -57, 20, 4);
    ctx.fillRect(12, -39, 20, 4);
    ctx.fillStyle = '#b43e2d';
    ctx.beginPath();
    ctx.arc(22, -46, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (avatar.accessory_style === 'sling') {
    ctx.strokeStyle = '#694022';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(19, -43);
    ctx.quadraticCurveTo(30, -32, 31, -55);
    ctx.quadraticCurveTo(32, -62, 24, -60);
    ctx.stroke();
    ctx.fillStyle = '#b5ab98';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(30, -56, 4.5, 3.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (avatar.accessory_style === 'lamp') {
    // Soft oil lamp glow halo
    const glow = ctx.createRadialGradient(27, -50, 2, 27, -50, 19);
    glow.addColorStop(0, 'rgba(255, 210, 96, 0.85)');
    glow.addColorStop(1, 'rgba(255, 190, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(27, -50, 19, 0, Math.PI * 2);
    ctx.fill();

    // Clay lamp body
    ctx.fillStyle = '#b8683a';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(24, -44, 9, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flame
    ctx.fillStyle = '#ffcf5c';
    ctx.beginPath();
    ctx.moveTo(31, -46);
    ctx.quadraticCurveTo(35, -52, 31, -57);
    ctx.quadraticCurveTo(27, -52, 31, -46);
    ctx.fill();
  }

  ctx.restore();
}

export function CharacterAvatar({
  avatar,
  variant = 'portrait',
  size = 44,
  className = '',
}: CharacterAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const w = size;
  const h = variant === 'full' ? Math.round(size * 1.2) : size;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawCharacter(ctx, w, h, avatar, variant);
  }, [w, h, avatar, variant]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: w, height: h }}
      aria-hidden="true"
      className={className}
    />
  );
}
