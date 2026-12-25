import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BiomeType, HydratedBibleBook, HydratedLevel } from '@/features/persistence/schema';
import { SoundEngine } from '@/features/audio/soundEngine';
import {
  generateSpriteSet,
  SpriteKind,
  SpriteSheetSet,
} from '@/features/characters/spriteGenerator';
import { createTextureLibrary, TextureLibrary } from '@/features/world/proceduralTextures';
import {
  buildBillboardActor,
  buildBronzeBrazier,
  buildBurningBush,
  buildDatePalm,
  buildOliveTree,
  buildPickupMesh,
  buildRainbowArc,
  buildScrollAltar,
  buildStoneArchway,
  buildTentPavilion,
  buildTreeOfLife,
  groundHeightAt,
} from '@/features/world/sceneBuilders';
import { EngineCallbacks, GameScreen, VirtualInput } from './types';

interface Collectible {
  mesh: THREE.Group;
  shadow: THREE.Mesh;
  x: number;
  z: number;
  baseY: number;
  kind: 'stone' | 'wheat' | 'manna' | 'oil';
  collected: boolean;
  phase: number;
}

interface Beacon {
  group: THREE.Group;
  flame: THREE.Mesh;
  light: THREE.PointLight;
  x: number;
  z: number;
  lit: boolean;
}

interface ScrollShrine {
  group: THREE.Group;
  scroll: THREE.Mesh;
  beacon: THREE.Mesh;
  x: number;
  z: number;
  shrineIndex: number;
  answered: boolean;
}

interface Hazard {
  mesh: THREE.Object3D;
  shadow: THREE.Mesh;
  x: number;
  z: number;
  y: number;
  vx: number;
  vz: number;
  baseX: number;
  rangeX: number;
  kind: 'patrol' | 'boulder' | 'bramble' | 'wave';
  hp: number;
  flashTimer: number;
  alive: boolean;
  phase: number;
  sprites?: SpriteSheetSet;
}

interface Projectile {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  life: number;
  active: boolean;
}

interface Shockwave {
  mesh: THREE.Mesh;
  x: number;
  z: number;
  radius: number;
  maxRadius: number;
  speed: number;
  active: boolean;
  hitPlayer: boolean;
}

interface Particle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  active: boolean;
}

// Module-level reusable math helpers (zero GC inside animation loop)
const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class CovenantGameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private sound: SoundEngine;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private keyLight: THREE.DirectionalLight;
  private fillLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private textures: TextureLibrary;
  private spriteCache = new Map<SpriteKind, SpriteSheetSet>();

  private worldGroup = new THREE.Group();
  private heroGroup = new THREE.Group();
  private heroMesh: THREE.Mesh | null = null;
  private heroShadow: THREE.Mesh | null = null;
  private currentHeroSprites: SpriteSheetSet | null = null;
  private seaWalls: THREE.Mesh[] = [];
  private archGoal: THREE.Group | null = null;
  private waterMesh: THREE.Mesh | null = null;

  private collectibles: Collectible[] = [];
  private beacons: Beacon[] = [];
  private shrines: ScrollShrine[] = [];
  private hazards: Hazard[] = [];
  private projectiles: Projectile[] = [];
  private shockwaves: Shockwave[] = [];
  private particles: Particle[] = [];

  private boss: {
    mesh: THREE.Mesh;
    shadow: THREE.Mesh;
    x: number;
    z: number;
    hp: number;
    maxHp: number;
    timer: number;
    windup: number;
    flashTimer: number;
    alive: boolean;
  } | null = null;

  private screen: GameScreen = 'title';
  private level: HydratedLevel | null = null;
  private activeBook: HydratedBibleBook | null = null;
  private biome: BiomeType = 'elah_valley';
  private frameId = 0;
  private disposed = false;
  private lastTime = 0;
  private worldTime = 0;
  private hudEmitTimer = 0;
  private quizTargetX = 0;
  private burningBushFlames: THREE.Mesh[] = [];
  private quizSpacing = 5.0;

  // Player kinematics
  private px = 0;
  private py = 0;
  private pz = 0;
  private vx = 0;
  private vy = 0;
  private vz = 0;
  private facing = 1; // 1 right, -1 left
  private flipAngle = 0;
  private grounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private actionCooldown = 0;
  private actionAnimTimer = 0;
  private squashX = 1;
  private squashY = 1;
  private invulnTimer = 0;
  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private footstepTimer = 0;
  private walkCycle = 0;
  private oilRatio = 1;
  private endlessSpawnX = 24;

  // Stats & progression
  private health = 5;
  private maxHealth = 5;
  private score = 0;
  private combo = 1;
  private comboTimer = 0;
  private objectiveCurrent = 0;
  private objectiveTarget = 5;
  private elapsedSec = 0;
  private timeRemaining: number | null = null;
  private midStoryFired = false;
  private distanceMax = 0;
  private bannerText: string | null = null;
  private bannerRef: string | null = null;
  private bannerTimer = 0;

  // Input state
  private heldKeys = new Set<string>();
  private virtualInput: VirtualInput = {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpPressed: false,
    actionPressed: false,
    interactPressed: false,
  };
  private justPressedJump = false;
  private justPressedAction = false;
  private justPressedInteract = false;

  // Camera
  private camPos = new THREE.Vector3(-4, 6.2, 13.8);
  private camLook = new THREE.Vector3(2, 1.4, -0.5);

  constructor(
    container: HTMLElement,
    sound: SoundEngine,
    callbacks: EngineCallbacks
  ) {
    this.container = container;
    this.sound = sound;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xe6c893);
    this.scene.fog = new THREE.FogExp2(0xe6c893, 0.017);

    // Mandatory RoomEnvironment studio IBL for rich metalness & warm-cool contrast
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.2, 140);
    this.camera.position.copy(this.camPos);

    // 3-point warm/cool lighting rig
    this.keyLight = new THREE.DirectionalLight(0xffe1ae, 2.2);
    this.keyLight.position.set(16, 26, 14);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 75;
    this.keyLight.shadow.camera.left = -22;
    this.keyLight.shadow.camera.right = 22;
    this.keyLight.shadow.camera.top = 18;
    this.keyLight.shadow.camera.bottom = -18;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.fillLight = new THREE.HemisphereLight(0x9bc4e2, 0x82623c, 0.95);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0xffcf88, 0.65);
    this.rimLight.position.set(-14, 12, -16);
    this.scene.add(this.rimLight);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createTextureLibrary(maxAniso);

    // Pre-generate crisp flat 2D sprites
    const kinds: SpriteKind[] = ['david', 'moses', 'ruth', 'philistine', 'goliath', 'elder', 'sheep'];
    for (const k of kinds) {
      this.spriteCache.set(k, generateSpriteSet(k, maxAniso));
    }

    this.scene.add(this.worldGroup);
    this.scene.add(this.heroGroup);

    this.initPools();
    this.buildTitleDiorama();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.lastTime = performance.now();
    this.tick(this.lastTime);
  }

  private initPools(): void {
    // Pooled projectiles (sling stones / staff waves)
    const projGeo = new THREE.SphereGeometry(0.18, 8, 8);
    const projMat = new THREE.MeshStandardMaterial({
      color: 0xf4e3be,
      emissive: 0xd4a24c,
      emissiveIntensity: 0.75,
      roughness: 0.3,
    });
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(projGeo, projMat);
      m.visible = false;
      this.scene.add(m);
      this.projectiles.push({
        mesh: m,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        life: 0,
        active: false,
      });
    }

    // Pooled particle dust/sparkles
    const partGeo = new THREE.OctahedronGeometry(0.12, 0);
    for (let i = 0; i < 42; i++) {
      const pm = new THREE.Mesh(
        partGeo,
        new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.9 })
      );
      pm.visible = false;
      this.scene.add(pm);
      this.particles.push({
        mesh: pm,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.5,
        active: false,
      });
    }

    // Pooled shockwave rings
    const ringGeo = new THREE.RingGeometry(0.75, 1.0, 28);
    ringGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const rm = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({
          color: 0xe68438,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      rm.visible = false;
      this.scene.add(rm);
      this.shockwaves.push({
        mesh: rm,
        x: 0,
        z: 0,
        radius: 0.5,
        maxRadius: 9,
        speed: 6,
        active: false,
        hitPlayer: false,
      });
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
  }

  private handleResize = (): void => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
      ].includes(code)
    ) {
      e.preventDefault();
    }
    this.sound.unlock();
    if (!this.heldKeys.has(code)) {
      if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
        if (code === 'Space') this.justPressedJump = true;
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyJ' || code === 'KeyK') {
        this.justPressedAction = true;
      }
      if (code === 'KeyE' || code === 'Enter') {
        this.justPressedInteract = true;
      }
    }
    this.heldKeys.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
  };

  private handleBlur = (): void => {
    this.heldKeys.clear();
    this.virtualInput.left = false;
    this.virtualInput.right = false;
    this.virtualInput.up = false;
    this.virtualInput.down = false;
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
  };

  public setVirtualInput(patch: Partial<VirtualInput>): void {
    this.sound.unlock();
    if (patch.jumpPressed) this.justPressedJump = true;
    if (patch.actionPressed) this.justPressedAction = true;
    if (patch.interactPressed) this.justPressedInteract = true;
    if (patch.left !== undefined) this.virtualInput.left = patch.left;
    if (patch.right !== undefined) this.virtualInput.right = patch.right;
    if (patch.up !== undefined) this.virtualInput.up = patch.up;
    if (patch.down !== undefined) this.virtualInput.down = patch.down;
  }

  public setScreen(screen: GameScreen): void {
    this.screen = screen;
    if (screen === 'title' || screen === 'modes' || screen === 'journey' || screen === 'relics') {
      this.sound.setBiomeAmbience('elah_valley', false);
      if (this.level || this.activeBook) {
        this.buildTitleDiorama();
        this.level = null;
        this.activeBook = null;
      }
    } else if (screen === 'playing' && this.level) {
      this.sound.setBiomeAmbience(this.biome, true);
    } else if (screen === 'quiz' && this.activeBook) {
      this.sound.setBiomeAmbience(this.biome, true);
    } else {
      this.sound.setBiomeAmbience(this.biome, false);
    }
  }

  public startBookQuizWorld(book: HydratedBibleBook): void {
    this.sound.unlock();
    this.clearWorld();
    this.level = null;
    this.activeBook = book;
    const biome = book.biome_type;
    this.configureAtmosphere(biome);
    this.sound.setBiomeAmbience(biome, true);

    const worldLen = book.total_questions * this.quizSpacing + 18;
    this.buildGroundAndHorizon(worldLen, biome);

    if (biome === 'eden_garden') {
      // Crystal River of Eden flowing peacefully along the back edge
      const waterGeo = new THREE.PlaneGeometry(worldLen + 36, 3.8);
      waterGeo.rotateX(-Math.PI / 2);
      this.waterMesh = new THREE.Mesh(
        waterGeo,
        new THREE.MeshStandardMaterial({
          map: this.textures.water,
          color: 0x5cc9d6,
          roughness: 0.16,
          metalness: 0.18,
          transparent: true,
          opacity: 0.88,
        })
      );
      this.waterMesh.position.set(worldLen * 0.5, 0.06, -6.2);
      this.worldGroup.add(this.waterMesh);

      // Luminous Tree of Life landmark & Covenant Rainbow Arc
      const treeOfLife = buildTreeOfLife(this.textures, 1.45);
      treeOfLife.position.set(22, groundHeightAt(22, -4.6, biome), -4.6);
      this.worldGroup.add(treeOfLife);

      const rainbow = buildRainbowArc(1.25);
      rainbow.position.set(worldLen * 0.55, 0.5, -19);
      this.worldGroup.add(rainbow);

      for (let x = -4; x < worldLen + 8; x += 12.0) {
        const tree = buildOliveTree(this.textures, 0.95 + Math.abs(Math.sin(x)) * 0.45);
        const tz = Math.round(x) % 24 === 0 ? -4.8 : -7.9;
        tree.position.set(x, groundHeightAt(x, tz, biome), tz);
        this.worldGroup.add(tree);
      }

      // Blooming golden garden flora
      const flowerGeo = new THREE.OctahedronGeometry(0.16, 0);
      const flowerMat = new THREE.MeshBasicMaterial({ color: 0xf6d56b });
      const flowerCount = 60;
      const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < flowerCount; i++) {
        const fx = -2 + (i / flowerCount) * worldLen;
        const fz = (i % 2 === 0 ? -3.1 : 3.2) + Math.sin(i * 1.9) * 0.9;
        dummy.position.set(fx, groundHeightAt(fx, fz, biome) + 0.16, fz);
        dummy.scale.setScalar(0.8 + Math.random() * 0.65);
        dummy.updateMatrix();
        flowers.setMatrixAt(i, dummy.matrix);
      }
      flowers.instanceMatrix.needsUpdate = true;
      flowers.computeBoundingSphere();
      this.worldGroup.add(flowers);

      // Gentle grazing sheep
      const sheepSprites = this.spriteCache.get('sheep')!;
      for (const sx of [6, 36, 72, 108]) {
        const sh = buildBillboardActor(sheepSprites.idle, 1.3, 1.6);
        sh.position.set(sx, groundHeightAt(sx, -2.9, biome), -2.9);
        this.worldGroup.add(sh);
        this.addShadowUnder(sx, -2.9, 1.05);
      }
    } else if (biome === 'exodus_sinai') {
      // Towering shimmering walls of parted sea along the Exodus journey
      const wallGeo = new THREE.BoxGeometry(worldLen + 30, 8.8, 2.2);
      const wallMat = new THREE.MeshStandardMaterial({
        map: this.textures.water,
        color: 0x3b9eb0,
        roughness: 0.16,
        metalness: 0.14,
        transparent: true,
        opacity: 0.78,
      });
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(wallGeo, wallMat);
        wall.position.set(worldLen * 0.5, 4.0, side * 6.2);
        this.worldGroup.add(wall);
        this.seaWalls.push(wall);
      }

      // Burning Bush landmark glowing warmly on Sinai ridge
      const bush = buildBurningBush(this.textures, 1.35);
      bush.group.position.set(16, groundHeightAt(16, -3.5, biome), -3.5);
      this.worldGroup.add(bush.group);
      this.burningBushFlames = bush.flames;

      // Second Burning Bush beacon further down the path
      const bush2 = buildBurningBush(this.textures, 1.15);
      bush2.group.position.set(worldLen * 0.55, groundHeightAt(worldLen * 0.55, -3.5, biome), -3.5);
      this.worldGroup.add(bush2.group);
      this.burningBushFlames.push(...bush2.flames);

      for (let x = 2; x < worldLen + 4; x += 16) {
        const palm = buildDatePalm(this.textures, 0.95 + Math.abs(Math.cos(x)) * 0.3);
        palm.position.set(x, groundHeightAt(x, -4.6, biome), -4.6);
        this.worldGroup.add(palm);

        const brazier = buildBronzeBrazier(this.textures, true);
        brazier.group.position.set(x + 6.5, groundHeightAt(x + 6.5, -2.8, biome), -2.8);
        this.worldGroup.add(brazier.group);
      }
    }

    // Place numbered glowing Scroll Altars along the book's 3D path (40 per book)
    for (let i = 0; i < book.total_questions; i++) {
      const sx = 4 + i * this.quizSpacing;
      const sz = -1.6;
      const altar = buildScrollAltar(this.textures);
      altar.group.position.set(sx, groundHeightAt(sx, sz, biome), sz);
      altar.beacon.visible = i === 0;
      this.worldGroup.add(altar.group);
      this.shrines.push({
        ...altar,
        x: sx,
        z: sz,
        shrineIndex: i,
        answered: false,
      });
    }

    // Goal stone archway at end of the book journey
    this.archGoal = buildStoneArchway(this.textures, 1.25);
    const gx = 4 + book.total_questions * this.quizSpacing + 2;
    this.archGoal.position.set(gx, groundHeightAt(gx, -0.5, biome), -0.5);
    this.archGoal.rotation.y = Math.PI / 2;
    this.worldGroup.add(this.archGoal);

    const heroKind =
      book.hero.id === 'char_moses'
        ? 'moses'
        : book.hero.id === 'char_ruth'
          ? 'ruth'
          : 'david';
    this.spawnHero(heroKind);
    this.px = 1.6;
    this.pz = 0.5;
    this.py = 0;
    this.facing = 1;
    this.flipAngle = 0;
    this.quizTargetX = 1.6;
    this.heroGroup.position.set(this.px, groundHeightAt(this.px, this.pz, biome), this.pz);
    this.camPos.set(this.px + 1.2, 5.2, 13.0);
    this.camLook.set(this.px + 3.2, 2.0, -2.0);
    this.screen = 'quiz';
  }

  public advanceQuizAltar(questionIndex: number): void {
    this.quizTargetX = 1.6 + questionIndex * this.quizSpacing;
    this.shrines.forEach((s) => {
      s.beacon.visible = !s.answered && s.shrineIndex === questionIndex;
    });
  }

  public celebrateQuizAnswer(questionIndex: number, isCorrect: boolean): void {
    const s = this.shrines.find((sh) => sh.shrineIndex === questionIndex);
    if (s) {
      s.answered = true;
      s.beacon.visible = false;
      const mat = s.scroll.material as THREE.MeshStandardMaterial;
      mat.emissive.setHex(isCorrect ? 0xffcb57 : 0x6ea6b0);
      mat.emissiveIntensity = 1.1;
      this.spawnBurst(s.x, groundHeightAt(s.x, s.z, this.biome) + 1.8, s.z, isCorrect ? 0xffd76b : 0x8ad0db, 18);
    }
    if (isCorrect) {
      this.vy = 7.4;
      this.grounded = false;
      this.squashX = 0.85;
      this.squashY = 1.22;
      this.shakeIntensity = 0.14;
    }
  }

  public triggerInteract(): void {
    this.sound.unlock();
    this.justPressedInteract = true;
  }

  public applyWisdomAnswer(shrineIndex: number, isCorrect: boolean, scoreReward: number): void {
    const target = this.shrines.find((s) => s.shrineIndex === shrineIndex);
    if (target && !target.answered) {
      target.answered = true;
      target.beacon.visible = false;
      this.objectiveCurrent += 1;
      const mat = target.scroll.material as THREE.MeshStandardMaterial;
      mat.emissive.setHex(isCorrect ? 0xf5c85b : 0x6ea6b0);
      mat.emissiveIntensity = 0.85;

      const bonus = isCorrect ? scoreReward : 100;
      this.score += bonus;
      this.spawnBurst(target.x, 1.5, target.z, isCorrect ? 0xffd268 : 0x89c4ce, 16);
      if (isCorrect) {
        this.sound.beaconLit();
        this.showBanner('Scroll Unsealed · Wisdom Honored', `+${bonus} points`);
      } else {
        this.sound.pickup(2);
        this.showBanner('Lesson Remembered', `+${bonus} points`);
      }

      if (this.objectiveCurrent >= this.objectiveTarget) {
        window.setTimeout(() => {
          this.triggerVictory();
        }, 700);
      }
    }
  }

  private clearWorld(): void {
    while (this.worldGroup.children.length > 0) {
      const child = this.worldGroup.children[0];
      this.worldGroup.remove(child);
    }
    while (this.heroGroup.children.length > 0) {
      this.heroGroup.remove(this.heroGroup.children[0]);
    }
    this.collectibles = [];
    this.beacons = [];
    this.shrines = [];
    this.hazards = [];
    this.seaWalls = [];
    this.archGoal = null;
    this.waterMesh = null;
    this.burningBushFlames = [];
    this.boss = null;
    this.projectiles.forEach((p) => {
      p.active = false;
      p.mesh.visible = false;
    });
    this.shockwaves.forEach((s) => {
      s.active = false;
      s.mesh.visible = false;
    });
  }

  private configureAtmosphere(biome: BiomeType): void {
    this.biome = biome;
    if (biome === 'eden_garden') {
      this.scene.background = new THREE.Color(0xcfe8c8);
      this.scene.fog = new THREE.FogExp2(0xcfe8c8, 0.0135);
      this.keyLight.color.setHex(0xfff0c4);
      this.keyLight.intensity = 2.35;
      this.fillLight.color.setHex(0x9ee0d8);
      this.fillLight.groundColor.setHex(0x527a3d);
      this.fillLight.intensity = 1.05;
    } else if (biome === 'exodus_sinai') {
      this.scene.background = new THREE.Color(0xdba574);
      this.scene.fog = new THREE.FogExp2(0xdba574, 0.0145);
      this.keyLight.color.setHex(0xffd08a);
      this.keyLight.intensity = 2.3;
      this.fillLight.color.setHex(0x69b2c4);
      this.fillLight.groundColor.setHex(0x7c4a28);
      this.fillLight.intensity = 0.92;
    } else if (biome === 'elah_valley') {
      this.scene.background = new THREE.Color(0xebd1a1);
      this.scene.fog = new THREE.FogExp2(0xebd1a1, 0.0155);
      this.keyLight.color.setHex(0xffe1a8);
      this.keyLight.intensity = 2.25;
      this.fillLight.color.setHex(0xa8cde8);
      this.fillLight.groundColor.setHex(0x8a6d43);
      this.fillLight.intensity = 0.92;
    } else if (biome === 'parting_sea') {
      this.scene.background = new THREE.Color(0x9ec7cf);
      this.scene.fog = new THREE.FogExp2(0x9ec7cf, 0.0165);
      this.keyLight.color.setHex(0xfff0d0);
      this.keyLight.intensity = 2.1;
      this.fillLight.color.setHex(0x7fbcd0);
      this.fillLight.groundColor.setHex(0x6e5d46);
      this.fillLight.intensity = 1.0;
    } else if (biome === 'bethlehem_fields') {
      this.scene.background = new THREE.Color(0xdc9d63);
      this.scene.fog = new THREE.FogExp2(0xdc9d63, 0.016);
      this.keyLight.color.setHex(0xffb86b);
      this.keyLight.intensity = 2.15;
      this.fillLight.color.setHex(0xa3879c);
      this.fillLight.groundColor.setHex(0x6c4c2d);
      this.fillLight.intensity = 0.85;
    } else if (biome === 'sanctuary_courtyard') {
      this.scene.background = new THREE.Color(0x1f3046);
      this.scene.fog = new THREE.FogExp2(0x1f3046, 0.018);
      this.keyLight.color.setHex(0x9fc2e6);
      this.keyLight.intensity = 1.25;
      this.fillLight.color.setHex(0x526f96);
      this.fillLight.groundColor.setHex(0x3a2a1c);
      this.fillLight.intensity = 0.72;
    } else {
      // sinai_canyon
      this.scene.background = new THREE.Color(0xe6b482);
      this.scene.fog = new THREE.FogExp2(0xe6b482, 0.014);
      this.keyLight.color.setHex(0xffcf94);
      this.keyLight.intensity = 2.3;
      this.fillLight.color.setHex(0x88b4c9);
      this.fillLight.groundColor.setHex(0x875032);
      this.fillLight.intensity = 0.9;
    }
  }

  private buildGroundAndHorizon(length: number, biome: BiomeType): void {
    const groundTex =
      biome === 'eden_garden'
        ? this.textures.edenGround
        : biome === 'exodus_sinai'
          ? this.textures.canyonGround
          : biome === 'elah_valley'
            ? this.textures.elahGround
            : biome === 'parting_sea'
              ? this.textures.seaGround
              : biome === 'bethlehem_fields'
                ? this.textures.bethlehemGround
                : biome === 'sanctuary_courtyard'
                  ? this.textures.sanctuaryFloor
                  : this.textures.canyonGround;

    const totalLen = Math.max(length + 52, 110);
    const segX = biome === 'sanctuary_courtyard' ? 12 : 64;
    const planeGeo = new THREE.PlaneGeometry(totalLen, 38, segX, 16);
    planeGeo.rotateX(-Math.PI / 2);
    const pos = planeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const gx = pos.getX(i) + length * 0.5;
      const gz = pos.getZ(i);
      pos.setY(i, groundHeightAt(gx, gz, biome));
    }
    planeGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: 0.92,
      metalness: 0.02,
    });
    const ground = new THREE.Mesh(planeGeo, groundMat);
    ground.position.x = length * 0.5;
    ground.receiveShadow = true;
    this.worldGroup.add(ground);

    // Distant sculpted mountain / hill silhouettes for parallax 2.5D depth
    const hillMat = new THREE.MeshStandardMaterial({
      color:
        biome === 'parting_sea'
          ? 0x56828e
          : biome === 'sanctuary_courtyard'
            ? 0x26384d
            : biome === 'bethlehem_fields'
              ? 0x9b6e4e
              : biome === 'sinai_canyon'
                ? 0xa45e3d
                : 0xa48c62,
      roughness: 0.96,
    });
    const hillGeo = new THREE.DodecahedronGeometry(6.5, 1);
    const count = Math.ceil(totalLen / 11);
    for (let i = 0; i < count; i++) {
      const hill = new THREE.Mesh(hillGeo, hillMat);
      const hx = -18 + i * 11 + Math.sin(i * 2.1) * 2.5;
      const scaleY = 0.65 + (Math.abs(Math.sin(i * 1.7)) * 0.85);
      hill.scale.set(1.55 + Math.cos(i) * 0.25, scaleY, 0.9);
      hill.position.set(hx, 1.8 * scaleY, -16.5 - (i % 3) * 3.5);
      this.worldGroup.add(hill);
    }

    // Instanced scattered pebbles & grass tufts along outdoor playfield edges
    if (biome !== 'sanctuary_courtyard') {
      const rockGeo = new THREE.DodecahedronGeometry(0.24, 0);
      const rockMat = new THREE.MeshStandardMaterial({
        color: biome === 'sinai_canyon' ? 0x9a5f42 : 0x9b8c72,
        roughness: 0.92,
      });
      const rockCount = Math.min(80, Math.floor(totalLen * 0.8));
      const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < rockCount; i++) {
        const rx = -8 + (i / rockCount) * (totalLen - 8) + (Math.random() - 0.5) * 2;
        const rz = Math.random() > 0.5 ? -4.8 - Math.random() * 4 : 4.6 + Math.random() * 3.2;
        dummy.position.set(rx, groundHeightAt(rx, rz, biome) + 0.08, rz);
        dummy.scale.set(0.7 + Math.random() * 1.2, 0.45 + Math.random() * 0.6, 0.8 + Math.random() * 0.8);
        dummy.rotation.set(Math.random() * 0.4, Math.random() * Math.PI, Math.random() * 0.4);
        dummy.updateMatrix();
        rocks.setMatrixAt(i, dummy.matrix);
      }
      rocks.instanceMatrix.needsUpdate = true;
      rocks.computeBoundingSphere();
      this.worldGroup.add(rocks);
    }
  }

  private spawnHero(kind: 'david' | 'moses' | 'ruth'): void {
    const sprites = this.spriteCache.get(kind)!;
    this.currentHeroSprites = sprites;
    this.heroMesh = buildBillboardActor(sprites.idle, 2.05, 2.56);
    this.heroGroup.add(this.heroMesh);

    const shadowGeo = new THREE.PlaneGeometry(1.75, 0.88);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    this.heroShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.heroShadow.position.y = 0.04;
    this.worldGroup.add(this.heroShadow);
  }

  private addShadowUnder(x: number, z: number, size = 1.45): THREE.Mesh {
    const geo = new THREE.PlaneGeometry(size, size * 0.55);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      map: this.textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.48,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, groundHeightAt(x, z, this.biome) + 0.035, z);
    this.worldGroup.add(m);
    return m;
  }

  private buildTitleDiorama(): void {
    this.clearWorld();
    this.configureAtmosphere('elah_valley');
    this.buildGroundAndHorizon(32, 'elah_valley');

    // Sunlit winding brook plane
    const waterGeo = new THREE.PlaneGeometry(36, 3.2);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      map: this.textures.water,
      roughness: 0.22,
      metalness: 0.12,
      transparent: true,
      opacity: 0.88,
    });
    this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
    this.waterMesh.position.set(6, 0.06, -6.1);
    this.worldGroup.add(this.waterMesh);

    const arch = buildStoneArchway(this.textures, 1.05);
    arch.position.set(6.5, groundHeightAt(6.5, -2.6, 'elah_valley'), -2.6);
    this.worldGroup.add(arch);

    const tent = buildTentPavilion(this.textures, 0.92);
    tent.position.set(-4.2, groundHeightAt(-4.2, -3.2, 'elah_valley'), -3.2);
    this.worldGroup.add(tent);

    const treeCoords: [number, number, number][] = [
      [-6.8, -5.2, 1.15],
      [1.4, -5.8, 0.95],
      [10.8, -4.4, 1.18],
      [-2.2, 4.9, 0.85],
    ];
    for (const [tx, tz, ts] of treeCoords) {
      const t = buildOliveTree(this.textures, ts);
      t.position.set(tx, groundHeightAt(tx, tz, 'elah_valley'), tz);
      this.worldGroup.add(t);
    }

    const brazier = buildBronzeBrazier(this.textures, true);
    brazier.group.position.set(3.2, groundHeightAt(3.2, -1.6, 'elah_valley'), -1.6);
    this.worldGroup.add(brazier.group);

    // Gentle woolly sheep standees in background
    const sheepSprites = this.spriteCache.get('sheep')!;
    for (const [sx, sz] of [
      [-1.8, -2.2],
      [0.1, -3.0],
    ]) {
      const sh = buildBillboardActor(sheepSprites.idle, 1.35, 1.68);
      sh.position.set(sx, groundHeightAt(sx, sz, 'elah_valley'), sz);
      this.worldGroup.add(sh);
      this.addShadowUnder(sx, sz, 1.1);
    }

    // Hero David standing serenely in calm right-center space for title screen composition
    this.spawnHero('david');
    this.px = 2.6;
    this.pz = 0.6;
    this.py = 0;
    this.heroGroup.position.set(this.px, groundHeightAt(this.px, this.pz, 'elah_valley'), this.pz);
    if (this.heroShadow) {
      this.heroShadow.position.set(this.px, groundHeightAt(this.px, this.pz, 'elah_valley') + 0.04, this.pz);
    }
  }

  public startLevel(level: HydratedLevel): void {
    this.sound.unlock();
    this.clearWorld();
    this.level = level;
    const biome = level.chapter.biome_type;
    this.configureAtmosphere(biome);
    this.sound.setBiomeAmbience(biome, true);

    const worldLen = level.objective_type === 'endless_pilgrimage' ? 120 : level.world_length;
    this.buildGroundAndHorizon(worldLen, biome);

    // Reset player stats
    this.px = 0;
    this.pz = 0;
    this.py = 0;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.facing = 1;
    this.flipAngle = 0;
    this.grounded = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.actionCooldown = 0;
    this.actionAnimTimer = 0;
    this.invulnTimer = 0;
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;
    this.health = 5;
    this.maxHealth = 5;
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.objectiveCurrent = 0;
    this.objectiveTarget = level.objective_target;
    this.elapsedSec = 0;
    this.timeRemaining = level.time_limit_sec;
    this.midStoryFired = false;
    this.distanceMax = 0;
    this.oilRatio = 1;
    this.endlessSpawnX = 14;

    const heroKind =
      level.hero.id === 'char_moses'
        ? 'moses'
        : level.hero.id === 'char_ruth'
          ? 'ruth'
          : 'david';
    this.spawnHero(heroKind);

    // Decor & gameplay props tailored to biome
    if (biome === 'elah_valley') {
      this.populateElahValley(level);
    } else if (biome === 'parting_sea') {
      this.populatePartingSea(level);
    } else if (biome === 'bethlehem_fields') {
      this.populateBethlehemFields(level);
    } else if (biome === 'sanctuary_courtyard') {
      this.populateSanctuary(level);
    } else {
      this.populateSinaiEndless();
    }

    // Goal archway (except endless)
    if (level.objective_type !== 'endless_pilgrimage') {
      this.archGoal = buildStoneArchway(this.textures, 1.15);
      const gx = level.world_length - 4;
      this.archGoal.position.set(gx, groundHeightAt(gx, 0, biome), 0);
      this.archGoal.rotation.y = Math.PI / 2;
      this.worldGroup.add(this.archGoal);
    }

    // Snap camera close behind hero
    this.camPos.set(this.px - 2.2, 6.2, 13.8);
    this.camLook.set(this.px + 2.8, 1.5, -0.4);
    this.screen = 'playing';

    const intro = level.stories.find((s) => s.trigger_phase === 'intro');
    if (intro) {
      this.showBanner(intro.narrative_text, intro.scripture_ref);
    }
    this.emitHud();
  }

  private populateElahValley(level: HydratedLevel): void {
    const waterGeo = new THREE.PlaneGeometry(level.world_length + 34, 3.2);
    waterGeo.rotateX(-Math.PI / 2);
    this.waterMesh = new THREE.Mesh(
      waterGeo,
      new THREE.MeshStandardMaterial({
        map: this.textures.water,
        roughness: 0.24,
        metalness: 0.14,
        transparent: true,
        opacity: 0.9,
      })
    );
    this.waterMesh.position.set(level.world_length * 0.5, 0.06, -6.0);
    this.worldGroup.add(this.waterMesh);

    for (let x = -4; x < level.world_length + 6; x += 9) {
      const tree = buildOliveTree(this.textures, 0.9 + (Math.abs(Math.sin(x)) * 0.35));
      const tz = x % 18 === 0 ? -5.0 : -7.8;
      tree.position.set(x, groundHeightAt(x, tz, 'elah_valley'), tz);
      this.worldGroup.add(tree);
      if (x % 18 === 0 && x > 4 && x < level.world_length - 10) {
        const tent = buildTentPavilion(this.textures, 0.85);
        tent.position.set(x + 3.5, groundHeightAt(x + 3.5, -3.9, 'elah_valley'), -3.9);
        this.worldGroup.add(tent);
      }
    }

    // Collect smooth river stones
    const count = level.objective_target;
    for (let i = 0; i < count; i++) {
      const sx = 7 + (i / count) * (level.world_length - 17);
      const sz = (i % 3 - 1) * 1.65;
      this.spawnCollectible(sx, sz, 'stone');
    }

    // Philistine patrol guards
    const guardSprites = this.spriteCache.get('philistine')!;
    const guardCount = level.boss_enabled ? 2 : 3;
    for (let i = 0; i < guardCount; i++) {
      const gx = 15 + i * 12;
      const gz = i % 2 === 0 ? 0.9 : -1.2;
      const mesh = buildBillboardActor(guardSprites.idle, 2.0, 2.5);
      mesh.position.set(gx, groundHeightAt(gx, gz, 'elah_valley'), gz);
      this.worldGroup.add(mesh);
      const shadow = this.addShadowUnder(gx, gz, 1.4);
      this.hazards.push({
        mesh,
        shadow,
        x: gx,
        z: gz,
        y: 0,
        vx: 2.0,
        vz: 0,
        baseX: gx,
        rangeX: 4.2,
        kind: 'patrol',
        hp: 2,
        flashTimer: 0,
        alive: true,
        phase: i * 1.4,
        sprites: guardSprites,
      });
    }

    // Rolling sandstone boulders
    const bGeo = new THREE.DodecahedronGeometry(0.68, 1);
    const bMat = new THREE.MeshStandardMaterial({
      map: this.textures.sandstone,
      roughness: 0.88,
    });
    for (let i = 0; i < 2; i++) {
      const bx = 26 + i * 16;
      const bz = i % 2 === 0 ? -0.4 : 1.4;
      const bm = new THREE.Mesh(bGeo, bMat);
      bm.castShadow = true;
      bm.position.set(bx, groundHeightAt(bx, bz, 'elah_valley') + 0.68, bz);
      this.worldGroup.add(bm);
      const shadow = this.addShadowUnder(bx, bz, 1.45);
      this.hazards.push({
        mesh: bm,
        shadow,
        x: bx,
        z: bz,
        y: 0.68,
        vx: -2.8,
        vz: 0,
        baseX: bx,
        rangeX: 7,
        kind: 'boulder',
        hp: 99,
        flashTimer: 0,
        alive: true,
        phase: i,
      });
    }

    // Goliath Champion Boss Encounter in Level 2
    if (level.boss_enabled) {
      const gSprites = this.spriteCache.get('goliath')!;
      const bossX = level.world_length - 12;
      const bm = buildBillboardActor(gSprites.idle, 3.6, 4.5);
      bm.position.set(bossX, groundHeightAt(bossX, 0, 'elah_valley'), 0);
      this.worldGroup.add(bm);
      const bs = this.addShadowUnder(bossX, 0, 2.8);
      this.boss = {
        mesh: bm,
        shadow: bs,
        x: bossX,
        z: 0,
        hp: 6,
        maxHp: 6,
        timer: 2.2,
        windup: 0,
        flashTimer: 0,
        alive: true,
      };
    }
  }

  private populatePartingSea(level: HydratedLevel): void {
    // Towering shimmering translucent walls of water flanking the seabed corridor
    const wallGeo = new THREE.BoxGeometry(level.world_length + 30, 8.5, 2.2);
    const wallMat = new THREE.MeshStandardMaterial({
      map: this.textures.water,
      color: 0x3a9fb0,
      roughness: 0.18,
      metalness: 0.1,
      transparent: true,
      opacity: 0.78,
    });
    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(wallGeo, wallMat);
      wall.position.set(level.world_length * 0.5, 3.8, side * 5.8);
      this.worldGroup.add(wall);
      this.seaWalls.push(wall);
    }

    // 3 Covenant Bronze Beacons to kindle
    for (let i = 0; i < level.objective_target; i++) {
      const bx = 13 + i * 16;
      const bz = i % 2 === 0 ? -0.9 : 1.0;
      const b = buildBronzeBrazier(this.textures, false);
      b.group.position.set(bx, groundHeightAt(bx, bz, 'parting_sea'), bz);
      this.worldGroup.add(b.group);
      this.beacons.push({ ...b, x: bx, z: bz, lit: false });
    }

    // Bonus manna pickups
    for (let i = 0; i < 6; i++) {
      this.spawnCollectible(7 + i * 8, (i % 3 - 1) * 1.4, 'manna');
    }

    // Sweeping water surge hazards across lanes
    const surgeGeo = new THREE.BoxGeometry(1.15, 1.45, 2.3);
    const surgeMat = new THREE.MeshStandardMaterial({
      color: 0x59c4d6,
      emissive: 0x1c6270,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.82,
      roughness: 0.15,
    });
    for (let i = 0; i < 4; i++) {
      const wx = 17 + i * 10.5;
      const wz = (i % 2 === 0 ? -1.4 : 1.4);
      const wm = new THREE.Mesh(surgeGeo, surgeMat);
      wm.position.set(wx, 0.72, wz);
      this.worldGroup.add(wm);
      const shadow = this.addShadowUnder(wx, wz, 1.6);
      this.hazards.push({
        mesh: wm,
        shadow,
        x: wx,
        z: wz,
        y: 0.72,
        vx: 0,
        vz: 2.2,
        baseX: wx,
        rangeX: 0,
        kind: 'wave',
        hp: 99,
        flashTimer: 0,
        alive: true,
        phase: i * 1.2,
      });
    }
  }

  private populateBethlehemFields(level: HydratedLevel): void {
    for (let x = -2; x < level.world_length + 4; x += 8) {
      const t = buildOliveTree(this.textures, 0.95 + Math.abs(Math.cos(x)) * 0.28);
      t.position.set(x, groundHeightAt(x, -5.2, 'bethlehem_fields'), -5.2);
      this.worldGroup.add(t);
    }

    // Golden harvest sheaves
    for (let i = 0; i < level.objective_target; i++) {
      const wx = 7 + (i / level.objective_target) * (level.world_length - 16);
      const wz = Math.sin(i * 1.6) * 2.0;
      this.spawnCollectible(wx, wz, 'wheat');
    }

    // Thorny bramble patches to leap over
    const brambleGeo = new THREE.ConeGeometry(0.68, 0.95, 7);
    const brambleMat = new THREE.MeshStandardMaterial({ color: 0x4b3522, roughness: 0.96 });
    for (let i = 0; i < 6; i++) {
      const bx = 11 + i * 7.8;
      const bz = (i % 3 - 1) * 1.5;
      const bm = new THREE.Mesh(brambleGeo, brambleMat);
      bm.castShadow = true;
      bm.position.set(bx, groundHeightAt(bx, bz, 'bethlehem_fields') + 0.45, bz);
      this.worldGroup.add(bm);
      const shadow = this.addShadowUnder(bx, bz, 1.3);
      this.hazards.push({
        mesh: bm,
        shadow,
        x: bx,
        z: bz,
        y: 0.45,
        vx: 0,
        vz: 0,
        baseX: bx,
        rangeX: 0,
        kind: 'bramble',
        hp: 99,
        flashTimer: 0,
        alive: true,
        phase: 0,
      });
    }
  }

  private populateSanctuary(level: HydratedLevel): void {
    // Carved sandstone colonnade + warm oil braziers
    for (let x = -4; x < level.world_length; x += 8) {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.54, 6.4, 10),
        new THREE.MeshStandardMaterial({ map: this.textures.sandstone, roughness: 0.85 })
      );
      pillar.position.set(x, 3.2, -5.2);
      pillar.castShadow = true;
      this.worldGroup.add(pillar);

      const b = buildBronzeBrazier(this.textures, true);
      b.group.position.set(x + 4, 0, -3.4);
      this.worldGroup.add(b.group);
    }

    // Sanctuary Elder welcome standee
    const elderSprites = this.spriteCache.get('elder')!;
    const elder = buildBillboardActor(elderSprites.idle, 2.0, 2.5);
    elder.position.set(3.2, 0, -1.8);
    this.worldGroup.add(elder);
    this.addShadowUnder(3.2, -1.8, 1.3);

    // 4 Glowing Scroll Altars mapped to schema wisdom_questions
    for (let i = 0; i < level.wisdom_questions.length; i++) {
      const sx = 10 + i * 10.5;
      const sz = i % 2 === 0 ? -0.9 : 0.9;
      const altar = buildScrollAltar(this.textures);
      altar.group.position.set(sx, 0, sz);
      this.worldGroup.add(altar.group);
      this.shrines.push({
        ...altar,
        x: sx,
        z: sz,
        shrineIndex: i,
        answered: false,
      });
    }
  }

  private populateSinaiEndless(): void {
    for (let i = 0; i < 6; i++) {
      this.spawnEndlessChunk(10 + i * 14);
    }
    this.endlessSpawnX = 10 + 6 * 14;
  }

  private spawnEndlessChunk(startX: number): void {
    // Palms flanking desert road
    const palm = buildDatePalm(this.textures, 0.92 + Math.random() * 0.35);
    palm.position.set(startX + 4, groundHeightAt(startX + 4, -5.6, 'sinai_canyon'), -5.6);
    this.worldGroup.add(palm);

    // Pickups (manna + oil flask)
    this.spawnCollectible(startX + 2, (Math.random() - 0.5) * 3.8, 'manna');
    if (Math.random() > 0.35) {
      this.spawnCollectible(startX + 7.5, (Math.random() - 0.5) * 3.5, 'oil');
    }

    // Boulder hazard
    const bGeo = new THREE.DodecahedronGeometry(0.66, 1);
    const bMat = new THREE.MeshStandardMaterial({ color: 0xa25b38, roughness: 0.9 });
    const bx = startX + 10;
    const bz = (Math.random() - 0.5) * 3.6;
    const bm = new THREE.Mesh(bGeo, bMat);
    bm.castShadow = true;
    bm.position.set(bx, groundHeightAt(bx, bz, 'sinai_canyon') + 0.66, bz);
    this.worldGroup.add(bm);
    const shadow = this.addShadowUnder(bx, bz, 1.35);
    this.hazards.push({
      mesh: bm,
      shadow,
      x: bx,
      z: bz,
      y: 0.66,
      vx: -3.2 - Math.min(3.5, this.distanceMax * 0.015),
      vz: 0,
      baseX: bx,
      rangeX: 9,
      kind: 'boulder',
      hp: 99,
      flashTimer: 0,
      alive: true,
      phase: Math.random() * 4,
    });
  }

  private spawnCollectible(
    x: number,
    z: number,
    kind: 'stone' | 'wheat' | 'manna' | 'oil'
  ): void {
    const mesh = buildPickupMesh(kind, this.textures);
    const baseY = groundHeightAt(x, z, this.biome) + 0.85;
    mesh.position.set(x, baseY, z);
    this.worldGroup.add(mesh);
    const shadow = this.addShadowUnder(x, z, 0.95);
    this.collectibles.push({
      mesh,
      shadow,
      x,
      z,
      baseY,
      kind,
      collected: false,
      phase: Math.random() * Math.PI * 2,
    });
  }

  private spawnBurst(x: number, y: number, z: number, colorHex: number, count = 10): void {
    let spawned = 0;
    for (const p of this.particles) {
      if (p.active) continue;
      p.active = true;
      p.maxLife = 0.35 + Math.random() * 0.35;
      p.life = p.maxLife;
      p.mesh.position.set(x, y, z);
      p.mesh.scale.setScalar(0.8 + Math.random() * 0.6);
      (p.mesh.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
      const angle = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 4.5;
      p.vx = Math.cos(angle) * spd;
      p.vy = 2.4 + Math.random() * 4.2;
      p.vz = Math.sin(angle) * spd * 0.7;
      p.mesh.visible = true;
      spawned += 1;
      if (spawned >= count) break;
    }
  }

  private fireProjectile(): void {
    const p = this.projectiles.find((item) => !item.active);
    if (!p) return;
    p.active = true;
    p.x = this.px + this.facing * 0.9;
    p.y = groundHeightAt(this.px, this.pz, this.biome) + this.py + 1.15;
    p.z = this.pz;
    p.vx = this.facing * 17.5;
    p.vy = 1.6;
    p.life = 1.6;
    p.mesh.position.set(p.x, p.y, p.z);
    p.mesh.visible = true;
  }

  private spawnShockwave(x: number, z: number, maxRadius = 11): void {
    const sw = this.shockwaves.find((s) => !s.active);
    if (!sw) return;
    sw.active = true;
    sw.x = x;
    sw.z = z;
    sw.radius = 0.8;
    sw.maxRadius = maxRadius;
    sw.speed = 6.8;
    sw.hitPlayer = false;
    sw.mesh.position.set(x, groundHeightAt(x, z, this.biome) + 0.14, z);
    sw.mesh.scale.setScalar(sw.radius);
    sw.mesh.visible = true;
    this.sound.heavySlam();
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.34);
  }

  private showBanner(text: string, ref: string | null): void {
    this.bannerText = text;
    this.bannerRef = ref;
    this.bannerTimer = 5.2;
  }

  private damagePlayer(): void {
    if (this.invulnTimer > 0) return;
    this.health -= 1;
    this.combo = 1;
    this.invulnTimer = 1.35;
    this.hitstopTimer = 0.055;
    this.shakeIntensity = 0.42;
    this.vy = 6.0;
    this.grounded = false;
    this.sound.playerHurt();
    this.spawnBurst(this.px, groundHeightAt(this.px, this.pz, this.biome) + this.py + 1.0, this.pz, 0xc84436, 12);

    if (this.health <= 0) {
      this.sound.defeat();
      this.screen = 'gameover';
      this.callbacks.onGameOver({
        score: this.score,
        elapsedSec: this.elapsedSec,
        distanceMeters: this.distanceMax,
      });
    }
  }

  private triggerVictory(): void {
    if (this.screen !== 'playing' && this.screen !== 'wisdom') return;
    this.sound.victory();
    this.screen = 'victory';
    const par = this.level?.par_time_sec ?? 75;
    const stars =
      this.health >= 4 && this.elapsedSec <= par
        ? 3
        : this.health >= 2
          ? 2
          : 1;
    this.callbacks.onVictory({
      score: this.score + this.health * 100,
      elapsedSec: this.elapsedSec,
      distanceMeters: this.distanceMax,
      stars,
    });
  }

  private tick = (now: number): void => {
    if (this.disposed) return;
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    this.worldTime += dt;

    // Gentle scrolling water shimmer
    if (this.waterMesh) {
      this.textures.water.offset.x = (this.worldTime * 0.08) % 1;
    }
    this.seaWalls.forEach((wall, idx) => {
      wall.position.y = 3.8 + Math.sin(this.worldTime * 1.6 + idx * 1.5) * 0.35;
    });

    this.burningBushFlames.forEach((fm, idx) => {
      fm.scale.y = 0.88 + Math.sin(this.worldTime * 9.5 + idx * 1.4) * 0.22;
      fm.scale.x = 0.95 + Math.cos(this.worldTime * 7.2 + idx) * 0.1;
    });

    if (
      this.screen === 'title' ||
      this.screen === 'modes' ||
      this.screen === 'journey' ||
      this.screen === 'relics'
    ) {
      // Atmospheric live-world diorama orbit
      const orbitX = Math.sin(this.worldTime * 0.22) * 1.8 - 1.2;
      const orbitZ = 12.6 + Math.cos(this.worldTime * 0.18) * 0.7;
      _targetPos.set(orbitX, 5.2, orbitZ);
      _lookTarget.set(2.4, 1.8, -1.6);
      this.camPos.x = THREE.MathUtils.damp(this.camPos.x, _targetPos.x, 2.5, dt);
      this.camPos.y = THREE.MathUtils.damp(this.camPos.y, _targetPos.y, 2.5, dt);
      this.camPos.z = THREE.MathUtils.damp(this.camPos.z, _targetPos.z, 2.5, dt);
      this.camLook.lerp(_lookTarget, 1 - Math.exp(-3 * dt));
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);

      if (this.heroMesh) {
        this.heroMesh.scale.y = 1 + Math.sin(this.worldTime * 2.2) * 0.025;
      }
    } else if (this.screen === 'quiz' && this.activeBook) {
      // Smoothly walk the 2D hero through the book's 3D world to the current question altar
      const diff = this.quizTargetX - this.px;
      this.px = THREE.MathUtils.damp(this.px, this.quizTargetX, 3.2, dt);
      this.vy -= 24 * dt;
      this.py += this.vy * dt;
      if (this.py <= 0) {
        this.py = 0;
        this.vy = 0;
        this.grounded = true;
      }

      const groundY = groundHeightAt(this.px, this.pz, this.biome);
      this.heroGroup.position.set(this.px, groundY + this.py, this.pz);
      this.heroGroup.rotation.y = 0;
      this.squashX = THREE.MathUtils.damp(this.squashX, 1, 10, dt);
      this.squashY = THREE.MathUtils.damp(this.squashY, 1, 10, dt);

      if (this.heroMesh && this.currentHeroSprites) {
        const mat = this.heroMesh.material as THREE.MeshStandardMaterial;
        if (!this.grounded) {
          mat.map = this.currentHeroSprites.jump;
        } else if (Math.abs(diff) > 0.25) {
          this.walkCycle += dt * 10;
          mat.map = Math.sin(this.walkCycle) > 0 ? this.currentHeroSprites.walkA : this.currentHeroSprites.walkB;
        } else {
          mat.map = this.currentHeroSprites.idle;
        }
        this.heroMesh.scale.set(
          this.squashX,
          this.squashY * (1 + Math.sin(this.worldTime * 2.4) * 0.02),
          1
        );
      }
      if (this.heroShadow) {
        this.heroShadow.position.set(this.px, groundY + 0.04, this.pz);
      }

      // Elevate camera cleanly so the 3D Genesis/Exodus environment frames the quiz card beautifully
      const shakeX = this.shakeIntensity > 0 ? (Math.random() - 0.5) * this.shakeIntensity : 0;
      this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 8, dt);
      _targetPos.set(this.px + 1.6, 5.2, 13.0);
      _lookTarget.set(this.px + 2.4, 2.2, -2.0);
      this.camPos.x = THREE.MathUtils.damp(this.camPos.x, _targetPos.x, 3.6, dt);
      this.camPos.y = THREE.MathUtils.damp(this.camPos.y, _targetPos.y, 3.6, dt);
      this.camPos.z = THREE.MathUtils.damp(this.camPos.z, _targetPos.z, 3.6, dt);
      this.camLook.lerp(_lookTarget, 1 - Math.exp(-4 * dt));
      this.camera.position.set(this.camPos.x + shakeX, this.camPos.y, this.camPos.z);
      this.camera.lookAt(this.camLook);

      this.keyLight.position.set(this.px + 14, 26, 14);
      this.keyLight.target.position.set(this.px, 0, 0);
    } else if (this.screen === 'playing' && this.level) {
      if (this.hitstopTimer > 0) {
        this.hitstopTimer -= dt;
      } else {
        this.updateGameplay(dt);
      }
      this.updateCamera(dt);
    }

    this.updateParticlesAndEffects(dt);
    this.renderer.render(this.scene, this.camera);

    // Clear edge-triggered flags
    this.justPressedJump = false;
    this.justPressedAction = false;
    this.justPressedInteract = false;

    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick(performance.now()));
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private updateGameplay(dt: number): void {
    const level = this.level!;
    this.elapsedSec += dt;

    if (this.timeRemaining !== null) {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.sound.defeat();
        this.screen = 'gameover';
        this.callbacks.onGameOver({
          score: this.score,
          elapsedSec: this.elapsedSec,
          distanceMeters: this.distanceMax,
        });
        return;
      }
    }

    if (level.objective_type === 'endless_pilgrimage') {
      this.oilRatio = Math.max(0, this.oilRatio - dt * 0.032);
      if (this.oilRatio <= 0) {
        this.sound.defeat();
        this.screen = 'gameover';
        this.callbacks.onGameOver({
          score: this.score,
          elapsedSec: this.elapsedSec,
          distanceMeters: this.distanceMax,
        });
        return;
      }
    }

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.bannerText = null;
        this.bannerRef = null;
      }
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.actionCooldown > 0) this.actionCooldown -= dt;
    if (this.actionAnimTimer > 0) this.actionAnimTimer -= dt;

    // Input vector
    const moveLeft = this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') || this.virtualInput.left;
    const moveRight = this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') || this.virtualInput.right;
    const moveUp = this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') || this.virtualInput.up;
    const moveDown = this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') || this.virtualInput.down;

    const inputX = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
    const inputZ = (moveDown ? 1 : 0) - (moveUp ? 1 : 0);

    const speed = level.hero.move_speed;
    const targetVx = inputX * speed;
    const targetVz = inputZ * speed * 0.72;
    this.vx = THREE.MathUtils.damp(this.vx, targetVx, 14, dt);
    this.vz = THREE.MathUtils.damp(this.vz, targetVz, 14, dt);

    if (inputX !== 0) {
      this.facing = inputX > 0 ? 1 : -1;
    }

    // Coyote time & jump buffering
    if (this.grounded) {
      this.coyoteTimer = 0.12;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }
    if (this.justPressedJump) {
      this.jumpBufferTimer = 0.14;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = level.hero.jump_velocity;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.squashX = 0.82;
      this.squashY = 1.24;
      this.sound.jump();
      this.spawnBurst(this.px, groundHeightAt(this.px, this.pz, this.biome) + 0.1, this.pz, 0xe8d5b0, 5);
    }

    // Action (sling / staff wave / dash)
    if (this.justPressedAction && this.actionCooldown <= 0) {
      this.actionCooldown = level.hero.action_cooldown_ms / 1000;
      this.actionAnimTimer = 0.24;
      this.squashX = 1.18;
      this.squashY = 0.88;
      if (level.hero.id === 'char_david') {
        this.sound.action('sling');
        this.fireProjectile();
      } else if (level.hero.id === 'char_moses') {
        this.sound.action('staff');
        this.fireProjectile();
        this.vx += this.facing * 4.2;
      } else {
        this.sound.action('dash');
        this.vx += this.facing * 12.5;
        this.spawnBurst(this.px, groundHeightAt(this.px, this.pz, this.biome) + 0.6, this.pz, 0xe6c373, 8);
      }
    }

    // Gravity
    this.vy -= 27.5 * dt;
    this.px += this.vx * dt;
    this.pz += this.vz * dt;
    this.py += this.vy * dt;

    // World bounds
    const maxX = level.objective_type === 'endless_pilgrimage' ? 9999 : level.world_length - 1.5;
    this.px = THREE.MathUtils.clamp(this.px, -2.5, maxX);
    this.pz = THREE.MathUtils.clamp(this.pz, -level.lane_half_depth, level.lane_half_depth);

    if (this.py <= 0) {
      if (!this.grounded && this.vy < -4) {
        this.squashX = 1.2;
        this.squashY = 0.8;
        this.sound.land(Math.min(1.2, Math.abs(this.vy) / 10));
      }
      this.py = 0;
      this.vy = 0;
      this.grounded = true;
    }

    this.distanceMax = Math.max(this.distanceMax, Math.max(0, this.px));

    // Endless road generation ahead
    if (level.objective_type === 'endless_pilgrimage' && this.px + 48 > this.endlessSpawnX) {
      this.spawnEndlessChunk(this.endlessSpawnX);
      this.endlessSpawnX += 14;
      this.score += 25;
    }

    // Mid-point story node trigger
    if (!this.midStoryFired && level.objective_type !== 'endless_pilgrimage') {
      const progress = this.px / Math.max(1, level.world_length);
      if (progress >= 0.45) {
        this.midStoryFired = true;
        const mid = level.stories.find((s) => s.trigger_phase === 'mid_point');
        if (mid) this.showBanner(mid.narrative_text, mid.scripture_ref);
      }
    }

    // Update hero visuals (Paper Mario card flip + squash & stretch + walk cycle)
    const groundY = groundHeightAt(this.px, this.pz, this.biome);
    this.heroGroup.position.set(this.px, groundY + this.py, this.pz);
    const targetFlip = this.facing === 1 ? 0 : Math.PI;
    this.flipAngle = THREE.MathUtils.damp(this.flipAngle, targetFlip, 14, dt);
    this.heroGroup.rotation.y = this.flipAngle;

    this.squashX = THREE.MathUtils.damp(this.squashX, 1, 12, dt);
    this.squashY = THREE.MathUtils.damp(this.squashY, 1, 12, dt);

    const moving = Math.abs(this.vx) > 0.4 || Math.abs(this.vz) > 0.4;
    if (this.heroMesh && this.currentHeroSprites) {
      this.heroMesh.scale.set(this.squashX, this.squashY, 1);
      const mat = this.heroMesh.material as THREE.MeshStandardMaterial;
      if (this.actionAnimTimer > 0) {
        mat.map = this.currentHeroSprites.action;
      } else if (!this.grounded) {
        mat.map = this.currentHeroSprites.jump;
      } else if (moving) {
        this.walkCycle += dt * 10;
        mat.map = Math.sin(this.walkCycle) > 0 ? this.currentHeroSprites.walkA : this.currentHeroSprites.walkB;
        this.footstepTimer -= dt;
        if (this.footstepTimer <= 0) {
          this.sound.footstep(this.biome);
          this.footstepTimer = 0.28;
        }
      } else {
        mat.map = this.currentHeroSprites.idle;
        this.heroMesh.scale.y = this.squashY * (1 + Math.sin(this.worldTime * 3) * 0.02);
      }
      // Subtle hit flash flicker when invulnerable
      mat.opacity = this.invulnTimer > 0 && Math.floor(this.worldTime * 18) % 2 === 0 ? 0.55 : 1;
      mat.emissive.setHex(this.invulnTimer > 1.18 ? 0xb5372b : 0x000000);
      mat.emissiveIntensity = this.invulnTimer > 1.18 ? 0.6 : 0;
    }

    if (this.heroShadow) {
      this.heroShadow.position.set(this.px, groundY + 0.04, this.pz);
      const scaleShadow = THREE.MathUtils.clamp(1 - this.py * 0.12, 0.45, 1.0);
      this.heroShadow.scale.setScalar(scaleShadow);
    }

    // Collectibles
    for (const c of this.collectibles) {
      if (c.collected) continue;
      c.mesh.rotation.y += dt * 2.1;
      c.mesh.position.y = c.baseY + Math.sin(this.worldTime * 3.2 + c.phase) * 0.18;
      const dx = c.x - this.px;
      const dz = c.z - this.pz;
      if (dx * dx + dz * dz < 1.9 && this.py < 2.2) {
        c.collected = true;
        c.mesh.visible = false;
        c.shadow.visible = false;
        this.combo = Math.min(8, this.combo + 1);
        this.comboTimer = 3.5;
        this.score += (c.kind === 'oil' ? 120 : 100) * this.combo;
        this.sound.pickup(this.combo);
        this.spawnBurst(c.x, c.baseY, c.z, c.kind === 'oil' ? 0xffc857 : 0xf7e4a8, 12);
        if (c.kind === 'oil') {
          this.oilRatio = Math.min(1, this.oilRatio + 0.34);
        }
        if (
          level.objective_type === 'collect_stones' ||
          level.objective_type === 'glean_wheat' ||
          level.objective_type === 'endless_pilgrimage'
        ) {
          this.objectiveCurrent += 1;
        }
      }
    }

    // Beacons (Parting Sea)
    for (const b of this.beacons) {
      if (b.lit) {
        b.flame.scale.setScalar(1 + Math.sin(this.worldTime * 11 + b.x) * 0.12);
        continue;
      }
      const dx = b.x - this.px;
      const dz = b.z - this.pz;
      if (dx * dx + dz * dz < 4.4) {
        b.lit = true;
        b.flame.visible = true;
        b.light.intensity = 6.2;
        this.objectiveCurrent += 1;
        this.score += 300;
        this.sound.beaconLit();
        this.spawnBurst(b.x, 1.8, b.z, 0xffc658, 16);
        this.showBanner('Covenant Beacon Kindled', 'Exodus 14:21');
      }
    }

    // Scroll Altars (Trial of Wisdom)
    for (const s of this.shrines) {
      s.scroll.position.y = 1.44 + Math.sin(this.worldTime * 2.5 + s.shrineIndex) * 0.08;
      if (s.answered) continue;
      const dx = s.x - this.px;
      const dz = s.z - this.pz;
      if (dx * dx + dz * dz < 5.5 && this.justPressedInteract) {
        const q = level.wisdom_questions[s.shrineIndex];
        if (q) {
          this.sound.scrollOpen();
          this.screen = 'wisdom';
          this.callbacks.onTriggerWisdom(q);
          return;
        }
      }
    }

    // Hazards & patrol AI
    for (const h of this.hazards) {
      if (!h.alive) continue;
      if (h.flashTimer > 0) {
        h.flashTimer -= dt;
      }
      if (h.kind === 'patrol') {
        h.x += h.vx * dt;
        if (Math.abs(h.x - h.baseX) > h.rangeX) h.vx *= -1;
        h.mesh.rotation.y = h.vx >= 0 ? 0 : Math.PI;
        if (h.sprites) {
          const hm = (h.mesh as THREE.Mesh).material as THREE.MeshStandardMaterial;
          hm.map = Math.sin(this.worldTime * 7 + h.phase) > 0 ? h.sprites.walkA : h.sprites.walkB;
          hm.emissive.setHex(h.flashTimer > 0 ? 0xffffff : 0x000000);
          hm.emissiveIntensity = h.flashTimer > 0 ? 0.8 : 0;
        }
      } else if (h.kind === 'boulder') {
        h.x += h.vx * dt;
        h.mesh.rotation.z -= h.vx * dt * 1.1;
        if (h.x < h.baseX - h.rangeX) {
          h.x = h.baseX + h.rangeX * 0.5;
        }
      } else if (h.kind === 'wave') {
        h.z += h.vz * dt;
        if (Math.abs(h.z) > 3.6) h.vz *= -1;
      }

      const hy = groundHeightAt(h.x, h.z, this.biome);
      h.mesh.position.set(h.x, hy + h.y, h.z);
      h.shadow.position.set(h.x, hy + 0.035, h.z);

      // Player collision check (jump cleanly over low hazards)
      const dx = h.x - this.px;
      const dz = h.z - this.pz;
      const hitDist = h.kind === 'boulder' || h.kind === 'bramble' ? 1.15 : 1.25;
      if (dx * dx + dz * dz < hitDist * hitDist && this.py < 1.15) {
        this.damagePlayer();
      }
    }

    // Goliath Boss Encounter AI
    if (this.boss && this.boss.alive) {
      const b = this.boss;
      b.timer -= dt;
      if (b.flashTimer > 0) b.flashTimer -= dt;
      const bm = b.mesh.material as THREE.MeshStandardMaterial;
      const gSprites = this.spriteCache.get('goliath')!;
      if (b.timer <= 0.7 && b.windup <= 0) {
        b.windup = 0.7;
        this.sound.hornTelegraph();
        bm.map = gSprites.action;
      }
      if (b.timer <= 0) {
        this.spawnShockwave(b.x, b.z, 12.5);
        b.timer = 3.2;
        b.windup = 0;
        bm.map = gSprites.idle;
      }
      bm.emissive.setHex(b.flashTimer > 0 ? 0xffffff : b.windup > 0 ? 0xa63a2e : 0x000000);
      bm.emissiveIntensity = b.flashTimer > 0 ? 0.9 : b.windup > 0 ? 0.35 : 0;
      b.mesh.rotation.y = this.px < b.x ? Math.PI : 0;
    }

    // Projectiles collision
    for (const p of this.projectiles) {
      if (!p.active) continue;
      p.life -= dt;
      p.vy -= 5.2 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += 0;
      p.mesh.position.set(p.x, p.y, p.z);
      if (p.life <= 0) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }

      // Hit patrols
      for (const h of this.hazards) {
        if (!h.alive || h.kind !== 'patrol') continue;
        if (Math.hypot(h.x - p.x, h.z - p.z) < 1.25) {
          p.active = false;
          p.mesh.visible = false;
          h.hp -= 1;
          h.flashTimer = 0.14;
          this.hitstopTimer = 0.04;
          this.shakeIntensity = 0.18;
          this.sound.hitEnemy();
          this.spawnBurst(h.x, groundHeightAt(h.x, h.z, this.biome) + 1.2, h.z, 0xf2c96b, 10);
          if (h.hp <= 0) {
            h.alive = false;
            h.mesh.visible = false;
            h.shadow.visible = false;
            this.score += 180;
          }
          break;
        }
      }

      // Hit Goliath boss
      if (p.active && this.boss && this.boss.alive) {
        if (Math.hypot(this.boss.x - p.x, this.boss.z - p.z) < 1.9) {
          p.active = false;
          p.mesh.visible = false;
          this.boss.hp -= 1;
          this.boss.flashTimer = 0.18;
          this.hitstopTimer = 0.055;
          this.shakeIntensity = 0.28;
          this.sound.hitEnemy();
          this.spawnBurst(this.boss.x, 2.2, this.boss.z, 0xffd268, 16);
          if (this.boss.hp <= 0) {
            this.boss.alive = false;
            this.boss.mesh.visible = false;
            this.boss.shadow.visible = false;
            this.score += 800;
            this.sound.beaconLit();
            this.showBanner('The Champion Has Fallen!', '1 Samuel 17:50');
          }
        }
      }
    }

    // Shockwaves
    for (const sw of this.shockwaves) {
      if (!sw.active) continue;
      sw.radius += sw.speed * dt;
      sw.mesh.scale.setScalar(sw.radius);
      const mat = sw.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.8 * (1 - sw.radius / sw.maxRadius));
      if (!sw.hitPlayer && this.py < 0.75) {
        const d = Math.hypot(this.px - sw.x, this.pz - sw.z);
        if (Math.abs(d - sw.radius) < 0.65) {
          sw.hitPlayer = true;
          this.damagePlayer();
        }
      }
      if (sw.radius >= sw.maxRadius) {
        sw.active = false;
        sw.mesh.visible = false;
      }
    }

    // Victory check at archway
    if (level.objective_type !== 'endless_pilgrimage' && level.objective_type !== 'wisdom_scrolls') {
      const archX = level.world_length - 4;
      const bossClear = !this.boss || !this.boss.alive;
      if (this.px >= archX - 1.5 && this.objectiveCurrent >= this.objectiveTarget && bossClear) {
        this.triggerVictory();
        return;
      }
      if (this.px >= archX - 1.5 && !this.bannerText && (this.objectiveCurrent < this.objectiveTarget || !bossClear)) {
        this.showBanner(
          !bossClear ? 'Defeat the Champion to pass the arch' : 'Complete the objective before entering the arch',
          level.scripture_ref
        );
      }
    }

    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.08) {
      this.hudEmitTimer = 0;
      this.emitHud();
    }
  }

  private updateCamera(dt: number): void {
    const shakeX = this.shakeIntensity > 0 ? (Math.random() - 0.5) * this.shakeIntensity : 0;
    const shakeY = this.shakeIntensity > 0 ? (Math.random() - 0.5) * this.shakeIntensity : 0;
    this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 9, dt);

    _targetPos.set(this.px + this.facing * 1.4, 5.75 + this.py * 0.25, 13.4 + this.pz * 0.22);
    _lookTarget.set(this.px + this.facing * 2.1, 1.55, this.pz * 0.4 - 0.4);

    this.camPos.x = THREE.MathUtils.damp(this.camPos.x, _targetPos.x, 5.5, dt);
    this.camPos.y = THREE.MathUtils.damp(this.camPos.y, _targetPos.y, 5.5, dt);
    this.camPos.z = THREE.MathUtils.damp(this.camPos.z, _targetPos.z, 5.5, dt);
    this.camLook.lerp(_lookTarget, 1 - Math.exp(-6.5 * dt));

    this.camera.position.set(this.camPos.x + shakeX, this.camPos.y + shakeY, this.camPos.z);
    this.camera.lookAt(this.camLook);

    // Move keyLight shadow frustum smoothly with player
    this.keyLight.position.set(this.px + 14, 26, 14);
    this.keyLight.target.position.set(this.px, 0, 0);
  }

  private updateParticlesAndEffects(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vy -= 12 * dt;
      _vec3.set(p.vx * dt, p.vy * dt, p.vz * dt);
      p.mesh.position.add(_vec3);
      p.mesh.rotation.x += dt * 4;
      p.mesh.rotation.y += dt * 5;
      const alpha = p.life / p.maxLife;
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = alpha;
      p.mesh.scale.setScalar(alpha * 1.15);
    }
  }

  private getNearInteractLabel(): string | null {
    if (!this.level) return null;
    for (const s of this.shrines) {
      if (s.answered) continue;
      if (Math.hypot(s.x - this.px, s.z - this.pz) < 2.6) {
        return 'Read Scroll Altar';
      }
    }
    return null;
  }

  private emitHud(): void {
    if (!this.level) return;
    const objectiveLabel =
      this.level.objective_type === 'collect_stones'
        ? 'Stones'
        : this.level.objective_type === 'light_beacons'
          ? 'Beacons'
          : this.level.objective_type === 'glean_wheat'
            ? 'Sheaves'
            : this.level.objective_type === 'wisdom_scrolls'
              ? 'Scrolls'
              : 'Relics';
    this.callbacks.onHudUpdate({
      health: this.health,
      maxHealth: this.maxHealth,
      score: this.score,
      combo: this.combo,
      objectiveCurrent: this.objectiveCurrent,
      objectiveTarget: this.objectiveTarget,
      objectiveLabel,
      timeRemaining: this.timeRemaining,
      elapsedSec: this.elapsedSec,
      distanceMeters: this.distanceMax,
      nearInteractLabel: this.getNearInteractLabel(),
      bossHp: this.boss && this.boss.alive ? this.boss.hp : null,
      bossMaxHp: this.boss && this.boss.alive ? this.boss.maxHp : null,
      bannerText: this.bannerText,
      bannerRef: this.bannerRef,
      actionCooldownRatio: Math.min(1, this.actionCooldown / Math.max(0.1, this.level.hero.action_cooldown_ms / 1000)),
      oilRatio: this.oilRatio,
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.clearWorld();
    this.textures.dispose();
    this.spriteCache.forEach((s) => s.dispose());
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
