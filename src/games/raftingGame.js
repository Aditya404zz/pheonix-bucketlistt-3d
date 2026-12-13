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

// White Water Rafting 3D Game
// Player steers an inflatable raft down a 320m Himalayan canyon river,
// dodging rocks/logs, hitting checkpoint gates, collecting coins, and using Spacebar wave boost.

export function createRaftingController(container, callbacks = {}) {
  const TRACK_LENGTH = 340;
  const RIVER_HALF_WIDTH = 7.2;

  let scene, camera, renderer, particles;
  let animId = null;
  let countdownTimer = null;
  let state = 'start'; // start | countdown | playing | paused | completed | gameover
  let disposed = false;
  let cameraMode = 'chase'; // 'chase' | 'pov'

  const input = { left: false, right: false, up: false, down: false, boost: false };

  // Gameplay state
  let raftGroup, leftPaddle, rightPaddle, riverMesh, riverMat, horizonMesh;
  let playerX = 0;
  let playerZ = 0;
  let speed = 15;
  let score = 0;
  let health = 100;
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
  const splashDots = [];

  function riverCurveOffset(z) {
    return Math.sin(z * 0.032) * 3.8 + Math.cos(z * 0.015) * 1.6;
  }

  function buildRaft() {
    const group = new THREE.Group();

    const hullMat = new THREE.MeshStandardMaterial({
      color: '#FF6B2C',
      roughness: 0.4,
      metalness: 0.1,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#111827',
      roughness: 0.65,
    });

    // Main inflatable perimeter ring (stretched torus)
    const tubeGeo = new THREE.TorusGeometry(1.15, 0.34, 12, 24);
    tubeGeo.rotateX(Math.PI / 2);
    tubeGeo.scale(0.85, 0.9, 1.45);
    const tube = new THREE.Mesh(tubeGeo, hullMat);
    tube.position.y = 0.28;
    tube.castShadow = true;
    group.add(tube);

    // Floor deck
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.14, 2.5),
      new THREE.MeshStandardMaterial({ color: '#1F2937', roughness: 0.8 })
    );
    floor.position.y = 0.16;
    group.add(floor);

    // Thwart seats
    [-0.55, 0.55].forEach((zPos) => {
      const thwart = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.35, 10), trimMat);
      thwart.rotation.z = Math.PI / 2;
      thwart.position.set(0, 0.32, zPos);
      group.add(thwart);
    });

    // Two stylized paddlers with helmets & lifejackets
    const createPaddler = (x, z, shirtColor) => {
      const p = new THREE.Group();
      const vest = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.48, 0.32),
        new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.5 })
      );
      vest.position.y = 0.55;
      p.add(vest);

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 12, 10),
        new THREE.MeshStandardMaterial({ color: '#FCD34D', roughness: 0.4 }) // helmet
      );
      head.position.y = 0.95;
      p.add(head);
      p.position.set(x, 0, z);
      return p;
    };

    group.add(createPaddler(-0.42, -0.2, '#22D3EE'));
    group.add(createPaddler(0.42, 0.25, '#C8F169'));

    // Animated paddles
    const makePaddle = (side) => {
      const padGroup = new THREE.Group();
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 1.45, 8),
        new THREE.MeshStandardMaterial({ color: '#E5E7EB', metalness: 0.5 })
      );
      shaft.rotation.z = side * 0.65;
      padGroup.add(shaft);

      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.44, 0.04),
        new THREE.MeshStandardMaterial({ color: '#C8F169', roughness: 0.35 })
      );
      blade.position.set(side * 0.44, -0.62, 0);
      blade.rotation.z = side * 0.65;
      padGroup.add(blade);

      padGroup.position.set(side * 0.9, 0.55, 0);
      return padGroup;
    };

    leftPaddle = makePaddle(-1);
    rightPaddle = makePaddle(1);
    group.add(leftPaddle);
    group.add(rightPaddle);

    return group;
  }

  function buildEnvironment() {
    horizonMesh = createRealisticHorizonBackdrop(scene, './images/adventures/rafting.jpg', {
      topColor: '#0A2438',
      midColor: '#1E5B73',
      bottomColor: '#A5D8EA',
      sunColor: '#FFF5D6',
      sunPosition: new THREE.Vector3(45, 75, -220),
      horizonRadius: 210,
      horizonHeight: 115,
      horizonY: 16,
      photoOpacity: 0.78,
    });

    // Lighting
    scene.add(new THREE.HemisphereLight('#E0F7FA', '#0F2922', 0.95));
    const sun = new THREE.DirectionalLight('#FFF3D1', 1.6);
    sun.position.set(28, 45, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    // Animated River Surface Ribbon along -Z with scrolling current texture
    const segZ = 220;
    const riverGeo = new THREE.PlaneGeometry(RIVER_HALF_WIDTH * 2.5, TRACK_LENGTH + 80, 18, segZ);
    riverGeo.rotateX(-Math.PI / 2);
    const pos = riverGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i) - (TRACK_LENGTH / 2) - 10;
      pos.setZ(i, lz);
      pos.setX(i, lx + riverCurveOffset(lz));
    }
    riverGeo.computeVertexNormals();

    riverMat = createAnimatedWaterMaterial('#0D9488', '#064E4A', 3, 42);
    riverMesh = new THREE.Mesh(riverGeo, riverMat);
    riverMesh.receiveShadow = true;
    scene.add(riverMesh);

    // Whitewater foam streaks on river
    const foamMat = new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.45 });
    for (let z = 10; z > -TRACK_LENGTH - 20; z -= 5.5) {
      const cx = riverCurveOffset(z) + (Math.sin(z * 1.7) * 3.8);
      const foam = new THREE.Mesh(new THREE.BoxGeometry(0.45 + (Math.abs(z) % 2) * 0.4, 0.04, 2.4), foamMat);
      foam.position.set(cx, 0.05, z);
      scene.add(foam);
    }

    // Textured Canyon walls + sandy banks + pine trees
    const cliffTex = createSurfaceTexture('#214037', '#132822', 3, 3);
    const rockTex = createSurfaceTexture('#475569', '#293548', 3, 3);
    const cliffMat = new THREE.MeshStandardMaterial({ map: cliffTex, bumpMap: cliffTex, bumpScale: 0.18, roughness: 0.92 });
    const rockWallMat = new THREE.MeshStandardMaterial({ map: rockTex, bumpMap: rockTex, bumpScale: 0.22, roughness: 0.9 });

    for (let z = 25; z > -TRACK_LENGTH - 35; z -= 9) {
      const cx = riverCurveOffset(z);
      [-1, 1].forEach((side) => {
        const bankH = 7 + Math.abs(Math.sin(z * 0.17 + side)) * 11;
        const cliff = new THREE.Mesh(
          new THREE.ConeGeometry(8.5, bankH, 5),
          side === 1 ? cliffMat : rockWallMat
        );
        cliff.position.set(cx + side * (RIVER_HALF_WIDTH + 6.5), bankH * 0.42 - 1, z);
        cliff.rotation.y = z * 0.3;
        scene.add(cliff);

        if (Math.abs(Math.round(z)) % 2 === 0) {
          const tree = createPineTree(1.1 + (Math.abs(z) % 3) * 0.25, '#155E43');
          tree.position.set(cx + side * (RIVER_HALF_WIDTH + 2.5), 0.2, z + 2.5);
          scene.add(tree);
        }
      });
    }

    // Clouds high above gorge
    for (let i = 0; i < 12; i++) {
      const cloud = createCloudCluster(2.2 + (i % 3));
      cloud.position.set(((i % 2 === 0 ? -1 : 1) * (15 + (i * 7) % 25)), 26 + (i % 4) * 3, -i * 30);
      scene.add(cloud);
    }

    // Finish Arch Banner at -TRACK_LENGTH
    const finishZ = -TRACK_LENGTH;
    const fx = riverCurveOffset(finishZ);
    const finishGroup = new THREE.Group();
    finishGroup.position.set(fx, 0, finishZ);
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#FF6B2C', emissive: '#FF6B2C', emissiveIntensity: 0.35 });
    [-6.5, 6.5].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 8, 10), pillarMat);
      p.position.set(px, 4, 0);
      finishGroup.add(p);
    });
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(13.6, 1.5, 0.4),
      new THREE.MeshStandardMaterial({ color: '#22D3EE', emissive: '#0891B2', emissiveIntensity: 0.55 })
    );
    banner.position.set(0, 7.4, 0);
    finishGroup.add(banner);
    scene.add(finishGroup);
  }

  function populateCourse() {
    obstacles.length = 0;
    coinObjects.length = 0;
    checkpointGates.length = 0;

    const rockMat = new THREE.MeshStandardMaterial({ color: '#64748B', roughness: 0.85, flatShading: true });
    const darkRockMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.9, flatShading: true });

    // Rocks & boulders along river
    for (let z = -22; z > -TRACK_LENGTH + 14; z -= 10.5) {
      const cx = riverCurveOffset(z);
      const count = Math.abs(z) > 150 ? 2 : 1;
      for (let k = 0; k < count; k++) {
        const offset = Math.sin(z * 0.77 + k * 2.4) * (RIVER_HALF_WIDTH - 1.6);
        const radius = 0.85 + ((Math.abs(Math.round(z)) + k) % 3) * 0.25;
        const rock = new THREE.Mesh(
          new THREE.DodecahedronGeometry(radius, 0),
          k % 2 === 0 ? rockMat : darkRockMat
        );
        rock.position.set(cx + offset, 0.38, z - k * 3.8);
        rock.rotation.set(z * 0.2, k, z * 0.1);
        rock.castShadow = true;
        scene.add(rock);
        obstacles.push({ mesh: rock, radius: radius + 0.55, hit: false });
      }
    }

    // Glowing Coins
    for (let z = -16; z > -TRACK_LENGTH + 10; z -= 11) {
      const cx = riverCurveOffset(z);
      const offset = Math.cos(z * 0.51) * (RIVER_HALF_WIDTH - 2.1);
      const coin = createCoinMesh();
      coin.position.set(cx + offset, 1.05, z);
      scene.add(coin);
      coinObjects.push({ mesh: coin, collected: false });
    }

    // 6 Checkpoint Gates
    const gateCount = 6;
    for (let i = 1; i <= gateCount; i++) {
      const gz = -(i * (TRACK_LENGTH / (gateCount + 0.5)));
      const gx = riverCurveOffset(gz) + Math.sin(i * 1.4) * 2.6;
      const ring = createCheckpointRing(2.4, '#22D3EE');
      ring.position.set(gx, 1.6, gz);
      scene.add(ring);
      checkpointGates.push({ mesh: ring, passed: false });
    }

    // Trail splash dots behind raft
    const sMat = new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.7 });
    const sGeo = new THREE.SphereGeometry(0.16, 6, 6);
    for (let i = 0; i < 16; i++) {
      const dot = new THREE.Mesh(sGeo, sMat);
      dot.visible = false;
      scene.add(dot);
      splashDots.push({ mesh: dot, life: 0, vx: 0, vy: 0, vz: 0 });
    }
  }

  function emitHud() {
    const progress = Math.min(100, Math.max(0, Math.round((Math.abs(playerZ) / TRACK_LENGTH) * 100)));
    callbacks.onHudUpdate?.({
      score: Math.round(score),
      health: Math.max(0, Math.round(health)),
      maxHealth: 100,
      coins,
      totalCoins: coinObjects.length,
      checkpoints,
      totalCheckpoints: checkpointGates.length,
      progress,
      timer,
      speed: Math.round(speed * 3.1),
      combo,
      cameraMode,
      boostReady: boostCooldown <= 0,
      boostActive: boostActive > 0,
      statusNote: boostActive > 0 ? 'WAVE SURGE BOOST!' : invulnTimer > 0 ? 'Brace — Rapid Impact!' : 'Shivpuri Grade III Rapids',
    });
  }

  function triggerBoost() {
    if (state !== 'playing') return;
    if (boostCooldown <= 0) {
      boostActive = 1.6;
      boostCooldown = 4.2;
      gameAudio.playBoost();
      particles.spawnBurst(raftGroup.position.clone().add(new THREE.Vector3(0, 0.5, 0)), '#22D3EE', 16, 8);
    }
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
      triggerBoost();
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

  function spawnSplash(pos) {
    const slot = splashDots.find((d) => d.life <= 0);
    if (!slot) return;
    slot.mesh.visible = true;
    slot.mesh.position.set(pos.x + (Math.random() - 0.5) * 1.4, 0.25, pos.z + 1.1);
    slot.vx = (Math.random() - 0.5) * 2.5;
    slot.vy = 1.6 + Math.random() * 1.5;
    slot.vz = 2.0;
    slot.life = 0.45;
  }

  let lastTime = performance.now();

  function animate(now) {
    if (disposed) return;
    animId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    // Gentle idle animation during Start / Countdown
    if (state === 'start' || state === 'countdown') {
      const t = now * 0.001;
      raftGroup.position.y = 0.1 + Math.sin(t * 2.5) * 0.06;
      raftGroup.rotation.z = Math.sin(t * 1.8) * 0.04;
      camera.position.set(playerX + Math.sin(t * 0.6) * 0.8, 4.4, playerZ + 8.8);
      camera.lookAt(playerX, 0.8, playerZ - 10);
      renderer.render(scene, camera);
      return;
    }

    if (state !== 'playing') {
      renderer.render(scene, camera);
      return;
    }

    timer += dt;
    // Scroll river flow & keep panoramic canyon horizon centered on raft
    if (riverMat?.map) {
      riverMat.map.offset.y -= dt * (speed * 0.09);
    }
    if (horizonMesh) {
      horizonMesh.position.z = playerZ;
    }
    if (boostCooldown > 0) boostCooldown = Math.max(0, boostCooldown - dt);
    if (boostActive > 0) boostActive = Math.max(0, boostActive - dt);
    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1;
    }

    // Speed & steering physics
    const targetSpeed = boostActive > 0 ? 29 : input.up ? 22 : input.down ? 12 : 16.5;
    speed += (targetSpeed - speed) * Math.min(1, dt * 4);

    const steerDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    playerX += steerDir * 10.5 * dt;
    playerZ -= speed * dt;

    // Constrain to canyon river channel
    const center = riverCurveOffset(playerZ);
    const maxOffset = RIVER_HALF_WIDTH - 1.25;
    if (playerX < center - maxOffset) playerX = center - maxOffset;
    if (playerX > center + maxOffset) playerX = center + maxOffset;

    const bob = Math.sin(timer * 7.5 + playerZ * 0.25) * 0.09;
    raftGroup.position.set(playerX, 0.12 + bob, playerZ);
    raftGroup.rotation.z = THREE.MathUtils.lerp(raftGroup.rotation.z, -steerDir * 0.22, dt * 8);
    raftGroup.rotation.x = THREE.MathUtils.lerp(raftGroup.rotation.x, boostActive > 0 ? 0.1 : 0.02, dt * 6);
    raftGroup.visible = invulnTimer > 0 ? Math.floor(timer * 18) % 2 === 0 : true;

    // Animate paddles
    const paddlePhase = timer * (boostActive > 0 ? 12 : 6.5);
    leftPaddle.rotation.x = Math.sin(paddlePhase) * 0.45;
    rightPaddle.rotation.x = Math.sin(paddlePhase + 0.5) * 0.45;

    // Splash spray
    if (Math.random() < (boostActive > 0 ? 0.85 : 0.45)) {
      spawnSplash(raftGroup.position);
    }
    splashDots.forEach((d) => {
      if (d.life <= 0) return;
      d.life -= dt;
      d.vy -= 7 * dt;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;
      if (d.life <= 0) d.mesh.visible = false;
    });

    // Coin rotation & collection
    for (let i = 0; i < coinObjects.length; i++) {
      const c = coinObjects[i];
      if (c.collected) continue;
      c.mesh.rotation.y += dt * 3;
      if (c.mesh.position.distanceTo(raftGroup.position) < 2.2) {
        c.collected = true;
        c.mesh.visible = false;
        coins += 1;
        combo = comboTimer > 0 ? Math.min(3, combo + 1) : 1;
        comboTimer = 3.5;
        score += 100 * combo;
        gameAudio.playCoin(combo);
        particles.spawnBurst(c.mesh.position, '#FBBF24', 12, 6);
      }
    }

    // Checkpoints
    for (let i = 0; i < checkpointGates.length; i++) {
      const g = checkpointGates[i];
      if (g.passed) continue;
      g.mesh.rotation.z += dt * 1.4;
      if (Math.abs(g.mesh.position.z - playerZ) < 1.8 && Math.abs(g.mesh.position.x - playerX) < 3.1) {
        g.passed = true;
        checkpoints += 1;
        score += 200;
        gameAudio.playCheckpoint();
        particles.spawnBurst(g.mesh.position, '#22D3EE', 18, 9);
        g.mesh.scale.setScalar(1.35);
      }
    }

    // Obstacle collisions
    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      if (ob.hit) continue;
      const dx = ob.mesh.position.x - playerX;
      const dz = ob.mesh.position.z - playerZ;
      if (dx * dx + dz * dz < ob.radius * ob.radius && invulnTimer <= 0) {
        ob.hit = true;
        health = Math.max(0, health - 25);
        invulnTimer = 1.25;
        shakeTimer = 0.35;
        speed = Math.max(8, speed * 0.55);
        gameAudio.playHit();
        particles.spawnBurst(raftGroup.position, '#FFFFFF', 18, 8);
        if (health <= 0) {
          state = 'gameover';
          gameAudio.stopAmbient();
          gameAudio.playGameOver();
          emitHud();
          callbacks.onStateChange?.('gameover');
          callbacks.onGameOver?.('Your raft took too many boulder impacts in the Grade III rapids!', {
            score: Math.round(score),
            coins,
            checkpoints,
            timeSec: Math.round(timer),
          });
          return;
        }
      }
    }

    // Distance score
    score += dt * 14;
    particles.update(dt);

    // Camera follow with FOV speed reaction & impact shake
    const targetFov = boostActive > 0 ? 68 : 58;
    camera.fov += (targetFov - camera.fov) * dt * 5;
    camera.updateProjectionMatrix();

    const shakeX = shakeTimer > 0 ? (Math.random() - 0.5) * 0.45 : 0;
    const shakeY = shakeTimer > 0 ? (Math.random() - 0.5) * 0.35 : 0;
    if (cameraMode === 'pov') {
      camera.position.set(playerX + shakeX * 0.5, 1.35 + bob + shakeY * 0.5, playerZ - 0.55);
      camera.lookAt(riverCurveOffset(playerZ - 14), 0.7, playerZ - 16);
    } else {
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, playerX * 0.85, dt * 5) + shakeX;
      camera.position.y = 4.2 + shakeY;
      camera.position.z = playerZ + 8.6;
      camera.lookAt(playerX, 0.9, playerZ - 12);
    }

    // Check Finish
    if (playerZ <= -TRACK_LENGTH) {
      state = 'completed';
      score += 350 + Math.round(health * 2);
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
        badgeEarned: 'River Explorer',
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
      scene.fog = new THREE.FogExp2('#0D2B36', 0.0085);

      const w = Math.max(320, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera = new THREE.PerspectiveCamera(58, w / h, 0.1, 350);

      renderer = createBaseRenderer(container);
      particles = createParticleSystem(scene);
      buildEnvironment();
      raftGroup = buildRaft();
      raftGroup.position.set(0, 0.12, 0);
      scene.add(raftGroup);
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
          gameAudio.startAmbient('rapids');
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
        gameAudio.startAmbient('rapids');
        callbacks.onStateChange?.('playing');
      }
    },

    setInput(key, active) {
      if (key in input) input[key] = active;
    },

    triggerAction() {
      triggerBoost();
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
