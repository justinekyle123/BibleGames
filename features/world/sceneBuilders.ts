import * as THREE from 'three';
import { BiomeType } from '@/features/persistence/schema';
import { TextureLibrary } from './proceduralTextures';

/**
 * Shared ground elevation query so every prop, tree, altar, and actor
 * sits flush on the ground with zero floating or clipping.
 */
export function groundHeightAt(x: number, z: number, biome: BiomeType): number {
  if (biome === 'sanctuary_courtyard') {
    return 0;
  }
  const gentleRoll = Math.sin(x * 0.085) * 0.16;
  const sideRise = z < -5.2 ? (-z - 5.2) * 0.34 : 0;
  const frontSlope = z > 5.0 ? -(z - 5.0) * 0.18 : 0;
  return gentleRoll + sideRise + frontSlope;
}

export function buildStoneArchway(tex: TextureLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    map: tex.sandstone,
    bumpMap: tex.sandstoneBump,
    bumpScale: 0.06,
    roughness: 0.86,
    metalness: 0.04,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xd9be8a,
    roughness: 0.72,
    metalness: 0.08,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xa67c37,
    roughness: 0.34,
    metalness: 0.82,
  });

  // Left & Right plinths + pillars (composite multi-part)
  for (const side of [-1, 1]) {
    const px = side * 2.15;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.55, 1.15), trimMat);
    plinth.position.set(px, 0.275, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 3.6, 0.92), stoneMat);
    pillar.position.set(px, 2.35, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    g.add(pillar);

    const capital = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.34, 1.22), trimMat);
    capital.position.set(px, 4.25, 0);
    capital.castShadow = true;
    g.add(capital);
  }

  // Arch lintel using ExtrudeGeometry with semicircular void
  const shape = new THREE.Shape();
  shape.moveTo(-2.9, 0);
  shape.lineTo(-2.9, 2.35);
  shape.lineTo(2.9, 2.35);
  shape.lineTo(2.9, 0);
  shape.lineTo(1.72, 0);
  shape.absarc(0, 0, 1.72, 0, Math.PI, false);
  shape.lineTo(-2.9, 0);

  const archGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.92,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  archGeo.translate(0, 0, -0.46);
  const arch = new THREE.Mesh(archGeo, stoneMat);
  arch.position.set(0, 4.35, 0);
  arch.castShadow = true;
  arch.receiveShadow = true;
  g.add(arch);

  // Keystone bronze medallion
  const keystone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.12, 8), bronzeMat);
  keystone.rotation.x = Math.PI / 2;
  keystone.position.set(0, 6.22, 0);
  g.add(keystone);

  // Hanging lantern ring inside arch
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), bronzeMat);
  chain.position.set(0, 5.65, 0);
  g.add(chain);

  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0xffd27a,
      emissive: 0xffa633,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    })
  );
  lamp.position.set(0, 5.2, 0);
  g.add(lamp);

  g.scale.setScalar(scale);
  return g;
}

export function buildOliveTree(tex: TextureLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    map: tex.bark,
    roughness: 0.94,
    metalness: 0.02,
  });
  const leafDark = new THREE.MeshStandardMaterial({
    color: 0x5c7246,
    roughness: 0.82,
    metalness: 0.0,
  });
  const leafLight = new THREE.MeshStandardMaterial({
    color: 0x809464,
    roughness: 0.78,
    metalness: 0.0,
  });

  // Gnarled curved trunk
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.18, 0.9, 0.06),
    new THREE.Vector3(-0.1, 1.9, -0.04),
    new THREE.Vector3(0.08, 2.7, 0.02),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.24, 7, false), trunkMat);
  trunk.castShadow = true;
  g.add(trunk);

  // Two secondary branches
  for (const [bx, bz] of [
    [-0.75, 0.2],
    [0.82, -0.15],
  ]) {
    const bc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.85, 0),
      new THREE.Vector3(bx * 0.55, 2.35, bz * 0.5),
      new THREE.Vector3(bx, 2.75, bz),
    ]);
    const branch = new THREE.Mesh(new THREE.TubeGeometry(bc, 6, 0.11, 6, false), trunkMat);
    branch.castShadow = true;
    g.add(branch);
  }

  // Layered olive crown clusters
  const clusters: [number, number, number, number, boolean][] = [
    [0, 3.2, 0, 1.05, false],
    [-0.85, 2.9, 0.25, 0.78, true],
    [0.9, 2.85, -0.2, 0.82, true],
    [0.2, 3.65, -0.15, 0.7, true],
    [-0.35, 3.35, -0.45, 0.65, false],
  ];
  for (const [x, y, z, r, isLight] of clusters) {
    const puff = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 1),
      isLight ? leafLight : leafDark
    );
    puff.position.set(x, y, z);
    puff.scale.set(1.18, 0.72, 1.02);
    puff.castShadow = true;
    puff.receiveShadow = true;
    g.add(puff);
  }

  g.scale.setScalar(scale);
  return g;
}

export function buildDatePalm(tex: TextureLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    map: tex.bark,
    color: 0x9b764e,
    roughness: 0.92,
  });
  const frondMat = new THREE.MeshStandardMaterial({
    color: 0x5c7f43,
    roughness: 0.74,
    side: THREE.DoubleSide,
  });

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.32, 1.6, 0.1),
    new THREE.Vector3(0.15, 3.4, -0.05),
    new THREE.Vector3(-0.1, 4.9, 0),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.19, 8, false), trunkMat);
  trunk.castShadow = true;
  g.add(trunk);

  // Fronds radiating from crown
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.35, 4), frondMat);
    frond.position.set(
      Math.cos(angle) * 0.95 - 0.1,
      4.95,
      Math.sin(angle) * 0.95
    );
    frond.rotation.z = -Math.cos(angle) * 1.18;
    frond.rotation.x = Math.sin(angle) * 1.18;
    frond.scale.set(0.35, 1, 1);
    frond.castShadow = true;
    g.add(frond);
  }

  g.scale.setScalar(scale);
  return g;
}

export function buildTentPavilion(tex: TextureLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const fabricMat = new THREE.MeshStandardMaterial({
    map: tex.linenStripe,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0x5a3b20,
    roughness: 0.85,
  });

  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.85, 4), fabricMat);
  roof.position.y = 2.55;
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.25, 1, 0.95);
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);

  for (const [px, pz] of [
    [-1.7, -1.2],
    [1.7, -1.2],
    [-1.7, 1.2],
    [1.7, 1.2],
  ]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.9, 6), poleMat);
    pole.position.set(px, 0.95, pz);
    pole.castShadow = true;
    g.add(pole);
  }

  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.05, 1.9),
    new THREE.MeshStandardMaterial({ color: 0x8f3427, roughness: 0.96 })
  );
  rug.position.y = 0.025;
  rug.receiveShadow = true;
  g.add(rug);

  g.scale.setScalar(scale);
  return g;
}

export function buildBronzeBrazier(tex: TextureLibrary, lit = false): {
  group: THREE.Group;
  flame: THREE.Mesh;
  light: THREE.PointLight;
} {
  const g = new THREE.Group();
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xa47834,
    roughness: 0.34,
    metalness: 0.84,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: tex.sandstone,
    roughness: 0.88,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 0.36, 8), stoneMat);
  base.position.y = 0.18;
  base.receiveShadow = true;
  base.castShadow = true;
  g.add(base);

  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.05, 8), bronzeMat);
  stand.position.y = 0.85;
  stand.castShadow = true;
  g.add(stand);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.26, 0.34, 12), bronzeMat);
  bowl.position.y = 1.48;
  bowl.castShadow = true;
  g.add(bowl);

  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.72, 8),
    new THREE.MeshStandardMaterial({
      color: 0xffd06e,
      emissive: 0xff8c24,
      emissiveIntensity: 2.0,
      roughness: 0.2,
    })
  );
  flame.position.y = 1.92;
  flame.visible = lit;
  g.add(flame);

  const light = new THREE.PointLight(0xffb44c, lit ? 5.5 : 0, 12, 1.6);
  light.position.set(0, 2.25, 0);
  g.add(light);

  return { group: g, flame, light };
}

export function buildScrollAltar(tex: TextureLibrary): {
  group: THREE.Group;
  scroll: THREE.Mesh;
  beacon: THREE.Mesh;
} {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    map: tex.sandstone,
    roughness: 0.84,
  });
  const cedarMat = new THREE.MeshStandardMaterial({
    color: 0x623e21,
    roughness: 0.72,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4a24c,
    roughness: 0.28,
    metalness: 0.88,
  });

  const step = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 1.5), stoneMat);
  step.position.y = 0.12;
  step.receiveShadow = true;
  g.add(step);

  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.02, 0.85), cedarMat);
  pedestal.position.y = 0.75;
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  g.add(pedestal);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 0.96), goldMat);
  trim.position.y = 1.28;
  g.add(trim);

  const scroll = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.12, 0.62),
    new THREE.MeshStandardMaterial({
      color: 0xf7edd2,
      emissive: 0xd4a24c,
      emissiveIntensity: 0.35,
      roughness: 0.7,
    })
  );
  scroll.position.set(0, 1.44, 0);
  scroll.rotation.x = 0.35;
  g.add(scroll);

  // Subtle vertical light guide above unvisited scroll altars
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.48, 4.5, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffd97d,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  beacon.position.y = 3.5;
  g.add(beacon);

  return { group: g, scroll, beacon };
}

export function buildPickupMesh(
  kind: 'stone' | 'wheat' | 'manna' | 'oil',
  tex: TextureLibrary
): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'stone') {
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32, 1),
      new THREE.MeshStandardMaterial({
        color: 0xe6decb,
        emissive: 0xd4a24c,
        emissiveIntensity: 0.28,
        roughness: 0.38,
        metalness: 0.15,
      })
    );
    stone.scale.set(1.2, 0.76, 1.0);
    stone.castShadow = true;
    g.add(stone);
  } else if (kind === 'wheat') {
    const sheaf = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.26, 0.72, 7),
      new THREE.MeshStandardMaterial({
        color: 0xe4b84a,
        emissive: 0xb67e1c,
        emissiveIntensity: 0.25,
        roughness: 0.72,
      })
    );
    sheaf.position.y = 0.1;
    sheaf.castShadow = true;
    g.add(sheaf);
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.04, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0x8f3427, roughness: 0.85 })
    );
    band.rotation.x = Math.PI / 2;
    g.add(band);
  } else if (kind === 'oil') {
    const flask = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.0, -0.28),
          new THREE.Vector2(0.24, -0.24),
          new THREE.Vector2(0.28, 0.0),
          new THREE.Vector2(0.12, 0.22),
          new THREE.Vector2(0.16, 0.32),
          new THREE.Vector2(0.0, 0.34),
        ],
        12
      ),
      new THREE.MeshStandardMaterial({
        color: 0xdca03e,
        emissive: 0xc27a18,
        emissiveIntensity: 0.45,
        roughness: 0.26,
        metalness: 0.4,
      })
    );
    flask.castShadow = true;
    g.add(flask);
  } else {
    const manna = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 1),
      new THREE.MeshStandardMaterial({
        color: 0xfff5dc,
        emissive: 0xf2c96b,
        emissiveIntensity: 0.55,
        roughness: 0.35,
      })
    );
    g.add(manna);
  }

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    new THREE.MeshBasicMaterial({
      map: tex.glowDisc,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  halo.position.z = -0.1;
  g.add(halo);

  return g;
}

export function buildBillboardActor(
  texture: THREE.CanvasTexture,
  width: number,
  height: number
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, height);
  // Pivot at bottom-center so actor feet sit flush on groundHeightAt(x, z)
  geo.translate(0, height * 0.5, 0);
  const mat = new THREE.MeshStandardMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.12,
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0.0,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

export function buildTreeOfLife(tex: TextureLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    map: tex.bark,
    color: 0x7c5534,
    roughness: 0.9,
  });
  const canopyEmerald = new THREE.MeshStandardMaterial({
    color: 0x4f8c47,
    roughness: 0.72,
  });
  const canopyGold = new THREE.MeshStandardMaterial({
    color: 0x99bd52,
    emissive: 0x5c721c,
    emissiveIntensity: 0.2,
    roughness: 0.65,
  });
  const fruitMat = new THREE.MeshStandardMaterial({
    color: 0xf7cf68,
    emissive: 0xd99b26,
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.35,
  });

  // Broad sculpted trunk with root buttresses
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 3.6, 10), trunkMat);
  trunk.position.y = 1.8;
  trunk.castShadow = true;
  g.add(trunk);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const root = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35, 6), trunkMat);
    root.position.set(Math.cos(a) * 0.56, 0.45, Math.sin(a) * 0.56);
    root.rotation.z = -Math.cos(a) * 0.55;
    root.rotation.x = Math.sin(a) * 0.55;
    g.add(root);
  }

  // Sweeping layered canopy
  const crowns: [number, number, number, number, boolean][] = [
    [0, 4.4, 0, 2.0, false],
    [-1.65, 3.95, 0.25, 1.3, true],
    [1.65, 3.9, -0.2, 1.35, true],
    [0.2, 5.35, -0.1, 1.25, true],
    [-0.8, 4.75, -0.6, 1.1, false],
    [0.85, 4.7, 0.55, 1.05, false],
  ];
  for (const [x, y, z, r, isGold] of crowns) {
    const m = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 1),
      isGold ? canopyGold : canopyEmerald
    );
    m.position.set(x, y, z);
    m.scale.set(1.16, 0.74, 1.04);
    m.castShadow = true;
    g.add(m);
  }

  // Luminous golden fruits hanging beneath canopy
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), fruitMat);
    fruit.position.set(Math.cos(a) * 1.65, 3.35 + (i % 2) * 0.4, Math.sin(a) * 1.1);
    g.add(fruit);
  }

  const light = new THREE.PointLight(0xffd778, 5.2, 16, 1.5);
  light.position.set(0, 4.2, 1.2);
  g.add(light);

  g.scale.setScalar(scale);
  return g;
}

export function buildRainbowArc(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const colors = [0xd45b4e, 0xe8a048, 0xf2d15b, 0x6fb068, 0x4b92b5];
  colors.forEach((hex, idx) => {
    const r = 11.5 - idx * 0.42;
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.2, 8, 42, Math.PI),
      new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    g.add(arc);
  });
  g.scale.setScalar(scale);
  return g;
}

export function buildBurningBush(tex: TextureLibrary, scale = 1): {
  group: THREE.Group;
  flames: THREE.Mesh[];
  light: THREE.PointLight;
} {
  const g = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({
    map: tex.sandstone,
    color: 0xa86b42,
    roughness: 0.92,
  });
  const shrubMat = new THREE.MeshStandardMaterial({
    color: 0x5c4f2b,
    roughness: 0.88,
  });

  const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 1), rockMat);
  mound.scale.set(1.45, 0.62, 1.05);
  mound.position.y = 0.55;
  mound.receiveShadow = true;
  mound.castShadow = true;
  g.add(mound);

  for (const [bx, by, bz, r] of [
    [0, 1.45, 0, 0.85],
    [-0.65, 1.25, 0.15, 0.62],
    [0.62, 1.3, -0.1, 0.66],
  ]) {
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), shrubMat);
    leaf.position.set(bx, by, bz);
    leaf.castShadow = true;
    g.add(leaf);
  }

  const flames: THREE.Mesh[] = [];
  const flameColors = [0xffcf58, 0xff8c2b, 0xff5a1f];
  for (let i = 0; i < 6; i++) {
    const fm = new THREE.Mesh(
      new THREE.ConeGeometry(0.28 + (i % 2) * 0.1, 1.05 + (i % 3) * 0.25, 7),
      new THREE.MeshBasicMaterial({
        color: flameColors[i % flameColors.length],
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      })
    );
    const a = (i / 6) * Math.PI * 2;
    fm.position.set(Math.cos(a) * 0.48, 1.9 + (i % 2) * 0.25, Math.sin(a) * 0.35);
    g.add(fm);
    flames.push(fm);
  }

  const light = new THREE.PointLight(0xff9d3a, 7.5, 18, 1.4);
  light.position.set(0, 2.5, 0.6);
  g.add(light);

  g.scale.setScalar(scale);
  return { group: g, flames, light };
}

