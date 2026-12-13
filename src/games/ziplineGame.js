import * as THREE from 'three';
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

// Zipline Adventure 3D Game (MANDATORY)
// Player is attached via pulley harness to a high-tension canyon steel cable stretching
// from a cliffside launch tower down over a deep pine valley to the finish deck.
// Forward travel is automatic; Left/Right (A/D) swings the harness to dodge branches,
// rocks, and suspended barriers while grabbing coins & checkpoints. Spacebar = Turbo Tuck Boost.

export function createZiplineController(container, callbacks = {}) {
  const CABLE_LENGTH = 440;
  const START_Y = 38;
  const END_Y = 8;

  let scene, camera, renderer, particles;
  let animId = null;
  let countdownTimer = null;
  let disposed = false;
  let state = 'start';
  let cameraMode = 'chase';

  const input = { left: false, right: false, boost: false };

  let trolleyGroup, riderPivot, characterBody, horizonMesh, gorgeRiverMat;
  let progressT = 0; // 0 to 1 along cable
  let swingX = 0; // lateral harness swing (-3.6 to +3.6)
  let swingVel = 0;
  let speed = 28;
  let score = 0;
  let stability = 100;
  let coins = 0;
  let checkpoints = 0;
  let timer = 0;
  let boostCooldown = 0;
  let boostActive = 0;
  let invulnTimer = 0;
  let shakeTimer = 0;
  let combo = 1;
  let comboTimer = 0;
  let hudTickAccum = 0;

  const obstacles = [];
  const coinObjects = [];
  const checkpointGates = [];
  const windStreaks = [];

  function getCablePoint(t) {
    // Subtle natural catenary sag in the steel cable
    const z = -t * CABLE_LENGTH;
    const linearY = START_Y + (END_Y - START_Y) * t;
    const sag = Math.sin(t * Math.PI) * 3.8;
    const x = Math.sin(t * Math.PI * 1.5) * 4.2;
    return new THREE.Vector3(x, linearY - sag, z);
  }

  function buildZiplineRider() {
    const trolley = new THREE.Group();

    // Steel Pulley Trolley clamped onto cable
    const pulleyBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.36, 0.72),
      new THREE.MeshStandardMaterial({ color: '#F59E0B', metalness: 0.65, roughness: 0.25 })
    );
    trolley.add(pulleyBox);

    // Swinging harness pivot below trolley
    riderPivot = new THREE.Group();
    riderPivot.position.y = -0.2;
    trolley.add(riderPivot);

    // Suspension carabiner strap
    const strap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8),
      new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.4 })
    );
    strap.position.y = -0.65;
    riderPivot.add(strap);

    // 3D Character hanging from harness
    characterBody = new THREE.Group();
    characterBody.position.y = -1.45;

    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.68, 0.36),
      new THREE.MeshStandardMaterial({ color: '#4ADE80', roughness: 0.45 })
    );
    characterBody.add(torso);

    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#FF6B2C', roughness: 0.3 })
    );
    helmet.position.y = 0.54;
    characterBody.add(helmet);

    // Arms reaching up toward harness strap
    [-0.3, 0.3].forEach((ax) => {
      const arm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 0.65, 8),
        new THREE.MeshStandardMaterial({ color: '#22D3EE' })
      );
      arm.position.set(ax * 0.75, 0.42, 0);
      arm.rotation.z = ax * 0.65;
      characterBody.add(arm);
    });

    // Legs
    [-0.14, 0.14].forEach((lx) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.08, 0.72, 8),
        new THREE.MeshStandardMaterial({ color: '#1E293B' })
      );
      leg.position.set(lx, -0.65, 0.12);
      leg.rotation.x = 0.35;
      characterBody.add(leg);
    });

    riderPivot.add(characterBody);
    return trolley;
  }

  function buildEnvironment() {
    horizonMesh = createRealisticHorizonBackdrop(scene, './images/adventures/zipline.jpg', {
      topColor: '#071E26',
      midColor: '#164E63',
      bottomColor: '#A5F3FC',
      sunColor: '#FFF5D6',
      sunPosition: new THREE.Vector3(55, 95, -220),
      horizonRadius: 225,
      horizonHeight: 135,
      horizonY: 22,
      photoOpacity: 0.8,
    });

    scene.add(new THREE.HemisphereLight('#D1FAE5', '#062019', 1.0));
    const sun = new THREE.DirectionalLight('#FFF3D1', 1.55);
    sun.position.set(35, 70, 20);
    sun.castShadow = true;
    scene.add(sun);

    // Textured Valley floor & forested cliffs below
    const valleyGeo = new THREE.PlaneGeometry(240, CABLE_LENGTH + 180, 48, 68);
    valleyGeo.rotateX(-Math.PI / 2);
    const pos = valleyGeo.attributes.position;
    const cols = [];
    const cGorge = new THREE.Color('#0E3B33');
    const cSlope = new THREE.Color('#166534');
    const cCliff = new THREE.Color('#475569');

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - CABLE_LENGTH / 2;
      pos.setZ(i, z);
      const dist = Math.abs(x);
      let y = -12 + Math.pow(Math.max(0, dist - 14) * 0.4, 1.35);
      y += Math.sin(x * 0.15) * Math.cos(z * 0.1) * 2.2;
      pos.setY(i, y);

      const c = y > 18 ? cCliff : y > -2 ? cSlope : cGorge;
      cols.push(c.r, c.g, c.b);
    }
    valleyGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    valleyGeo.computeVertexNormals();
    const slopeTex = createSurfaceTexture('#FFFFFF', '#94A3B8', 12, 16);
    scene.add(
      new THREE.Mesh(
        valleyGeo,
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          map: slopeTex,
          bumpMap: slopeTex,
          bumpScale: 0.25,
          roughness: 0.9,
        })
      )
    );

    // Flowing turquoise gorge river far below the zipline
    gorgeRiverMat = createAnimatedWaterMaterial('#0D9488', '#064E4A', 2, 40);
    const gorgeRiver = new THREE.Mesh(new THREE.PlaneGeometry(16, CABLE_LENGTH + 160), gorgeRiverMat);
    gorgeRiver.rotation.x = -Math.PI / 2;
    gorgeRiver.position.set(0, -11.4, -CABLE_LENGTH / 2);
    scene.add(gorgeRiver);

    // Tall green pine trees across both slopes & valley floor
    for (let z = 10; z > -CABLE_LENGTH - 30; z -= 14) {
      [-1, 1].forEach((side) => {
        const tx = side * (11 + (Math.abs(z * 2) % 18));
        const ty = -6 + Math.abs(tx - 11) * 0.35;
        const tree = createPineTree(1.6 + (Math.abs(z) % 3) * 0.45, '#15803D');
        tree.position.set(tx, ty, z);
        scene.add(tree);
      });
    }

    // Continuous Steel Zipline Cable Mesh
    const cablePoints = [];
    for (let i = 0; i <= 80; i++) {
      cablePoints.push(getCablePoint(i / 80));
    }
    const cableCurve = new THREE.CatmullRomCurve3(cablePoints);
    const cableGeo = new THREE.TubeGeometry(cableCurve, 96, 0.08, 8, false);
    const cableMat = new THREE.MeshStandardMaterial({
      color: '#CBD5E1',
      metalness: 0.85,
      roughness: 0.2,
    });
    scene.add(new THREE.Mesh(cableGeo, cableMat));

    // Launch Platform (High Cliff Deck)
    const startPt = getCablePoint(0);
    const launchDeck = new THREE.Mesh(
      new THREE.BoxGeometry(8, 1.2, 8),
      new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.85 })
    );
    launchDeck.position.set(startPt.x, startPt.y - 3.6, startPt.z + 1.5);
    scene.add(launchDeck);

    // Final Landing Platform Deck
    const endPt = getCablePoint(1);
    const landingGroup = new THREE.Group();
    landingGroup.position.set(endPt.x, endPt.y - 2.6, endPt.z - 2);
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(10, 1.4, 11),
      new THREE.MeshStandardMaterial({ color: '#4ADE80', emissive: '#16A34A', emissiveIntensity: 0.35 })
    );
    landingGroup.add(deck);

    // Landing arch pillars
    [-4.2, 4.2].forEach((px) => {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.28, 6.5, 10),
        new THREE.MeshStandardMaterial({ color: '#FF6B2C', emissive: '#FF6B2C', emissiveIntensity: 0.3 })
      );
      post.position.set(px, 3.2, 0);
      landingGroup.add(post);
    });
    scene.add(landingGroup);

    // Clouds in background sky
    for (let i = 0; i < 14; i++) {
      const cloud = createCloudCluster(2.4 + (i % 3));
      cloud.position.set((i % 2 === 0 ? -1 : 1) * (24 + (i * 5) % 24), 38 + (i % 4) * 6, -i * 32);
      scene.add(cloud);
    }
  }

  function populateCourse() {
    obstacles.length = 0;
    coinObjects.length = 0;
    checkpointGates.length = 0;
    windStreaks.length = 0;

    const branchMat = new THREE.MeshStandardMaterial({ color: '#5C3A21', roughness: 0.85 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.8, flatShading: true });
    const barrierMat = new THREE.MeshStandardMaterial({
      color: '#EF4444',
      emissive: '#991B1B',
      emissiveIntensity: 0.35,
      roughness: 0.4,
    });
    const rockMat = new THREE.MeshStandardMaterial({ color: '#64748B', roughness: 0.85, flatShading: true });

    // Obstacles along cable: Left/Right branches, suspended barriers, rocky outcrops
    for (let i = 1; i <= 18; i++) {
      const t = 0.08 + (i / 20) * 0.86;
      const pt = getCablePoint(t);
      const laneOffset = i % 3 === 0 ? 0 : i % 2 === 0 ? 2.1 : -2.1;

      const obsGroup = new THREE.Group();
      if (i % 3 === 0) {
        // Suspended caution barrier frame on one side or center-low
        const side = i % 2 === 0 ? -1.4 : 1.4;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.3, 0.5), barrierMat);
        obsGroup.add(bar);
        obsGroup.position.set(pt.x + side, pt.y - 1.65, pt.z);
        obstacles.push({ x: pt.x + side, z: pt.z, y: pt.y - 1.65, radius: 1.55, hit: false });
      } else if (i % 2 === 0) {
        // Hanging tree branch with foliage
        const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 3.2, 8), branchMat);
        branch.rotation.z = Math.PI / 2;
        obsGroup.add(branch);
        const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), leafMat);
        leaves.position.x = laneOffset > 0 ? -0.9 : 0.9;
        obsGroup.add(leaves);
        obsGroup.position.set(pt.x + laneOffset, pt.y - 1.75, pt.z);
        obstacles.push({ x: pt.x + laneOffset, z: pt.z, y: pt.y - 1.75, radius: 1.5, hit: false });
      } else {
        // Cliff spire / boulder jutting up
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), rockMat);
        obsGroup.add(rock);
        obsGroup.position.set(pt.x + laneOffset, pt.y - 1.8, pt.z);
        obstacles.push({ x: pt.x + laneOffset, z: pt.z, y: pt.y - 1.8, radius: 1.5, hit: false });
      }
      scene.add(obsGroup);
    }

    // Floating Coins along dodge paths
    for (let i = 1; i <= 26; i++) {
      const t = 0.05 + (i / 28) * 0.9;
      const pt = getCablePoint(t);
      const offset = Math.sin(i * 1.35) * 2.5;
      const coin = createCoinMesh();
      coin.position.set(pt.x + offset, pt.y - 1.65, pt.z);
      scene.add(coin);
      coinObjects.push({ mesh: coin, collected: false });
    }

    // 6 Glowing Checkpoints along the zipline
    for (let i = 1; i <= 6; i++) {
      const t = i / 7;
      const pt = getCablePoint(t);
      const ring = createCheckpointRing(3.4, '#4ADE80');
      ring.position.set(pt.x, pt.y - 1.5, pt.z);
      scene.add(ring);
      checkpointGates.push({ mesh: ring, passed: false });
    }

    // Wind streaks for speed sensation
    const sGeo = new THREE.BoxGeometry(0.05, 0.05, 2.5);
    const sMat = new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.45 });
    for (let i = 0; i < 32; i++) {
      const s = new THREE.Mesh(sGeo, sMat);
      const pt = getCablePoint(Math.random() * 0.25);
      s.position.set(pt.x + (Math.random() - 0.5) * 18, pt.y + (Math.random() - 0.5) * 8, pt.z - Math.random() * 30);
      scene.add(s);
      windStreaks.push(s);
    }
  }

  function triggerTurboBoost() {
    if (state !== 'playing') return;
    if (boostCooldown <= 0) {
      boostActive = 1.6;
      boostCooldown = 4.0;
      gameAudio.playBoost();
      const riderPos = new THREE.Vector3();
      characterBody.getWorldPosition(riderPos);
      particles.spawnBurst(riderPos, '#4ADE80', 16, 8);
    }
  }

  function emitHud() {
    const progress = Math.min(100, Math.max(0, Math.round(progressT * 100)));
    callbacks.onHudUpdate?.({
      score: Math.round(score),
      health: Math.max(0, Math.round(stability)),
      maxHealth: 100,
      coins,
      totalCoins: coinObjects.length,
      checkpoints,
      totalCheckpoints: checkpointGates.length,
      progress,
      timer,
      speed: Math.round(speed * 2.7),
      combo,
      cameraMode,
      boostReady: boostCooldown <= 0,
      boostActive: boostActive > 0,
      statusNote:
        boostActive > 0
          ? 'AERO TUCK TURBO BOOST!'
          : invulnTimer > 0
          ? 'Harness Impact — Stabilizing!'
          : 'Swing A/D or Left/Right to dodge canyon obstacles',
    });
  }

  function handleKeyDown(e) {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', ' '].includes(e.key)) {
      if (state === 'playing' || state === 'countdown') e.preventDefault();
    }
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') input.left = true;
    if (k === 'arrowright' || k === 'd') input.right = true;
    if (k === 'c') {
      cameraMode = cameraMode === 'chase' ? 'pov' : 'chase';
      emitHud();
    }
    if (e.code === 'Space') {
      input.boost = true;
      triggerTurboBoost();
    }
  }

  function handleKeyUp(e) {
    if (e.code === 'Space' && (state === 'playing' || state === 'countdown')) e.preventDefault();
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') input.left = false;
    if (k === 'arrowright' || k === 'd') input.right = false;
    if (e.code === 'Space') input.boost = false;
  }

  function handleResize() {
    if (!container || !renderer || !camera) return;
    const w = Math.max(320, container.clientWidth);
    const h = Math.max(240, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  let lastTime = performance.now();

  function animate(now) {
    if (disposed) return;
    animId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (state === 'start' || state === 'countdown') {
      const t = now * 0.001;
      const pt = getCablePoint(0.02);
      trolleyGroup.position.copy(pt);
      riderPivot.rotation.z = Math.sin(t * 1.6) * 0.08;
      camera.position.set(pt.x + Math.sin(t * 0.5) * 1.2, pt.y + 1.2, pt.z + 8.5);
      camera.lookAt(pt.x, pt.y - 1.2, pt.z - 14);
      renderer.render(scene, camera);
      return;
    }

    if (state !== 'playing') {
      renderer.render(scene, camera);
      return;
    }

    timer += dt;
    if (boostCooldown > 0) boostCooldown = Math.max(0, boostCooldown - dt);
    if (boostActive > 0) boostActive = Math.max(0, boostActive - dt);
    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1;
    }

    // Automatic thrilling acceleration along the steel cable
    const targetSpeed = boostActive > 0 ? 44 : 27 + progressT * 10;
    speed = THREE.MathUtils.lerp(speed, targetSpeed, dt * 3.5);
    progressT += (speed / CABLE_LENGTH) * dt;

    // Pendulum swing harness left/right with realistic momentum
    const steerDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const targetSwing = steerDir * 3.1;
    const springForce = (targetSwing - swingX) * 28;
    swingVel = (swingVel + springForce * dt) * Math.exp(-5.5 * dt);
    swingX = THREE.MathUtils.clamp(swingX + swingVel * dt, -3.5, 3.5);

    const cablePt = getCablePoint(Math.min(1, progressT));
    if (gorgeRiverMat?.map) {
      gorgeRiverMat.map.offset.y -= dt * 1.6;
    }
    if (horizonMesh) {
      horizonMesh.position.z = cablePt.z;
    }
    trolleyGroup.position.copy(cablePt);

    // Angle trolley along cable direction (non-camera lookAt points +Z toward -Z, flipping local +X to world -X)
    const aheadPt = getCablePoint(progressT + 0.02);
    trolleyGroup.lookAt(aheadPt);

    // Swing rider laterally in world-aligned screen direction
    riderPivot.position.x = -swingX;
    riderPivot.rotation.z = -swingX * 0.22;
    characterBody.rotation.x = boostActive > 0 ? 0.55 : 0.15; // Aero tuck on boost
    trolleyGroup.visible = invulnTimer > 0 ? Math.floor(timer * 18) % 2 === 0 : true;

    const riderWorldPos = new THREE.Vector3();
    characterBody.getWorldPosition(riderWorldPos);

    // Wind streaks
    windStreaks.forEach((s) => {
      s.position.z += speed * 1.45 * dt;
      if (s.position.z > cablePt.z + 8) {
        s.position.set(
          cablePt.x + (Math.random() - 0.5) * 18,
          cablePt.y + (Math.random() - 0.5) * 7,
          cablePt.z - 36 - Math.random() * 18
        );
      }
    });

    // Coins
    for (let i = 0; i < coinObjects.length; i++) {
      const c = coinObjects[i];
      if (c.collected) continue;
      c.mesh.rotation.y += dt * 3.2;
      if (c.mesh.position.distanceTo(riderWorldPos) < 2.3) {
        c.collected = true;
        c.mesh.visible = false;
        coins += 1;
        combo = comboTimer > 0 ? Math.min(3, combo + 1) : 1;
        comboTimer = 3.5;
        score += 110 * combo;
        gameAudio.playCoin(combo);
        particles.spawnBurst(c.mesh.position, '#FBBF24', 12, 7);
      }
    }

    // Checkpoints
    for (let i = 0; i < checkpointGates.length; i++) {
      const g = checkpointGates[i];
      if (g.passed) continue;
      g.mesh.rotation.z += dt * 1.5;
      if (Math.abs(g.mesh.position.z - riderWorldPos.z) < 2.2) {
        g.passed = true;
        checkpoints += 1;
        score += 220;
        gameAudio.playCheckpoint();
        particles.spawnBurst(g.mesh.position, '#4ADE80', 18, 9);
        g.mesh.scale.setScalar(1.3);
      }
    }

    // Obstacles
    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      if (ob.hit) continue;
      const dx = ob.x - riderWorldPos.x;
      const dz = ob.z - riderWorldPos.z;
      if (dx * dx + dz * dz < ob.radius * ob.radius && invulnTimer <= 0) {
        ob.hit = true;
        stability = Math.max(0, stability - 25);
        invulnTimer = 1.25;
        shakeTimer = 0.35;
        speed = Math.max(14, speed * 0.65);
        gameAudio.playHit();
        particles.spawnBurst(riderWorldPos, '#FF6B2C', 18, 8);
        if (stability <= 0) {
          state = 'gameover';
          gameAudio.stopAmbient();
          gameAudio.playGameOver();
          emitHud();
          callbacks.onStateChange?.('gameover');
          callbacks.onGameOver?.('Your harness lost stability after colliding with canyon obstacles!', {
            score: Math.round(score),
            coins,
            checkpoints,
            timeSec: Math.round(timer),
          });
          return;
        }
      }
    }

    score += (boostActive > 0 ? 28 : 16) * dt;
    particles.update(dt);

    // Dynamic speed-reactive FOV camera
    const targetFov = boostActive > 0 ? 74 : 62;
    camera.fov += (targetFov - camera.fov) * dt * 5;
    camera.updateProjectionMatrix();

    const shakeX = shakeTimer > 0 ? (Math.random() - 0.5) * 0.45 : 0;
    const shakeY = shakeTimer > 0 ? (Math.random() - 0.5) * 0.35 : 0;

    if (cameraMode === 'pov') {
      camera.position.set(riderWorldPos.x + shakeX * 0.4, riderWorldPos.y + 0.55 + shakeY * 0.4, riderWorldPos.z - 0.35);
      camera.lookAt(aheadPt.x + swingX * 0.4, aheadPt.y - 1.7, aheadPt.z - 12);
    } else {
      camera.position.lerp(
        new THREE.Vector3(cablePt.x + swingX * 0.55 + shakeX, cablePt.y + 1.05 + shakeY, cablePt.z + 8.2),
        dt * 7
      );
      camera.lookAt(aheadPt.x + swingX * 0.35, aheadPt.y - 1.3, aheadPt.z - 10);
    }

    // Finish Platform Check
    if (progressT >= 1.0) {
      state = 'completed';
      score += 360 + Math.round(stability * 2);
      gameAudio.stopAmbient();
      gameAudio.playVictory();
      emitHud();
      callbacks.onStateChange?.('completed');
      callbacks.onComplete?.({
        score: Math.round(score),
        coins,
        checkpoints,
        totalCheckpoints: checkpointGates.length,
        timeSec: Math.round(timer),
        badgeEarned: 'Speed Explorer',
      });
      return;
    }

    hudTickAccum += dt;
    if (hudTickAccum >= 0.08) {
      hudTickAccum = 0;
      emitHud();
    }

    renderer.render(scene, camera);
  }

  return {
    mount() {
      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2('#0B2A32', 0.0062);

      const w = Math.max(320, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera = new THREE.PerspectiveCamera(62, w / h, 0.1, 420);

      renderer = createBaseRenderer(container);
      particles = createParticleSystem(scene);
      buildEnvironment();
      trolleyGroup = buildZiplineRider();
      trolleyGroup.position.copy(getCablePoint(0));
      scene.add(trolleyGroup);
      populateCourse();

      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      window.addEventListener('resize', handleResize);

      state = 'start';
      emitHud();
      callbacks.onStateChange?.('start');
      lastTime = performance.now();
      animId = requestAnimationFrame(animate);
    },

    beginCountdown() {
      if (disposed) return;
      if (countdownTimer) clearInterval(countdownTimer);
      state = 'countdown';
      callbacks.onStateChange?.('countdown');
      let count = 3;
      callbacks.onCountdownTick?.(count);
      gameAudio.playCountdown(false);

      countdownTimer = setInterval(() => {
        if (disposed) {
          clearInterval(countdownTimer);
          return;
        }
        count -= 1;
        if (count > 0) {
          callbacks.onCountdownTick?.(count);
          gameAudio.playCountdown(false);
        } else if (count === 0) {
          callbacks.onCountdownTick?.('GO!');
          gameAudio.playCountdown(true);
          state = 'playing';
          callbacks.onStateChange?.('playing');
          gameAudio.startAmbient('zipline');
          clearInterval(countdownTimer);
          countdownTimer = null;
        }
      }, 750);
    },

    pause() {
      if (state === 'playing') {
        state = 'paused';
        gameAudio.stopAmbient(true);
        callbacks.onStateChange?.('paused');
      }
    },

    resume() {
      if (state === 'paused') {
        state = 'playing';
        gameAudio.startAmbient('zipline');
        callbacks.onStateChange?.('playing');
      }
    },

    setInput(key, active) {
      if (key in input) input[key] = active;
    },

    triggerAction() {
      triggerTurboBoost();
    },

    toggleCameraMode() {
      cameraMode = cameraMode === 'chase' ? 'pov' : 'chase';
      emitHud();
      return cameraMode;
    },

    dispose() {
      disposed = true;
      if (animId) cancelAnimationFrame(animId);
      if (countdownTimer) clearInterval(countdownTimer);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      gameAudio.stopAmbient();
      if (particles) particles.clear();
      if (scene) disposeSceneResources(scene, renderer);
      if (container) container.innerHTML = '';
    },
  };
}
