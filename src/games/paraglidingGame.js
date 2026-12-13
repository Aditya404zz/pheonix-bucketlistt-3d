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

// Paragliding Adventure 3D Game (MANDATORY)
// Launch from a 2,400m Himalayan ridge, steer a 3D paraglider (vibrant wing canopy + pilot),
// fly through floating sky rings, collect coins, dodge mountain spires, maintain altitude,
// and touch down on the green Mountain Meadow Landing Zone.

export function createParaglidingController(container, callbacks = {}) {
  const FLIGHT_DISTANCE = 480;
  const LANDING_Z = -FLIGHT_DISTANCE;

  let scene, camera, renderer, particles;
  let animId = null;
  let countdownTimer = null;
  let disposed = false;
  let state = 'start';
  let cameraMode = 'chase';

  const input = { left: false, right: false, up: false, down: false, boost: false };

  // Glider physics state
  let gliderGroup, canopyMesh, horizonMesh, valleyRiverMat;
  let posX = 0;
  let posY = 62;
  let posZ = 0;
  let yaw = 0;
  let bankAngle = 0;
  let pitchAngle = 0;
  let forwardSpeed = 24;
  let verticalVel = -1.2;

  let score = 0;
  let stability = 100;
  let coins = 0;
  let checkpoints = 0;
  let timer = 0;
  let thermalCooldown = 0;
  let thermalTimer = 0;
  let invulnTimer = 0;
  let combo = 1;
  let comboTimer = 0;
  let hudTickAccum = 0;

  const rings = [];
  const coinObjects = [];
  const hazards = [];
  const windStreaks = [];
  const clouds = [];

  function buildParaglider() {
    const group = new THREE.Group();

    // Vibrant multi-color curved wing canopy
    canopyMesh = new THREE.Group();
    const segments = [
      { x: -2.4, y: -0.35, rotZ: 0.28, color: '#FF6B2C', w: 1.55 },
      { x: -1.1, y: 0.08, rotZ: 0.1, color: '#FBBF24', w: 1.45 },
      { x: 0.0, y: 0.22, rotZ: 0, color: '#22D3EE', w: 1.5 },
      { x: 1.1, y: 0.08, rotZ: -0.1, color: '#FBBF24', w: 1.45 },
      { x: 2.4, y: -0.35, rotZ: -0.28, color: '#FF6B2C', w: 1.55 },
    ];

    segments.forEach((seg) => {
      const cell = new THREE.Mesh(
        new THREE.BoxGeometry(seg.w, 0.28, 1.9),
        new THREE.MeshStandardMaterial({
          color: seg.color,
          roughness: 0.35,
          metalness: 0.08,
        })
      );
      cell.position.set(seg.x, seg.y, 0);
      cell.rotation.z = seg.rotZ;
      cell.castShadow = true;
      canopyMesh.add(cell);
    });
    canopyMesh.position.y = 2.85;
    group.add(canopyMesh);

    // Suspension riser lines from canopy to pilot harness
    const lineMat = new THREE.LineBasicMaterial({ color: '#E2E8F0', transparent: true, opacity: 0.7 });
    [
      [-2.3, 2.5, 0.4],
      [-1.0, 2.9, -0.4],
      [1.0, 2.9, -0.4],
      [2.3, 2.5, 0.4],
    ].forEach(([lx, ly, lz]) => {
      const pts = [new THREE.Vector3(lx, ly, lz), new THREE.Vector3(lx * 0.14, 0.35, 0)];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      group.add(new THREE.Line(lineGeo, lineMat));
    });

    // Hanging 3D Pilot Character in Harness
    const pilot = new THREE.Group();
    const harness = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.65, 0.45),
      new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.7 })
    );
    harness.position.y = 0.15;
    pilot.add(harness);

    const jacket = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.55, 0.36),
      new THREE.MeshStandardMaterial({ color: '#38BDF8', roughness: 0.5 })
    );
    jacket.position.y = 0.55;
    pilot.add(jacket);

    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#FF6B2C', roughness: 0.3 })
    );
    helmet.position.set(0, 0.98, -0.05);
    pilot.add(helmet);

    // Legs bent slightly forward
    [-0.14, 0.14].forEach((lx) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.08, 0.65, 8),
        new THREE.MeshStandardMaterial({ color: '#1E293B' })
      );
      leg.position.set(lx, -0.18, -0.18);
      leg.rotation.x = Math.PI / 3;
      pilot.add(leg);
    });

    group.add(pilot);
    return group;
  }

  function buildEnvironment() {
    horizonMesh = createRealisticHorizonBackdrop(scene, './images/adventures/paragliding.jpg', {
      topColor: '#0A2548',
      midColor: '#256EA8',
      bottomColor: '#BAE6FD',
      sunColor: '#FFF5D6',
      sunPosition: new THREE.Vector3(70, 125, -240),
      horizonRadius: 235,
      horizonHeight: 145,
      horizonY: 28,
      photoOpacity: 0.8,
    });

    scene.add(new THREE.HemisphereLight('#E0F2FE', '#14332B', 1.0));
    const sun = new THREE.DirectionalLight('#FFF7D6', 1.6);
    sun.position.set(45, 95, 30);
    sun.castShadow = true;
    scene.add(sun);

    // Textured Emerald Valley Floor
    const valleyGeo = new THREE.PlaneGeometry(340, FLIGHT_DISTANCE + 240, 56, 72);
    valleyGeo.rotateX(-Math.PI / 2);
    const pos = valleyGeo.attributes.position;
    const cols = [];
    const cValley = new THREE.Color('#134E3A');
    const cMeadow = new THREE.Color('#16A34A');
    const cRock = new THREE.Color('#475569');
    const cSnow = new THREE.Color('#F1F5F9');

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - FLIGHT_DISTANCE / 2;
      pos.setZ(i, z);

      // Valley U-shape rising to high mountains on left and right
      const distFromCenter = Math.abs(x);
      let y = 0;
      if (distFromCenter > 26) {
        y = Math.pow((distFromCenter - 26) * 0.44, 1.38);
      }
      y += Math.sin(x * 0.11) * Math.cos(z * 0.08) * 3.5;

      // Keep landing meadow flat near LANDING_Z
      if (z < LANDING_Z + 40 && z > LANDING_Z - 45 && distFromCenter < 24) {
        y = 2.0;
      }

      pos.setY(i, Math.max(0, y));

      const c = y > 38 ? cSnow : y > 18 ? cRock : z < LANDING_Z + 40 && distFromCenter < 22 ? cMeadow : cValley;
      cols.push(c.r, c.g, c.b);
    }
    valleyGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    valleyGeo.computeVertexNormals();

    const terrainTex = createSurfaceTexture('#FFFFFF', '#CBD5E1', 14, 18);
    const valley = new THREE.Mesh(
      valleyGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        map: terrainTex,
        bumpMap: terrainTex,
        bumpScale: 0.25,
        roughness: 0.88,
      })
    );
    valley.receiveShadow = true;
    scene.add(valley);

    // Animated winding valley river far below
    valleyRiverMat = createAnimatedWaterMaterial('#0EA5E9', '#0369A1', 2, 42);
    const river = new THREE.Mesh(new THREE.PlaneGeometry(12, FLIGHT_DISTANCE + 160), valleyRiverMat);
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, 0.8, -FLIGHT_DISTANCE / 2);
    scene.add(river);

    // Towering Snow-Capped Side Peaks + Pine Groves
    const peakTex = createSurfaceTexture('#475569', '#1E293B', 4, 4);
    const peakMat = new THREE.MeshStandardMaterial({ map: peakTex, bumpMap: peakTex, bumpScale: 0.25, roughness: 0.88 });
    const snowMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.65 });

    for (let z = 20; z > LANDING_Z - 90; z -= 42) {
      [-1, 1].forEach((side) => {
        const px = side * (62 + (Math.abs(z) % 24));
        const h = 72 + (Math.abs(z * 3) % 34);
        const peak = new THREE.Mesh(new THREE.ConeGeometry(28, h, 6), peakMat);
        peak.position.set(px, h * 0.45, z);
        scene.add(peak);

        const cap = new THREE.Mesh(new THREE.ConeGeometry(12.5, h * 0.36, 6), snowMat);
        cap.position.set(px, h * 0.75, z);
        scene.add(cap);
      });

      // Pine clusters along valley floor
      for (let t = 0; t < 2; t++) {
        const tx = (t === 0 ? -1 : 1) * (12 + ((Math.abs(z) + t * 5) % 14));
        const tree = createPineTree(1.7, '#166534');
        tree.position.set(tx, 1.5, z - t * 12);
        scene.add(tree);
      }
    }

    // Passing 3D Clouds
    for (let i = 0; i < 24; i++) {
      const c = createCloudCluster(2.6 + (i % 3) * 0.9);
      c.position.set(
        Math.sin(i * 2.1) * 42,
        24 + (i % 5) * 10,
        -i * 20 - 15
      );
      scene.add(c);
      clouds.push(c);
    }

    // Mountain Meadow Landing Zone at LANDING_Z
    const landingGroup = new THREE.Group();
    landingGroup.position.set(0, 2.2, LANDING_Z);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(14, 15, 0.4, 32),
      new THREE.MeshStandardMaterial({ color: '#22C55E', emissive: '#15803D', emissiveIntensity: 0.35 })
    );
    landingGroup.add(pad);

    const bullseye = new THREE.Mesh(
      new THREE.RingGeometry(4, 6.5, 32),
      new THREE.MeshBasicMaterial({ color: '#FBBF24', side: THREE.DoubleSide })
    );
    bullseye.rotation.x = -Math.PI / 2;
    bullseye.position.y = 0.25;
    landingGroup.add(bullseye);

    // Glowing vertical landing beacon
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 2.2, 34, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: '#4ADE80', transparent: true, opacity: 0.22, side: THREE.DoubleSide })
    );
    beacon.position.y = 17;
    landingGroup.add(beacon);

    scene.add(landingGroup);
  }

  function populateCourse() {
    rings.length = 0;
    coinObjects.length = 0;
    hazards.length = 0;
    windStreaks.length = 0;

    // 8 Floating Sky Checkpoint Rings guiding descent toward Landing Zone
    const ringCount = 8;
    for (let i = 1; i <= ringCount; i++) {
      const progress = i / (ringCount + 0.6);
      const rz = -progress * FLIGHT_DISTANCE;
      const rx = Math.sin(i * 1.45) * 14;
      const ry = Math.max(12, 56 - progress * 44 + Math.cos(i * 1.1) * 4);

      const ring = createCheckpointRing(4.2, i % 2 === 0 ? '#FF6B2C' : '#38BDF8');
      ring.position.set(rx, ry, rz);
      scene.add(ring);
      rings.push({ mesh: ring, passed: false });

      // Coins leading into each ring
      for (let c = -1; c <= 1; c++) {
        const coin = createCoinMesh();
        coin.scale.setScalar(1.35);
        coin.position.set(rx + c * 2.1, ry + Math.abs(c) * 0.5, rz + 8);
        scene.add(coin);
        coinObjects.push({ mesh: coin, collected: false });
      }
    }

    // Hazardous Rocky Spires / Storm Pinnacles to avoid
    const spireMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.85, flatShading: true });
    const warnMat = new THREE.MeshBasicMaterial({ color: '#EF4444', transparent: true, opacity: 0.7 });

    for (let i = 0; i < 10; i++) {
      const hz = -48 - i * 40;
      const progress = Math.abs(hz) / FLIGHT_DISTANCE;
      const expectedY = 58 - progress * 44;
      const hx = (i % 2 === 0 ? 1 : -1) * (7 + (i * 3) % 12);
      const spireH = expectedY + 10;

      const group = new THREE.Group();
      const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, spireH, 6), spireMat);
      cone.position.y = spireH / 2;
      group.add(cone);

      // Subtle warning halo near top
      const halo = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 8, 20), warnMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = spireH - 3;
      group.add(halo);

      group.position.set(hx, 0, hz);
      scene.add(group);
      hazards.push({ x: hx, z: hz, topY: spireH, radius: 3.4 });
    }

    // Wind streak particles
    const streakGeo = new THREE.BoxGeometry(0.06, 0.06, 2.2);
    const streakMat = new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.45 });
    for (let i = 0; i < 36; i++) {
      const s = new THREE.Mesh(streakGeo, streakMat);
      s.position.set((Math.random() - 0.5) * 32, posY + (Math.random() - 0.5) * 14, posZ - Math.random() * 45);
      scene.add(s);
      windStreaks.push(s);
    }
  }

  function triggerThermalBoost() {
    if (state !== 'playing') return;
    if (thermalCooldown <= 0) {
      thermalTimer = 1.6;
      thermalCooldown = 4.5;
      verticalVel = Math.max(verticalVel + 4.5, 4.2);
      gameAudio.playBoost();
      particles.spawnBurst(gliderGroup.position, '#38BDF8', 16, 7);
    }
  }

  function emitHud() {
    const progress = Math.min(100, Math.max(0, Math.round((Math.abs(posZ) / FLIGHT_DISTANCE) * 100)));
    const altitudeMeters = Math.max(0, Math.round(posY * 22 + 450));
    callbacks.onHudUpdate?.({
      score: Math.round(score),
      health: Math.max(0, Math.round(stability)),
      maxHealth: 100,
      coins,
      totalCoins: coinObjects.length,
      checkpoints,
      totalCheckpoints: rings.length,
      progress,
      timer,
      speed: Math.round(forwardSpeed * 2.1),
      altitude: altitudeMeters,
      combo,
      cameraMode,
      boostReady: thermalCooldown <= 0,
      boostActive: thermalTimer > 0,
      statusNote:
        thermalTimer > 0
          ? 'THERMAL UPDRAFT LIFT!'
          : posY < 14 && posZ > LANDING_Z + 55
          ? 'Low Altitude — Press S / Down or Space for Lift!'
          : 'Glide through sky rings to the Meadow Pad',
    });
  }

  function handleKeyDown(e) {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', ' '].includes(e.key)) {
      if (state === 'playing' || state === 'countdown') e.preventDefault();
    }
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') input.left = true;
    if (k === 'arrowright' || k === 'd') input.right = true;
    if (k === 'arrowup' || k === 'w') input.up = true;
    if (k === 'arrowdown' || k === 's') input.down = true;
    if (k === 'c') {
      cameraMode = cameraMode === 'chase' ? 'pov' : 'chase';
      emitHud();
    }
    if (e.code === 'Space') {
      input.boost = true;
      triggerThermalBoost();
    }
  }

  function handleKeyUp(e) {
    if (e.code === 'Space' && (state === 'playing' || state === 'countdown')) e.preventDefault();
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') input.left = false;
    if (k === 'arrowright' || k === 'd') input.right = false;
    if (k === 'arrowup' || k === 'w') input.up = false;
    if (k === 'arrowdown' || k === 's') input.down = false;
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

    // Drift clouds gently in all states
    clouds.forEach((c, idx) => {
      c.position.x += Math.sin(now * 0.0003 + idx) * 0.015;
    });

    if (state === 'start' || state === 'countdown') {
      const t = now * 0.001;
      gliderGroup.position.set(posX, posY + Math.sin(t * 1.8) * 0.35, posZ);
      gliderGroup.rotation.z = Math.sin(t * 1.2) * 0.06;
      camera.position.set(posX + Math.sin(t * 0.5) * 1.5, posY + 3.2, posZ + 10.5);
      camera.lookAt(posX, posY + 1.2, posZ - 16);
      renderer.render(scene, camera);
      return;
    }

    if (state !== 'playing') {
      renderer.render(scene, camera);
      return;
    }

    timer += dt;
    if (valleyRiverMat?.map) {
      valleyRiverMat.map.offset.y -= dt * 1.4;
    }
    if (horizonMesh) {
      horizonMesh.position.z = posZ;
    }
    if (canopyMesh) {
      canopyMesh.scale.y = 1 + Math.sin(timer * 4.5) * 0.04;
    }
    if (thermalCooldown > 0) thermalCooldown = Math.max(0, thermalCooldown - dt);
    if (thermalTimer > 0) thermalTimer = Math.max(0, thermalTimer - dt);
    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1;
    }

    // Steering & aerodynamics
    const turnInput = (input.left ? 1 : 0) - (input.right ? 1 : 0);
    yaw += turnInput * 1.05 * dt;
    yaw = THREE.MathUtils.clamp(yaw, -0.75, 0.75);
    if (!input.left && !input.right) {
      yaw *= Math.max(0, 1 - dt * 1.5);
    }

    const targetBank = turnInput * 0.42;
    bankAngle = THREE.MathUtils.lerp(bankAngle, targetBank, dt * 6);

    // Up = accelerate forward (dive slightly), Down = flare/slow down (hold altitude)
    const targetSpeed = input.up ? 34 : input.down ? 17.5 : 24.5;
    forwardSpeed = THREE.MathUtils.lerp(forwardSpeed, targetSpeed, dt * 3);

    const targetSink = thermalTimer > 0 ? 3.2 : input.up ? -3.4 : input.down ? -0.35 : -1.35;
    verticalVel = THREE.MathUtils.lerp(verticalVel, targetSink, dt * 3.5);

    const targetPitch = input.up ? -0.14 : input.down ? 0.14 : 0;
    pitchAngle = THREE.MathUtils.lerp(pitchAngle, targetPitch, dt * 5);

    posX -= Math.sin(yaw) * forwardSpeed * dt;
    posZ -= Math.cos(yaw) * forwardSpeed * dt;
    posY += verticalVel * dt;

    // Lateral canyon corridor clamp
    posX = THREE.MathUtils.clamp(posX, -28, 28);
    posY = Math.min(82, posY);

    gliderGroup.position.set(posX, posY, posZ);
    gliderGroup.rotation.set(pitchAngle, yaw, bankAngle);
    gliderGroup.visible = invulnTimer > 0 ? Math.floor(timer * 18) % 2 === 0 : true;

    // Wind streaks recycle ahead of glider
    windStreaks.forEach((s) => {
      s.position.z += forwardSpeed * 1.5 * dt;
      if (s.position.z > posZ + 8) {
        s.position.set(posX + (Math.random() - 0.5) * 34, posY + (Math.random() - 0.5) * 14, posZ - 42 - Math.random() * 20);
      }
    });

    // Coins
    for (let i = 0; i < coinObjects.length; i++) {
      const c = coinObjects[i];
      if (c.collected) continue;
      c.mesh.rotation.y += dt * 3;
      if (c.mesh.position.distanceTo(gliderGroup.position) < 3.4) {
        c.collected = true;
        c.mesh.visible = false;
        coins += 1;
        combo = comboTimer > 0 ? Math.min(3, combo + 1) : 1;
        comboTimer = 3.5;
        score += 120 * combo;
        gameAudio.playCoin(combo);
        particles.spawnBurst(c.mesh.position, '#FBBF24', 12, 7);
      }
    }

    // Floating Sky Checkpoint Rings
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      if (r.passed) continue;
      r.mesh.rotation.z += dt * 1.2;
      if (r.mesh.position.distanceTo(gliderGroup.position) < 5.0) {
        r.passed = true;
        checkpoints += 1;
        score += 250;
        // Passing a ring gives an uplifting thermal surge
        posY += 2.2;
        gameAudio.playCheckpoint();
        particles.spawnBurst(r.mesh.position, '#38BDF8', 20, 10);
        r.mesh.scale.setScalar(1.35);
      }
    }

    // Rocky Spire Hazards
    for (let i = 0; i < hazards.length; i++) {
      const h = hazards[i];
      const dx = h.x - posX;
      const dz = h.z - posZ;
      if (dx * dx + dz * dz < h.radius * h.radius && posY < h.topY && invulnTimer <= 0) {
        stability = Math.max(0, stability - 30);
        invulnTimer = 1.4;
        posY += 3.5;
        gameAudio.playHit();
        particles.spawnBurst(gliderGroup.position, '#EF4444', 18, 9);
        if (stability <= 0) {
          state = 'gameover';
          gameAudio.stopAmbient();
          gameAudio.playGameOver();
          emitHud();
          callbacks.onStateChange?.('gameover');
          callbacks.onGameOver?.('Your canopy lost stability after clipping a mountain spire!', {
            score: Math.round(score),
            coins,
            checkpoints,
            timeSec: Math.round(timer),
          });
          return;
        }
      }
    }

    // Check Landing Zone Arrival or Early Ground Crash
    const distToLandingPad = Math.hypot(posX, posZ - LANDING_Z);
    if (posZ <= LANDING_Z + 12) {
      // Reached the meadow zone!
      state = 'completed';
      const landingAccuracyBonus = distToLandingPad < 16 ? 400 : 220;
      score += landingAccuracyBonus + Math.round(stability * 2);
      gameAudio.stopAmbient();
      gameAudio.playVictory();
      emitHud();
      callbacks.onStateChange?.('completed');
      callbacks.onComplete?.({
        score: Math.round(score),
        coins,
        checkpoints,
        totalCheckpoints: rings.length,
        timeSec: Math.round(timer),
        badgeEarned: 'Sky Explorer',
      });
      return;
    }

    if (posY <= 2.4) {
      if (distToLandingPad < 26) {
        state = 'completed';
        score += 350;
        gameAudio.stopAmbient();
        gameAudio.playVictory();
        emitHud();
        callbacks.onStateChange?.('completed');
        callbacks.onComplete?.({
          score: Math.round(score),
          coins,
          checkpoints,
          totalCheckpoints: rings.length,
          timeSec: Math.round(timer),
          badgeEarned: 'Sky Explorer',
        });
      } else {
        state = 'gameover';
        gameAudio.stopAmbient();
        gameAudio.playGameOver();
        emitHud();
        callbacks.onStateChange?.('gameover');
        callbacks.onGameOver?.('You descended into the valley floor before reaching the Mountain Meadow Landing Zone!', {
          score: Math.round(score),
          coins,
          checkpoints,
          timeSec: Math.round(timer),
        });
      }
      return;
    }

    score += dt * 15;
    particles.update(dt);

    // Dynamic Chase Camera
    const targetFov = input.up || thermalTimer > 0 ? 68 : 60;
    camera.fov += (targetFov - camera.fov) * dt * 4;
    camera.updateProjectionMatrix();

    if (cameraMode === 'pov') {
      camera.position.set(posX, posY + 1.05, posZ - 0.5);
      camera.lookAt(posX - Math.sin(yaw) * 20, posY - 1.4, posZ - Math.cos(yaw) * 22);
    } else {
      const camOffsetX = Math.sin(yaw) * 10.5;
      const camOffsetZ = Math.cos(yaw) * 10.5;
      camera.position.lerp(new THREE.Vector3(posX + camOffsetX, posY + 3.1, posZ + camOffsetZ), dt * 6);
      camera.lookAt(posX - Math.sin(yaw) * 12, posY + 0.8, posZ - Math.cos(yaw) * 18);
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
      scene.fog = new THREE.FogExp2('#3B82B6', 0.0036);

      const w = Math.max(320, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 450);

      renderer = createBaseRenderer(container);
      particles = createParticleSystem(scene);
      buildEnvironment();
      gliderGroup = buildParaglider();
      gliderGroup.position.set(posX, posY, posZ);
      scene.add(gliderGroup);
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
          gameAudio.startAmbient('wind');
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
        gameAudio.startAmbient('wind');
        callbacks.onStateChange?.('playing');
      }
    },

    setInput(key, active) {
      if (key in input) input[key] = active;
    },

    triggerAction() {
      triggerThermalBoost();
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
