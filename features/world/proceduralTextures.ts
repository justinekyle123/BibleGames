import * as THREE from 'three';

function createCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export interface TextureLibrary {
  sandstone: THREE.CanvasTexture;
  sandstoneBump: THREE.CanvasTexture;
  edenGround: THREE.CanvasTexture;
  elahGround: THREE.CanvasTexture;
  seaGround: THREE.CanvasTexture;
  bethlehemGround: THREE.CanvasTexture;
  sanctuaryFloor: THREE.CanvasTexture;
  canyonGround: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  linenStripe: THREE.CanvasTexture;
  bark: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  glowDisc: THREE.CanvasTexture;
  dispose: () => void;
}

export function createTextureLibrary(maxAnisotropy: number): TextureLibrary {
  const all: THREE.Texture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    all.push(t);
    return t;
  };

  // 1. Ashlar sandstone blocks
  const [stoneC, sCtx] = createCanvas(512);
  const [stoneB, sbCtx] = createCanvas(512);
  sCtx.fillStyle = '#c8a675';
  sCtx.fillRect(0, 0, 512, 512);
  sbCtx.fillStyle = '#808080';
  sbCtx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const colW = 512 / cols;
    const offset = r % 2 === 0 ? 0 : colW / 2;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const shade = (Math.random() - 0.5) * 24;
      sCtx.fillStyle = `rgb(${208 + shade}, ${172 + shade * 0.85}, ${120 + shade * 0.65})`;
      sCtx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);
      // Warm chisel speckles
      for (let i = 0; i < 45; i++) {
        const px = x + 6 + Math.random() * (colW - 12);
        const py = y + 6 + Math.random() * (rowH - 12);
        sCtx.fillStyle = Math.random() > 0.5 ? 'rgba(92,62,28,0.12)' : 'rgba(255,244,218,0.12)';
        sCtx.fillRect(px, py, 3 + Math.random() * 6, 2);
      }
      sCtx.strokeStyle = 'rgba(72, 48, 22, 0.45)';
      sCtx.lineWidth = 4;
      sCtx.strokeRect(x + 1, y + 1, colW - 2, rowH - 2);

      sbCtx.fillStyle = `rgb(${155 + shade}, ${155 + shade}, ${155 + shade})`;
      sbCtx.fillRect(x + 4, y + 4, colW - 8, rowH - 8);
      sbCtx.strokeStyle = '#222222';
      sbCtx.lineWidth = 5;
      sbCtx.strokeRect(x + 1, y + 1, colW - 2, rowH - 2);
    }
  }
  const sandstone = track(finalizeTexture(stoneC, maxAnisotropy, 1, 1, true));
  const sandstoneBump = track(finalizeTexture(stoneB, maxAnisotropy, 1, 1, false));

  // Helper for painted earth/grass ground textures
  const makeGround = (
    base: string,
    patches: string[],
    speckA: string,
    speckB: string,
    repeatX: number,
    repeatY: number,
    addPathBand = false
  ) => {
    const [c, ctx] = createCanvas(512);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = patches[i % patches.length];
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * 512,
        Math.random() * 512,
        24 + Math.random() * 75,
        14 + Math.random() * 40,
        Math.random() * Math.PI,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    if (addPathBand) {
      const grad = ctx.createLinearGradient(0, 140, 0, 370);
      grad.addColorStop(0, 'rgba(205, 174, 122, 0)');
      grad.addColorStop(0.2, 'rgba(205, 174, 122, 0.42)');
      grad.addColorStop(0.5, 'rgba(218, 189, 138, 0.56)');
      grad.addColorStop(0.8, 'rgba(205, 174, 122, 0.42)');
      grad.addColorStop(1, 'rgba(205, 174, 122, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 140, 512, 230);
    }
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? speckA : speckB;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 4, 2 + Math.random() * 3);
    }
    return track(finalizeTexture(c, maxAnisotropy, repeatX, repeatY, true));
  };

  const edenGround = makeGround(
    '#5c8549',
    ['rgba(122,162,78,0.34)', 'rgba(66,112,56,0.32)', 'rgba(182,198,96,0.18)'],
    'rgba(40, 68, 30, 0.22)',
    'rgba(246, 232, 160, 0.24)',
    14,
    2,
    true
  );

  const elahGround = makeGround(
    '#c6ab76',
    ['rgba(116,133,76,0.22)', 'rgba(182,148,92,0.28)', 'rgba(148,154,96,0.16)'],
    'rgba(78, 56, 30, 0.22)',
    'rgba(246, 232, 196, 0.22)',
    8,
    2,
    true
  );

  const seaGround = makeGround(
    '#bfa273',
    ['rgba(68,125,134,0.24)', 'rgba(155,126,86,0.32)', 'rgba(95,148,154,0.16)'],
    'rgba(48, 72, 76, 0.2)',
    'rgba(232, 224, 200, 0.25)',
    8,
    2,
    true
  );

  const bethlehemGround = makeGround(
    '#b89c5e',
    ['rgba(196,158,68,0.28)', 'rgba(98,118,58,0.24)', 'rgba(158,120,54,0.22)'],
    'rgba(74, 52, 22, 0.2)',
    'rgba(255, 226, 148, 0.24)',
    8,
    2,
    true
  );

  const canyonGround = makeGround(
    '#c48758',
    ['rgba(164,96,58,0.26)', 'rgba(218,162,108,0.28)', 'rgba(128,74,46,0.18)'],
    'rgba(72, 36, 20, 0.25)',
    'rgba(248, 214, 168, 0.22)',
    10,
    2,
    true
  );

  // Sanctuary carved limestone courtyard tiles
  const [sfC, sfCtx] = createCanvas(512);
  sfCtx.fillStyle = '#9e927f';
  sfCtx.fillRect(0, 0, 512, 512);
  const tiles = 4;
  const tileS = 512 / tiles;
  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      const shade = ((r + c) % 2 === 0 ? 10 : -8) + (Math.random() - 0.5) * 14;
      sfCtx.fillStyle = `rgb(${164 + shade}, ${150 + shade}, ${128 + shade})`;
      sfCtx.fillRect(c * tileS + 4, r * tileS + 4, tileS - 8, tileS - 8);
      sfCtx.strokeStyle = 'rgba(212, 162, 76, 0.18)';
      sfCtx.lineWidth = 2;
      sfCtx.strokeRect(c * tileS + 14, r * tileS + 14, tileS - 28, tileS - 28);
      sfCtx.strokeStyle = 'rgba(42, 34, 26, 0.5)';
      sfCtx.lineWidth = 4;
      sfCtx.strokeRect(c * tileS + 2, r * tileS + 2, tileS - 4, tileS - 4);
    }
  }
  const sanctuaryFloor = track(finalizeTexture(sfC, maxAnisotropy, 6, 2, true));

  // Water shimmer texture
  const [wC, wCtx] = createCanvas(512);
  const wg = wCtx.createLinearGradient(0, 0, 0, 512);
  wg.addColorStop(0, '#1e5f70');
  wg.addColorStop(0.5, '#2d8294');
  wg.addColorStop(1, '#1a5262');
  wCtx.fillStyle = wg;
  wCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    wCtx.strokeStyle = i % 3 === 0 ? 'rgba(220,248,252,0.38)' : 'rgba(130,210,224,0.22)';
    wCtx.lineWidth = 2 + Math.random() * 4;
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    wCtx.beginPath();
    wCtx.moveTo(x - 28, y);
    wCtx.quadraticCurveTo(x, y - 8, x + 28, y);
    wCtx.stroke();
  }
  const water = track(finalizeTexture(wC, maxAnisotropy, 3, 1, true));

  // Woven tent linen stripes
  const [lC, lCtx] = createCanvas(256);
  lCtx.fillStyle = '#e7d7b8';
  lCtx.fillRect(0, 0, 256, 256);
  const stripes = [
    { y: 20, h: 24, c: '#8d3629' },
    { y: 74, h: 16, c: '#2d5c66' },
    { y: 120, h: 26, c: '#b88636' },
    { y: 184, h: 22, c: '#8d3629' },
  ];
  for (const s of stripes) {
    lCtx.fillStyle = s.c;
    lCtx.fillRect(0, s.y, 256, s.h);
  }
  lCtx.strokeStyle = 'rgba(60, 42, 24, 0.1)';
  lCtx.lineWidth = 2;
  for (let x = 0; x < 256; x += 8) {
    lCtx.beginPath();
    lCtx.moveTo(x, 0);
    lCtx.lineTo(x, 256);
    lCtx.stroke();
  }
  const linenStripe = track(finalizeTexture(lC, maxAnisotropy, 1, 1, true));

  // Bark
  const [bC, bCtx] = createCanvas(256);
  bCtx.fillStyle = '#5e442c';
  bCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 65; i++) {
    bCtx.fillStyle = i % 2 === 0 ? '#49321e' : '#735638';
    bCtx.fillRect(Math.random() * 256, 0, 3 + Math.random() * 9, 256);
  }
  const bark = track(finalizeTexture(bC, maxAnisotropy, 1, 2, true));

  // Contact shadow soft radial plane
  const [csC, csCtx] = createCanvas(128);
  const csg = csCtx.createRadialGradient(64, 64, 4, 64, 64, 60);
  csg.addColorStop(0, 'rgba(22, 14, 8, 0.62)');
  csg.addColorStop(0.55, 'rgba(22, 14, 8, 0.28)');
  csg.addColorStop(1, 'rgba(22, 14, 8, 0)');
  csCtx.fillStyle = csg;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(csC);
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  all.push(contactShadow);

  // Warm glow disc for pickups/braziers/shrines
  const [glC, glCtx] = createCanvas(128);
  const glg = glCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
  glg.addColorStop(0, 'rgba(255, 240, 185, 0.95)');
  glg.addColorStop(0.4, 'rgba(232, 178, 72, 0.45)');
  glg.addColorStop(1, 'rgba(232, 178, 72, 0)');
  glCtx.fillStyle = glg;
  glCtx.fillRect(0, 0, 128, 128);
  const glowDisc = new THREE.CanvasTexture(glC);
  glowDisc.colorSpace = THREE.SRGBColorSpace;
  all.push(glowDisc);

  return {
    sandstone,
    sandstoneBump,
    edenGround,
    elahGround,
    seaGround,
    bethlehemGround,
    sanctuaryFloor,
    canyonGround,
    water,
    linenStripe,
    bark,
    contactShadow,
    glowDisc,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
