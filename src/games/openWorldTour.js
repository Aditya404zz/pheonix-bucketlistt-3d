import * as THREE from 'three';
import {
  OPEN_WORLD_SPOTS,
  OPEN_WORLD_SPOT_ORDER,
  SURROUNDING_WORLD_LABELS,
  TREASURE_CHESTS,
  WORLD_BRIDGES,
  riverCenterX,
} from '../data/openWorldData';
import { gameAudio } from './gameAudio';
import {
  createAnimatedWaterMaterial,
  createBaseRenderer,
  createCheckpointRing,
  createCloudCluster,
  createCoinMesh,
  createParticleSystem,
  createPineTree,
  createRealisticHorizonBackdrop,
  createSurfaceTexture,
  disposeSceneResources,
} from './gameHelpers';

export function createOpenWorldTour(container, hudCanvas, options = {}) {
  const {
    initialSpotId = 'tapovan',
    initialFoundIds = [],
    initialShowTreasurePins = false,
    onTelemetry = () => {},
    onSpotChange = () => {},
    onTreasureFound = () => {},
    onLaunchMiniGame = () => {},
  } = options;

  let scene = null;
  let camera = null;
  let renderer = null;
  let particles = null;
  let hudCtx = hudCanvas ? hudCanvas.getContext('2d') : null;
  let animId = null;
  let disposed = false;

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const foundSet = new Set(initialFoundIds);
  let showTreasurePins = Boolean(initialShowTreasurePins);
  let selectedSpotId = OPEN_WORLD_SPOTS[initialSpotId] ? initialSpotId : 'tapovan';
  const visitedSpots = new Set([selectedSpotId]);

  let riverMat = null;
  let simTime = 0;
  let hudEmitAccum = 0;
  let lastSnapshot = null;

  // Player & physics state
  const startSpot = OPEN_WORLD_SPOTS[selectedSpotId] || OPEN_WORLD_SPOTS.tapovan;
  const player = {
    x: -26.5,
    z: 19.0,
    y: 0,
    vy: 0,
    onGround: true,
    angle: Math.PI,
    speed: 0,
    walkPhase: 0,
  };
  function placeAtSpotBase(sid) {
    if (sid === 'tapovan') {
      player.x = -26.5;
      player.z = 19.0;
      player.angle = -Math.PI * 0.65;
    } else if (sid === 'rafting') {
      player.x = 7.5;
      player.z = -36.0;
      player.angle = Math.PI * 0.5;
    } else if (sid === 'bungee') {
      player.x = 80.5;
      player.z = -88.0;
      player.angle = -Math.PI * 0.7;
    } else if (sid === 'zipline') {
      player.x = 59.0;
      player.z = -44.0;
      player.angle = -Math.PI * 0.7;
    } else if (sid === 'aarti') {
      player.x = -44.0;
      player.z = 86.0;
      player.angle = Math.PI * 0.5;
    } else if (sid === 'park') {
      player.x = -3.0;
      player.z = -58.0;
      player.angle = Math.PI;
    } else if (sid === 'paragliding') {
      player.x = -80.0;
      player.z = -94.0;
      player.angle = 0.88;
    } else if (sid === 'climbing') {
      player.x = 77.2;
      player.z = 84.0;
      player.angle = Math.PI * 0.5;
    } else {
      player.x = startSpot.x - 5;
      player.z = startSpot.z + 5;
      player.angle = 0;
    }
    player.y = terrainY(player.x, player.z);
    player.vy = 0;
    player.onGround = true;
    player.speed = 0;
  }

  const BRIDGE_RAMP_PAD = 5.5;

  function findBridgeAt(x, z) {
    for (let i = 0; i < WORLD_BRIDGES.length; i++) {
      const b = WORLD_BRIDGES[i];
      if (z >= b.z - 2.6 && z <= b.z + 2.6 && x >= b.x0 - BRIDGE_RAMP_PAD && x <= b.x1 + BRIDGE_RAMP_PAD) {
        return b;
      }
    }
    return null;
  }

  function terrainY(x, z) {
    const b = findBridgeAt(x, z);
    if (b) {
      if (x < b.x0) return Math.max(0, ((x - (b.x0 - BRIDGE_RAMP_PAD)) / BRIDGE_RAMP_PAD) * b.deckH);
      if (x > b.x1) {
        if (b.name === 'Devprayag Gorge Bridge') return 2.6;
        return Math.max(0, (((b.x1 + BRIDGE_RAMP_PAD) - x) / BRIDGE_RAMP_PAD) * b.deckH);
      }
      const t = (x - b.x0) / (b.x1 - b.x0);
      return b.deckH + Math.sin(t * Math.PI) * 1.1;
    }
    if (x >= 76.0 && z >= -106 && z <= -76) return 2.6;
    if (x >= 84.0 && x <= 95.0 && z >= 74.0 && z <= 94.0) return 11.8;
    if (x >= -90.0 && x <= -66.0 && z >= -104.0 && z <= -84.0) return 14.0;
    if (x > -66.0 && x <= -38.0 && z >= -98.0 && z <= -90.0) return ((-38.0 - x) / 28.0) * 14.0;
    if (x >= -39.5 && x <= -28.5 && z >= 11.0 && z <= 20.0) return 0.14;
    if (x >= -50.8 && x <= -40.8 && z >= 85 && z <= 103) {
      if (x < -47.5) return 0.6;
      if (x < -44.2) return 0.4;
      return 0.2;
    }
    return 0;
  }

  placeAtSpotBase(selectedSpotId);

  // Input state
  const keys = { up: false, down: false, left: false, right: false, jump: false };
  const joyInput = { x: 0, y: 0, active: false };
  let autoQueue = [];
  let autoSpotId = null;
  let camMode = 'chase'; // 'chase' | 'high'
  let camOrbitYaw = 0;

  // Ride & activity states
  let activeRide = null;
  let rideTime = 0;
  let rideStatusText = '';

  // Climbing state
  let climbPhase = 'up';
  let climbStepCycle = 0;
  let climbPhaseStart = 0;

  // Paragliding state
  let glideBank = 0;
  let glideBankRoll = 0;
  let glideRingsHit = 0;
  const glideRings = [
    { x: -55.0, y: 13.8, z: -74.0, collected: false },
    { x: -38.5, y: 10.6, z: -60.5, collected: false },
    { x: -26.5, y: 5.4, z: -42.0, collected: false },
  ];

  // Endless In-World Rafting state
  let raftScore = 0;
  let raftBestScore = 0;
  let raftBestMeters = 0;
  let raftCoinsCount = 0;
  let raftLevel = 1;
  let raftDistM = 0;
  let raftLaneOffset = 0;
  let raftYawVis = 0;
  let raftMilestone = 0;
  let raftCrashed = false;
  let raftCrashTime = 0;
  let raftCrashKind = 'stone';
  let raftCrashX = 0;
  let raftCrashZ = 0;
  let raftCrashSide = 1;
  let raftNextSpawnZ = -26.0;
  let raftWaveIdx = 0;
  let raftSafeLaneIdx = 0;
  const raftCoins = [];
  const raftObstacles = [];

  // Interactive world actors & props
  const cones = [];
  const conePositions = [
    [riverCenterX(14) - 31.0, 16],
    [riverCenterX(14) - 27.5, 20],
    [riverCenterX(4) - 10.0, 2.2],
    [riverCenterX(4) - 10.0, 5.8],
    [riverCenterX(-18) - 31.0, -18],
    [riverCenterX(-36) - 31.0, -36],
    [riverCenterX(-68) - 31.0, -68],
    [riverCenterX(44) - 31.0, 44],
    [riverCenterX(68) - 31.0, 68],
    [riverCenterX(86) - 31.0, 86],
    [riverCenterX(4) + 21.0, 4],
    [riverCenterX(68) + 21.0, 68],
  ];

  const squadMates = [
    { name: 'Meera', x: -36.8, z: 13.8, shirt: '#0D9488', cap: '#FF5E2B', phase: 0 },
    { name: 'Aarav', x: -31.2, z: 13.6, shirt: '#FF5E2B', cap: '#1F2937', phase: 2.1 },
    { name: 'Neha', x: -34.0, z: 18.0, shirt: '#22C55E', cap: '#00E5FF', phase: 4.2 },
  ];

  // Three.js Actor References
  let heroRig = null;
  let heroHelmetMesh = null;
  let heroHarnessMesh = null;
  let heroGliderMesh = null;
  let heroDiyaMesh = null;
  let belayerRig = null;
  const squadRigs = [];
  const coneMeshes = [];
  let raftRig = null;
  let bungeeCordLine = null;
  let bungeeCordGeo = null;
  let zipTrolleyRig = null;
  let ambientGliderRig = null;
  let ropeLineLeft = null;
  let ropeLineRight = null;
  let ropeGeoLeft = null;
  let ropeGeoRight = null;
  let endlessTileGroup = null;
  const portalRings = [];
  const treasureNodes = [];
  const glideRingMeshes = [];
  const foamMeshes = [];
  const splashMeshes = [];
  const raftCoinPool = [];
  const raftObsPool = [];
  const clouds = [];

  // Shared helpers to construct articulated Roblox-style Three.js characters
  function createRobloxCharacter(shirtColor, pantsColor, skinColor, capColor, withPack = false) {
    const root = new THREE.Group();
    const pivotBody = new THREE.Group();
    pivotBody.position.y = 1.12;
    root.add(pivotBody);

    const bodyOffset = new THREE.Group();
    bodyOffset.position.y = -1.12;
    pivotBody.add(bodyOffset);

    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.52 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.65 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.55 });
    const capMat = new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.45 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#18181B', roughness: 0.6 });
    const vestMat = new THREE.MeshStandardMaterial({ color: '#FF5E2B', roughness: 0.48 });

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.84, 0.42), shirtMat);
    torso.position.y = 1.14;
    torso.castShadow = true;
    bodyOffset.add(torso);

    if (withPack) {
      const vest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.08), vestMat);
      vest.position.set(0, 1.18, 0.23);
      bodyOffset.add(vest);
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.62, 0.24), vestMat);
      pack.position.set(0, 1.18, -0.29);
      pack.castShadow = true;
      bodyOffset.add(pack);
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.52, 8),
        new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.45 })
      );
      roll.rotation.z = Math.PI / 2;
      roll.position.set(0, 1.54, -0.30);
      bodyOffset.add(roll);
    }

    // Head + Cap + Expressive Eyes
    const headGroup = new THREE.Group();
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), skinMat);
    head.position.y = 1.86;
    head.castShadow = true;
    headGroup.add(head);

    const capDome = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.18, 0.58), capMat);
    capDome.position.y = 2.16;
    headGroup.add(capDome);

    const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.22), capMat);
    capBrim.position.set(0, 2.08, 0.31);
    headGroup.add(capBrim);

    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.04), darkMat);
      eye.position.set(ex, 1.89, 0.28);
      headGroup.add(eye);
    });
    const smile = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.04, 0.03),
      new THREE.MeshStandardMaterial({ color: '#945242' })
    );
    smile.position.set(0, 1.73, 0.28);
    headGroup.add(smile);
    bodyOffset.add(headGroup);

    // Arms with shoulder pivots
    function makeLimb(w, h, d, mat, footColor = null) {
      const p = new THREE.Group();
      const seg = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      seg.position.y = -h * 0.5;
      seg.castShadow = true;
      p.add(seg);
      if (footColor) {
        const end = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.95, 0.20, d * 1.1),
          new THREE.MeshStandardMaterial({ color: footColor, roughness: 0.6 })
        );
        end.position.set(0, -h - 0.08, footColor === skinColor ? 0 : 0.03);
        p.add(end);
      }
      return p;
    }

    const armL = makeLimb(0.26, 0.52, 0.28, shirtMat, skinColor);
    armL.position.set(-0.54, 1.50, 0);
    const armR = makeLimb(0.26, 0.52, 0.28, shirtMat, skinColor);
    armR.position.set(0.54, 1.50, 0);
    const legL = makeLimb(0.34, 0.54, 0.36, pantsMat, '#D97706');
    legL.position.set(-0.20, 0.72, 0);
    const legR = makeLimb(0.34, 0.54, 0.36, pantsMat, '#D97706');
    legR.position.set(0.20, 0.72, 0);

    bodyOffset.add(armL, armR, legL, legR);

    return { root, pivotBody, bodyOffset, armL, armR, legL, legR };
  }

  function applyPose(rig, pose) {
    const p =
      typeof pose === 'number'
        ? { armL: pose, armR: -pose, legL: -pose * 1.05, legR: pose * 1.05, spread: 0, pitch: 0 }
        : pose;
    rig.pivotBody.rotation.x = p.pitch || 0;
    rig.armL.rotation.x = p.armL || 0;
    rig.armR.rotation.x = p.armR || 0;
    rig.armL.rotation.z = -(p.spread || 0);
    rig.armR.rotation.z = p.spread || 0;
    rig.legL.rotation.x = p.legL || 0;
    rig.legR.rotation.x = p.legR || 0;
  }

  // Build endless rafting waves deterministically along curved Ganga
  function spawnRaftWavesAhead(limitZ) {
    const LANES = [-5.8, 0.0, 5.8];
    while (raftNextSpawnZ < limitZ) {
      const wz = raftNextSpawnZ;
      const wDist = Math.max(0, wz + 36.0);
      const wLv = 1 + Math.floor(Math.max(rideTime / 14.0, wDist / 140.0));
      const rc = riverCenterX(wz);

      if (raftWaveIdx < 6) {
        raftSafeLaneIdx = [1, 0, 1, 2, 1, 0][raftWaveIdx];
      } else {
        const sp = (raftWaveIdx * 7 + wLv * 3) % 3;
        if (sp === 0) raftSafeLaneIdx = Math.max(0, raftSafeLaneIdx - 1);
        else if (sp === 2) raftSafeLaneIdx = Math.min(2, raftSafeLaneIdx + 1);
        else if (raftSafeLaneIdx === 1) raftSafeLaneIdx = raftWaveIdx % 2 === 0 ? 0 : 2;
      }

      let safeOff = LANES[raftSafeLaneIdx];
      if (wLv >= 2 && raftWaveIdx >= 6) safeOff += ((raftWaveIdx % 3) - 1) * 0.7;
      raftCoins.push({ x: rc + safeOff, z: wz, collected: false });

      const blocked = [];
      for (let li = 0; li < 3; li++) {
        if (li !== raftSafeLaneIdx) blocked.push(li);
      }
      if (wLv === 1 && raftWaveIdx < 4) {
        blocked.splice((raftWaveIdx + 1) % blocked.length, 1);
      }
      for (let bi = 0; bi < blocked.length; bi++) {
        const bLane = blocked[bi];
        const bOff = LANES[bLane];
        const isWood = (raftWaveIdx + bLane) % 2 === 1;
        const canDrift = isWood && wLv >= 3 && blocked.length === 1;
        raftObstacles.push({
          kind: isWood ? 'wood' : 'stone',
          baseOff: bOff,
          off: bOff,
          x: rc + bOff,
          z: wz,
          driftAmp: canDrift ? Math.min(4.8, 2.3 + (wLv - 2) * 0.5) : 0,
          driftSpeed: canDrift ? 1.6 + Math.min(2.2, (wLv - 2) * 0.35) : 0,
          phase: raftWaveIdx * 1.35,
        });
      }
      const gap = Math.max(5.8, 10.2 - (wLv - 1) * 0.72);
      raftNextSpawnZ += gap;
      raftWaveIdx += 1;
    }
  }

  function seedRaftGame() {
    raftScore = 0;
    raftCoinsCount = 0;
    raftLevel = 1;
    raftDistM = 0;
    raftLaneOffset = 0;
    raftYawVis = 0;
    raftMilestone = 0;
    raftCrashed = false;
    raftCrashTime = 0;
    raftCoins.length = 0;
    raftObstacles.length = 0;
    raftNextSpawnZ = -26.0;
    raftWaveIdx = 0;
    raftSafeLaneIdx = 0;
    spawnRaftWavesAhead(96.0);
  }
  seedRaftGame();

  // Build Three.js Scene
  function initScene() {
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#071A22', 0.0042);

    const w = Math.max(320, container.clientWidth || 800);
    const h = Math.max(240, container.clientHeight || 480);
    camera = new THREE.PerspectiveCamera(52, w / h, 0.5, 420);
    renderer = createBaseRenderer(container);

    createRealisticHorizonBackdrop(scene, './images/adventures/trekking.jpg', {
      topColor: '#041224',
      midColor: '#0E486B',
      bottomColor: '#7CC6D9',
      sunColor: '#FFF6D4',
      sunPosition: new THREE.Vector3(75, 110, -210),
      horizonRadius: 270,
      horizonHeight: 155,
      horizonY: 34,
      photoOpacity: 0.55,
    });

    scene.add(new THREE.HemisphereLight('#E0F2FE', '#0B281E', 0.92));
    const sun = new THREE.DirectionalLight('#FFF5D6', 1.45);
    sun.position.set(55, 95, -50);
    sun.castShadow = true;
    sun.shadow.bias = -0.0012;
    sun.shadow.normalBias = 0.04;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 280;
    const sc = 95;
    sun.shadow.camera.left = -sc;
    sun.shadow.camera.right = sc;
    sun.shadow.camera.top = sc;
    sun.shadow.camera.bottom = -sc;
    scene.add(sun);

    particles = createParticleSystem(scene);

    // Drifting clouds
    for (let i = 0; i < 10; i++) {
      const c = createCloudCluster(2.2 + (i % 3) * 0.8);
      c.position.set(-100 + i * 24, 34 + (i % 3) * 6, -90 + (i % 4) * 55);
      scene.add(c);
      clouds.push({ mesh: c, speed: 0.8 + (i % 3) * 0.4 });
    }

    // Materials with procedural PBR grain
    const grassTex = createSurfaceTexture('#3B7A4B', '#285E38', 16, 16);
    const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9, vertexColors: false });
    const rockTex = createSurfaceTexture('#475569', '#2E3A47', 6, 6);
    const rockMat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.85, flatShading: true });
    const rockDeepMat = new THREE.MeshStandardMaterial({ color: '#455464', map: rockTex, roughness: 0.9, flatShading: true });
    const roadTex = createSurfaceTexture('#374151', '#1F2937', 4, 24);
    const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.86 });
    const sandMat = new THREE.MeshStandardMaterial({ color: '#D6C296', roughness: 0.92 });
    const shoreMat = new THREE.MeshStandardMaterial({ color: '#9BE0E3', roughness: 0.55 });
    const hillMat = new THREE.MeshStandardMaterial({ color: '#27573D', roughness: 0.92, flatShading: true });
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#F1F5F9', roughness: 0.65 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#78482B', roughness: 0.82 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#94A3B8', roughness: 0.78 });
    const flameMat = new THREE.MeshStandardMaterial({ color: '#E04D14', roughness: 0.45 });
    const tealMat = new THREE.MeshStandardMaterial({ color: '#0A6870', roughness: 0.45 });
    const cyanMat = new THREE.MeshStandardMaterial({ color: '#00E5FF', emissive: '#005F6B', emissiveIntensity: 0.35, roughness: 0.3 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#FACC15', emissive: '#92400E', emissiveIntensity: 0.25, metalness: 0.4, roughness: 0.3 });
    const limeMat = new THREE.MeshStandardMaterial({ color: '#D2FF3A', emissive: '#4D7C0F', emissiveIntensity: 0.25, roughness: 0.4 });
    riverMat = createAnimatedWaterMaterial('#0D9488', '#064E4A', 3, 36);

    function addBox(x, y, z, wBox, hBox, dBox, mat, parent = scene) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(wBox, hBox, dBox), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    // Build custom curved terrain strips z=-132 to +132
    function buildValleyGeometry(zStart, zEnd, step = 6) {
      const gWest = [];
      const gEast = [];
      const hillPos = [];
      const sandPos = [];
      const shorePos = [];
      const waterPos = [];
      const waterUV = [];
      const roadPos = [];

      function pushQuad(arr, a, b, c, d) {
        arr.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
        arr.push(a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]);
      }

      for (let z0 = zStart; z0 < zEnd; z0 += step) {
        const z1 = z0 + step;
        const cxN = riverCenterX(z0);
        const cxS = riverCenterX(z1);

        pushQuad(hillPos, [-145, 16, z1], [-112, 0, z1], [-112, 0, z0], [-145, 16, z0]);
        pushQuad(gWest, [-112, 0, z1], [cxS - 16, 0, z1], [cxN - 16, 0, z0], [-112, 0, z0]);
        pushQuad(sandPos, [cxS - 16, 0, z1], [cxS - 11.5, -0.28, z1], [cxN - 11.5, -0.28, z0], [cxN - 16, 0, z0]);
        pushQuad(shorePos, [cxS - 11.5, -0.28, z1], [cxS - 10.4, -0.28, z1], [cxN - 10.4, -0.28, z0], [cxN - 11.5, -0.28, z0]);

        pushQuad(waterPos, [cxS - 10.4, -0.28, z1], [cxS + 10.4, -0.28, z1], [cxN + 10.4, -0.28, z0], [cxN - 10.4, -0.28, z0]);
        const u0 = 0, u1 = 1, v0 = (z0 - zStart) * 0.06, v1 = (z1 - zStart) * 0.06;
        waterUV.push(u0, v1, u1, v1, u1, v0, u0, v1, u1, v0, u0, v0);

        pushQuad(shorePos, [cxS + 10.4, -0.28, z1], [cxS + 11.5, -0.28, z1], [cxN + 11.5, -0.28, z0], [cxN + 10.4, -0.28, z0]);
        pushQuad(sandPos, [cxS + 11.5, -0.28, z1], [cxS + 16, 0, z1], [cxN + 16, 0, z0], [cxN + 11.5, -0.28, z0]);
        pushQuad(gEast, [cxS + 16, 0, z1], [112, 0, z1], [112, 0, z0], [cxN + 16, 0, z0]);
        pushQuad(hillPos, [112, 0, z1], [145, 16, z1], [145, 16, z0], [112, 0, z0]);

        // NH-7 Badrinath Highway on West Bank
        pushQuad(roadPos, [cxS - 37.5, 0.04, z1], [cxS - 30.5, 0.04, z1], [cxN - 30.5, 0.04, z0], [cxN - 37.5, 0.04, z0]);
      }

      const grp = new THREE.Group();
      function addRawMesh(posArr, mat, uvArr = null, shadow = true) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
        if (uvArr) geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvArr, 2));
        else {
          const uvs = new Float32Array((posArr.length / 3) * 2);
          for (let i = 0; i < posArr.length / 3; i++) {
            uvs[i * 2] = posArr[i * 3] * 0.08;
            uvs[i * 2 + 1] = posArr[i * 3 + 2] * 0.08;
          }
          geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        }
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, mat);
        mesh.receiveShadow = shadow;
        grp.add(mesh);
      }

      addRawMesh(hillPos, hillMat);
      addRawMesh(gWest, grassMat);
      addRawMesh(gEast, grassMat);
      addRawMesh(sandPos, sandMat);
      addRawMesh(shorePos, shoreMat);
      addRawMesh(waterPos, riverMat, waterUV, false);
      addRawMesh(roadPos, roadMat);
      return grp;
    }

    scene.add(buildValleyGeometry(-132, 132, 6));

    // Repeating endless downstream tile pair (always 2 tiles side-by-side so zero horizon seam)
    endlessTileGroup = new THREE.Group();
    const tileA = buildValleyGeometry(132, 204, 6);
    tileA.position.z = -132;
    const tileB = buildValleyGeometry(132, 204, 6);
    tileB.position.z = -60;
    endlessTileGroup.add(tileA, tileB);
    endlessTileGroup.visible = false;
    scene.add(endlessTileGroup);

    // Snow-capped Himalayan & Shivalik horizon peaks
    const peakMat = new THREE.MeshStandardMaterial({ color: '#475569', flatShading: true, roughness: 0.9 });
    const snowMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', flatShading: true, roughness: 0.7 });
    const peaks = [
      [-92, -124, 24, 34],
      [-32, -126, 26, 40],
      [34, -128, 28, 44],
      [96, -122, 24, 36],
      [-126, -34, 22, 30],
      [-126, 46, 20, 28],
      [126, -38, 22, 32],
      [126, 48, 20, 28],
    ];
    peaks.forEach(([px, pz, r, hPeak]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, hPeak, 6), peakMat);
      m.position.set(px, hPeak * 0.5 - 1, pz);
      scene.add(m);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.36, hPeak * 0.36, 6), snowMat);
      cap.position.set(px, hPeak * 0.82 - 1, pz);
      scene.add(cap);
    });

    // Stylized Pine Forest along both Rishikesh banks
    const forestSpots = [
      [-95, -52], [-90, -14], [-88, 28], [-94, 72], [-64, 52], [-60, -32], [-58, 12],
      [88, -68], [94, -22], [90, 24], [88, 56], [64, -14], [62, 42], [68, 102],
      [40, -108], [-44, -112], [20, 106], [-18, -110], [-74, -64], [38, 36],
    ];
    forestSpots.forEach(([tx, tz], idx) => {
      const t = createPineTree(1.25 + (idx % 3) * 0.35, idx % 2 === 0 ? '#165B3A' : '#1E6B47');
      t.position.set(tx, terrainY(tx, tz), tz);
      scene.add(t);
    });

    // 4 Real Crossable Bridges across River Ganga
    WORLD_BRIDGES.forEach((b) => {
      const bLen = b.x1 - b.x0;
      const segs = 12;
      for (let si = 0; si < segs; si++) {
        const sX0 = b.x0 + (si / segs) * bLen;
        const sX1 = b.x0 + ((si + 1) / segs) * bLen;
        const ym = b.deckH + Math.sin(((si + 0.5) / segs) * Math.PI) * 1.1;
        addBox((sX0 + sX1) * 0.5, ym, b.z, sX1 - sX0 + 0.15, 0.24, 3.8, woodMat);
        addBox((sX0 + sX1) * 0.5, ym + 0.65, b.z - 1.8, sX1 - sX0, 0.16, 0.14, whiteMat);
        addBox((sX0 + sX1) * 0.5, ym + 0.65, b.z + 1.8, sX1 - sX0, 0.16, 0.14, whiteMat);
      }
      // Approach ramps
      const rampSlope = Math.atan2(b.deckH, BRIDGE_RAMP_PAD);
      const rampLen = Math.hypot(BRIDGE_RAMP_PAD, b.deckH);
      addBox(b.x0 - BRIDGE_RAMP_PAD * 0.5, b.deckH * 0.5, b.z, rampLen, 0.26, 3.8, stoneMat).rotation.z = rampSlope;
      if (b.name !== 'Devprayag Gorge Bridge') {
        addBox(b.x1 + BRIDGE_RAMP_PAD * 0.5, b.deckH * 0.5, b.z, rampLen, 0.26, 3.8, stoneMat).rotation.z = -rampSlope;
      }
      // Twin suspension towers on Lakshman & Ram Jhula
      const tCol = b.name === 'Devprayag Gorge Bridge' ? flameMat : whiteMat;
      addBox(b.x0 + 2.5, b.deckH + 4.4, b.z - 1.9, 0.6, 9.2, 0.6, tCol);
      addBox(b.x0 + 2.5, b.deckH + 4.4, b.z + 1.9, 0.6, 9.2, 0.6, tCol);
      addBox(b.x0 + 2.5, b.deckH + 8.6, b.z, 0.6, 0.6, 4.4, tCol);
      addBox(b.x1 - 2.5, b.deckH + 4.4, b.z - 1.9, 0.6, 9.2, 0.6, tCol);
      addBox(b.x1 - 2.5, b.deckH + 4.4, b.z + 1.9, 0.6, 9.2, 0.6, tCol);
      addBox(b.x1 - 2.5, b.deckH + 8.6, b.z, 0.6, 0.6, 4.4, tCol);
    });

    // 1. Tapovan Hub (-34, 14) — Bucketlistt Plaza, Lobby & Neighboring Cafes
    addBox(-34.0, 0.08, 15.5, 11.5, 0.16, 9.5, stoneMat);
    addBox(-34.0, 2.8, 9.2, 7.6, 5.4, 3.8, tealMat);
    addBox(-34.0, 2.2, 11.2, 5.8, 3.0, 0.2, cyanMat);
    addBox(-34.0, 5.75, 9.2, 8.2, 0.55, 4.4, flameMat);
    addBox(-42.5, 2.4, 9.5, 5.0, 4.6, 3.6, goldMat); // Neighboring cafe building

    // 2. Brahmpuri Rafting Jetty (18, -36) & Whitewater Foam Pool
    addBox(24.0, 0.35, -36.0, 4.2, 0.45, 5.4, woodMat);
    const foamMat = new THREE.MeshBasicMaterial({ color: '#E0F7FA', transparent: true, opacity: 0.72 });
    for (let f = 0; f < 9; f++) {
      const fm = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 3.8), foamMat);
      scene.add(fm);
      foamMeshes.push(fm);
    }

    // Dynamic Inflatable Raft
    raftRig = new THREE.Group();
    const rfFloor = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.24, 3.6), tealMat);
    rfFloor.position.y = 0.16;
    raftRig.add(rfFloor);
    [-1.02, 1.02].forEach((rx) => {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 4.2, 10), flameMat);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(rx, 0.34, 0);
      raftRig.add(tube);
    });
    [-2.05, 2.05].forEach((rz) => addBox(0, 0.34, rz, 2.2, 0.68, 0.72, flameMat, raftRig));
    [-0.75, 0.75].forEach((rz) => addBox(0, 0.44, rz, 1.55, 0.26, 0.42, cyanMat, raftRig));
    raftRig.position.set(23.5, -0.1, -36.0);
    scene.add(raftRig);

    // 3. Devprayag 83m Bungee Tower & Cliff Plateau (76..102, z=-106..-76)
    addBox(89.0, 1.3, -91.0, 26.0, 2.6, 30.0, rockMat);
    addBox(82.0, 6.2, -96.0, 2.8, 7.6, 3.2, stoneMat);
    addBox(75.5, 11.4, -96.0, 10.0, 0.55, 2.4, flameMat); // Long red-orange cantilevered jump deck overhanging gorge (70.5..80.5)
    addBox(76.0, 12.15, -97.1, 9.0, 0.85, 0.16, whiteMat);
    addBox(76.0, 12.15, -94.9, 9.0, 0.85, 0.16, whiteMat);

    const cordMat = new THREE.LineBasicMaterial({ color: '#FACC15', linewidth: 3 });
    bungeeCordGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(70.5, 11.4, -96.0),
      new THREE.Vector3(70.5, 4.0, -96.0),
    ]);
    bungeeCordLine = new THREE.Line(bungeeCordGeo, cordMat);
    scene.add(bungeeCordLine);

    // 4. Triveni Ghat Steps (-44, 94) & Swarg Ashram (14, 68)
    addBox(-49.0, 0.3, 94.0, 3.4, 0.6, 18.0, stoneMat);
    addBox(-45.8, 0.2, 94.0, 3.4, 0.4, 18.0, stoneMat);
    addBox(-42.5, 0.1, 94.0, 3.4, 0.2, 18.0, stoneMat);
    [-46.0, -43.5].forEach((lx) => {
      [89.0, 99.0].forEach((lz) => {
        addBox(lx, 1.2, lz, 0.45, 2.2, 0.45, goldMat);
        addBox(lx, 2.45, lz, 0.65, 0.35, 0.65, flameMat);
      });
    });
    // Swarg Ashram East Pavilion
    addBox(14.5, 1.8, 68.0, 6.4, 3.4, 6.4, goldMat);
    addBox(14.5, 3.9, 68.0, 7.2, 0.65, 7.2, flameMat);

    // 5. Shivpuri Zipline Towers & Cable (57..-50 -> 20..-50)
    addBox(57.5, 4.2, -50.0, 2.6, 8.4, 2.6, tealMat);
    addBox(20.5, 2.8, -50.0, 2.2, 5.6, 2.2, tealMat);
    const cablePts = [new THREE.Vector3(57.0, 7.6, -50.0), new THREE.Vector3(20.5, 5.9, -50.0)];
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(cablePts), new THREE.LineBasicMaterial({ color: '#94A3B8' })));
    zipTrolleyRig = new THREE.Group();
    addBox(0, 0, 0, 0.72, 0.48, 0.46, flameMat, zipTrolleyRig);
    addBox(0, -0.56, 0, 0.38, 0.62, 0.28, cyanMat, zipTrolleyRig);
    scene.add(zipTrolleyRig);

    // 6. Shivpuri Park Rope Bridge & Riverside Camp (-3, -68)
    addBox(-3.0, 0.9, -73.0, 3.0, 1.8, 2.2, woodMat);
    addBox(-3.0, 0.9, -63.0, 3.0, 1.8, 2.2, woodMat);
    addBox(-3.0, 1.85, -68.0, 1.8, 0.22, 8.4, woodMat);
    // Swiss Camp Tents + Campfire beside trail
    [-9.5, -13.0].forEach((cx, ci) => {
      const tent = new THREE.Mesh(
        new THREE.ConeGeometry(1.75, 2.3, 4),
        new THREE.MeshStandardMaterial({ color: ci === 0 ? '#E2E8F0' : '#D2FF3A', roughness: 0.7 })
      );
      tent.rotation.y = Math.PI / 4;
      tent.position.set(cx, 1.15, -65.0 - ci * 4.5);
      tent.castShadow = true;
      scene.add(tent);
    });
    const fireRing = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.75, 0.22, 8), flameMat);
    fireRing.position.set(-10.5, 0.11, -67.5);
    scene.add(fireRing);

    // 7. Kunjapuri Paragliding Peak Plateau (-90..-66, -104..-84 at y=14) + Walkable East Ramp (-66..-38)
    addBox(-78.0, 7.0, -94.0, 24.0, 14.0, 20.0, hillMat);
    addBox(-78.0, 13.95, -94.0, 24.2, 0.22, 20.2, grassMat);
    // Sloped Ramp (-66..-38, y=14->0)
    const rampGeo = new THREE.BoxGeometry(31.4, 1.2, 8.0);
    const rampMesh = new THREE.Mesh(rampGeo, roadMat);
    rampMesh.position.set(-52.0, 6.6, -94.0);
    rampMesh.rotation.z = -Math.atan2(14.0, 28.0);
    rampMesh.receiveShadow = true;
    scene.add(rampMesh);
    // Launch Pad Ramp (-65.8, y=14.1) + Temple Shrine + Prayer Flags + 4x4 Shuttle
    addBox(-84.5, 15.2, -87.4, 4.6, 2.4, 4.2, whiteMat);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 2.2, 4), flameMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(-84.5, 17.5, -87.4);
    scene.add(roof);
    const flagCols = ['#00E5FF', '#FACC15', '#E04D14', '#F8FAFC'];
    for (let kf = 0; kf < 7; kf++) {
      addBox(-82.5 + kf * 2.2, 17.8, -87.4 + kf * 0.2, 0.55, 0.42, 0.08, new THREE.MeshBasicMaterial({ color: flagCols[kf % 4] }));
    }
    addBox(-84.5, 14.8, -100.4, 2.8, 0.9, 1.55, tealMat); // 4x4 Kunjapuri Shuttle
    addBox(-85.1, 15.5, -100.4, 1.7, 0.6, 1.32, whiteMat);
    // Valley Meadow Bullseye Target (-16, -28)
    const tgtOuter = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.06, 20), whiteMat);
    tgtOuter.position.set(-16.0, 0.03, -28.0);
    const tgtMid = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.08, 20), cyanMat);
    tgtMid.position.set(-16.0, 0.04, -28.0);
    const tgtBull = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.10, 16), flameMat);
    tgtBull.position.set(-16.0, 0.05, -28.0);
    scene.add(tgtOuter, tgtMid, tgtBull);

    // Paraglider Wing + Wind Rings
    function buildGliderMesh() {
      const grp = new THREE.Group();
      const wingColors = ['#E04D14', '#FACC15', '#00E5FF', '#FACC15', '#E04D14'];
      for (let wi = 0; wi < 5; wi++) {
        const ix = (wi - 2) * 1.06;
        const archH = 3.55 - Math.abs(wi - 2) * 0.24;
        addBox(ix, archH, 0, 1.02, 0.22, 1.85, new THREE.MeshStandardMaterial({ color: wingColors[wi], roughness: 0.45 }), grp);
      }
      addBox(0, 1.32, 0, 0.88, 0.10, 0.12, stoneMat, grp);
      return grp;
    }
    ambientGliderRig = buildGliderMesh();
    scene.add(ambientGliderRig);
    heroGliderMesh = buildGliderMesh();
    heroGliderMesh.visible = false;
    scene.add(heroGliderMesh);

    glideRings.forEach((gr) => {
      const ring = createCheckpointRing(2.2, '#FACC15');
      ring.position.set(gr.x, gr.y, gr.z);
      ring.visible = false;
      scene.add(ring);
      glideRingMeshes.push(ring);
    });

    // 8. Neelkanth Crag Rock Climbing Cliff (84..95, z=74..94, y=0..11.8) + Safety Gear
    addBox(89.5, 5.9, 84.0, 10.6, 11.8, 18.0, rockDeepMat);
    addBox(84.4, 3.2, 84.0, 0.85, 6.4, 12.6, rockMat);
    addBox(84.5, 8.8, 84.0, 0.72, 5.6, 11.8, rockMat);
    addBox(85.0, 4.1, 77.6, 3.4, 8.2, 4.6, rockMat);
    addBox(85.0, 4.6, 90.4, 3.4, 9.2, 4.6, rockMat);
    addBox(89.2, 11.88, 84.0, 10.6, 0.18, 18.2, grassMat);

    // 24 Staggered Colorful Climbing Holds sticking cleanly out to x=83.60
    const holdMats = [goldMat, flameMat, cyanMat, whiteMat];
    const holdCoords = [
      [0.85, 83.4], [1.55, 84.5], [2.25, 83.6], [2.95, 84.4],
      [3.65, 83.4], [4.35, 84.6], [5.05, 83.6], [5.80, 84.5],
      [6.55, 83.5], [7.30, 84.5], [8.05, 83.6], [8.80, 84.4],
      [9.55, 83.5], [10.30, 84.4], [11.05, 83.7], [11.55, 84.2],
      [2.4, 82.3], [4.6, 82.4], [6.8, 82.2], [9.0, 82.5],
      [2.8, 85.7], [5.2, 85.6], [7.4, 85.8], [9.6, 85.5],
    ];
    holdCoords.forEach(([hy, hz], idx) => {
      addBox(83.78, hy, hz, 0.42, 0.24, 0.40, holdMats[idx % 4]);
    });

    // Cliff-top steel top-rope anchor arch & summit flag
    addBox(84.7, 12.28, 81.8, 0.26, 0.96, 0.26, tealMat);
    addBox(84.7, 12.28, 86.2, 0.26, 0.96, 0.26, tealMat);
    addBox(84.7, 12.74, 84.0, 0.24, 0.20, 4.6, flameMat);
    addBox(84.1, 12.66, 84.0, 1.3, 0.16, 0.16, goldMat);
    addBox(83.50, 12.60, 84.0, 0.30, 0.28, 0.30, flameMat);
    addBox(85.2, 12.8, 82.1, 0.12, 1.9, 0.12, stoneMat);
    addBox(85.6, 13.50, 82.1, 0.72, 0.46, 0.08, flameMat);

    // Padded Crash Mat + First-Aid Checklist Signboard + 3-Helmet Storage Rack
    addBox(81.5, 0.09, 84.0, 4.8, 0.18, 6.2, tealMat);
    addBox(81.6, 0.19, 84.0, 4.0, 0.10, 5.2, flameMat);
    addBox(78.5, 0.08, 84.0, 1.8, 0.14, 2.8, cyanMat);

    addBox(75.2, 1.1, 77.6, 0.18, 2.2, 0.18, stoneMat);
    addBox(77.0, 1.1, 77.6, 0.18, 2.2, 0.18, stoneMat);
    addBox(76.1, 1.65, 77.6, 2.4, 1.35, 0.16, whiteMat);
    addBox(76.1, 2.24, 77.6, 2.5, 0.18, 0.22, flameMat);
    addBox(75.4, 1.60, 77.70, 0.18, 0.58, 0.04, flameMat); // Red +
    addBox(75.4, 1.60, 77.70, 0.58, 0.18, 0.04, flameMat);
    addBox(76.6, 1.72, 77.70, 0.85, 0.14, 0.04, tealMat);
    addBox(76.6, 1.44, 77.70, 0.85, 0.14, 0.04, tealMat);

    addBox(78.6, 0.52, 77.8, 1.9, 1.04, 0.65, woodMat);
    [goldMat, flameMat, cyanMat].forEach((hm, hi) => {
      const meshH = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.20, 10), hm);
      meshH.position.set(78.0 + hi * 0.6, 1.14, 77.8);
      scene.add(meshH);
    });

    // Dynamic V-shaped Top-Rope Belay Ropes
    const ropeMat = new THREE.LineBasicMaterial({ color: '#FACC15', linewidth: 3 });
    ropeGeoLeft = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(83.5, 1.0, 84.0),
      new THREE.Vector3(83.5, 12.65, 84.0),
    ]);
    ropeGeoRight = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(78.95, 1.48, 84.0),
      new THREE.Vector3(83.5, 12.65, 84.0),
    ]);
    ropeLineLeft = new THREE.Line(ropeGeoLeft, ropeMat);
    ropeLineRight = new THREE.Line(ropeGeoRight, ropeMat);
    scene.add(ropeLineLeft, ropeLineRight);

    // Safety Belayer Instructor at Crag Base
    belayerRig = createRobloxCharacter('#E04D14', '#1E293B', '#ECC097', '#FACC15', false);
    belayerRig.root.position.set(78.5, 0.16, 84.0);
    belayerRig.root.rotation.y = Math.PI * 0.5;
    scene.add(belayerRig.root);

    // Tapovan Squadmates
    squadMates.forEach((sm) => {
      const rig = createRobloxCharacter(sm.shirt, '#1E293B', '#F2C79E', sm.cap, false);
      rig.root.position.set(sm.x, 0.12, sm.z);
      scene.add(rig.root);
      squadRigs.push({ rig, sm });
    });

    // Player Explorer Avatar + Climbing Helmet + Waist Harness Belt + Diya Lamp
    heroRig = createRobloxCharacter('#0D9488', '#1E293B', '#F2C79E', '#0A6870', true);
    heroHelmetMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.26, 12),
      goldMat
    );
    heroHelmetMesh.position.y = 2.06;
    heroHelmetMesh.visible = false;
    heroRig.bodyOffset.add(heroHelmetMesh);

    heroHarnessMesh = new THREE.Group();
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.50), new THREE.MeshStandardMaterial({ color: '#111827' }));
    belt.position.y = 0.78;
    const loop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.12), flameMat);
    loop.position.set(0, 0.78, 0.27);
    heroHarnessMesh.add(belt, loop);
    heroHarnessMesh.visible = false;
    heroRig.bodyOffset.add(heroHarnessMesh);

    heroDiyaMesh = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.42, 8), goldMat);
    heroDiyaMesh.position.set(0.35, 1.38, 0.65);
    heroDiyaMesh.visible = false;
    heroRig.bodyOffset.add(heroDiyaMesh);
    scene.add(heroRig.root);

    // Knockable Trail Cones
    conePositions.forEach(([cx, cz]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.80, 10), flameMat);
      const cy = terrainY(cx, cz);
      m.position.set(cx, cy + 0.40, cz);
      m.castShadow = true;
      scene.add(m);
      cones.push({ x: cx, z: cz, vx: 0, vz: 0, tilt: 0, mesh: m });
      coneMeshes.push(m);
    });

    // Mini-Game Portal Rings beside Spots with Existing Arcade Games
    OPEN_WORLD_SPOT_ORDER.forEach((sid) => {
      const sp = OPEN_WORLD_SPOTS[sid];
      if (!sp.miniGameId) return;
      const ring = createCheckpointRing(1.5, sp.color);
      let px = sp.x - 3.6;
      let pz = sp.z + (sid === 'climbing' ? -5.0 : 4.2);
      if (sid === 'rafting') {
        px = 6.2;
        pz = -31.8;
      } else if (sid === 'bungee') {
        px = 79.5;
        pz = -91.5;
      } else if (sid === 'paragliding') {
        px = -74.0;
        pz = -88.5;
      }
      const py = terrainY(px, pz) + 1.9;
      ring.position.set(px, py, pz);
      scene.add(ring);
      portalRings.push({ spotId: sid, gameId: sp.miniGameId, ring, x: px, z: pz, baseY: py });
    });

    // 6 Treasure Hunt Relic Chests
    TREASURE_CHESTS.forEach((tc) => {
      const chestGrp = new THREE.Group();
      const baseY = terrainY(tc.x, tc.z);
      chestGrp.position.set(tc.x, baseY, tc.z);

      const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.65, 0.78),
        new THREE.MeshStandardMaterial({ color: '#6B3E26', roughness: 0.7 })
      );
      box.position.y = 0.34;
      box.castShadow = true;
      chestGrp.add(box);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(1.16, 0.14, 0.84),
        new THREE.MeshStandardMaterial({ color: '#FACC15', metalness: 0.5, roughness: 0.25 })
      );
      trim.position.y = 0.62;
      chestGrp.add(trim);

      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.66, -0.38);
      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 0.26, 0.78),
        new THREE.MeshStandardMaterial({ color: '#8C5230', roughness: 0.6 })
      );
      lid.position.set(0, 0.12, 0.38);
      lidPivot.add(lid);
      if (foundSet.has(tc.id)) lidPivot.rotation.x = -0.95;
      chestGrp.add(lidPivot);

      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28, 0),
        new THREE.MeshStandardMaterial({
          color: tc.color,
          emissive: tc.color,
          emissiveIntensity: 0.85,
          roughness: 0.2,
        })
      );
      gem.position.y = 1.45;
      gem.visible = !foundSet.has(tc.id);
      chestGrp.add(gem);

      const aura = new THREE.Mesh(
        new THREE.RingGeometry(0.9, 1.25, 24),
        new THREE.MeshBasicMaterial({
          color: tc.color,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: foundSet.has(tc.id) ? 0.18 : 0.78,
        })
      );
      aura.rotation.x = -Math.PI / 2;
      aura.position.y = 0.06;
      chestGrp.add(aura);

      scene.add(chestGrp);
      treasureNodes.push({ data: tc, group: chestGrp, lidPivot, gem, aura });
    });

    // Pool for Endless Rafting coins & obstacles + crash splashes
    for (let i = 0; i < 18; i++) {
      const cm = createCoinMesh();
      cm.visible = false;
      scene.add(cm);
      raftCoinPool.push(cm);
    }
    const stoneMeshGeo = new THREE.DodecahedronGeometry(0.95, 0);
    const stoneObsMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85, flatShading: true });
    const logObsMat = new THREE.MeshStandardMaterial({ color: '#6B3E26', roughness: 0.82 });
    const foamCollarMat = new THREE.MeshBasicMaterial({ color: '#E0F7FA', transparent: true, opacity: 0.85 });
    for (let i = 0; i < 22; i++) {
      const g = new THREE.Group();
      const sMesh = new THREE.Mesh(stoneMeshGeo, stoneObsMat);
      sMesh.position.y = 0.45;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.1, 0.12, 12), foamCollarMat);
      collar.position.y = 0.05;
      const logMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 2.7, 10), logObsMat);
      logMesh.rotation.z = Math.PI / 2;
      logMesh.position.y = 0.25;
      g.add(sMesh, collar, logMesh);
      g.visible = false;
      scene.add(g);
      raftObsPool.push({ grp: g, sMesh, logMesh });
    }
    for (let s = 0; s < 5; s++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 6), foamCollarMat);
      sp.visible = false;
      scene.add(sp);
      splashMeshes.push(sp);
    }
  }

  function stepOffRide(customMsg = '') {
    if (!activeRide) return;
    const spot = OPEN_WORLD_SPOTS[activeRide] || OPEN_WORLD_SPOTS.tapovan;
    const prevX = player.x;
    activeRide = null;
    rideTime = 0;
    raftCrashed = false;
    raftCrashTime = 0;
    endlessTileGroup.visible = false;
    glideRingMeshes.forEach((m) => (m.visible = false));

    if (spot.id === 'rafting') {
      if (player.z >= 10) {
        player.x = -12.8;
        player.z = 26.0;
      } else {
        player.x = 7.5;
        player.z = -36.0;
      }
      if (!customMsg && raftDistM > 0) {
        customMsg = `Raft run ended at ${raftDistM}m · Score ${raftScore} (Best ${raftBestScore})`;
      }
    } else if (spot.id === 'bungee') {
      player.x = 80.5;
      player.z = -88.0;
    } else if (spot.id === 'zipline') {
      if (prevX < riverCenterX(-50)) {
        player.x = 16.5;
        player.z = -50.0;
        player.angle = -Math.PI * 0.5;
      } else {
        player.x = 59.0;
        player.z = -44.0;
      }
    } else if (spot.id === 'park') {
      player.x = -3.0;
      player.z = -58.0;
    } else if (spot.id === 'paragliding') {
      if (prevX > -52.0) {
        player.x = -16.0;
        player.z = -28.0;
      } else {
        player.x = -80.0;
        player.z = -94.0;
      }
    } else if (spot.id === 'climbing') {
      player.x = 77.2;
      player.z = 84.0;
      player.angle = Math.PI * 0.5;
    }
    player.y = terrainY(player.x, player.z);
    player.vy = 0;
    player.onGround = true;
    player.speed = 0;
    rideStatusText = customMsg;
    emitTelemetrySnapshot(true);
  }

  function startAdventureRide(spotId) {
    const sid = OPEN_WORLD_SPOTS[spotId] ? spotId : selectedSpotId;
    autoQueue = [];
    autoSpotId = null;
    activeRide = sid;
    selectedSpotId = sid;
    visitedSpots.add(sid);
    rideTime = 0;
    player.speed = 0;
    player.walkPhase = 0;

    if (sid === 'rafting') {
      seedRaftGame();
      endlessTileGroup.visible = true;
      player.z = -36.0;
      player.x = riverCenterX(-36.0);
      player.y = 0.24;
      player.angle = -0.45;
      rideStatusText = 'Endless rapids live! Steer A/D or Left/Right for gold coins and dodge rocks & logs.';
    } else if (sid === 'bungee') {
      player.x = 73.2;
      player.z = -96.0;
      player.y = 12.0;
      player.angle = -Math.PI * 0.5;
      rideStatusText = 'Stepping to the edge & diving head-first upside down over Devprayag gorge!';
    } else if (sid === 'zipline') {
      player.x = 57.0;
      player.z = -50.0;
      player.y = 5.0;
      player.angle = -Math.PI * 0.5;
      rideStatusText = 'Gliding across the Shivpuri Ganga cable toward NH-7 stairs!';
    } else if (sid === 'paragliding') {
      glideBank = 0;
      glideBankRoll = 0;
      glideRingsHit = 0;
      glideRings.forEach((gr, idx) => {
        gr.collected = false;
        glideRingMeshes[idx].visible = true;
      });
      player.x = -81.0;
      player.z = -94.0;
      player.y = 14.0;
      player.angle = 0.88;
      rideStatusText = 'Running off Kunjapuri Peak! Steer A/D toward glowing sky rings & the valley bullseye.';
    } else if (sid === 'climbing') {
      climbPhase = 'up';
      climbStepCycle = 0;
      climbPhaseStart = 0;
      player.x = 83.24;
      player.z = 84.0;
      player.y = 0.26;
      player.angle = Math.PI * 0.5;
      rideStatusText = 'Helmet & harness locked, belayer holding brake tight — climbing Neelkanth Crag!';
    } else if (sid === 'aarti') {
      rideStatusText = 'Watching evening brass diya lamps float along Triveni Ghat.';
    } else if (sid === 'park') {
      rideStatusText = 'Balancing across the Shivpuri suspension log bridge!';
    } else if (sid === 'tapovan') {
      rideStatusText = 'Waving to Meera, Aarav & Neha at Bucketlistt Tapovan Plaza!';
    }
    onSpotChange(sid);
    emitTelemetrySnapshot(true);
  }

  function jumpToSpot(spotId) {
    const spot = OPEN_WORLD_SPOTS[spotId];
    if (!spot) return;
    rideStatusText = '';
    if (activeRide) stepOffRide('');
    selectedSpotId = spotId;
    visitedSpots.add(spotId);
    onSpotChange(spotId);

    let targetX = spot.x;
    let targetZ = spot.z + (spot.z > 70 ? -6.0 : 6.0);
    if (spotId === 'tapovan') { targetX = -26.5; targetZ = 19.0; }
    if (spotId === 'rafting') { targetX = 7.5; targetZ = -36.0; }
    if (spotId === 'bungee') { targetX = 80.5; targetZ = -88.0; }
    if (spotId === 'zipline') { targetX = 59.0; targetZ = -44.0; }
    if (spotId === 'aarti') { targetX = -44.0; targetZ = 86.0; }
    if (spotId === 'park') { targetX = -3.0; targetZ = -58.0; }
    if (spotId === 'paragliding') { targetX = -80.0; targetZ = -94.0; }
    if (spotId === 'climbing') { targetX = 80.6; targetZ = 84.0; }

    if (reducedMotion) {
      player.x = targetX;
      player.z = targetZ;
      player.y = terrainY(player.x, player.z);
      autoQueue = [];
      autoSpotId = null;
    } else {
      const pEast = player.x > riverCenterX(player.z);
      const tEast = targetX > riverCenterX(targetZ);
      autoQueue = [];
      autoSpotId = spotId;
      if (pEast !== tEast) {
        let bestB = WORLD_BRIDGES[0];
        let bestD = 9999;
        for (let bi = 0; bi < WORLD_BRIDGES.length; bi++) {
          const bd = Math.abs(player.z - WORLD_BRIDGES[bi].z) + Math.abs(targetZ - WORLD_BRIDGES[bi].z);
          if (bd < bestD) { bestD = bd; bestB = WORLD_BRIDGES[bi]; }
        }
        autoQueue.push({ x: pEast ? bestB.x1 + BRIDGE_RAMP_PAD + 0.8 : bestB.x0 - BRIDGE_RAMP_PAD - 0.8, z: bestB.z });
        autoQueue.push({ x: pEast ? bestB.x0 - BRIDGE_RAMP_PAD - 0.8 : bestB.x1 + BRIDGE_RAMP_PAD + 0.8, z: bestB.z });
      }
      if (spotId === 'paragliding' && (player.x > -66.0 || player.z < -104.0 || player.z > -84.0)) {
        autoQueue.push({ x: -35.0, z: -94.0 });
        autoQueue.push({ x: -66.0, z: -94.0 });
      }
      autoQueue.push({ x: targetX, z: targetZ });
    }
    emitTelemetrySnapshot(true);
  }

  function unlockChest(node) {
    const tc = node.data;
    if (foundSet.has(tc.id)) return false;
    foundSet.add(tc.id);
    node.lidPivot.rotation.x = -0.95;
    node.gem.visible = false;
    node.aura.material.opacity = 0.18;
    const burstPos = node.group.position.clone().add(new THREE.Vector3(0, 1.1, 0));
    if (particles) particles.spawnBurst(burstPos, tc.color, 22, 9);
    if (foundSet.size >= TREASURE_CHESTS.length) {
      gameAudio.playVictory();
    } else {
      gameAudio.playCheckpoint();
    }
    rideStatusText = `Found "${tc.name}"! (+${tc.xp} Treasure XP · ${foundSet.size}/${TREASURE_CHESTS.length})`;
    onTreasureFound(tc, Array.from(foundSet));
    emitTelemetrySnapshot(true);
    return true;
  }

  function getNearestTreasureInfo() {
    let best = null;
    let bestD = Infinity;
    for (let i = 0; i < treasureNodes.length; i++) {
      const node = treasureNodes[i];
      if (foundSet.has(node.data.id)) continue;
      const d = Math.hypot(player.x - node.data.x, player.z - node.data.z);
      if (d < bestD) {
        bestD = d;
        const angleTo = Math.atan2(node.data.x - player.x, node.data.z - player.z);
        best = {
          id: node.data.id,
          name: node.data.name,
          area: node.data.area,
          clue: node.data.clue,
          distance: Math.round(d),
          bearingDeg: Math.round(((angleTo - player.angle) * 180) / Math.PI),
          heat: d < 9 ? 'HOT' : d < 28 ? 'WARM' : 'COLD',
        };
      }
    }
    return best;
  }

  function getNearbyPortal() {
    for (let i = 0; i < portalRings.length; i++) {
      const p = portalRings[i];
      if (Math.hypot(player.x - p.x, player.z - p.z) < 11.5) {
        return { spotId: p.spotId, gameId: p.gameId, title: OPEN_WORLD_SPOTS[p.spotId].miniGameLabel };
      }
    }
    return null;
  }

  function stepPhysics(dt) {
    let throttle = 0;
    let turn = 0;
    if (keys.up) throttle += 1;
    if (keys.down) throttle -= 0.75;
    if (keys.left) turn += 1;
    if (keys.right) turn -= 1;
    if (joyInput.active) {
      throttle = -joyInput.y;
      turn = -joyInput.x;
    }

    if (activeRide) {
      if (activeRide === 'rafting') {
        if (raftCrashed) {
          raftCrashTime += dt;
          const drift = reducedMotion ? 0 : Math.max(0, 1.0 - raftCrashTime * 1.65) * 4.5;
          player.z += drift * dt;
          player.x = riverCenterX(player.z) + raftLaneOffset;
          return;
        }
        rideTime += dt;
        const steerLeft = (keys.left ? 1 : 0) - (keys.right ? 1 : 0) + (joyInput.active && Math.abs(joyInput.x) > 0.12 ? -joyInput.x : 0);
        const newLv = 1 + Math.floor(rideTime / 14.0);
        if (newLv > raftLevel) {
          raftLevel = newLv;
          rideStatusText = `Rapids Level ${raftLevel}! Faster current ahead.`;
        }
        const latSpeed = 12.2 + Math.min(4.8, (raftLevel - 1) * 0.8);
        raftLaneOffset = Math.max(-6.8, Math.min(6.8, raftLaneOffset + steerLeft * latSpeed * dt));
        raftYawVis += (steerLeft * 0.28 - raftYawVis) * Math.min(1.0, dt * 8.5);
        const baseCurrent = Math.min(20.5, 9.2 + rideTime * 0.25);
        const pace = throttle > 0.2 ? 1.32 : throttle < -0.2 ? 0.62 : 1.0;
        player.z += baseCurrent * pace * dt;
        player.x = riverCenterX(player.z) + raftLaneOffset;
        player.y = 0.24 + (reducedMotion ? 0 : Math.sin(rideTime * 4.0) * 0.08);
        player.angle = Math.atan2(riverCenterX(player.z + 1.0) - riverCenterX(player.z - 1.0), 2.0) + raftYawVis;
        raftDistM = Math.max(0, Math.round(player.z + 36.0));
        if (raftDistM > raftBestMeters) raftBestMeters = raftDistM;
        if (player.z >= 26.0 && raftMilestone < 1) {
          raftMilestone = 1;
          rideStatusText = 'Passed NIM Beach! Entering Endless Ganga Gorge.';
        }
        spawnRaftWavesAhead(player.z + 130.0);

        for (let ci = 0; ci < raftCoins.length; ci++) {
          const cObj = raftCoins[ci];
          if (!cObj.collected && Math.hypot(player.x - cObj.x, player.z - cObj.z) < 2.35) {
            cObj.collected = true;
            raftCoinsCount += 1;
            raftScore += 50;
            if (raftScore > raftBestScore) raftBestScore = raftScore;
            gameAudio.playCoin();
          }
        }
        for (let oi = 0; oi < raftObstacles.length; oi++) {
          const ob = raftObstacles[oi];
          if (ob.driftAmp > 0) {
            ob.off = Math.max(-6.4, Math.min(6.4, ob.baseOff + Math.sin(rideTime * ob.driftSpeed + ob.phase) * ob.driftAmp));
          } else {
            ob.off = ob.baseOff;
          }
          ob.x = riverCenterX(ob.z) + ob.off;
          const hitW = ob.kind === 'wood' ? 1.85 : 1.55;
          if (Math.abs(player.z - ob.z) < 1.35 && Math.abs(player.x - ob.x) < hitW) {
            raftCrashed = true;
            raftCrashTime = 0;
            raftCrashKind = ob.kind;
            raftCrashX = player.x;
            raftCrashZ = player.z;
            raftCrashSide = player.x >= ob.x ? 1 : -1;
            gameAudio.playHit();
            rideStatusText = `Crashed into ${ob.kind === 'stone' ? 'river boulder' : 'driftwood log'}! Click Play Again or Step Off.`;
            emitTelemetrySnapshot(true);
            return;
          }
        }
        return;
      }

      if (activeRide === 'paragliding') {
        if (throttle < -0.5 && rideTime < 1.2) { stepOffRide(''); return; }
        rideTime += dt;
        const steerGlide = (keys.left ? 1 : 0) - (keys.right ? 1 : 0) + (joyInput.active && Math.abs(joyInput.x) > 0.12 ? -joyInput.x : 0);
        glideBank = Math.max(-14.0, Math.min(14.0, glideBank + steerGlide * 11.5 * dt));
        glideBankRoll += (-steerGlide * 0.34 - glideBankRoll) * Math.min(1.0, dt * 6.5);
        if (rideTime < 1.15) {
          const pRun = rideTime / 1.15;
          player.x = -81.0 + pRun * 15.2;
          player.z = -94.0 + pRun * 6.0;
          player.y = 14.0;
          player.angle = 0.88;
        } else if (rideTime < 9.8) {
          const fT = (rideTime - 1.15) / 8.65;
          const baseX = -65.8 + fT * 49.8;
          const baseZ = -88.0 + fT * 60.0;
          const thermal = Math.sin(Math.min(1.0, fT * 2.1) * Math.PI) * 3.8 * (1.0 - fT);
          player.x = baseX + glideBank * 0.65;
          player.z = baseZ - glideBank * 0.72;
          player.y = Math.max(0.25, 14.0 * (1.0 - fT * 0.96) + thermal);
          player.angle = 0.66 + steerGlide * 0.24;
          for (let ri = 0; ri < glideRings.length; ri++) {
            const gr = glideRings[ri];
            if (!gr.collected && Math.hypot(player.x - gr.x, player.z - gr.z) < 4.2 && Math.abs(player.y - gr.y) < 3.6) {
              gr.collected = true;
              glideRingMeshes[ri].visible = false;
              glideRingsHit += 1;
              gameAudio.playCoin();
              rideStatusText = `Caught thermal wind ring ${glideRingsHit}/3! Aim for the meadow bullseye.`;
            }
          }
        } else {
          const bullDist = Math.hypot(player.x + 16.0, player.z + 28.0);
          const msg = bullDist < 5.5
            ? 'Bullseye landing on the valley target!'
            : 'Landed smoothly in the Rishikesh valley after soaring down from Kunjapuri Hill!';
          gameAudio.playCheckpoint();
          stepOffRide(`${msg} (${glideRingsHit}/3 wind rings caught)`);
        }
        return;
      }

      if (activeRide === 'climbing') {
        rideTime += dt;
        if (climbPhase === 'up') {
          const manualClimb = throttle > 0.2 ? 1.15 : throttle < -0.2 ? -2.95 : 0.0;
          const upVel = 1.68 + manualClimb;
          player.y += upVel * dt;
          if (player.y < 0.24 && throttle < -0.35) {
            stepOffRide('Stepped back onto the padded crash mat.');
            return;
          }
          player.y = Math.max(0.24, player.y);
          climbStepCycle += Math.max(0.65, Math.abs(upVel)) * dt * 3.8;
          if (Math.abs(turn) > 0.15) {
            player.z = Math.max(82.0, Math.min(86.0, player.z - turn * 2.4 * dt));
          } else {
            player.z = 84.0 + Math.sin(climbStepCycle * 0.5) * 0.44;
          }
          player.x = 83.34 + Math.abs(Math.sin(climbStepCycle)) * 0.08;
          player.angle = Math.PI * 0.5;
          if (player.y >= 11.45) {
            player.y = 11.45;
            climbPhase = 'topout';
            climbPhaseStart = rideTime;
            gameAudio.playCheckpoint();
            rideStatusText = 'Topped out at cliff-top steel anchor! Clipping in for safe belayed rappel.';
          }
        } else if (climbPhase === 'topout') {
          const tTop = rideTime - climbPhaseStart;
          player.z = 84.0;
          player.angle = Math.PI * 0.5;
          if (tTop < 0.45) {
            const sUp = tTop / 0.45;
            player.x = 83.34 + sUp * 1.01;
            player.y = 11.45 + sUp * 0.37;
          } else if (tTop < 0.85) {
            player.x = 84.35;
            player.y = 11.82;
          } else if (tTop < 1.15) {
            const sBk = (tTop - 0.85) / 0.30;
            player.x = 84.35 - sBk * 1.17;
            player.y = 11.82 - sBk * 0.52;
          } else {
            climbPhase = 'rappel';
            climbPhaseStart = rideTime;
            rideStatusText = 'Belayer lowering you smoothly on the safety rope back to the crash mat!';
          }
        } else {
          const rapVel = throttle < -0.2 ? 5.6 : 4.05;
          player.y -= rapVel * dt;
          player.x = 83.14;
          player.z += (84.0 - player.z) * Math.min(1.0, dt * 4.0);
          player.angle = Math.PI * 0.5;
          if (player.y <= 0.22) {
            stepOffRide('Safe belayed climb complete! Helmet checked, harness locked, lowered gently onto crash mat.');
          }
        }
        return;
      }

      if (throttle || turn) {
        stepOffRide('');
      } else {
        rideTime += dt;
        if (activeRide === 'bungee') {
          if (rideTime < 0.55) {
            const p1 = rideTime / 0.55;
            player.x = 73.2 - p1 * 1.9;
            player.z = -96.0;
            player.y = 12.0;
            player.angle = -Math.PI * 0.5;
          } else if (rideTime < 1.0) {
            const lFrac = (rideTime - 0.55) / 0.45;
            player.x = 71.3 - Math.sin(lFrac * Math.PI * 0.5) * 2.1;
            player.z = -96.0;
            player.y = 12.0 - (lFrac * lFrac) * 2.2;
            player.angle = -Math.PI * 0.5;
          } else if (rideTime < 1.75) {
            const fFrac = (rideTime - 1.0) / 0.75;
            player.x = 69.2;
            player.z = -96.0;
            player.y = 9.8 - (fFrac * fFrac) * 8.2;
            player.angle = -Math.PI * 0.5;
          } else if (rideTime < 6.2) {
            const bt = rideTime - 1.75;
            player.x = 69.2;
            player.z = -96.0;
            player.y = 4.6 - Math.cos(bt * 3.2) * Math.exp(-bt * 0.46) * 3.0;
            player.angle = -Math.PI * 0.5;
          } else {
            stepOffRide('Bungee jump complete! Safely winched back onto Devprayag deck.');
          }
        } else if (activeRide === 'zipline') {
          const zProgress = rideTime * 0.22;
          if (zProgress >= 1.0) {
            stepOffRide('Landed cleanly near Badrinath Rd (NH-7) West stairs!');
          } else {
            const zT = 1.0 - zProgress;
            player.x = 21.0 + zT * 36.0;
            player.z = -50.0;
            player.y = 6.1 + zT * 1.4 - 2.45;
            player.angle = -Math.PI * 0.5;
          }
        } else if (activeRide === 'aarti') {
          player.x = -42.4;
          player.z = 94.0;
          player.y = 0.22;
          player.angle = Math.PI * 0.5;
        } else if (activeRide === 'park') {
          const pT = Math.sin(rideTime * 1.2) * 0.5 + 0.5;
          player.x = -3.0;
          player.z = -71.2 + pT * 6.4;
          player.y = 2.02;
          player.angle = 0;
        } else if (activeRide === 'tapovan') {
          player.x = -34.0;
          player.z = 12.2;
          player.y = 0.14;
          player.angle = 0;
        }
        return;
      }
    }

    // Free-Walk & Bridge Auto-Navigation
    if (autoQueue.length > 0 && !throttle && !turn) {
      const wp = autoQueue[0];
      const dx = wp.x - player.x;
      const dz = wp.z - player.z;
      const d = Math.hypot(dx, dz);
      if (d < 2.2) {
        autoQueue.shift();
        if (autoQueue.length === 0) {
          const reachedSpot = autoSpotId;
          autoSpotId = null;
          player.speed *= 0.3;
          if (reachedSpot === 'climbing') {
            startAdventureRide('climbing');
            return;
          }
        }
      } else {
        const wantAngle = Math.atan2(dx, dz);
        const diff = Math.atan2(Math.sin(wantAngle - player.angle), Math.cos(wantAngle - player.angle));
        turn = Math.max(-1, Math.min(1, diff * 2.5));
        throttle = 0.98;
      }
    } else if (throttle || turn) {
      autoQueue = [];
      autoSpotId = null;
    }

    const maxSpeed = 22.0;
    player.speed += throttle * 48 * dt;
    player.speed *= Math.pow(0.05, dt);
    if (player.speed > maxSpeed) player.speed = maxSpeed;
    if (player.speed < -maxSpeed * 0.6) player.speed = -maxSpeed * 0.6;
    player.angle += turn * 2.5 * dt;

    if (Math.abs(player.speed) > 0.35 && !reducedMotion) {
      player.walkPhase += Math.abs(player.speed) * dt * 0.85;
    } else {
      player.walkPhase = 0;
    }

    let nx = player.x + Math.sin(player.angle) * player.speed * dt;
    let nz = player.z + Math.cos(player.angle) * player.speed * dt;

    // Keep out of River Ganga unless crossing any of the 4 bridges
    const prevBridge = findBridgeAt(player.x, player.z);
    const curBridge = findBridgeAt(nx, nz);
    const rcX = riverCenterX(nz);
    const waterHalf = 11.2;
    if (!curBridge && Math.abs(nx - rcX) < waterHalf) {
      if (prevBridge) {
        nz = Math.max(prevBridge.z - 2.3, Math.min(prevBridge.z + 2.3, nz));
      } else {
        nx = nx < rcX ? rcX - waterHalf : rcX + waterHalf;
        player.speed *= -0.2;
      }
    }

    // Auto-start climbing if walking forward onto crash mat / holds
    if (!reducedMotion && nx >= 80.7 && nx <= 84.4 && nz >= 80.4 && nz <= 87.6 && Math.sin(player.angle) * player.speed > 0.25) {
      startAdventureRide('climbing');
      return;
    }
    if (nx >= 83.25 && nx <= 95.4 && nz >= 73.8 && nz <= 94.2) {
      if (player.x < 83.25) nx = 83.24;
      else if (player.z < 73.8) nz = 73.78;
      else if (player.z > 94.2) nz = 94.22;
      else nx = 83.24;
      player.speed *= -0.15;
    }

    nx = Math.max(-108, Math.min(108, nx));
    nz = Math.max(-108, Math.min(108, nz));

    player.x = nx;
    player.z = nz;

    const gY = terrainY(nx, nz);
    if (keys.jump && player.onGround) {
      player.vy = 8.4;
      player.onGround = false;
    }
    player.vy -= 22.0 * dt;
    player.y += player.vy * dt;
    if (player.y <= gY) {
      player.y = gY;
      player.vy = 0;
      player.onGround = true;
    }

    // Knockable safety cones
    for (let c = 0; c < cones.length; c++) {
      const cn = cones[c];
      const cdx = cn.x - player.x;
      const cdz = cn.z - player.z;
      const cdist = Math.hypot(cdx, cdz);
      if (cdist < 1.35 && cdist > 0.01) {
        const push = (1.35 - cdist) * 14 + Math.abs(player.speed) * 0.9;
        cn.vx += (cdx / cdist) * push;
        cn.vz += (cdz / cdist) * push;
        cn.tilt = Math.min(1.45, cn.tilt + 1.1);
      }
      cn.x += cn.vx * dt;
      cn.z += cn.vz * dt;
      cn.vx *= Math.pow(0.05, dt);
      cn.vz *= Math.pow(0.05, dt);
      cn.mesh.position.set(cn.x, terrainY(cn.x, cn.z) + 0.40, cn.z);
      cn.mesh.rotation.x = cn.tilt * 0.8;
    }

    // Treasure Chest Proximity Pickup
    for (let ti = 0; ti < treasureNodes.length; ti++) {
      const node = treasureNodes[ti];
      if (foundSet.has(node.data.id)) continue;
      const tY = terrainY(node.data.x, node.data.z);
      const td = Math.hypot(player.x - node.data.x, player.z - node.data.z);
      if (td < 3.1 && Math.abs(player.y - tY) < 3.0) {
        unlockChest(node);
      }
    }

    // Landmark discovery proximity
    for (let s = 0; s < OPEN_WORLD_SPOT_ORDER.length; s++) {
      const sid = OPEN_WORLD_SPOT_ORDER[s];
      if (autoSpotId && autoSpotId !== sid) continue;
      const sp = OPEN_WORLD_SPOTS[sid];
      if (Math.hypot(player.x - sp.x, player.z - sp.z) < 11.0) {
        if (selectedSpotId !== sid || !visitedSpots.has(sid)) {
          selectedSpotId = sid;
          visitedSpots.add(sid);
          onSpotChange(sid);
        }
        break;
      }
    }
  }

  function renderFrame() {
    if (!renderer || !scene || !camera) return;
    if (riverMat?.map) {
      riverMat.map.offset.y -= 0.018;
    }

    // Clouds drift
    clouds.forEach((c) => {
      c.mesh.position.x += c.speed * 0.025;
      if (c.mesh.position.x > 130) c.mesh.position.x = -130;
    });

    // Endless river tile offset (keeps camera behind-cutoff strictly inside active tile)
    if (endlessTileGroup && endlessTileGroup.visible) {
      const tileK = Math.max(0, Math.floor((player.z - 156) / 72));
      endlessTileGroup.position.z = tileK * 72 + 132;
    }

    // Foam animation
    const foamBaseZ = activeRide === 'rafting' ? player.z - 25.0 : -112.0;
    const foamSpanZ = activeRide === 'rafting' ? 140.0 : 224.0;
    for (let f = 0; f < foamMeshes.length; f++) {
      const rawF = f * (foamSpanZ / 9.0) + (reducedMotion ? 0 : simTime * 9.0);
      const relF = ((rawF - foamBaseZ) % foamSpanZ + foamSpanZ) % foamSpanZ;
      const fz = foamBaseZ + relF;
      const fx = riverCenterX(fz) + (f % 2 === 0 ? -4.2 : 4.6);
      foamMeshes[f].position.set(fx, -0.24, fz);
    }

    // Update Raft Position / Flip Crash
    if (activeRide === 'rafting') {
      raftRig.position.set(player.x, player.y, player.z);
      raftRig.rotation.y = player.angle;
      if (raftCrashed) {
        const flipT = reducedMotion ? 1.0 : Math.min(1.0, raftCrashTime / 0.65);
        raftRig.rotation.z = flipT * Math.PI * raftCrashSide;
        raftRig.position.y = Math.sin(flipT * Math.PI) * 0.85 - 0.18;
        splashMeshes.forEach((sp, si) => {
          sp.visible = true;
          const a = (si / splashMeshes.length) * Math.PI * 2;
          sp.position.set(raftCrashX + Math.cos(a) * (1.2 + raftCrashTime * 2), 0.25 + Math.sin(Math.min(1, raftCrashTime) * Math.PI) * 1.4, raftCrashZ + Math.sin(a) * 1.2);
          sp.scale.setScalar(Math.max(0.1, 1.4 - raftCrashTime * 0.9));
        });
      } else {
        raftRig.rotation.z = 0;
        splashMeshes.forEach((sp) => (sp.visible = false));
      }
      // Show active raft coins & obstacles from pool
      let ci = 0;
      for (let i = 0; i < raftCoins.length && ci < raftCoinPool.length; i++) {
        const c = raftCoins[i];
        if (!c.collected && c.z > player.z - 16 && c.z < player.z + 110) {
          raftCoinPool[ci].visible = true;
          raftCoinPool[ci].position.set(c.x, 0.2, c.z);
          raftCoinPool[ci].rotation.y = simTime * 2.5 + i;
          ci++;
        }
      }
      for (; ci < raftCoinPool.length; ci++) raftCoinPool[ci].visible = false;

      let oi = 0;
      for (let i = 0; i < raftObstacles.length && oi < raftObsPool.length; i++) {
        const ob = raftObstacles[i];
        if (ob.z > player.z - 16 && ob.z < player.z + 110) {
          const item = raftObsPool[oi];
          item.grp.visible = true;
          item.grp.position.set(ob.x, -0.25, ob.z);
          item.sMesh.visible = ob.kind === 'stone';
          item.logMesh.visible = ob.kind === 'wood';
          oi++;
        }
      }
      for (; oi < raftObsPool.length; oi++) raftObsPool[oi].grp.visible = false;
    } else {
      raftRig.position.set(23.5, reducedMotion ? -0.1 : Math.sin(simTime * 2.5) * 0.08 - 0.1, -36.0);
      raftRig.rotation.set(0, 0, 0);
      raftCoinPool.forEach((m) => (m.visible = false));
      raftObsPool.forEach((o) => (o.grp.visible = false));
      splashMeshes.forEach((sp) => (sp.visible = false));
    }

    // Zipline Trolley
    const zipT = activeRide === 'zipline'
      ? Math.max(0, 1.0 - rideTime * 0.22)
      : Math.sin(simTime * 0.7) * 0.5 + 0.5;
    zipTrolleyRig.position.set(21.0 + zipT * 36.0, 6.1 + zipT * 1.4, -50.0);

    // Bungee Cord
    let bungeePitch = 0;
    if (activeRide === 'bungee' && rideTime >= 0.55) {
      bungeePitch = rideTime < 1.15 ? ((rideTime - 0.55) / 0.6) * Math.PI : Math.PI;
    }
    const cordEnd = activeRide === 'bungee' && rideTime >= 0.55
      ? new THREE.Vector3(player.x, player.y + (rideTime >= 1.15 ? 1.85 : 0.65), player.z)
      : new THREE.Vector3(70.5, 3.4, -96.0);
    bungeeCordGeo.setFromPoints([new THREE.Vector3(70.5, 11.4, -96.0), cordEnd]);

    // V-shaped Belay Safety Lines
    const anchorVec = new THREE.Vector3(83.50, 12.65, 84.0);
    const belayHandVec = new THREE.Vector3(78.95, 1.48, 84.0);
    const climbTieVec = activeRide === 'climbing'
      ? new THREE.Vector3(player.x + 0.24, player.y + 0.92, player.z)
      : new THREE.Vector3(82.6, 1.30, 84.0);
    ropeGeoLeft.setFromPoints([climbTieVec, anchorVec]);
    ropeGeoRight.setFromPoints([belayHandVec, anchorVec]);

    // Portal Rings, Treasures, Ambient Glider
    portalRings.forEach((p, idx) => {
      p.ring.rotation.y = simTime * 1.4 + idx;
      p.ring.position.y = p.baseY + Math.sin(simTime * 2.2 + idx) * 0.18;
    });
    treasureNodes.forEach((tn, idx) => {
      if (!foundSet.has(tn.data.id)) {
        tn.gem.rotation.y = simTime * 2.4 + idx;
        tn.gem.position.y = 1.45 + Math.sin(simTime * 3.0 + idx) * 0.14;
        tn.aura.scale.setScalar(1.0 + Math.sin(simTime * 3.5 + idx) * 0.14);
      }
    });
    if (activeRide === 'paragliding') {
      ambientGliderRig.visible = false;
      heroGliderMesh.visible = true;
      heroGliderMesh.position.set(player.x, player.y, player.z);
      heroGliderMesh.rotation.set(0, player.angle, glideBankRoll);
      glideRingMeshes.forEach((rm, idx) => {
        if (rm.visible) rm.rotation.y = simTime * 1.6 + idx;
      });
    } else {
      heroGliderMesh.visible = false;
      ambientGliderRig.visible = true;
      const gAng = simTime * 0.36;
      ambientGliderRig.position.set(-52.0 + Math.cos(gAng) * 17.0, 20.5 + Math.sin(simTime * 0.85), -78.0 + Math.sin(gAng) * 17.0);
      ambientGliderRig.rotation.set(0, Math.atan2(-Math.sin(gAng), Math.cos(gAng)), 0.16);
    }

    // Belayer & Squadmates Poses
    applyPose(belayerRig, activeRide === 'climbing'
      ? { armL: -1.85, armR: -1.55 + Math.sin(rideTime * 4.5) * 0.22, legL: 0, legR: 0, spread: 0.12 }
      : { armL: -1.75, armR: -1.65, legL: 0, legR: 0, spread: 0.10 });

    squadRigs.forEach(({ rig, sm }) => {
      const bob = Math.abs(Math.sin(simTime * 2.8 + sm.phase)) * 0.20;
      rig.root.position.set(sm.x, 0.12 + bob, sm.z);
      rig.root.rotation.y = Math.atan2(player.x - sm.x, player.z - sm.z);
      applyPose(rig, activeRide === 'tapovan'
        ? { armL: 0.1, armR: -2.3 + Math.sin(rideTime * 5.5 + sm.phase) * 0.35, legL: 0, legR: 0, spread: 0.1 }
        : Math.sin(simTime * 2.4 + sm.phase) * 0.28);
    });

    // Player Explorer Pose & Helmet/Harness
    let charX = player.x;
    let charY = player.y;
    let charZ = player.z;
    let pose = 0;
    heroHelmetMesh.visible = activeRide === 'climbing';
    heroHarnessMesh.visible = activeRide === 'climbing';
    heroDiyaMesh.visible = activeRide === 'aarti';

    if (activeRide === 'rafting') {
      if (raftCrashed) {
        const tFly = Math.min(1.0, raftCrashTime / 0.65);
        charX = player.x + raftCrashSide * (1.85 * tFly + 0.35 * Math.min(1.0, raftCrashTime));
        charZ = player.z + 0.75 * tFly;
        charY = tFly < 1.0 ? 0.24 + Math.sin(tFly * Math.PI) * 2.25 - tFly * tFly * 1.1 : -0.82;
        pose = { armL: -2.4, armR: -2.4, legL: 0.45, legR: -0.45, spread: 1.05, pitch: tFly * Math.PI * 1.15 };
      } else {
        const pad = Math.sin(rideTime * 5.0) * 0.65;
        pose = { armL: -0.95 + pad, armR: -0.95 + pad, legL: -1.25, legR: -1.25, spread: 0.18 };
      }
    } else if (activeRide === 'bungee') {
      pose = { armL: -0.35, armR: -0.35, legL: 0.08, legR: -0.08, spread: 0.78, pitch: bungeePitch };
    } else if (activeRide === 'zipline') {
      pose = { armL: -2.65, armR: -2.65, legL: 0.35, legR: 0.55, spread: 0.12 };
    } else if (activeRide === 'aarti') {
      const sway = Math.sin(rideTime * 2.4) * 0.25;
      pose = { armL: 0.08, armR: -1.25 + sway, legL: 0, legR: 0, spread: 0.05 };
    } else if (activeRide === 'park') {
      const pStep = Math.sin(rideTime * 4.5) * 0.45;
      pose = { armL: pStep * 0.4, armR: -pStep * 0.4, legL: -pStep, legR: pStep, spread: 0.68 };
    } else if (activeRide === 'tapovan') {
      pose = { armL: 0.08, armR: -2.3 + Math.sin(rideTime * 6.0) * 0.35, legL: 0, legR: 0, spread: 0.1 };
    } else if (activeRide === 'paragliding') {
      if (rideTime < 1.15) {
        const gSwing = Math.sin(player.walkPhase) * 0.75;
        pose = { armL: -2.25, armR: -2.25, legL: -gSwing, legR: gSwing, spread: 0.25 };
      } else {
        pose = { armL: -2.35, armR: -2.35, legL: -0.95, legR: -0.82, spread: 0.28 };
      }
    } else if (activeRide === 'climbing') {
      if (reducedMotion) {
        pose = { armL: -2.42, armR: -1.45, legL: -0.25, legR: -1.05, spread: 0.28, pitch: 0.15 };
      } else if (climbPhase === 'up') {
        const cWave = Math.sin(climbStepCycle);
        pose = {
          armL: -1.94 + cWave * 0.68,
          armR: -1.94 - cWave * 0.68,
          legL: -0.66 - cWave * 0.50,
          legR: -0.66 + cWave * 0.50,
          spread: 0.28,
          pitch: 0.15,
        };
      } else if (climbPhase === 'topout') {
        pose = { armL: -2.65, armR: -2.65, legL: -0.1, legR: -0.1, spread: 0.36, pitch: 0 };
      } else {
        pose = { armL: -1.38, armR: -1.38, legL: -0.82, legR: -0.74, spread: 0.26, pitch: -0.18 };
      }
    } else {
      const sr = Math.min(1, Math.abs(player.speed) / 9.5);
      const swing = Math.sin(player.walkPhase) * 0.72 * sr;
      charY += Math.abs(Math.cos(player.walkPhase)) * 0.08 * sr;
      pose = swing;
    }

    heroRig.root.position.set(charX, charY, charZ);
    heroRig.root.rotation.y = player.angle;
    applyPose(heroRig, pose);

    // Camera Follow
    const viewYaw = player.angle + camOrbitYaw;
    const camDist = camMode === 'high' ? 24.0 : 14.8;
    const camH = camMode === 'high' ? 16.0 : 8.4;
    if (activeRide === 'rafting') {
      const rAng = Math.atan2(riverCenterX(player.z + 10) - riverCenterX(player.z - 6), 16.0);
      camera.position.set(riverCenterX(player.z) - Math.sin(rAng) * 16.8, 9.6, player.z - Math.cos(rAng) * 16.8);
      camera.lookAt(riverCenterX(player.z + 9), 1.1, player.z + 6.5);
    } else if (activeRide === 'bungee') {
      camera.position.set(54.0, 12.8, -75.0);
      camera.lookAt(72.8, 6.8, -96.0);
    } else if (activeRide === 'tapovan') {
      camera.position.set(-23.0, 7.6, 26.5);
      camera.lookAt(-34.0, 1.8, 14.0);
    } else if (activeRide === 'paragliding') {
      camera.position.set(player.x - Math.sin(0.68) * 15, player.y + 6.4, player.z - Math.cos(0.68) * 15);
      camera.lookAt(player.x + Math.sin(0.68) * 12, Math.max(0.5, player.y - 1.2), player.z + Math.cos(0.68) * 12);
    } else if (activeRide === 'climbing') {
      camera.position.set(69.6, Math.max(5.8, player.y * 0.72 + 4.4), 94.8);
      camera.lookAt(83.5, Math.max(3.6, player.y * 0.85 + 1.5), 83.8);
    } else {
      camera.position.set(
        player.x - Math.sin(viewYaw) * camDist,
        player.y + camH,
        player.z - Math.cos(viewYaw) * camDist
      );
      camera.lookAt(player.x + Math.sin(viewYaw) * 3.0, player.y + 1.8, player.z + Math.cos(viewYaw) * 3.0);
    }

    renderer.render(scene, camera);
    drawOverlayHud();
  }

  function boxesOverlap(a, b) {
    return !(a.x + a.w + 4 <= b.x || b.x + b.w + 4 <= a.x || a.y + a.h + 4 <= b.y || b.y + b.h + 4 <= a.y);
  }

  function drawOverlayHud() {
    if (!hudCanvas || !hudCtx || !camera) return;
    const w = Math.max(260, container.clientWidth || 640);
    const h = Math.max(220, container.clientHeight || 400);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (hudCanvas.width !== Math.round(w * dpr) || hudCanvas.height !== Math.round(h * dpr)) {
      hudCanvas.width = Math.round(w * dpr);
      hudCanvas.height = Math.round(h * dpr);
    }
    hudCtx.save();
    hudCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hudCtx.clearRect(0, 0, w, h);

    const mapSize = w >= 600 ? 168 : 114;
    const miniScale = mapSize / 114;
    const mx = w - mapSize - 10;
    const my = 10;

    // Reserve fixed areas
    const placedBoxes = [
      { x: mx - 4, y: my - 4, w: mapSize + 8, h: mapSize + 8 },
      { x: 6, y: 6, w: 280, h: 36 },
      { x: 6, y: h - 105, w: 110, h: 100 },
      { x: w - 130, y: h - 56, w: 124, h: 52 },
    ];

    // Projected 3D Labels
    hudCtx.font = '700 11px "Space Grotesk", system-ui, sans-serif';
    hudCtx.textAlign = 'center';
    hudCtx.textBaseline = 'middle';
    const projV = new THREE.Vector3();
    const projected = [];

    OPEN_WORLD_SPOT_ORDER.forEach((id) => {
      const sp = OPEN_WORLD_SPOTS[id];
      const wy = id === 'bungee' ? 11.2 : id === 'paragliding' ? 17.5 : id === 'climbing' ? 13.6 : id === 'zipline' ? 8.8 : id === 'tapovan' ? 5.6 : 3.8;
      projV.set(sp.x, wy, sp.z).project(camera);
      if (projV.z > 0 && projV.z < 1) {
        projected.push({
          id,
          label: sp.label,
          isSpot: true,
          x: (projV.x * 0.5 + 0.5) * w,
          y: (-projV.y * 0.5 + 0.5) * h,
          depth: projV.z,
        });
      }
    });
    SURROUNDING_WORLD_LABELS.forEach((sl) => {
      projV.set(sl.x, sl.y, sl.z).project(camera);
      if (projV.z > 0 && projV.z < 1) {
        projected.push({
          id: null,
          label: sl.label,
          isSpot: false,
          x: (projV.x * 0.5 + 0.5) * w,
          y: (-projV.y * 0.5 + 0.5) * h,
          depth: projV.z,
        });
      }
    });
    projected.sort((a, b) => a.depth - b.depth);

    const offsets = [0, -24, 24];
    for (let k = 0; k < projected.length; k++) {
      const item = projected[k];
      if (item.x < -30 || item.x > w + 30 || item.y < -20 || item.y > h + 20) continue;
      const tw = hudCtx.measureText(item.label).width + 14;
      let chosen = null;
      for (let oi = 0; oi < offsets.length; oi++) {
        const rx = Math.max(8, Math.min(w - tw - 8, item.x - tw * 0.5));
        const ry = Math.max(8, Math.min(h - 28, item.y - 11 + offsets[oi]));
        const cand = { x: rx, y: ry, w: tw, h: 22 };
        if (!placedBoxes.some((b) => boxesOverlap(cand, b))) {
          chosen = cand;
          break;
        }
      }
      if (!chosen) continue;
      placedBoxes.push(chosen);
      hudCtx.fillStyle = item.isSpot
        ? selectedSpotId === item.id ? '#FF5E2B' : 'rgba(5, 8, 12, 0.85)'
        : 'rgba(12, 32, 38, 0.72)';
      hudCtx.beginPath();
      if (hudCtx.roundRect) hudCtx.roundRect(chosen.x, chosen.y, chosen.w, chosen.h, 8);
      else hudCtx.rect(chosen.x, chosen.y, chosen.w, chosen.h);
      hudCtx.fill();
      hudCtx.fillStyle = '#FAFAFA';
      hudCtx.fillText(item.label, chosen.x + chosen.w * 0.5, chosen.y + 11);
    }

    // Mini-Map Background
    hudCtx.fillStyle = 'rgba(7, 14, 18, 0.90)';
    hudCtx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
    hudCtx.lineWidth = 1.5;
    hudCtx.beginPath();
    if (hudCtx.roundRect) hudCtx.roundRect(mx, my, mapSize, mapSize, 12);
    else hudCtx.rect(mx, my, mapSize, mapSize);
    hudCtx.fill();
    hudCtx.stroke();

    function mPt(wx, wz) {
      return [
        mx + 5 * miniScale + ((wx + 120) / 240) * (mapSize - 10 * miniScale),
        my + 5 * miniScale + ((wz + 120) / 240) * (mapSize - 10 * miniScale),
      ];
    }

    // Winding Ganga + NH-7 + 4 Bridges
    hudCtx.strokeStyle = '#0D9488';
    hudCtx.lineWidth = Math.max(4, 4.5 * miniScale);
    hudCtx.beginPath();
    for (let mz = -112; mz <= 112; mz += 16) {
      const pt = mPt(riverCenterX(mz), mz);
      if (mz === -112) hudCtx.moveTo(pt[0], pt[1]);
      else hudCtx.lineTo(pt[0], pt[1]);
    }
    hudCtx.stroke();

    hudCtx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
    hudCtx.lineWidth = Math.max(1.5, 1.8 * miniScale);
    hudCtx.beginPath();
    for (let rz = -112; rz <= 112; rz += 16) {
      const rp = mPt(riverCenterX(rz) - 34.0, rz);
      if (rz === -112) hudCtx.moveTo(rp[0], rp[1]);
      else hudCtx.lineTo(rp[0], rp[1]);
    }
    hudCtx.stroke();

    hudCtx.strokeStyle = '#FCD34D';
    hudCtx.lineWidth = Math.max(1.5, 1.8 * miniScale);
    WORLD_BRIDGES.forEach((b) => {
      const b0 = mPt(b.x0, b.z);
      const b1 = mPt(b.x1, b.z);
      hudCtx.beginPath();
      hudCtx.moveTo(b0[0], b0[1]);
      hudCtx.lineTo(b1[0], b1[1]);
      hudCtx.stroke();
    });

    // Landmark pins
    OPEN_WORLD_SPOT_ORDER.forEach((id) => {
      const sp = OPEN_WORLD_SPOTS[id];
      const mp = mPt(sp.x, sp.z);
      hudCtx.fillStyle = selectedSpotId === id ? '#D2FF3A' : sp.color;
      hudCtx.beginPath();
      hudCtx.arc(mp[0], mp[1], selectedSpotId === id ? 4 : 2.8, 0, Math.PI * 2);
      hudCtx.fill();
    });

    // Optional Golden Treasure Diamonds on Mini-Map
    if (showTreasurePins) {
      TREASURE_CHESTS.forEach((tc) => {
        if (foundSet.has(tc.id)) return;
        const tp = mPt(tc.x, tc.z);
        hudCtx.fillStyle = '#FACC15';
        hudCtx.beginPath();
        hudCtx.moveTo(tp[0], tp[1] - 4);
        hudCtx.lineTo(tp[0] + 3.5, tp[1]);
        hudCtx.lineTo(tp[0], tp[1] + 4);
        hudCtx.lineTo(tp[0] - 3.5, tp[1]);
        hudCtx.closePath();
        hudCtx.fill();
      });
    }

    // Mini-map concise labels
    const miniLabels = [
      { text: 'Kunjapuri', x: mx + 24 * miniScale, y: my + 9 * miniScale, spotId: 'paragliding' },
      { text: 'Shivpuri', x: mx + 36 * miniScale, y: my + 24 * miniScale, spotId: 'park' },
      { text: 'Devprayag', x: mx + 86 * miniScale, y: my + 20 * miniScale, spotId: 'bungee' },
      { text: 'Zip', x: mx + 92 * miniScale, y: my + 36 * miniScale, spotId: 'zipline' },
      { text: 'Tapovan', x: mx + 24 * miniScale, y: my + 60 * miniScale, spotId: 'tapovan' },
      { text: 'Triveni', x: mx + 22 * miniScale, y: my + 92 * miniScale, spotId: 'aarti' },
      { text: 'Climb', x: mx + 96 * miniScale, y: my + 100 * miniScale, spotId: 'climbing' },
    ];
    hudCtx.font = `700 ${Math.round(8 * (w >= 600 ? 1.15 : 0.95))}px "JetBrains Mono", monospace`;
    hudCtx.textAlign = 'center';
    miniLabels.forEach((lbl) => {
      hudCtx.fillStyle = 'rgba(5, 8, 12, 0.72)';
      const lw = hudCtx.measureText(lbl.text).width + 6;
      hudCtx.fillRect(lbl.x - lw * 0.5, lbl.y - 6, lw, 11);
      hudCtx.fillStyle = selectedSpotId === lbl.spotId ? '#D2FF3A' : 'rgba(241, 245, 249, 0.92)';
      hudCtx.fillText(lbl.text, lbl.x, lbl.y);
    });

    // Player cone
    const pMini = mPt(player.x, player.z);
    hudCtx.save();
    hudCtx.translate(pMini[0], pMini[1]);
    hudCtx.rotate(-player.angle + Math.PI);
    hudCtx.fillStyle = '#FF5E2B';
    hudCtx.beginPath();
    hudCtx.moveTo(0, -5);
    hudCtx.lineTo(3.6, 4);
    hudCtx.lineTo(-3.6, 4);
    hudCtx.closePath();
    hudCtx.fill();
    hudCtx.restore();

    hudCtx.restore();
  }

  function emitTelemetrySnapshot(force = false) {
    const nearChest = getNearestTreasureInfo();
    const nearPortal = getNearbyPortal();
    const snap = {
      selectedSpotId,
      visitedSpotIds: Array.from(visitedSpots),
      activeRide,
      rideStatusText,
      climbHeightM: activeRide === 'climbing' ? Number(player.y.toFixed(1)) : 0,
      climbPhase,
      raftCrashed,
      raftCrashKind,
      raftScore,
      raftBestScore,
      raftDistM,
      raftLevel,
      foundIds: Array.from(foundSet),
      nearestTreasure: nearChest,
      nearbyPortal: nearPortal,
      camMode,
      showTreasurePins,
    };
    const key = `${snap.selectedSpotId}:${snap.activeRide}:${snap.raftCrashed}:${snap.climbPhase}:${snap.climbHeightM}:${snap.raftDistM}:${snap.raftScore}:${snap.raftLevel}:${snap.foundIds.length}:${snap.nearestTreasure?.id || ''}:${snap.nearestTreasure?.distance || 0}:${snap.nearestTreasure?.bearingDeg || 0}:${snap.nearbyPortal?.gameId || ''}:${snap.visitedSpotIds.length}:${snap.camMode}:${snap.showTreasurePins}:${snap.rideStatusText}`;
    if (force || key !== lastSnapshot) {
      lastSnapshot = key;
      onTelemetry(snap);
    }
  }

  // Event listeners
  function handleKeyDown(e) {
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') { keys.up = true; e.preventDefault(); }
    else if (k === 's' || e.key === 'ArrowDown') { keys.down = true; e.preventDefault(); }
    else if (k === 'a' || e.key === 'ArrowLeft') { keys.left = true; e.preventDefault(); }
    else if (k === 'd' || e.key === 'ArrowRight') { keys.right = true; e.preventDefault(); }
    else if (e.key === ' ' || e.code === 'Space') { keys.jump = true; e.preventDefault(); }
    else if (k === 'c') {
      camMode = camMode === 'chase' ? 'high' : 'chase';
      emitTelemetrySnapshot(true);
    } else if (k === 'e') {
      const nt = getNearestTreasureInfo();
      if (nt && nt.distance <= 5.8) {
        const node = treasureNodes.find((n) => n.data.id === nt.id);
        if (node) unlockChest(node);
      } else {
        const portal = getNearbyPortal();
        if (portal) onLaunchMiniGame(portal.gameId, portal.spotId);
      }
    }
  }

  function handleKeyUp(e) {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') keys.up = false;
    else if (k === 's' || e.key === 'ArrowDown') keys.down = false;
    else if (k === 'a' || e.key === 'ArrowLeft') keys.left = false;
    else if (k === 'd' || e.key === 'ArrowRight') keys.right = false;
    else if (e.key === ' ' || e.code === 'Space') keys.jump = false;
  }

  let dragActive = false;
  let dragLastX = 0;
  let dragMoved = 0;
  function onPointerDown(e) {
    dragActive = true;
    dragLastX = e.clientX;
    dragMoved = 0;
  }
  function onPointerMove(e) {
    if (!dragActive) return;
    const dx = e.clientX - dragLastX;
    dragLastX = e.clientX;
    dragMoved += Math.abs(dx);
    camOrbitYaw -= dx * 0.006;
  }
  function onPointerUp(e) {
    if (!dragActive) return;
    dragActive = false;
    if (dragMoved < 6) {
      // Check click on top-right Mini-Map
      const rect = container.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      const w = rect.width;
      const mapSize = w >= 600 ? 168 : 114;
      const miniScale = mapSize / 114;
      const mx = w - mapSize - 10;
      const my = 10;
      if (lx >= mx && lx <= mx + mapSize && ly >= my && ly <= my + mapSize) {
        const wx = ((lx - mx - 5 * miniScale) / (mapSize - 10 * miniScale)) * 240 - 120;
        const wz = ((ly - my - 5 * miniScale) / (mapSize - 10 * miniScale)) * 240 - 120;
        let bestId = 'tapovan';
        let bestD = 9999;
        OPEN_WORLD_SPOT_ORDER.forEach((id) => {
          const sp = OPEN_WORLD_SPOTS[id];
          const d = Math.hypot(wx - sp.x, wz - sp.z);
          if (d < bestD) { bestD = d; bestId = id; }
        });
        jumpToSpot(bestId);
      }
    }
  }

  function onResize() {
    if (!renderer || !camera || !container) return;
    const nw = Math.max(320, container.clientWidth);
    const nh = Math.max(240, container.clientHeight);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  }

  initScene();

  let lastTs = performance.now();
  function tick(now) {
    if (disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    simTime += dt;
    stepPhysics(dt);
    if (particles) particles.update(dt);
    renderFrame();
    hudEmitAccum += dt;
    if (hudEmitAccum >= 0.14) {
      hudEmitAccum = 0;
      emitTelemetrySnapshot(false);
    }
    animId = requestAnimationFrame(tick);
  }
  animId = requestAnimationFrame(tick);

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('resize', onResize);
  if (renderer?.domElement) {
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
  }

  emitTelemetrySnapshot(true);

  return {
    jumpToSpot,
    toggleAdventure: () => {
      if (activeRide === 'rafting' && raftCrashed) {
        startAdventureRide('rafting');
      } else if (activeRide) {
        stepOffRide('');
      } else {
        startAdventureRide(selectedSpotId);
      }
    },
    startAdventureRide,
    stepOffRide,
    resetCones: () => {
      cones.forEach((cn, i) => {
        cn.x = conePositions[i][0];
        cn.z = conePositions[i][1];
        cn.vx = 0;
        cn.vz = 0;
        cn.tilt = 0;
        cn.mesh.position.set(cn.x, terrainY(cn.x, cn.z) + 0.4, cn.z);
        cn.mesh.rotation.set(0, 0, 0);
      });
    },
    setDriveInput: (dir, pressed) => {
      if (dir === 'up') keys.up = pressed;
      else if (dir === 'down') keys.down = pressed;
      else if (dir === 'left') keys.left = pressed;
      else if (dir === 'right') keys.right = pressed;
      else if (dir === 'jump') keys.jump = pressed;
    },
    setJoystickInput: (x, y, active) => {
      joyInput.x = x;
      joyInput.y = y;
      joyInput.active = active;
    },
    openNearbyChest: () => {
      const nt = getNearestTreasureInfo();
      if (nt && nt.distance <= 6.0) {
        const node = treasureNodes.find((n) => n.data.id === nt.id);
        if (node) return unlockChest(node);
      }
      return false;
    },
    toggleCameraMode: () => {
      camMode = camMode === 'chase' ? 'high' : 'chase';
      emitTelemetrySnapshot(true);
      return camMode;
    },
    toggleTreasurePins: () => {
      showTreasurePins = !showTreasurePins;
      emitTelemetrySnapshot(true);
      return showTreasurePins;
    },
    dispose: () => {
      disposed = true;
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      if (renderer?.domElement) {
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      }
      if (particles) particles.clear();
      if (scene) disposeSceneResources(scene, renderer);
      if (container) container.innerHTML = '';
    },
  };
}
