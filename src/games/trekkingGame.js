import * as THREE from 'three';
import { gameAudio } from './gameAudio';
import {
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

// Mountain Trekking 3D Game
// Player hikes up a winding Himalayan mountain ridge trail toward a glowing summit overlook,
// dodging boulders & logs, jumping obstacles with Spacebar, managing stamina, and collecting tokens.

export function createTrekkingController(container, callbacks = {}) {
  const TRAIL_LENGTH = 360;
  const TRAIL_HALF_WIDTH = 4.5;

  let scene, camera, renderer, particles;
  let animId = null;
  let countdownTimer = null;
  let disposed = false;
  let state = 'start';
  let cameraMode = 'chase';

  const input = { left: false, right: false, up: false, down: false, jump: false };

  let hikerGroup, leftLeg, rightLeg, leftArm, rightArm, horizonMesh;
  let playerX = 0;
  let playerZ = 0;
  let jumpY = 0;
  let jumpVel = 0;
  let isGrounded = true;

  let speed = 13;
  let stamina = 100;
  let score = 0;
  let coins = 0;
  let checkpoints = 0;
  let timer = 0;
  let invulnTimer = 0;
  let shakeTimer = 0;
  let combo = 1;
  let comboTimer = 0;
  let hudTickAccum = 0;

  const obstacles = [];
  const coinObjects = [];
  const staminaPacks = [];
  const checkpointMarkers = [];

  function getTrailCenterX(z) {
    return Math.sin(z * 0.038) * 3.4;
  }

  function getTrailElevation(z) {
    // Steady climb up the mountain ridge
    return Math.abs(z) * 0.145 + Math.sin(z * 0.06) * 0.55;
  }

  function buildHiker() {
    const group = new THREE.Group();

    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.72, 0.36),
      new THREE.MeshStandardMaterial({ color: '#FF6B2C', roughness: 0.5 })
    );
    torso.position.y = 1.15;
    torso.castShadow = true;
    group.add(torso);

    // Trekking backpack
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.62, 0.32),
      new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.75 })
    );
    pack.position.set(0, 1.18, 0.28);
    group.add(pack);

    // Beanie / head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#FDE68A', roughness: 0.45 })
    );
    head.position.y = 1.72;
    group.add(head);

    const legMat = new THREE.MeshStandardMaterial({ color: '#334155' });
    leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.75, 8), legMat);
    leftLeg.position.set(-0.15, 0.42, 0);
    group.add(leftLeg);

    rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.75, 8), legMat);
    rightLeg.position.set(0.15, 0.42, 0);
    group.add(rightLeg);

    const poleMat = new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.6 });
    leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 6), poleMat);
    leftArm.position.set(-0.42, 0.72, -0.18);
    leftArm.rotation.x = 0.25;
    group.add(leftArm);

    rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 6), poleMat);
    rightArm.position.set(0.42, 0.72, -0.18);
    rightArm.rotation.x = 0.25;
    group.add(rightArm);

    return group;
  }

  function buildEnvironment() {
    horizonMesh = createRealisticHorizonBackdrop(scene, './images/adventures/trekking.jpg', {
      topColor: '#0E2439',
      midColor: '#2B627B',
      bottomColor: '#FDE68A',
      sunColor: '#FFF3C4',
      sunPosition: new THREE.Vector3(55, 110, -240),
      horizonRadius: 230,
      horizonHeight: 135,
      horizonY: 32,
      photoOpacity: 0.82,
    });

    scene.add(new THREE.HemisphereLight('#FEF3C7', '#132A20', 0.98));
    const sun = new THREE.DirectionalLight('#FFE4B5', 1.55);
    sun.position.set(40, 80, 20);
    sun.castShadow = true;
    scene.add(sun);

    // Textured Mountain Ridge Terrain Ribbon
    const segZ = 200;
    const terrainGeo = new THREE.PlaneGeometry(54, TRAIL_LENGTH + 90, 28, segZ);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    const cols = [];
    const cTrail = new THREE.Color('#9A7B56');
    const cGrass = new THREE.Color('#1E5644');
    const cRock = new THREE.Color('#475569');
    const cSnow = new THREE.Color('#F1F5F9');

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i) - TRAIL_LENGTH / 2 - 10;
      const cx = getTrailCenterX(lz);
      const worldX = lx + cx;
      pos.setX(i, worldX);
      pos.setZ(i, lz);

      const baseY = getTrailElevation(lz);
      const distFromPath = Math.abs(lx);
      let y = baseY;
      if (distFromPath > TRAIL_HALF_WIDTH) {
        y += Math.pow((distFromPath - TRAIL_HALF_WIDTH) * 0.55, 1.3) * (lx > 0 ? 1 : -0.35);
      }
      pos.setY(i, y);

      const c =
        distFromPath <= TRAIL_HALF_WIDTH
          ? cTrail
          : y > 52
          ? cSnow
          : distFromPath > 14
          ? cRock
          : cGrass;
      cols.push(c.r, c.g, c.b);
    }
    terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    terrainGeo.computeVertexNormals();

    const trailTex = createSurfaceTexture('#FFFFFF', '#94A3B8', 8, 32);
    const terrain = new THREE.Mesh(
      terrainGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        map: trailTex,
        bumpMap: trailTex,
        bumpScale: 0.22,
        roughness: 0.92,
      })
    );
    terrain.receiveShadow = true;
    scene.add(terrain);

    // Pine forests flanking the trail
    for (let z = 5; z > -TRAIL_LENGTH - 15; z -= 10) {
      const cx = getTrailCenterX(z);
      const ey = getTrailElevation(z);
      [-1, 1].forEach((side) => {
        const tree = createPineTree(1.25 + (Math.abs(z) % 3) * 0.3, '#14532D');
        tree.position.set(cx + side * (TRAIL_HALF_WIDTH + 2.4), ey + (side > 0 ? 0.6 : -0.4), z);
        scene.add(tree);
      });
    }

    // Distant snow peaks
    const peakMat = new THREE.MeshStandardMaterial({ color: '#334155', flatShading: true });
    const snowMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', flatShading: true });
    for (let i = 0; i < 8; i++) {
      const px = (i % 2 === 0 ? -1 : 1) * (42 + (i * 9) % 25);
      const pz = -40 - i * 48;
      const ph = 48 + (i % 3) * 18;
      const py = getTrailElevation(pz);
      const peak = new THREE.Mesh(new THREE.ConeGeometry(22, ph, 6), peakMat);
      peak.position.set(px, py + ph * 0.35, pz);
      scene.add(peak);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(9.5, ph * 0.35, 6), snowMat);
      cap.position.set(px, py + ph * 0.68, pz);
      scene.add(cap);
    }

    // Clouds
    for (let i = 0; i < 10; i++) {
      const c = createCloudCluster(2.4);
      c.position.set((i % 2 === 0 ? -1 : 1) * 26, getTrailElevation(-i * 35) + 22, -i * 36);
      scene.add(c);
    }

    // Summit Overlook Platform & Beacon at -TRAIL_LENGTH
    const sumZ = -TRAIL_LENGTH;
    const sumX = getTrailCenterX(sumZ);
    const sumY = getTrailElevation(sumZ);
    const summitGroup = new THREE.Group();
    summitGroup.position.set(sumX, sumY, sumZ);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(7, 8, 0.6, 24),
      new THREE.MeshStandardMaterial({ color: '#FF6B2C', emissive: '#EA580C', emissiveIntensity: 0.4 })
    );
    summitGroup.add(pad);

    const spire = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.6, 0),
      new THREE.MeshStandardMaterial({ color: '#C8F169', emissive: '#C8F169', emissiveIntensity: 0.7 })
    );
    spire.position.y = 4.2;
    summitGroup.add(spire);
    scene.add(summitGroup);
  }

  function populateCourse() {
    obstacles.length = 0;
    coinObjects.length = 0;
    staminaPacks.length = 0;
    checkpointMarkers.length = 0;

    const rockMat = new THREE.MeshStandardMaterial({ color: '#64748B', roughness: 0.85, flatShading: true });
    const logMat = new THREE.MeshStandardMaterial({ color: '#5C3A21', roughness: 0.9 });

    // Obstacles: rocks and jumpable fallen logs
    for (let z = -20; z > -TRAIL_LENGTH + 14; z -= 12.5) {
      const cx = getTrailCenterX(z);
      const ey = getTrailElevation(z);
      const isLog = Math.abs(Math.round(z)) % 2 === 0;
      const offset = Math.sin(z * 0.63) * (TRAIL_HALF_WIDTH - 1.5);

      if (isLog) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 3.2, 8), logMat);
        log.rotation.z = Math.PI / 2;
        log.position.set(cx + offset * 0.5, ey + 0.32, z);
        scene.add(log);
        obstacles.push({ mesh: log, x: cx + offset * 0.5, z, y: ey, radius: 1.35, jumpable: true, hit: false });
      } else {
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9, 0), rockMat);
        rock.position.set(cx + offset, ey + 0.65, z);
        scene.add(rock);
        obstacles.push({ mesh: rock, x: cx + offset, z, y: ey, radius: 1.25, jumpable: true, hit: false });
      }
    }

    // Coins & Energy Water Flasks
    for (let z = -14; z > -TRAIL_LENGTH + 10; z -= 10) {
      const cx = getTrailCenterX(z);
      const ey = getTrailElevation(z);
      const offset = Math.cos(z * 0.48) * (TRAIL_HALF_WIDTH - 1.4);

      if (Math.abs(Math.round(z)) % 40 === 0) {
        const flask = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.32, 0.85, 10),
          new THREE.MeshStandardMaterial({ color: '#22D3EE', emissive: '#06B6D4', emissiveIntensity: 0.7 })
        );
        flask.position.set(cx + offset, ey + 0.9, z);
        scene.add(flask);
        staminaPacks.push({ mesh: flask, collected: false });
      } else {
        const coin = createCoinMesh();
        coin.position.set(cx + offset, ey + 1.0, z);
        scene.add(coin);
        coinObjects.push({ mesh: coin, collected: false });
      }
    }

    // 6 Trail Checkpoints
    for (let i = 1; i <= 6; i++) {
      const gz = -(i * (TRAIL_LENGTH / 6.8));
      const gx = getTrailCenterX(gz);
      const gy = getTrailElevation(gz);
      const ring = createCheckpointRing(2.6, '#FF6B2C');
      ring.position.set(gx, gy + 2.2, gz);
      scene.add(ring);
      checkpointMarkers.push({ mesh: ring, passed: false });
    }
  }

  function triggerJump() {
    if (state !== 'playing') return;
    if (isGrounded && stamina > 6) {
      isGrounded = false;
      jumpVel = 9.2;
      stamina = Math.max(0, stamina - 6);
      gameAudio.playBoost();
    }
  }

  function emitHud() {
    const progress = Math.min(100, Math.max(0, Math.round((Math.abs(playerZ) / TRAIL_LENGTH) * 100)));
    const distanceRemaining = Math.max(0, Math.round((TRAIL_LENGTH - Math.abs(playerZ)) * 4.5));
    callbacks.onHudUpdate?.({
      score: Math.round(score),
      health: Math.max(0, Math.round(stamina)),
      maxHealth: 100,
      healthLabel: 'Stamina',
      coins,
      totalCoins: coinObjects.length,
      checkpoints,
      totalCheckpoints: checkpointMarkers.length,
      progress,
      timer,
      distanceRemaining,
      combo,
      cameraMode,
      statusNote:
        stamina < 25
          ? 'Low Stamina! Grab cyan flasks or release W to recover'
          : 'Climb to the Himalayan Summit! Spacebar to Jump logs',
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
      input.jump = true;
      triggerJump();
    }
  }

  function handleKeyUp(e) {
    if (e.code === 'Space' && (state === 'playing' || state === 'countdown')) e.preventDefault();
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') input.left = false;
    if (k === 'arrowright' || k === 'd') input.right = false;
    if (k === 'arrowup' || k === 'w') input.up = false;
    if (k === 'arrowdown' || k === 's') input.down = false;
    if (e.code === 'Space') input.jump = false;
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
      const ey = getTrailElevation(playerZ);
      hikerGroup.position.set(playerX, ey, playerZ);
      camera.position.set(playerX + Math.sin(t * 0.5) * 1.1, ey + 3.4, playerZ + 7.5);
      camera.lookAt(playerX, ey + 1.4, playerZ - 12);
      renderer.render(scene, camera);
      return;
    }

    if (state !== 'playing') {
      renderer.render(scene, camera);
      return;
    }

    timer += dt;
    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1;
    }

    // Sprint vs steady pace & stamina recovery
    const sprinting = input.up && stamina > 10;
    const targetSpeed = sprinting ? 19.5 : input.down ? 9 : 13.5;
    speed = THREE.MathUtils.lerp(speed, targetSpeed, dt * 5);

    if (sprinting) {
      stamina = Math.max(0, stamina - 10 * dt);
    } else {
      stamina = Math.min(100, stamina + 4.5 * dt);
    }

    const steerDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    playerX += steerDir * 8.5 * dt;
    playerZ -= speed * dt;

    const cx = getTrailCenterX(playerZ);
    const maxOff = TRAIL_HALF_WIDTH - 0.8;
    playerX = THREE.MathUtils.clamp(playerX, cx - maxOff, cx + maxOff);

    // Jump physics
    if (!isGrounded) {
      jumpY += jumpVel * dt;
      jumpVel -= 24 * dt;
      if (jumpY <= 0) {
        jumpY = 0;
        jumpVel = 0;
        isGrounded = true;
      }
    }

    const groundY = getTrailElevation(playerZ);
    hikerGroup.position.set(playerX, groundY + jumpY, playerZ);
    hikerGroup.rotation.z = THREE.MathUtils.lerp(hikerGroup.rotation.z, -steerDir * 0.14, dt * 8);
    hikerGroup.visible = invulnTimer > 0 ? Math.floor(timer * 18) % 2 === 0 : true;

    // Stride animation
    const stride = isGrounded ? Math.sin(timer * (sprinting ? 14 : 9)) * 0.45 : 0.35;
    leftLeg.rotation.x = stride;
    rightLeg.rotation.x = -stride;
    leftArm.rotation.x = 0.25 - stride * 0.5;
    rightArm.rotation.x = 0.25 + stride * 0.5;

    // Coins
    for (let i = 0; i < coinObjects.length; i++) {
      const c = coinObjects[i];
      if (c.collected) continue;
      c.mesh.rotation.y += dt * 3;
      if (c.mesh.position.distanceTo(hikerGroup.position.clone().add(new THREE.Vector3(0, 1, 0))) < 2.0) {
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

    // Stamina Flasks
    for (let i = 0; i < staminaPacks.length; i++) {
      const f = staminaPacks[i];
      if (f.collected) continue;
      f.mesh.rotation.y += dt * 2.5;
      if (f.mesh.position.distanceTo(hikerGroup.position.clone().add(new THREE.Vector3(0, 1, 0))) < 2.0) {
        f.collected = true;
        f.mesh.visible = false;
        stamina = Math.min(100, stamina + 35);
        score += 80;
        gameAudio.playCheckpoint();
        particles.spawnBurst(f.mesh.position, '#22D3EE', 12, 6);
      }
    }

    // Checkpoints
    for (let i = 0; i < checkpointMarkers.length; i++) {
      const g = checkpointMarkers[i];
      if (g.passed) continue;
      g.mesh.rotation.z += dt * 1.3;
      if (Math.abs(g.mesh.position.z - playerZ) < 2.2) {
        g.passed = true;
        checkpoints += 1;
        score += 200;
        gameAudio.playCheckpoint();
        particles.spawnBurst(g.mesh.position, '#FF6B2C', 16, 8);
        g.mesh.scale.setScalar(1.3);
      }
    }

    // Obstacles
    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      if (ob.hit) continue;
      const dx = ob.x - playerX;
      const dz = ob.z - playerZ;
      if (dx * dx + dz * dz < ob.radius * ob.radius && jumpY < 0.75 && invulnTimer <= 0) {
        ob.hit = true;
        stamina = Math.max(0, stamina - 25);
        invulnTimer = 1.2;
        shakeTimer = 0.3;
        speed = 7;
        gameAudio.playHit();
        particles.spawnBurst(hikerGroup.position, '#FF6B2C', 14, 7);
        if (stamina <= 0) {
          state = 'gameover';
          gameAudio.stopAmbient();
          gameAudio.playGameOver();
          emitHud();
          callbacks.onStateChange?.('gameover');
          callbacks.onGameOver?.('You ran out of stamina on the steep mountain trail!', {
            score: Math.round(score),
            coins,
            checkpoints,
            timeSec: Math.round(timer),
          });
          return;
        }
      }
    }

    score += dt * 14;
    particles.update(dt);

    const shakeX = shakeTimer > 0 ? (Math.random() - 0.5) * 0.35 : 0;
    const stepBob = isGrounded ? Math.abs(Math.sin(timer * (sprinting ? 12 : 8))) * 0.08 : 0;
    if (horizonMesh) {
      horizonMesh.position.z = playerZ;
      horizonMesh.position.y = groundY + 26;
    }
    if (cameraMode === 'pov') {
      camera.position.set(playerX + shakeX * 0.4, groundY + jumpY + 1.68 + stepBob, playerZ - 0.35);
      camera.lookAt(getTrailCenterX(playerZ - 12), getTrailElevation(playerZ - 12) + 1.2 + stepBob * 0.5, playerZ - 12);
    } else {
      camera.position.lerp(new THREE.Vector3(playerX * 0.8 + shakeX, groundY + 3.5 + stepBob * 0.4, playerZ + 7.2), dt * 6);
      camera.lookAt(playerX, groundY + 1.8, playerZ - 11);
    }

    // Summit Finish
    if (playerZ <= -TRAIL_LENGTH) {
      state = 'completed';
      score += 360 + Math.round(stamina * 2);
      gameAudio.stopAmbient();
      gameAudio.playVictory();
      emitHud();
      callbacks.onStateChange?.('completed');
      callbacks.onComplete?.({
        score: Math.round(score),
        coins,
        checkpoints,
        totalCheckpoints: checkpointMarkers.length,
        timeSec: Math.round(timer),
        badgeEarned: 'Mountain Explorer',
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
      scene.fog = new THREE.FogExp2('#1A323F', 0.0075);

      const w = Math.max(320, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera = new THREE.PerspectiveCamera(58, w / h, 0.1, 380);

      renderer = createBaseRenderer(container);
      particles = createParticleSystem(scene);
      buildEnvironment();
      hikerGroup = buildHiker();
      scene.add(hikerGroup);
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
      triggerJump();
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
