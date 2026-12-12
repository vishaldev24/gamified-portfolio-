import * as THREE from 'three';
import { MaterialFactory } from './materials';
import { PORTFOLIO_DATA, NPC_PROFILES, NpcProfile } from '../data/portfolioData';

export interface ColliderBox {
  x: number;
  z: number;
  hw: number;
  hd: number;
}

export interface InteractableItem {
  kind: 'landmark' | 'npc';
  id: string;
  x: number;
  z: number;
  radius: number;
  title: string;
  kicker?: string;
  subtitle?: string;
  conceptLabel?: string;
  type?: 'about' | 'project' | 'decisions' | 'edgecases' | 'metro' | 'skills' | 'contact';
  data?: unknown;
  npcRef?: NpcInstance;
}

export interface NpcInstance extends NpcProfile {
  mesh: THREE.Group;
  marker: THREE.Mesh;
  originX: number;
  originZ: number;
  patrolAng: number;
  lineIdx: number;
  ambientTimer: number;
  currentLine: string;
}

export interface KioskAnim {
  ring: THREE.Mesh;
  screen: THREE.Mesh;
  baseY: number;
  offset: number;
}

export interface CityBuildResult {
  colliders: ColliderBox[];
  interactables: InteractableItem[];
  npcs: NpcInstance[];
  kioskRings: KioskAnim[];
  lampBulbs: THREE.MeshStandardMaterial[];
  nightEmissiveMats: THREE.MeshStandardMaterial[];
  gateBeaconMats: THREE.MeshStandardMaterial[];
  holoRings: THREE.Mesh[];
  tunnelWarnMats: THREE.MeshStandardMaterial[];
  helipadLights: THREE.MeshStandardMaterial[];
  metroTrain: THREE.Group;
  sailboat: THREE.Group;
  lighthouseBeam: THREE.Group;
}

export function buildAnimeCharacter(
  mats: MaterialFactory,
  opts: { outfitColor: string | number; hairColor: string | number; outfitAlt?: string | number }
): THREE.Group {
  const ch = new THREE.Group();

  // Primary torso + jacket lapel + backpack
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.86, 0.38),
    mats.toon({ color: opts.outfitColor })
  );
  torso.position.y = 1.24;
  torso.castShadow = true;
  mats.addAnimeOutline(torso, 1.05);

  const collar = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.16, 0.42),
    mats.toon({ color: opts.outfitAlt ?? 0x1e293b })
  );
  collar.position.set(0, 1.62, 0.02);

  const backpack = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.58, 0.22),
    mats.toon({ color: 0x334155 })
  );
  backpack.position.set(0, 1.26, -0.28);
  mats.addAnimeOutline(backpack, 1.05);

  // Anime head + hair crown + bangs + expressive eyes
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 14, 12),
    mats.toon({ color: 0xf1c29b })
  );
  head.position.y = 1.98;
  head.castShadow = true;
  mats.addAnimeOutline(head, 1.05);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.345, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.65),
    mats.toon({ color: opts.hairColor })
  );
  hair.position.set(0, 2.04, -0.02);
  hair.rotation.x = -0.2;

  const bangs = new THREE.Mesh(
    new THREE.ConeGeometry(0.19, 0.34, 5),
    mats.toon({ color: opts.hairColor })
  );
  bangs.position.set(0, 2.08, 0.25);
  bangs.rotation.x = Math.PI * 0.72;

  const eyeMat = mats.basic({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.04), eyeMat);
  eyeL.position.set(-0.11, 1.95, 0.295);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.11;

  // Articulated legs + shoes + arms
  const legMat = mats.toon({ color: 0x11151f });
  const shoeMat = mats.toon({ color: 0xf8fafc });
  const legL = new THREE.Group();
  legL.position.set(-0.17, 0.78, 0);
  const legLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.25), legMat);
  legLMesh.position.y = -0.36;
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.34), shoeMat);
  shoeL.position.set(0, -0.71, 0.04);
  legL.add(legLMesh, shoeL);

  const legR = legL.clone();
  legR.position.x = 0.17;

  const armL = new THREE.Group();
  armL.position.set(-0.46, 1.56, 0);
  const armLMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.68, 0.21),
    mats.toon({ color: opts.outfitColor })
  );
  armLMesh.position.y = -0.32;
  armL.add(armLMesh);

  const armR = armL.clone();
  armR.position.x = 0.46;

  ch.add(torso, collar, backpack, head, hair, bangs, eyeL, eyeR, legL, legR, armL, armR);
  ch.userData = { legL, legR, armL, armR };
  return ch;
}

export function createVehicleMesh(
  mats: MaterialFactory,
  colorHex: number,
  isTaxi = false
): THREE.Group {
  const car = new THREE.Group();

  // Chassis + rounded cabin + bumpers + wheels + headlights + roof rack
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.74, 4.35),
    mats.toon({ color: colorHex })
  );
  body.position.y = 0.64;
  body.castShadow = true;
  mats.addAnimeOutline(body, 1.03);

  const bumperF = new THREE.Mesh(
    new THREE.BoxGeometry(2.26, 0.24, 0.28),
    mats.toon({ color: 0x1e293b })
  );
  bumperF.position.set(0, 0.36, 2.15);
  const bumperB = bumperF.clone();
  bumperB.position.z = -2.15;

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.82, 0.66, 2.25),
    mats.toon({ color: 0x11151f })
  );
  cabin.position.set(0, 1.24, -0.15);
  mats.addAnimeOutline(cabin, 1.03);

  const windshield = new THREE.Mesh(
    new THREE.PlaneGeometry(1.62, 0.52),
    mats.basic({ color: 0x38bdf8 })
  );
  windshield.position.set(0, 1.26, 0.99);

  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const wMat = mats.toon({ color: 0x090b10 });
  const rimMat = mats.toon({ color: 0x94a3b8 });
  [
    [-1.06, 0.38, 1.32],
    [1.06, 0.38, 1.32],
    [-1.06, 0.38, -1.32],
    [1.06, 0.38, -1.32],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wMat);
    w.position.set(wx, wy, wz);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.3, 8), rimMat);
    hub.rotation.z = Math.PI / 2;
    w.add(hub);
    car.add(w);
  });

  const hlMat = mats.basic({ color: 0xfef08a });
  const tlMat = mats.basic({ color: 0xef4444 });
  [-0.72, 0.72].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.08), hlMat);
    hl.position.set(lx, 0.66, 2.2);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.08), tlMat);
    tl.position.set(lx, 0.66, -2.2);
    car.add(hl, tl);
  });

  if (isTaxi) {
    const roofBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.12, 0.55),
      mats.toon({ color: 0x11151f })
    );
    roofBase.position.set(0, 1.62, 0.1);
    const roofSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.28, 0.42),
      mats.basic({ color: 0xfef08a })
    );
    roofSign.position.set(0, 1.78, 0.1);
    car.add(roofBase, roofSign);
  }

  car.add(body, bumperF, bumperB, cabin, windshield);
  return car;
}

export function buildAnimeCity(scene: THREE.Scene, mats: MaterialFactory): CityBuildResult {
  const colliders: ColliderBox[] = [];
  const interactables: InteractableItem[] = [];
  const npcs: NpcInstance[] = [];
  const kioskRings: KioskAnim[] = [];
  const lampBulbs: THREE.MeshStandardMaterial[] = [];
  const nightEmissiveMats: THREE.MeshStandardMaterial[] = [];
  const gateBeaconMats: THREE.MeshStandardMaterial[] = [];
  const holoRings: THREE.Mesh[] = [];
  const tunnelWarnMats: THREE.MeshStandardMaterial[] = [];
  const helipadLights: THREE.MeshStandardMaterial[] = [];

  const addCollider = (x: number, z: number, w: number, d: number) => {
    colliders.push({ x, z, hw: w * 0.5 + 0.55, hd: d * 0.5 + 0.55 });
  };

  const createKiosk = (
    x: number,
    z: number,
    accentHex: string,
    info: Omit<InteractableItem, 'x' | 'z' | 'radius' | 'kind'>
  ) => {
    const grp = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.9, 0.3, 16),
      mats.toon({ color: 0x161a24 })
    );
    base.position.y = 0.15;
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.2, 1.3, 12),
      mats.toon({ color: 0x2a3142 })
    );
    pillar.position.y = 0.85;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.6, 0.1),
      mats.standard({ color: accentHex, emissive: accentHex, emissiveIntensity: 1.0 })
    );
    screen.position.y = 1.65;
    screen.rotation.x = -0.35;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.25, 1.52, 32),
      mats.basic({ color: accentHex, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;

    grp.add(base, pillar, screen, ring);
    grp.position.set(x, 1.2, z);
    scene.add(grp);

    kioskRings.push({ ring, screen, baseY: 1.65, offset: Math.random() * 6 });
    interactables.push({ kind: 'landmark', x, z, radius: 3.8, ...info });
  };

  // Roads, Sidewalks & Crosswalks (stacked >= 0.02 Y offset)
  const roadMat = mats.toon({ color: 0x1c2029 });
  const sidewalkMat = mats.toon({ color: 0x2d3342 });
  const amberLine = mats.basic({ color: 0xf59e0b });
  const blueLine = mats.basic({ color: 0x38bdf8, transparent: true, opacity: 0.65 });

  const addRoadSegment = (x: number, z: number, w: number, l: number) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(w + 4.2, 0.24, l + 4.2), sidewalkMat);
    sw.position.set(x, 1.08, z);
    sw.receiveShadow = true;
    const rd = new THREE.Mesh(new THREE.BoxGeometry(w, 0.28, l), roadMat);
    rd.position.set(x, 1.11, z);
    rd.receiveShadow = true;
    scene.add(sw, rd);
  };

  addRoadSegment(0, -40, 90, 9);
  addRoadSegment(0, 40, 90, 9);
  addRoadSegment(-42, 0, 9, 88);
  addRoadSegment(42, 0, 9, 88);
  addRoadSegment(0, 0, 9, 98);
  addRoadSegment(0, 0, 84, 9);

  for (let p = -36; p <= 36; p += 6) {
    if (Math.abs(p) >= 12) {
      const d1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 2.4), amberLine);
      d1.position.set(0, 1.27, p);
      scene.add(d1);
      const d2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.03, 0.26), amberLine);
      d2.position.set(p, 1.27, 0);
      scene.add(d2);
    }
    const d3 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.03, 0.22), blueLine);
    d3.position.set(p, 1.27, -40);
    scene.add(d3);
    const d4 = d3.clone();
    d4.position.set(p, 1.27, 40);
    scene.add(d4);
    const d5 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 2.4), blueLine);
    d5.position.set(-42, 1.27, p);
    scene.add(d5);
    const d6 = d5.clone();
    d6.position.set(42, 1.27, p);
    scene.add(d6);
  }

  // Zebra Crosswalks
  const stripeWhite = mats.basic({ color: 0xe2e8f0 });
  [
    [-34, 0],
    [34, 0],
    [0, -32],
    [0, 36],
  ].forEach(([cx, cz]) => {
    for (let s = -2.5; s <= 2.5; s += 1.25) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(cx === 0 ? 0.6 : 2.6, 0.03, cx === 0 ? 2.6 : 0.6),
        stripeWhite
      );
      bar.position.set(cx + (cx === 0 ? s : 0), 1.27, cz + (cx === 0 ? 0 : s));
      scene.add(bar);
    }
  });

  // Central Plaza Disc
  const plazaDisc = new THREE.Mesh(new THREE.CylinderGeometry(18.5, 19, 0.32, 48), sidewalkMat);
  plazaDisc.position.set(0, 1.1, 0);
  plazaDisc.receiveShadow = true;
  const plazaRing = new THREE.Mesh(new THREE.RingGeometry(11.6, 12.0, 48), amberLine);
  plazaRing.rotation.x = -Math.PI / 2;
  plazaRing.position.set(0, 1.28, 0);
  scene.add(plazaDisc, plazaRing);

  // Streetlamps, Vending Machines & Cafe Tables
  const postMat = mats.toon({ color: 0x0f172a });
  const addStreetLamp = (x: number, z: number, rotY = 0) => {
    const g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 5.2, 8), postMat);
    post.position.y = 2.6;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.1), postMat);
    arm.position.set(0.6, 5.15, 0);
    const bulbMat = mats.standard({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 1.8 });
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.32), bulbMat);
    bulb.position.set(1.15, 5.05, 0);
    lampBulbs.push(bulbMat);
    g.add(post, arm, bulb);
    g.position.set(x, 1.2, z);
    g.rotation.y = rotY;
    scene.add(g);
  };
  [
    [-18, -6, 0],
    [18, 6, Math.PI],
    [-6, -24, -Math.PI / 2],
    [6, 24, Math.PI / 2],
    [-36, -20, 0],
    [-36, 20, 0],
    [36, -20, Math.PI],
    [36, 20, Math.PI],
    [-20, -34, Math.PI / 2],
    [20, -34, Math.PI / 2],
    [-20, 34, -Math.PI / 2],
    [20, 34, -Math.PI / 2],
  ].forEach(([x, z, r]) => addStreetLamp(x, z, r));

  const addVendingMachine = (x: number, z: number, rotY: number, col: number) => {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.3, 0.9), mats.toon({ color: col }));
    box.position.y = 1.15;
    box.castShadow = true;
    mats.addAnimeOutline(box, 1.04);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.4), mats.basic({ color: 0xfef3c7 }));
    front.position.set(0, 1.35, 0.46);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.08), mats.toon({ color: 0x0f172a }));
    slot.position.set(0, 0.42, 0.45);
    g.add(box, front, slot);
    g.position.set(x, 1.2, z);
    g.rotation.y = rotY;
    scene.add(g);
  };
  addVendingMachine(-46, 36, Math.PI / 2, 0xec4899);
  addVendingMachine(-46, 38, Math.PI / 2, 0x22d3ee);
  addVendingMachine(46, -12, -Math.PI / 2, 0xf59e0b);
  addVendingMachine(-9, 13, 0, 0x38bdf8);

  [
    [-13, 12],
    [13, 12],
  ].forEach(([cx, cz]) => {
    const g = new THREE.Group();
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.12, 14), mats.toon({ color: 0x334155 }));
    tbl.position.y = 0.9;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 8), postMat);
    leg.position.y = 0.45;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8), postMat);
    pole.position.y = 1.8;
    const umb = new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.85, 8), mats.toon({ color: 0xf59e0b }));
    umb.position.y = 3.0;
    umb.castShadow = true;
    g.add(tbl, leg, pole, umb);
    g.position.set(cx, 1.2, cz);
    scene.add(g);
  });

  // 1. Inspection Gate (Entrance at z = 32)
  {
    const x = 0;
    const z = 32;
    const g = new THREE.Group();
    const frameMat = mats.toon({ color: 0x1e2430 });
    [-5.8, 5.8].forEach((px) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.4, 7.2, 1.8), frameMat);
      col.position.set(px, 3.6, 0);
      col.castShadow = true;
      mats.addAnimeOutline(col, 1.03);
      const bMat = mats.standard({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.5 });
      gateBeaconMats.push(bMat);
      const beacon = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 1.9), bMat);
      beacon.position.set(px, 6.2, 0);
      g.add(col, beacon);
      addCollider(px, z, 1.5, 1.9);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(13.0, 1.7, 2.0), frameMat);
    beam.position.set(0, 7.4, 0);
    const signF = new THREE.Mesh(
      new THREE.BoxGeometry(11.4, 2.2, 0.25),
      mats.basic({
        map: mats.makeSignTexture('INSPECTION GATE', 'QUALITY CHECKPOINT', '#f59e0b', 'WALK THROUGH TO APPROVE'),
      })
    );
    signF.position.set(0, 7.4, 1.05);
    const signB = signF.clone();
    signB.position.z = -1.05;
    signB.rotation.y = Math.PI;
    g.add(beam, signF, signB);
    g.position.set(x, 1.15, z);
    scene.add(g);
  }

  // 2. City Hall (About Vishal Rathod)
  {
    const x = 0;
    const z = -19;
    const g = new THREE.Group();
    const charMat = mats.toon({ color: 0x1e222b });
    const glassMat = mats.standard({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.78,
    });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 9.6, 1.0, 24), charMat);
    plinth.position.y = 0.5;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 6.8, 8.2, 24), glassMat);
    core.position.y = 5.0;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 8.2, 10), charMat);
      col.position.set(Math.cos(a) * 7.7, 5.0, Math.sin(a) * 7.7);
      g.add(col);
    }
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(8.4, 8.8, 1.0, 24), charMat);
    roof.position.y = 9.5;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(5.2, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      glassMat
    );
    dome.position.y = 10.0;
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(8.0, 2.3, 0.3),
      mats.basic({ map: mats.makeSignTexture('VISHAL RATHOD', 'ABOUT & KEY STATS', '#f59e0b') })
    );
    sign.position.set(0, 10.9, 7.8);
    g.add(plinth, core, roof, dome, sign);
    g.position.set(x, 1.15, z);
    scene.add(g);
    addCollider(x, z, 15.5, 15.5);

    createKiosk(0, -8.5, '#f59e0b', {
      id: 'city-hall',
      type: 'about',
      kicker: 'Central Blueprint Plaza · City Hall',
      title: PORTFOLIO_DATA.owner.name,
      subtitle: PORTFOLIO_DATA.owner.role,
      data: PORTFOLIO_DATA.owner,
    });

    const sculptureBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.7, 24), charMat);
    sculptureBase.position.set(0, 1.55, 4);
    scene.add(sculptureBase);
    addCollider(0, 4, 6.2, 6.2);
    [0xf59e0b, 0x38bdf8].forEach((col, i) => {
      const r = new THREE.Mesh(
        new THREE.TorusGeometry(1.6 - i * 0.45, 0.08, 10, 32),
        mats.basic({ color: col })
      );
      r.position.set(0, 3.8, 4);
      scene.add(r);
      holoRings.push(r);
    });
  }

  // Detailed Multi-Part Anime Building Generator
  const buildDetailedBuilding = (cfg: {
    x: number;
    z: number;
    w: number;
    h: number;
    d: number;
    bodyColor: number;
    windowBase: string;
    windowLit: string;
    signTitle: string;
    signSub: string;
    signBadge?: string;
    accent: string;
    rotY?: number;
  }) => {
    const rotY = cfg.rotY ?? 0;
    const g = new THREE.Group();
    const winTex = mats.makeWindowTexture(
      cfg.windowBase,
      cfg.windowLit,
      6,
      Math.max(6, Math.floor(cfg.h / 2.2))
    );
    const bodyMat = mats.standard({
      map: winTex,
      emissiveMap: winTex,
      emissive: new THREE.Color(cfg.windowLit),
      emissiveIntensity: 0.75,
      roughness: 0.45,
    });
    nightEmissiveMats.push(bodyMat);

    const frameMat = mats.toon({ color: cfg.bodyColor });
    const tower = new THREE.Mesh(new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d), bodyMat);
    tower.position.y = cfg.h / 2;
    tower.castShadow = true;
    tower.receiveShadow = true;
    mats.addAnimeOutline(tower, 1.02);

    const lobby = new THREE.Mesh(new THREE.BoxGeometry(cfg.w + 1.2, 2.8, cfg.d + 1.2), frameMat);
    lobby.position.y = 1.4;
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.w * 0.75, 0.25, 1.8),
      mats.toon({ color: cfg.accent })
    );
    awning.position.set(0, 2.9, cfg.d / 2 + 0.9);
    const roofStep = new THREE.Mesh(new THREE.BoxGeometry(cfg.w * 0.7, 1.6, cfg.d * 0.7), frameMat);
    roofStep.position.y = cfg.h + 0.8;
    const antenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.14, 3.6, 6),
      mats.toon({ color: 0x475569 })
    );
    antenna.position.y = cfg.h + 3.0;
    const neonBand = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.w + 0.5, 0.28, cfg.d + 0.5),
      mats.standard({ color: cfg.accent, emissive: cfg.accent, emissiveIntensity: 1.5 })
    );
    neonBand.position.y = cfg.h - 0.35;

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(Math.min(cfg.w * 0.94, 8.6), 2.6, 0.3),
      mats.basic({
        map: mats.makeSignTexture(cfg.signTitle, cfg.signSub, cfg.accent, cfg.signBadge ?? ''),
      })
    );
    sign.position.set(0, 4.7, cfg.d / 2 + 0.75);

    g.add(tower, lobby, awning, roofStep, antenna, neonBand, sign);
    g.position.set(cfg.x, 1.15, cfg.z);
    g.rotation.y = rotY;
    scene.add(g);

    const cw = Math.abs(Math.cos(rotY)) > 0.5 ? cfg.w + 1.4 : cfg.d + 1.4;
    const cd = Math.abs(Math.cos(rotY)) > 0.5 ? cfg.d + 1.4 : cfg.w + 1.4;
    addCollider(cfg.x, cfg.z, cw, cd);
  };

  // 3. Three Self-Initiated Concept Project Buildings
  const projectSpots = [
    { x: -56, z: -24, w: 12, h: 19, d: 11, rotY: Math.PI / 2, kx: -48, kz: -24 },
    { x: -56, z: -3, w: 12, h: 22, d: 11, rotY: Math.PI / 2, kx: -48, kz: -3 },
    { x: -56, z: 18, w: 12, h: 17, d: 11, rotY: Math.PI / 2, kx: -48, kz: 18 },
  ];
  PORTFOLIO_DATA.projects.forEach((proj, idx) => {
    const p = projectSpots[idx];
    buildDetailedBuilding({
      x: p.x,
      z: p.z,
      w: p.w,
      h: p.h,
      d: p.d,
      rotY: p.rotY,
      bodyColor: 0x161922,
      windowBase: '#131722',
      windowLit: proj.accentColor,
      signTitle: proj.signText,
      signSub: proj.subtitle,
      signBadge: 'SELF-INITIATED CONCEPT PROJECT',
      accent: proj.accentColor,
    });
    createKiosk(p.kx, p.kz, proj.accentColor, {
      id: proj.id,
      type: 'project',
      kicker: 'Innovation Blvd · Self-Initiated Concept Project',
      title: proj.title,
      subtitle: proj.subtitle,
      conceptLabel: proj.conceptLabel,
      data: proj,
    });
  });

  // 4. Decision Log Library
  buildDetailedBuilding({
    x: -24,
    z: -20,
    w: 13,
    h: 12,
    d: 11,
    rotY: 0,
    bodyColor: 0x181c26,
    windowBase: '#181c26',
    windowLit: '#38bdf8',
    signTitle: 'DECISION LOG',
    signSub: 'LIBRARY',
    signBadge: 'OPTIONS · CHOSEN · RISK',
    accent: '#38bdf8',
  });
  createKiosk(-24, -11, '#38bdf8', {
    id: 'decision-library',
    type: 'decisions',
    kicker: 'Architecture Archive · Product Thinking',
    title: 'Decision Log Library',
    subtitle: 'Documented trade-offs across Repairo, Aurakshan & Tarang',
    data: PORTFOLIO_DATA.decisions,
  });

  // 5. Edge Case Tunnel (North Boulevard)
  {
    const x = 0;
    const z = -40;
    const g = new THREE.Group();
    const concrete = mats.toon({ color: 0x1f2430 });
    [-5.2, 5.2].forEach((wz) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(20, 6.2, 1.2), concrete);
      wall.position.set(0, 3.1, wz);
      wall.castShadow = true;
      g.add(wall);
      addCollider(x, z + wz, 20, 1.3);
    });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(20, 1.0, 11.6), concrete);
    roof.position.set(0, 6.4, 0);
    [-9.6, 0, 9.6].forEach((bx) =>
      [-4.6, 4.6].forEach((bz) => {
        const wMat = mats.standard({ color: 0xef4444, emissive: 0xf59e0b, emissiveIntensity: 1.6 });
        tunnelWarnMats.push(wMat);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), wMat);
        b.position.set(bx, 5.6, bz);
        g.add(b);
      })
    );
    const signL = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 2.2, 9.0),
      mats.basic({ map: mats.makeSignTexture('EDGE CASE TUNNEL', 'ERROR & FAILURE STATES', '#ef4444') })
    );
    signL.position.set(-10.1, 7.6, 0);
    const signR = signL.clone();
    signR.position.x = 10.1;
    g.add(roof, signL, signR);
    g.position.set(x, 1.15, z);
    scene.add(g);

    createKiosk(-12.5, -33, '#ef4444', {
      id: 'edge-case-tunnel',
      type: 'edgecases',
      kicker: 'Quality Assurance · Resilience',
      title: 'Edge Case & Error-State Tunnel',
      subtitle: 'Flows designed not to break under real-world failure conditions',
      data: PORTFOLIO_DATA.edgeCases,
    });
  }

  // 6. Career Metro (3 Stations + Elevated Rail + Animated Train)
  const railMat = mats.toon({ color: 0x334155 });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.7, 74), railMat);
  beam.position.set(58, 7.4, 0);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 74), amberLine);
  strip.position.set(58, 7.75, 0);
  scene.add(beam, strip);
  for (let pz = -32; pz <= 32; pz += 16) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.75, 6.6, 10), railMat);
    p.position.set(58, 4.2, pz);
    scene.add(p);
    addCollider(58, pz, 2.0, 2.0);
  }
  const metroTrain = new THREE.Group();
  const tb = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 14), mats.toon({ color: 0x0f172a }));
  const ts = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.35, 14.1),
    mats.standard({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.4 })
  );
  ts.position.y = -0.3;
  metroTrain.add(tb, ts);
  metroTrain.position.set(58, 8.9, 0);
  scene.add(metroTrain);

  const sZ = [-24, 0, 24];
  PORTFOLIO_DATA.metroStations.forEach((st, i) => {
    buildDetailedBuilding({
      x: 52,
      z: sZ[i],
      w: 9,
      h: 10,
      d: 11,
      rotY: -Math.PI / 2,
      bodyColor: 0x161922,
      windowBase: '#181d29',
      windowLit: '#fbbf24',
      signTitle: st.signTitle,
      signSub: st.signSub,
      signBadge: 'CAREER METRO STATION',
      accent: '#fbbf24',
    });
    createKiosk(46, sZ[i], '#fbbf24', {
      id: st.id,
      type: 'metro',
      kicker: `Career Metro · ${st.stationCode}`,
      title: st.title,
      subtitle: st.subtitle,
      data: st,
    });
  });

  // 7. Helipad ("OPEN TO WORK")
  {
    const x = 24;
    const z = 22;
    const g = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.2, 1.4, 24), mats.toon({ color: 0x1f2430 }));
    pad.position.y = 0.7;
    g.add(pad);
    const hMat = mats.basic({ color: 0x10b981 });
    const h1 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 5.8), hMat);
    h1.position.set(-2.0, 1.43, 0);
    const h2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 5.8), hMat);
    h2.position.set(2.0, 1.43, 0);
    const h3 = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.08, 1.0), hMat);
    h3.position.set(0, 1.43, 0);
    g.add(h1, h2, h3);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const lMat = mats.standard({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.5 });
      helipadLights.push(lMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26), lMat);
      bulb.position.set(Math.cos(a) * 7.8, 1.5, Math.sin(a) * 7.8);
      g.add(bulb);
    }
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 2.3, 0.3),
      mats.basic({
        map: mats.makeSignTexture('OPEN TO WORK', 'HYDERABAD / ONSITE / REMOTE', '#10b981', 'HELIPAD · DIRECT EMAIL'),
      })
    );
    sign.position.set(0, 4.0, -7.2);
    g.add(sign);
    g.position.set(x, 1.15, z);
    scene.add(g);
    addCollider(x, z, 15, 15);

    createKiosk(24, 11.5, '#10b981', {
      id: 'helipad-contact',
      type: 'contact',
      kicker: 'Helipad · Open to Work (Onsite / Hybrid / Remote)',
      title: `Contact ${PORTFOLIO_DATA.owner.name}`,
      subtitle: `${PORTFOLIO_DATA.owner.location} · ${PORTFOLIO_DATA.owner.email}`,
      data: PORTFOLIO_DATA.owner,
    });
  }

  // 8. Neon Anime District (SW Corner)
  {
    const pink = '#ec4899';
    const cyan = '#22d3ee';
    const gate = new THREE.Group();
    const postMat2 = mats.toon({ color: 0x161224 });
    const glowPink = mats.standard({ color: 0xec4899, emissive: 0xec4899, emissiveIntensity: 1.6 });
    const glowCyan = mats.standard({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 1.5 });
    [-4.2, 4.2].forEach((px) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 6.8, 10), postMat2);
      c.position.set(px, 3.4, 0);
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.0, 10), glowPink);
      s.position.set(px, 5.2, 0);
      gate.add(c, s);
    });
    const tb = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.7, 0.8), glowCyan);
    tb.position.set(0, 6.7, 0);
    const sg = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.8, 0.28),
      mats.basic({ map: mats.makeSignTexture('アニメ区 · ANIME DIST.', 'NEON CORNER', pink) })
    );
    sg.position.set(0, 5.2, 0);
    gate.add(tb, sg);
    gate.position.set(-46, 1.15, 47);
    gate.rotation.y = Math.PI / 5;
    scene.add(gate);

    buildDetailedBuilding({
      x: -56,
      z: 42,
      w: 10,
      h: 12,
      d: 10,
      rotY: Math.PI / 2,
      bodyColor: 0x130d24,
      windowBase: '#1b1035',
      windowLit: pink,
      signTitle: 'UX MANGA',
      signSub: 'NEON STUDIO',
      accent: pink,
    });
    buildDetailedBuilding({
      x: -38,
      z: 58,
      w: 11,
      h: 10,
      d: 9,
      rotY: Math.PI,
      bodyColor: 0x0c1926,
      windowBase: '#0b2236',
      windowLit: cyan,
      signTitle: 'CYBER CAFE',
      signSub: 'ANIME DISTRICT',
      accent: cyan,
    });
  }

  // 9. Harbor & Observatory
  const ox = 24;
  const oz = -20;
  const obs = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 8.8, 5.4, 24), mats.toon({ color: 0x1c212c }));
  base.position.y = 2.7;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(7.0, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.toon({ color: 0x0f172a })
  );
  dome.position.y = 5.3;
  const scope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.85, 5.8, 12),
    mats.standard({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 })
  );
  scope.position.set(0, 9.2, 2.4);
  scope.rotation.x = Math.PI / 4;
  const obsSign = new THREE.Mesh(
    new THREE.BoxGeometry(7.8, 2.2, 0.3),
    mats.basic({ map: mats.makeSignTexture('OBSERVATORY', 'SKILLS · CERTS · AI', '#a855f7') })
  );
  obsSign.position.set(0, 4.1, 8.5);
  obs.add(base, dome, scope, obsSign);
  obs.position.set(ox, 1.15, oz);
  scene.add(obs);
  addCollider(ox, oz, 14.5, 14.5);

  createKiosk(24, -9.5, '#a855f7', {
    id: 'observatory-skills',
    type: 'skills',
    kicker: 'Observatory & Harbor · Capabilities',
    title: PORTFOLIO_DATA.harborObservatory.title,
    subtitle: PORTFOLIO_DATA.harborObservatory.subtitle,
    data: PORTFOLIO_DATA.harborObservatory,
  });

  const woodMat = mats.toon({ color: 0x5c4028 });
  const pier = new THREE.Mesh(new THREE.BoxGeometry(10, 0.5, 42), woodMat);
  pier.position.set(0, 1.2, 92);
  scene.add(pier);

  const lhX = -22;
  const lhZ = 75;
  const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 3.4, 15, 16), mats.toon({ color: 0x262b36 }));
  lhBase.position.set(lhX, 7.8, lhZ);
  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(1.8, 1.8, 2.3, 12),
    mats.standard({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.9 })
  );
  lantern.position.set(lhX, 16.4, lhZ);
  const lighthouseBeam = new THREE.Group();
  lighthouseBeam.position.set(lhX, 16.4, lhZ);
  const beamCone = new THREE.Mesh(
    new THREE.ConeGeometry(6.5, 46, 16, 1, true),
    mats.basic({ color: 0xfbbf24, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
  );
  beamCone.rotation.z = Math.PI / 2;
  beamCone.position.x = 23;
  lighthouseBeam.add(beamCone);
  scene.add(lhBase, lantern, lighthouseBeam);
  addCollider(lhX, lhZ, 6, 6);

  const sailboat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.3, 7.8), mats.toon({ color: 0x1e293b }));
  const sail = new THREE.Mesh(new THREE.ConeGeometry(2.5, 6.4, 3), mats.toon({ color: 0xfde68a }));
  sail.position.set(0, 4.5, 0.5);
  sail.scale.set(0.08, 1, 0.9);
  sailboat.add(hull, sail);
  sailboat.position.set(11, 0.4, 102);
  scene.add(sailboat);

  createKiosk(0, 74, '#f59e0b', {
    id: 'harbor-bay',
    type: 'skills',
    kicker: 'Southern Harbor · Certificates & Quality Award',
    title: PORTFOLIO_DATA.harborObservatory.title,
    subtitle: 'Certifications, AI Workflow & Radiant Best Inspector Recognition',
    data: PORTFOLIO_DATA.harborObservatory,
  });

  // 10. 8 Talking Anime NPCs
  NPC_PROFILES.forEach((p, idx) => {
    const mesh = buildAnimeCharacter(mats, {
      outfitColor: p.color,
      hairColor: p.hair,
      outfitAlt: p.outfitAlt,
    });
    mesh.position.set(p.x, 1.22, p.z);

    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      mats.basic({ color: p.color })
    );
    marker.position.y = 2.85;
    mesh.add(marker);
    scene.add(mesh);

    const npcObj: NpcInstance = {
      ...p,
      mesh,
      marker,
      originX: p.x,
      originZ: p.z,
      patrolAng: idx * 1.1,
      lineIdx: 0,
      ambientTimer: (idx * 1.7) % 5,
      currentLine: p.lines[0],
    };
    npcs.push(npcObj);

    interactables.push({
      kind: 'npc',
      id: p.id,
      x: p.x,
      z: p.z,
      radius: 4.3,
      title: p.name,
      npcRef: npcObj,
    });
  });

  return {
    colliders,
    interactables,
    npcs,
    kioskRings,
    lampBulbs,
    nightEmissiveMats,
    gateBeaconMats,
    holoRings,
    tunnelWarnMats,
    helipadLights,
    metroTrain,
    sailboat,
    lighthouseBeam,
  };
}
