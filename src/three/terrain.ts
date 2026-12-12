import * as THREE from 'three';
import { MaterialFactory } from './materials';
import { PORTFOLIO_DATA } from '../data/portfolioData';

export function getTerrainHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const inCityPlateau = Math.abs(x) < 64 && z > -50 && z < 65;
  if (inCityPlateau) return 1.0;

  if (z <= -50 && r < 98) {
    const ridge = Math.max(0, (-50 - z) * 0.44) * Math.max(0, 1 - Math.abs(x) / 92);
    const edgeFade = 1 - THREE.MathUtils.smoothstep(r, 78, 102);
    return Math.max(0.2, (1.0 + ridge) * edgeFade);
  }

  const waveCoast = Math.sin(Math.atan2(z, x) * 6) * 3.5;
  const distCoast = r + waveCoast;
  if (distCoast < 74) return 1.0;
  if (distCoast < 86) return THREE.MathUtils.lerp(1.0, 0.38, (distCoast - 74) / 12);
  if (distCoast < 102) return THREE.MathUtils.lerp(0.38, -2.5, (distCoast - 86) / 16);
  return -2.5;
}

export interface EnvironmentRig {
  skyMat: THREE.ShaderMaterial;
  oceanMat: THREE.ShaderMaterial;
  clouds: THREE.Group[];
  petalGeo: THREE.BufferGeometry;
  petalCount: number;
  swayingTrees: THREE.Group[];
}

export function buildIslandEnvironment(
  scene: THREE.Scene,
  mats: MaterialFactory
): EnvironmentRig {
  // 1. Stylized Anime Sky Dome
  const skyGeo = new THREE.SphereGeometry(460, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x080a18) },
      midColor: { value: new THREE.Color(0x1b1736) },
      horizonColor: { value: new THREE.Color(0x452212) },
      sunDir: { value: new THREE.Vector3(-0.4, 0.18, -0.85).normalize() },
      sunColor: { value: new THREE.Color(0xf59e0b) },
      uStars: { value: 1.0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor, midColor, horizonColor, sunDir, sunColor;
      uniform float uStars;
      varying vec3 vWorldPos;
      float hash(vec3 p) {
        return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
      }
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.28, h));
        col = mix(col, topColor, smoothstep(0.25, 0.85, h));
        float sunDot = max(dot(dir, normalize(sunDir)), 0.0);
        col += sunColor * smoothstep(0.996, 0.9992, sunDot) * 1.3;
        col += sunColor * pow(sunDot, 10.0) * 0.24;
        if (uStars > 0.1 && h > 0.12) {
          float st = hash(floor(dir * 260.0));
          if (st > 0.994) col += vec3(0.95, 0.9, 1.0) * uStars * smoothstep(0.12, 0.4, h);
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // 2. Sculpted Multi-Elevation Anime Island Terrain
  const terrainGeo = new THREE.PlaneGeometry(230, 230, 104, 104);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cCity = new THREE.Color(0x161b26);
  const cGrass = new THREE.Color(0x1e4d3b);
  const cHill = new THREE.Color(0x18382f);
  const cSand = new THREE.Color(0xd4b483);
  const cRock = new THREE.Color(0x2a2f3d);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = getTerrainHeight(x, z);
    pos.setY(i, h);

    let col = cGrass;
    if (Math.abs(x) < 64 && z > -50 && z < 65) col = cCity;
    else if (h > 3.0) col = cHill;
    else if (h < 0.55) col = cSand;
    else if (Math.hypot(x, z) > 74) col = cRock;

    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(terrainGeo, mats.toon({ vertexColors: true }));
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // Blueprint Grid Plate on Urban Plateau (coplanar offset + polygonOffset)
  const bpTex = mats.makeBlueprintGroundTexture();
  const bpMat = mats.basic({
    map: bpTex,
    transparent: true,
    opacity: 0.42,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const bpPlane = new THREE.Mesh(new THREE.PlaneGeometry(126, 114), bpMat);
  bpPlane.rotation.x = -Math.PI / 2;
  bpPlane.position.set(0, 1.03, 7);
  scene.add(bpPlane);

  // 3. Cel-Shaded Anime Ocean Shader
  const oceanGeo = new THREE.PlaneGeometry(900, 900, 120, 120);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uDeepColor: { value: new THREE.Color(0x061024) },
      uMidColor: { value: new THREE.Color(0x0d2847) },
      uShallowColor: { value: new THREE.Color(0x145369) },
      uSunDir: { value: new THREE.Vector3(-0.4, 0.25, -0.85).normalize() },
      uSunColor: { value: new THREE.Color(0xfbbf24) },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      void main() {
        vec3 p = position;
        p.y += sin(p.x * 0.08 + uTime * 1.5) * 0.26 + cos(p.z * 0.07 + uTime * 1.2) * 0.22;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeepColor, uMidColor, uShallowColor, uSunDir, uSunColor;
      varying vec3 vWorldPos;
      void main() {
        float dist = length(vWorldPos.xz);
        vec3 col = dist < 112.0 ? uShallowColor : (dist < 145.0 ? uMidColor : uDeepColor);
        float foam = step(0.45, sin(dist * 0.55 - uTime * 2.6)) * (1.0 - smoothstep(92.0, 108.0, dist));
        col = mix(col, vec3(0.95, 0.88, 0.72), foam * 0.55);

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 normal = normalize(vec3(sin(vWorldPos.x * 0.22 + uTime) * 0.13, 1.0, cos(vWorldPos.z * 0.22 + uTime) * 0.13));
        float spec = pow(max(dot(normal, normalize(normalize(uSunDir) + viewDir)), 0.0), 72.0);
        col += uSunColor * step(0.35, spec) * 0.75;
        gl_FragColor = vec4(col, 0.92);
      }
    `,
  });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.position.y = -0.15;
  scene.add(ocean);

  // 4. Instanced Coastal Rocks (with scale & color variation)
  const rockGeo = new THREE.DodecahedronGeometry(1.8, 0);
  const rockMat = mats.toon({ color: 0xffffff });
  const rockCount = 28;
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const rockColor = new THREE.Color();
  let placed = 0;
  for (let i = 0; i < 34 && placed < rockCount; i++) {
    const ang = (i / 34) * Math.PI * 2;
    if (Math.abs(ang - Math.PI * 0.5) < 0.26) continue;
    const dist = 85 + (i % 3) * 3.5;
    const rx = Math.cos(ang) * dist;
    const rz = Math.sin(ang) * dist;
    dummy.position.set(rx, Math.max(0.1, getTerrainHeight(rx, rz)), rz);
    dummy.rotation.set(i * 0.7, i * 1.1, i * 0.3);
    const s = 0.85 + (i % 5) * 0.12;
    dummy.scale.set(s * 1.25, s * 0.75, s);
    dummy.updateMatrix();
    rockInst.setMatrixAt(placed, dummy.matrix);
    rockColor.setHex(i % 2 === 0 ? 0x33394a : 0x475066);
    rockInst.setColorAt(placed, rockColor);
    placed++;
  }
  rockInst.count = placed;
  rockInst.instanceMatrix.needsUpdate = true;
  if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
  rockInst.computeBoundingSphere();
  scene.add(rockInst);

  // 5. Painted Anime Clouds
  const clouds: THREE.Group[] = [];
  const cloudMat = mats.toon({ color: 0xfef3c7, transparent: true, opacity: 0.86 });
  for (let i = 0; i < 16; i++) {
    const cg = new THREE.Group();
    for (let p = 0; p < 4; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(4.5 + (p % 2) * 2.2, 10, 10), cloudMat);
      puff.position.set((p - 1.5) * 4.8, (p % 2) * 0.8, ((p * 3) % 3 - 1) * 1.5);
      puff.scale.y = 0.58;
      cg.add(puff);
    }
    cg.position.set(
      (Math.random() - 0.5) * 320,
      62 + Math.random() * 18,
      (Math.random() - 0.5) * 320
    );
    scene.add(cg);
    clouds.push(cg);
  }

  // 6. Drifting Cherry Blossom Petals
  const petalCount = 320;
  const petalGeo = new THREE.BufferGeometry();
  const petalPos = new Float32Array(petalCount * 3);
  for (let i = 0; i < petalCount; i++) {
    petalPos[i * 3] = (Math.random() - 0.5) * 170;
    petalPos[i * 3 + 1] = 2 + Math.random() * 28;
    petalPos[i * 3 + 2] = (Math.random() - 0.5) * 170;
  }
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
  const petalPoints = new THREE.Points(
    petalGeo,
    new THREE.PointsMaterial({ color: 0xf9a8d4, size: 0.45, transparent: true, opacity: 0.85 })
  );
  scene.add(petalPoints);

  // 7. Northern VISHAL RATHOD Hillside Sign + Faint Hyderabad Skyline (Charminar + HITEC)
  const hillPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 10.5),
    mats.basic({
      map: mats.makeHillsideTexture(PORTFOLIO_DATA.owner.hillsideSign),
      transparent: true,
      side: THREE.DoubleSide,
    })
  );
  hillPlane.position.set(0, 18, -62);
  scene.add(hillPlane);

  const silMat = mats.basic({ color: 0x1e1924, transparent: true, opacity: 0.62 });
  const glowMat = mats.basic({ color: 0xf59e0b, transparent: true, opacity: 0.28 });
  const charminar = new THREE.Group();
  const cBase = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 16), silMat);
  cBase.position.y = 7;
  charminar.add(cBase);
  [
    [-7, -7],
    [7, -7],
    [-7, 7],
    [7, 7],
  ].forEach(([mx, mz]) => {
    const minar = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.9, 28, 10), silMat);
    minar.position.set(mx, 14, mz);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.8, 10, 8), silMat);
    dome.position.set(mx, 28.5, mz);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3, 6), glowMat);
    tip.position.set(mx, 31, mz);
    charminar.add(minar, dome, tip);
  });
  charminar.position.set(78, 0, -210);
  scene.add(charminar);

  [-160, -125, -88, -50, 120, 152, 185].forEach((tx, i) => {
    const h = 24 + (i % 4) * 12;
    const tw = new THREE.Mesh(new THREE.BoxGeometry(14, h, 12), silMat);
    tw.position.set(tx, h / 2, -225 - (i % 2) * 16);
    const band = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.8, 12.2), glowMat);
    band.position.set(tx, h - 2, tw.position.z);
    scene.add(tw, band);
  });

  // 8. Swaying Anime Sakura & Island Trees (composite multi-part groups)
  const swayingTrees: THREE.Group[] = [];
  const treeCoords: Array<[number, number, boolean]> = [
    [-15, 14, true],
    [15, 14, false],
    [-15, -14, false],
    [15, -14, true],
    [-33, -32, true],
    [33, -32, false],
    [33, 32, true],
    [-14, 54, false],
    [14, 54, true],
    [-68, -10, false],
    [-68, 28, true],
    [68, -15, true],
    [68, 25, false],
  ];
  treeCoords.forEach(([x, z, sakura]) => {
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.36, 2.8, 7),
      mats.toon({ color: 0x4a352c })
    );
    trunk.position.y = 1.4;
    trunk.castShadow = true;
    mats.addAnimeOutline(trunk, 1.06);

    const branch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.16, 1.4, 6),
      mats.toon({ color: 0x4a352c })
    );
    branch.position.set(0.45, 2.3, 0);
    branch.rotation.z = -0.6;

    const crown = new THREE.Group();
    crown.position.y = 3.5;
    const leafCol = sakura ? 0xf472b6 : 0x1a5e44;
    const leafAlt = sakura ? 0xfbcfe8 : 0x227a58;
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 1), mats.toon({ color: leafCol }));
    c1.castShadow = true;
    mats.addAnimeOutline(c1, 1.04);
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3, 1), mats.toon({ color: leafAlt }));
    c2.position.set(0.85, 0.95, 0.4);
    const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 1), mats.toon({ color: leafCol }));
    c3.position.set(-0.8, 0.7, -0.35);
    crown.add(c1, c2, c3);
    swayingTrees.push(crown);

    g.add(trunk, branch, crown);
    g.position.set(x, y, z);
    scene.add(g);
  });

  return { skyMat, oceanMat, clouds, petalGeo, petalCount, swayingTrees };
}
