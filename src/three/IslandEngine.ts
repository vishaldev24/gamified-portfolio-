import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CabStop } from '../data/portfolioData';
import { detectSoftwareWebGL, MaterialFactory } from './materials';
import { buildIslandEnvironment, getTerrainHeight } from './terrain';
import {
  buildAnimeCharacter,
  buildAnimeCity,
  createVehicleMesh,
  InteractableItem,
  NpcInstance,
} from './models';

export type TimeMode = 'charcoal' | 'sunset' | 'day';

export interface BubbleScreenItem {
  id: string;
  name: string;
  text: string;
  x: number;
  y: number;
}

export interface MinimapSnapshot {
  playerX: number;
  playerZ: number;
  cabX: number;
  cabZ: number;
  pins: Array<{ id: string; x: number; z: number; kind: 'landmark' | 'npc'; discovered: boolean }>;
}

export interface EngineCallbacks {
  onDistrictChange: (name: string) => void;
  onProgressChange: (discovered: number, total: number) => void;
  onGateApproved: () => void;
  onNearestChange: (item: InteractableItem | null) => void;
  onOpenLandmark: (item: InteractableItem) => void;
  onOpenNpc: (npc: NpcInstance) => void;
  onCabStatus: (state: 'idle' | 'pickup' | 'riding', message: string, spokenFact?: string) => void;
  onToast: (msg: string) => void;
  onBubblesUpdate: (bubbles: BubbleScreenItem[]) => void;
  onMinimapUpdate: (snap: MinimapSnapshot) => void;
  onDrivingChange: (driving: boolean) => void;
  onDroneChange: (drone: boolean) => void;
  onContextLost: (lost: boolean) => void;
}

interface RoadNode {
  id: string;
  x: number;
  z: number;
}

interface CabWaypoint {
  x: number;
  z: number;
  pickup?: boolean;
  dropoff?: boolean;
}

const ROAD_NODES: RoadNode[] = [
  { id: 'NW', x: -42, z: -40 },
  { id: 'NC', x: 0, z: -40 },
  { id: 'NE', x: 42, z: -40 },
  { id: 'CW', x: -42, z: 0 },
  { id: 'CC', x: 0, z: 0 },
  { id: 'CE', x: 42, z: 0 },
  { id: 'SW', x: -42, z: 40 },
  { id: 'SC', x: 0, z: 40 },
  { id: 'SE', x: 42, z: 40 },
  { id: 'HB', x: 0, z: 68 },
];

const ROAD_EDGES: Record<string, string[]> = {
  NW: ['NC', 'CW'],
  NC: ['NW', 'NE', 'CC'],
  NE: ['NC', 'CE'],
  CW: ['NW', 'CC', 'SW'],
  CC: ['NC', 'CW', 'CE', 'SC'],
  CE: ['NE', 'CC', 'SE'],
  SW: ['CW', 'SC'],
  SC: ['SW', 'CC', 'SE', 'HB'],
  SE: ['CE', 'SC'],
  HB: ['SC'],
};

function nearestRoadNode(x: number, z: number): RoadNode {
  let best = ROAD_NODES[0];
  let bd = Infinity;
  for (const n of ROAD_NODES) {
    const d = Math.hypot(x - n.x, z - n.z);
    if (d < bd) {
      bd = d;
      best = n;
    }
  }
  return best;
}

function findRoadPath(startId: string, endId: string): RoadNode[] {
  const q: string[][] = [[startId]];
  const seen = new Set([startId]);
  while (q.length) {
    const path = q.shift()!;
    const last = path[path.length - 1];
    if (last === endId) {
      return path.map((id) => ROAD_NODES.find((n) => n.id === id)!);
    }
    for (const nb of ROAD_EDGES[last] || []) {
      if (!seen.has(nb)) {
        seen.add(nb);
        q.push([...path, nb]);
      }
    }
  }
  const fallback = ROAD_NODES.find((n) => n.id === endId);
  return fallback ? [fallback] : [];
}

// Pre-allocated math helpers (zero GC inside render loop)
const _camDir = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveVec = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _deltaPos = new THREE.Vector3();
const _fwd = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);
const _projVec = new THREE.Vector3();

export class IslandEngine {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly mats: MaterialFactory;
  private readonly isSoftwareGl: boolean;
  private readonly callbacks: EngineCallbacks;

  private readonly fog: THREE.FogExp2;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly envRig: ReturnType<typeof buildIslandEnvironment>;
  private readonly city: ReturnType<typeof buildAnimeCity>;

  private readonly playerGroup = new THREE.Group();
  private readonly avatarMesh: THREE.Group;
  private readonly cruiserMesh: THREE.Group;
  private readonly cabMesh: THREE.Group;
  private readonly aiCars: Array<{ mesh: THREE.Group; seg: number; t: number; speed: number }> = [];
  private readonly loopWaypoints = [
    new THREE.Vector3(-42, 1.22, -40),
    new THREE.Vector3(42, 1.22, -40),
    new THREE.Vector3(42, 1.22, 40),
    new THREE.Vector3(-42, 1.22, 40),
  ];

  private readonly keys: Record<string, boolean> = {};
  private readonly discoveredIds = new Set<string>();
  private joyVec = { x: 0, y: 0 };
  private drivingMode = false;
  private droneMode = false;
  private modalOpen = false;
  private gateApproved = false;
  private playerVelY = 0;
  private isGrounded = true;
  private walkPhase = 0;
  private currentCarSpeed = 0;
  private activeInteractable: InteractableItem | null = null;
  private lastDistrict = '';

  private cabState: 'idle' | 'pickup' | 'riding' = 'idle';
  private cabQueue: CabWaypoint[] = [];
  private cabTargetStop: CabStop | null = null;

  private frameId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private elapsed = 0;
  private hudSyncTimer = 0;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0x0f111a, 0.0028);
    this.scene.fog = this.fog;
    this.scene.background = new THREE.Color(0x090b12);

    // Mandatory studio environment map via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.2, 950);
    this.camera.position.set(0, 14, 62);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 95;
    this.controls.enablePan = false;
    this.controls.target.set(0, 3.0, 46);

    this.hemiLight = new THREE.HemisphereLight(0xfbbf24, 0x1e293b, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfbbf24, 1.65);
    this.sunLight.position.set(-70, 72, -75);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 340;
    const sd = 125;
    this.sunLight.shadow.camera.left = -sd;
    this.sunLight.shadow.camera.right = sd;
    this.sunLight.shadow.camera.top = sd;
    this.sunLight.shadow.camera.bottom = -sd;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.5);
    rimLight.position.set(80, 45, 70);
    this.scene.add(rimLight);

    this.mats = new MaterialFactory(this.renderer);
    this.envRig = buildIslandEnvironment(this.scene, this.mats);
    this.city = buildAnimeCity(this.scene, this.mats);

    // Player Hero + Cruiser
    this.avatarMesh = buildAnimeCharacter(this.mats, {
      outfitColor: 0xf59e0b,
      hairColor: 0x0f172a,
      outfitAlt: 0x38bdf8,
    });
    this.playerGroup.add(this.avatarMesh);

    this.cruiserMesh = createVehicleMesh(this.mats, 0xf59e0b, false);
    this.cruiserMesh.visible = false;
    this.playerGroup.add(this.cruiserMesh);

    this.playerGroup.position.set(0, 1.22, 46);
    this.playerGroup.rotation.y = Math.PI;
    this.scene.add(this.playerGroup);

    // Hyd-Anime Cab
    this.cabMesh = createVehicleMesh(this.mats, 0xfbbf24, true);
    this.cabMesh.position.set(14, 1.22, 40);
    this.scene.add(this.cabMesh);

    // Background Traffic
    [0x262b36, 0x38bdf8, 0xec4899].forEach((col, i) => {
      const m = createVehicleMesh(this.mats, col, false);
      this.scene.add(m);
      this.aiCars.push({ mesh: m, seg: i, t: 0.2, speed: 12 + i * 2 });
    });

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.callbacks.onProgressChange(0, this.city.interactables.length);
    this.bindEvents();
    this.tick();
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.modalOpen) return;
    this.keys[e.code] = true;
    if (e.code === 'KeyE') this.triggerInteract();
    if (e.code === 'KeyF') this.toggleCruiser();
    if (e.code === 'KeyC') this.toggleDrone();
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private onResize = () => {
    const parent = this.renderer.domElement.parentElement;
    const w = parent?.clientWidth || window.innerWidth;
    const h = parent?.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost(true);
  };

  private onContextRestored = () => {
    this.callbacks.onContextLost(false);
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  public setModalOpen(open: boolean) {
    this.modalOpen = open;
    if (open) {
      Object.keys(this.keys).forEach((k) => {
        this.keys[k] = false;
      });
    }
  }

  public setJoyVec(x: number, y: number) {
    this.joyVec.x = x;
    this.joyVec.y = y;
  }

  public triggerInteract() {
    if (!this.activeInteractable) return;
    if (!this.discoveredIds.has(this.activeInteractable.id)) {
      this.discoveredIds.add(this.activeInteractable.id);
      this.callbacks.onProgressChange(this.discoveredIds.size, this.city.interactables.length);
    }
    if (this.activeInteractable.kind === 'npc' && this.activeInteractable.npcRef) {
      this.callbacks.onOpenNpc(this.activeInteractable.npcRef);
    } else {
      this.callbacks.onOpenLandmark(this.activeInteractable);
    }
  }

  public markDiscovered(id: string) {
    if (!this.discoveredIds.has(id)) {
      this.discoveredIds.add(id);
      this.callbacks.onProgressChange(this.discoveredIds.size, this.city.interactables.length);
    }
  }

  public toggleCruiser() {
    if (this.cabState !== 'idle') return;
    this.drivingMode = !this.drivingMode;
    this.avatarMesh.visible = !this.drivingMode;
    this.cruiserMesh.visible = this.drivingMode;
    this.currentCarSpeed = 0;
    this.callbacks.onDrivingChange(this.drivingMode);
    this.callbacks.onToast(this.drivingMode ? 'Electric Cruiser engaged' : 'Walking mode');
  }

  public toggleDrone() {
    this.droneMode = !this.droneMode;
    this.callbacks.onDroneChange(this.droneMode);
    if (this.droneMode) {
      this.camera.position.set(
        this.playerGroup.position.x,
        48,
        this.playerGroup.position.z + 48
      );
      this.callbacks.onToast('Aerial Drone camera active');
    }
  }

  public warpTo(x: number, z: number, label?: string) {
    if (this.cabState !== 'idle') this.finishCabNow();
    this.playerGroup.position.set(x, 1.22, z);
    this.currentCarSpeed = 0;
    if (label) this.callbacks.onToast(`Warped to ${label}`);
  }

  public setTimeOfDay(mode: TimeMode) {
    const presets: Record<
      TimeMode,
      {
        top: number;
        mid: number;
        horizon: number;
        fog: number;
        bg: number;
        sunPos: [number, number, number];
        sunCol: number;
        sunInt: number;
        hemiInt: number;
        stars: number;
        bulbInt: number;
        winInt: number;
      }
    > = {
      charcoal: {
        top: 0x080a18,
        mid: 0x1b1736,
        horizon: 0x452212,
        fog: 0x0f111a,
        bg: 0x090b12,
        sunPos: [-70, 72, -75],
        sunCol: 0xfbbf24,
        sunInt: 1.65,
        hemiInt: 0.72,
        stars: 1.0,
        bulbInt: 1.8,
        winInt: 0.75,
      },
      sunset: {
        top: 0x1e1b4b,
        mid: 0x7c2d12,
        horizon: 0xf97316,
        fog: 0x3b1f14,
        bg: 0x2a160f,
        sunPos: [-110, 24, -60],
        sunCol: 0xfb923c,
        sunInt: 2.0,
        hemiInt: 0.85,
        stars: 0.3,
        bulbInt: 1.4,
        winInt: 0.65,
      },
      day: {
        top: 0x1d4ed8,
        mid: 0x60a5fa,
        horizon: 0xfde68a,
        fog: 0x64748b,
        bg: 0x475569,
        sunPos: [80, 110, 65],
        sunCol: 0xfff7ed,
        sunInt: 2.2,
        hemiInt: 0.95,
        stars: 0.0,
        bulbInt: 0.25,
        winInt: 0.2,
      },
    };

    const p = presets[mode];
    this.envRig.skyMat.uniforms.topColor.value.setHex(p.top);
    this.envRig.skyMat.uniforms.midColor.value.setHex(p.mid);
    this.envRig.skyMat.uniforms.horizonColor.value.setHex(p.horizon);
    this.envRig.skyMat.uniforms.sunDir.value.set(...p.sunPos).normalize();
    this.envRig.skyMat.uniforms.sunColor.value.setHex(p.sunCol);
    this.envRig.skyMat.uniforms.uStars.value = p.stars;

    this.envRig.oceanMat.uniforms.uSunDir.value.set(...p.sunPos).normalize();
    this.envRig.oceanMat.uniforms.uSunColor.value.setHex(p.sunCol);

    this.fog.color.setHex(p.fog);
    (this.scene.background as THREE.Color).setHex(p.bg);
    this.sunLight.position.set(...p.sunPos);
    this.sunLight.color.setHex(p.sunCol);
    this.sunLight.intensity = p.sunInt;
    this.hemiLight.intensity = p.hemiInt;
    this.city.lampBulbs.forEach((m) => (m.emissiveIntensity = p.bulbInt));
    this.city.nightEmissiveMats.forEach((m) => (m.emissiveIntensity = p.winInt));
  }

  public dispatchCab(stop: CabStop) {
    if (this.drivingMode) this.toggleCruiser();
    this.cabTargetStop = stop;
    const startNode = nearestRoadNode(this.playerGroup.position.x, this.playerGroup.position.z);
    const cabStart = nearestRoadNode(this.cabMesh.position.x, this.cabMesh.position.z);
    const pickupPath = findRoadPath(cabStart.id, startNode.id);
    const ridePath = findRoadPath(startNode.id, stop.node);

    this.cabQueue = [
      ...pickupPath.map((n) => ({ x: n.x, z: n.z })),
      { x: this.playerGroup.position.x, z: this.playerGroup.position.z, pickup: true },
      ...ridePath.map((n) => ({ x: n.x, z: n.z })),
      { x: stop.x, z: stop.z, dropoff: true },
    ];
    this.cabState = 'pickup';
    this.callbacks.onCabStatus(
      'pickup',
      `Hyd-Anime Cab arriving to pick you up for ${stop.name}...`
    );
  }

  public finishCabNow() {
    if (!this.cabTargetStop) return;
    this.cabMesh.position.set(this.cabTargetStop.x + 3.5, 1.22, this.cabTargetStop.z);
    this.playerGroup.position.set(this.cabTargetStop.x, 1.22, this.cabTargetStop.z);
    this.avatarMesh.visible = true;
    this.cabState = 'idle';
    this.cabQueue = [];
    const arrivedName = this.cabTargetStop.name;
    this.cabTargetStop = null;
    this.callbacks.onCabStatus('idle', '');
    this.callbacks.onToast(`Arrived at ${arrivedName}`);
  }

  private resolveCollisions(pos: THREE.Vector3) {
    const dist = Math.hypot(pos.x, pos.z);
    const onPier = Math.abs(pos.x) < 4.5 && pos.z > 65 && pos.z < 112;
    if (!onPier && dist > 83) {
      const s = 83 / dist;
      pos.x *= s;
      pos.z *= s;
    }
    for (const c of this.city.colliders) {
      const dx = pos.x - c.x;
      const dz = pos.z - c.z;
      const ox = c.hw - Math.abs(dx);
      const oz = c.hd - Math.abs(dz);
      if (ox > 0 && oz > 0) {
        if (ox < oz) pos.x += dx > 0 ? ox : -ox;
        else pos.z += dz > 0 ? oz : -oz;
      }
    }
  }

  private checkInspectionGate() {
    if (
      !this.gateApproved &&
      this.playerGroup.position.z < 31.5 &&
      Math.abs(this.playerGroup.position.x) < 6.5
    ) {
      this.gateApproved = true;
      this.city.gateBeaconMats.forEach((m) => {
        m.color.setHex(0x10b981);
        m.emissive.setHex(0x10b981);
      });
      this.callbacks.onGateApproved();
    }
  }

  private updateDistrict() {
    const { x, z } = this.playerGroup.position;
    let name = 'Central Blueprint Plaza';
    if (z > 32 && Math.abs(x) < 16) name = 'Inspection Gate Entrance';
    else if (x < -28 && z > 32) name = 'Neon Anime District (SW)';
    else if (x < -30) name = 'Innovation Blvd (3 Concept Projects)';
    else if (x > 28) name = 'Career Metro Skyline';
    else if (z < -30 && Math.abs(x) < 20) name = 'Edge Case & Error-State Tunnel';
    else if (z < -8 && x < -10) name = 'Decision Log Library';
    else if (z < -8 && x > 10) name = 'Skills & AI Observatory';
    else if (z > 8 && x > 10) name = 'Open-to-Work Helipad';
    else if (z > 52) name = 'Harbor Pier & Lighthouse';

    if (name !== this.lastDistrict) {
      this.lastDistrict = name;
      this.callbacks.onDistrictChange(name);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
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

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsed += dt;

    // 1. Environment Animations
    this.envRig.oceanMat.uniforms.uTime.value = this.elapsed;
    this.envRig.clouds.forEach((c, i) => {
      c.position.x += dt * (1.2 + (i % 3) * 0.4);
      if (c.position.x > 180) c.position.x = -180;
    });
    this.envRig.swayingTrees.forEach((t, i) => {
      t.rotation.z = Math.sin(this.elapsed * 1.3 + i) * 0.05;
    });

    const pArr = this.envRig.petalGeo.attributes.position.array as Float32Array;
    for (let i = 0; i < this.envRig.petalCount; i++) {
      pArr[i * 3 + 1] -= dt * 1.4;
      pArr[i * 3] += Math.sin(this.elapsed + i) * dt * 0.6;
      if (pArr[i * 3 + 1] < 1.2) {
        pArr[i * 3 + 1] = 28;
        pArr[i * 3] = (Math.random() - 0.5) * 170;
      }
    }
    this.envRig.petalGeo.attributes.position.needsUpdate = true;

    this.city.holoRings.forEach((r, i) => {
      r.rotation.x = this.elapsed * (0.6 + i * 0.3);
      r.rotation.y = this.elapsed * (0.9 - i * 0.2);
    });
    this.city.sailboat.position.y = 0.4 + Math.sin(this.elapsed * 1.5) * 0.16;
    this.city.sailboat.rotation.z = Math.sin(this.elapsed * 1.2) * 0.04;
    this.city.lighthouseBeam.rotation.y += dt * 0.8;
    this.city.metroTrain.position.z = Math.sin(this.elapsed * 0.32) * 28;

    const pulse = 0.6 + 0.9 * (0.5 + 0.5 * Math.sin(this.elapsed * 4.5));
    this.city.helipadLights.forEach((m) => (m.emissiveIntensity = pulse));
    this.city.tunnelWarnMats.forEach(
      (m, i) => (m.emissiveIntensity = i % 2 === 0 ? pulse : 2.1 - pulse)
    );
    this.city.kioskRings.forEach((k) => {
      k.ring.scale.setScalar(1 + Math.sin(this.elapsed * 3 + k.offset) * 0.09);
      k.screen.position.y = k.baseY + Math.sin(this.elapsed * 2 + k.offset) * 0.06;
    });

    this.aiCars.forEach((car) => {
      const a = this.loopWaypoints[car.seg];
      const b = this.loopWaypoints[(car.seg + 1) % 4];
      car.t += (car.speed * dt) / a.distanceTo(b);
      if (car.t >= 1) {
        car.t -= 1;
        car.seg = (car.seg + 1) % 4;
      }
      const p0 = this.loopWaypoints[car.seg];
      const p1 = this.loopWaypoints[(car.seg + 1) % 4];
      car.mesh.position.lerpVectors(p0, p1, car.t);
      car.mesh.lookAt(p1.x, 1.22, p1.z);
    });

    // 2. NPC Patrol & Ambient Chatter Cycle
    const bubbles: BubbleScreenItem[] = [];
    const canvasW = this.renderer.domElement.clientWidth || window.innerWidth;
    const canvasH = this.renderer.domElement.clientHeight || window.innerHeight;

    this.city.npcs.forEach((npc) => {
      npc.marker.rotation.y += dt * 2.2;
      npc.marker.position.y = 2.85 + Math.sin(this.elapsed * 3 + npc.patrolAng) * 0.12;

      if (npc.patrol) {
        npc.patrolAng += dt * 0.42;
        const nx = npc.originX + Math.cos(npc.patrolAng) * 2.3;
        const nz = npc.originZ + Math.sin(npc.patrolAng) * 2.3;
        npc.mesh.lookAt(nx, 1.22, nz);
        npc.mesh.position.set(nx, 1.22, nz);
        const u = npc.mesh.userData;
        u.legL.rotation.x = Math.sin(this.elapsed * 6) * 0.45;
        u.legR.rotation.x = -Math.sin(this.elapsed * 6) * 0.45;
      } else {
        const dToPlayer = Math.hypot(
          this.playerGroup.position.x - npc.mesh.position.x,
          this.playerGroup.position.z - npc.mesh.position.z
        );
        if (dToPlayer < 11) {
          npc.mesh.lookAt(this.playerGroup.position.x, 1.22, this.playerGroup.position.z);
        }
      }

      const refInter = this.city.interactables.find((it) => it.id === npc.id);
      if (refInter) {
        refInter.x = npc.mesh.position.x;
        refInter.z = npc.mesh.position.z;
      }

      npc.ambientTimer += dt;
      if (npc.ambientTimer > 7.5) {
        npc.ambientTimer = 0;
        npc.lineIdx = (npc.lineIdx + 1) % npc.lines.length;
        npc.currentLine = npc.lines[npc.lineIdx];
      }

      const dist = Math.hypot(
        this.playerGroup.position.x - npc.mesh.position.x,
        this.playerGroup.position.z - npc.mesh.position.z
      );
      if (dist < 16 && !this.modalOpen) {
        _projVec.set(npc.mesh.position.x, npc.mesh.position.y + 3.25, npc.mesh.position.z);
        _projVec.project(this.camera);
        if (_projVec.z < 1) {
          const sx = (_projVec.x * 0.5 + 0.5) * canvasW;
          const sy = (-_projVec.y * 0.5 + 0.5) * canvasH;
          if (sx > 40 && sx < canvasW - 40 && sy > 40 && sy < canvasH - 40) {
            bubbles.push({
              id: npc.id,
              name: npc.name,
              text: npc.currentLine,
              x: sx,
              y: sy,
            });
          }
        }
      }
    });

    // 3. Cab Service Driving AI
    if (this.cabState !== 'idle' && this.cabQueue.length > 0) {
      const tgt = this.cabQueue[0];
      const dx = tgt.x - this.cabMesh.position.x;
      const dz = tgt.z - this.cabMesh.position.z;
      const dist = Math.hypot(dx, dz);
      const spd = 24;
      if (dist < 1.2) {
        this.cabQueue.shift();
        if (tgt.pickup && this.cabTargetStop) {
          this.cabState = 'riding';
          this.avatarMesh.visible = false;
          this.callbacks.onCabStatus(
            'riding',
            `Riding to ${this.cabTargetStop.name} — ${this.cabTargetStop.fact}`,
            this.cabTargetStop.fact
          );
        } else if (tgt.dropoff || this.cabQueue.length === 0) {
          this.finishCabNow();
        }
      } else {
        this.cabMesh.lookAt(tgt.x, 1.22, tgt.z);
        this.cabMesh.position.x += (dx / dist) * spd * dt;
        this.cabMesh.position.z += (dz / dist) * spd * dt;
      }
      if (this.cabState === 'riding') {
        this.playerGroup.position.copy(this.cabMesh.position);
      }
    }

    // 4. Player Movement
    if (this.cabState === 'idle' && !this.modalOpen) {
      let moveX = this.joyVec.x;
      let moveZ = this.joyVec.y;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) moveZ -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) moveZ += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveX -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) moveX += 1;

      if (this.drivingMode) {
        this.currentCarSpeed += -moveZ * 32 * dt;
        this.currentCarSpeed *= Math.pow(0.22, dt);
        this.currentCarSpeed = THREE.MathUtils.clamp(this.currentCarSpeed, -16, 28);
        if (Math.abs(this.currentCarSpeed) > 0.6) {
          this.playerGroup.rotation.y += -moveX * 2.4 * Math.sign(this.currentCarSpeed) * dt;
        }
        _fwd.set(0, 0, 1).applyAxisAngle(_upVec, this.playerGroup.rotation.y);
        this.playerGroup.position.addScaledVector(_fwd, this.currentCarSpeed * dt);
      } else {
        const u = this.avatarMesh.userData;
        if (Math.hypot(moveX, moveZ) > 0.05) {
          this.camera.getWorldDirection(_camDir);
          _camDir.y = 0;
          _camDir.normalize();
          _camRight.crossVectors(_camDir, _upVec).normalize();
          _moveVec
            .set(0, 0, 0)
            .addScaledVector(_camDir, -moveZ)
            .addScaledVector(_camRight, moveX)
            .normalize();
          const speed = this.keys['ShiftLeft'] || this.keys['ShiftRight'] ? 16 : 9.8;
          this.playerGroup.position.addScaledVector(_moveVec, speed * dt);

          const targetAngle = Math.atan2(_moveVec.x, _moveVec.z);
          let diff = targetAngle - this.playerGroup.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.playerGroup.rotation.y += diff * Math.min(1, dt * 12);

          this.walkPhase += dt * (speed > 12 ? 14 : 9);
          u.legL.rotation.x = Math.sin(this.walkPhase) * 0.65;
          u.legR.rotation.x = -Math.sin(this.walkPhase) * 0.65;
          u.armL.rotation.x = -Math.sin(this.walkPhase) * 0.55;
          u.armR.rotation.x = Math.sin(this.walkPhase) * 0.55;
        } else {
          u.legL.rotation.x = THREE.MathUtils.damp(u.legL.rotation.x, 0, 10, dt);
          u.legR.rotation.x = THREE.MathUtils.damp(u.legR.rotation.x, 0, 10, dt);
          u.armL.rotation.x = THREE.MathUtils.damp(u.armL.rotation.x, 0, 10, dt);
          u.armR.rotation.x = THREE.MathUtils.damp(u.armR.rotation.x, 0, 10, dt);
        }

        if (this.keys['Space'] && this.isGrounded) {
          this.playerVelY = 9.5;
          this.isGrounded = false;
        }
        this.playerVelY -= 24 * dt;
        this.playerGroup.position.y += this.playerVelY * dt;
        const floorY = Math.max(
          1.22,
          getTerrainHeight(this.playerGroup.position.x, this.playerGroup.position.z)
        );
        if (this.playerGroup.position.y <= floorY) {
          this.playerGroup.position.y = floorY;
          this.playerVelY = 0;
          this.isGrounded = true;
        }
      }

      this.resolveCollisions(this.playerGroup.position);
      this.checkInspectionGate();
    }

    // 5. Camera Follow
    if (!this.droneMode) {
      const focus = this.cabState === 'riding' ? this.cabMesh.position : this.playerGroup.position;
      _targetPos.set(focus.x, focus.y + 1.8, focus.z);
      _deltaPos.copy(_targetPos).sub(this.controls.target);
      this.controls.target.copy(_targetPos);
      this.camera.position.add(_deltaPos);
    }
    this.controls.update();

    // 6. Nearest Interactable Detection
    let nearest: InteractableItem | null = null;
    let bestDist = Infinity;
    if (this.cabState === 'idle') {
      for (const item of this.city.interactables) {
        const d = Math.hypot(
          this.playerGroup.position.x - item.x,
          this.playerGroup.position.z - item.z
        );
        if (d < item.radius && d < bestDist) {
          bestDist = d;
          nearest = item;
        }
      }
    }
    if (nearest !== this.activeInteractable) {
      this.activeInteractable = nearest;
      this.callbacks.onNearestChange(nearest);
    }

    this.updateDistrict();

    // Throttled UI projections (bubbles + radar ~16Hz)
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.06) {
      this.hudSyncTimer = 0;
      this.callbacks.onBubblesUpdate(bubbles);
      this.callbacks.onMinimapUpdate({
        playerX: this.playerGroup.position.x,
        playerZ: this.playerGroup.position.z,
        cabX: this.cabMesh.position.x,
        cabZ: this.cabMesh.position.z,
        pins: this.city.interactables.map((it) => ({
          id: it.id,
          x: it.x,
          z: it.z,
          kind: it.kind,
          discovered: this.discoveredIds.has(it.id),
        })),
      });
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) this.afterDraw(this.tick);
    else this.frameId = requestAnimationFrame(this.tick);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.onContextRestored);
    this.controls.dispose();
    this.mats.disposeAll();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry?.dispose();
      }
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
  }
}
