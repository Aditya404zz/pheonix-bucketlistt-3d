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

// 83m Himalayan Bungee Jump 3D Game
// Stand atop the Mohan Chatti cantilevered jump tower 83m above the river canyon.
// Press Space / Jump to dive into freefall, steer A/D/W/S to hit aerial rings & coins
// during the plunge and elastic bungee rebounds, and toggle Chase / First-Person POV (C key).

export function createBungeeController(container, callbacks = {}) {
  const PLATFORM_Y = 83;
  const ANCHOR_POS = new THREE.Vector3(0, PLATFORM_Y + 0.5, -10.5);

  let scene, camera, renderer, particles;
  let animId = null;
  let countdownTimer = null;
  let disposed = false;
  let state = 'start';
  let cameraMode = 'chase'; // 'chase' | 'pov'

  const input = { left: false, right: false, up: false, down: false };

  let jumperGroup, bungeeCordLine, canyonRiverMat;
  let phase = 'ready'; // 'ready' | 'falling' | 'rebound' | 'settling'
  let posX = 0;
  let posY = PLATFORM_Y + 1.1;
  let posZ = -10.2;
  let velY = 0;
  let jumpElapsed = 0;
  let bounceCount = 0;
  let reboundArmed = false;

  let score = 0;
  let coins = 0;
  let checkpoints = 0;
  let timer = 0;
  let combo = 1;
  let comboTimer = 0;
  let hudTickAccum = 0;

  const rings = [];
  const coinObjects = [];
  const windStreaks = [];

  function buildJumper() {
    const group = new THREE.Group();

    const suit = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.85, 0.36),
      new THREE.MeshStandardMaterial({ color: '#FF6B2C', roughness: 0.45 })
    );
    suit.position.y = 0.65;
    group.add(suit);

    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#22D3EE', roughness: 0.3 })
    );
    helmet.position.y = 1.28;
    group.add(helmet);

    // Outstretched arms for swan-dive pose
    [-0.55, 0.55].forEach((ax) => {
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.16, 0.18),
        new THREE.MeshStandardMaterial({ color: '#FBBF24' })
      );
      arm.position.set(ax, 0.9, 0);
      group.add(arm);
    });

    const legs = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.16, 0.72, 10),
      new THREE.MeshStandardMaterial({ color: '#0F172A' })
    );
    legs.position.y = 0.0;
    group.add(legs);

    return group;
  }

  function buildEnvironment() {
    createRealisticHorizonBackdrop(scene, './images/adventures/zipline.jpg', {
      topColor: '#081E38',
      midColor: '#1D5E82',
      bottomColor: '#BAE6FD',
      sunColor: '#FFF5D6',
      sunPosition: new THREE.Vector3(55, 118, -195),
      horizonRadius: 215,
      horizonHeight: 140,
      horizonY: 42,
      photoOpacity: 0.8,
    });

    scene.add(new THREE.HemisphereLight('#E0F2FE', '#0B241E', 1.0));
    const sun = new THREE.DirectionalLight('#FFF5D6', 1.6);
    sun.position.set(45, 110, 35);
    sun.castShadow = true;
    scene.add(sun);

    // Scrolling Emerald Canyon River at y = 0
    canyonRiverMat = createAnimatedWaterMaterial('#0D9488', '#064E4A', 3, 28);
    const river = new THREE.Mesh(new THREE.PlaneGeometry(34, 260), canyonRiverMat);
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, 0.2, -30);
    scene.add(river);

    // Textured Canyon Walls & Pine Cliffs
    const cliffTex = createSurfaceTexture('#334155', '#1E293B', 4, 6);
    const greenTex = createSurfaceTexture('#16543A', '#0D3525', 4, 6);
    const cliffMat = new THREE.MeshStandardMaterial({ map: cliffTex, bumpMap: cliffTex, bumpScale: 0.24, roughness: 0.9 });
    const greenMat = new THREE.MeshStandardMaterial({ map: greenTex, bumpMap: greenTex, bumpScale: 0.2, roughness: 0.9 });

    // Launch cliff on +Z side
    const launchCliff = new THREE.Mesh(new THREE.BoxGeometry(36, PLATFORM_Y, 34), cliffMat);
    launchCliff.position.set(0, PLATFORM_Y / 2, 15);
    scene.add(launchCliff);

    // Opposite canyon cliffs
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const cz = -90 + i * 16;
      const ch = 48 + (i % 4) * 18;
      const cMesh = new THREE.Mesh(
        new THREE.ConeGeometry(20, ch, 5),
        i % 3 === 0 ? greenMat : cliffMat
      );
      cMesh.position.set(side * (26 + (i % 3) * 8), ch * 0.45, cz);
      scene.add(cMesh);

      if (i % 2 === 0) {
        const tree = createPineTree(2.0, '#166534');
        tree.position.set(side * 19, 10 + (i % 4) * 5, cz);
        scene.add(tree);
      }
    }

    // Steel Cantilevered 83m Jump Tower Deck extending out over the gorge
    const steelMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.6, roughness: 0.35 });
    const deckMat = new THREE.MeshStandardMaterial({ color: '#FF6B2C', roughness: 0.5 });

    const walkway = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.5, 14), steelMat);
    walkway.position.set(0, PLATFORM_Y - 0.25, -4);
    scene.add(walkway);

    const tipPad = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.55, 2.2), deckMat);
    tipPad.position.set(0, PLATFORM_Y - 0.22, -10.5);
    scene.add(tipPad);

    // Side safety railings
    [-1.45, 1.45].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 13.5), steelMat);
      rail.position.set(rx, PLATFORM_Y + 0.6, -3.8);
      scene.add(rail);
    });

    // Clouds high in canyon sky
    for (let i = 0; i < 12; i++) {
      const c = createCloudCluster(2.4 + (i % 3));
      c.position.set((i % 2 === 0 ? -1 : 1) * (24 + (i * 5) % 18), 55 + (i % 4) * 10, -25 - i * 16);
      scene.add(c);
    }

    // Dynamic Elastic Bungee Cord Line
    const cordGeo = new THREE.BufferGeometry().setFromPoints([ANCHOR_POS, new THREE.Vector3(0, PLATFORM_Y, -10.2)]);
    const cordMat = new THREE.LineBasicMaterial({ color: '#FBBF24', linewidth: 2 });
    bungeeCordLine = new THREE.Line(cordGeo, cordMat);
    scene.add(bungeeCordLine);
  }

  function populateCourse() {
    rings.length = 0;
    coinObjects.length = 0;
    windStreaks.length = 0;

    // 4 Aerial Rings along the 83m vertical drop zone
    const heights = [64, 46, 28, 14];
    heights.forEach((ry, idx) => {
      const rx = (idx % 2 === 0 ? 1 : -1) * (2.5 + idx * 0.6);
      const rz = -12.5 + (idx % 2 === 0 ? -1.5 : 1.5);
      const ring = createCheckpointRing(3.6, idx % 2 === 0 ? '#22D3EE' : '#FF6B2C');
      ring.rotation.x = Math.PI / 2; // Horizontal ring for vertical plunge!
      ring.position.set(rx, ry, rz);
      scene.add(ring);
      rings.push({ mesh: ring, passed: false });
    });

    // Vertical ribbon of 16 glowing coins in plunge & rebound zones
    for (let i = 0; i < 16; i++) {
      const cy = 72 - i * 4.0;
      const cx = Math.sin(i * 0.75) * 3.8;
      const cz = -12.5 + Math.cos(i * 0.6) * 2.2;
      const coin = createCoinMesh();
      coin.scale.setScalar(1.3);
      coin.position.set(cx, cy, cz);
      scene.add(coin);
      coinObjects.push({ mesh: coin, collected: false });
    }

    // Vertical wind streaks
    const sGeo = new THREE.BoxGeometry(0.06, 2.4, 0.06);
    const sMat = new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.45 });
    for (let i = 0; i < 32; i++) {
      const s = new THREE.Mesh(sGeo, sMat);
      s.position.set((Math.random() - 0.5) * 16, 10 + Math.random() * 72, -12 + (Math.random() - 0.5) * 16);
      scene.add(s);
      windStreaks.push(s);
    }
  }

  function triggerJump() {
    if (state !== 'playing') return;
    if (phase === 'ready') {
      phase = 'falling';
      posZ = -12.2;
      velY = -4;
      gameAudio.playBoost();
      particles.spawnBurst(jumperGroup.position, '#FF6B2C', 18, 9);
    }
  }

  function emitHud() {
    const progress =
      phase === 'ready'
        ? 0
        : phase === 'falling'
        ? Math.min(55, Math.round(((PLATFORM_Y - posY) / 76) * 55))
        : phase === 'rebound'
        ? Math.min(95, 55 + bounceCount * 20)
        : 100;

    const statusNote =
      phase === 'ready'
        ? 'Press SPACE or JUMP to dive 83m into the canyon!'
        : phase === 'falling'
        ? 'FREEFALL! Steer A/D through the aerial rings!'
        : phase === 'rebound'
        ? `ELASTIC REBOUND #${bounceCount}! Grab remaining coins!`
        : 'Safe Canyon Suspension — Great Jump!';

    callbacks.onHudUpdate?.({
      score: Math.round(score),
      health: 100,
      maxHealth: 100,
      coins,
      totalCoins: coinObjects.length,
      checkpoints,
      totalCheckpoints: rings.length,
      progress,
      timer,
      altitude: Math.max(0, Math.round(posY)),
      speed: Math.round(Math.abs(velY) * 3.6),
      combo,
      cameraMode,
      boostReady: phase === 'ready',
      statusNote,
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
      jumperGroup.position.set(0, PLATFORM_Y + 1.0, -10.2);
      camera.position.set(Math.sin(t * 0.6) * 2.5, PLATFORM_Y + 3.2, -2.5);
      camera.lookAt(0, PLATFORM_Y - 12, -16);
      renderer.render(scene, camera);
      return;
    }

    if (state !== 'playing') {
      renderer.render(scene, camera);
      return;
    }

    timer += dt;
    if (canyonRiverMat?.map) {
      canyonRiverMat.map.offset.y -= dt * 1.4;
    }
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1;
    }

    // Steering in air
    const mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const mz = (input.down ? 1 : 0) - (input.up ? 1 : 0);

    if (phase === 'ready') {
      posX = THREE.MathUtils.clamp(posX + mx * 2.2 * dt, -1.0, 1.0);
      if (input.up) triggerJump();
    } else if (phase === 'falling' || phase === 'rebound') {
      jumpElapsed += dt;
      posX = THREE.MathUtils.clamp(posX + mx * 11 * dt, -7.5, 7.5);
      posZ = THREE.MathUtils.clamp(posZ + mz * 8 * dt, -18, -7);

      // Gravity + elastic bungee cord restoration below y = 34
      const gravity = -24.5;
      let springAccel = 0;
      if (posY < 34) {
        const stretch = 34 - posY;
        springAccel = stretch * 2.85;
      }
      velY += (gravity + springAccel) * dt;
      velY *= 0.992; // air damping
      posY += velY * dt;

      if (posY < 6.2) {
        posY = 6.2;
        velY = Math.abs(velY) * 0.72 + 12;
      }

      if (velY < -2) {
        reboundArmed = true;
      }

      if (phase === 'falling' && ((velY > 2 && posY < 26) || jumpElapsed > 4.5)) {
        phase = 'rebound';
        bounceCount = 1;
        reboundArmed = false;
        score += 200;
        gameAudio.playCheckpoint();
      } else if (phase === 'rebound' && reboundArmed && velY > 1 && posY < 24) {
        bounceCount += 1;
        reboundArmed = false;
      }

      if (phase === 'rebound' && jumpElapsed > 8.5) {
        phase = 'settling';
        state = 'completed';
        score += 400;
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
          badgeEarned: 'Gravity Explorer',
        });
        return;
      }

      score += dt * 22;
    }

    jumperGroup.position.set(posX, posY, posZ);
    if (phase === 'falling' || phase === 'rebound') {
      jumperGroup.rotation.x = THREE.MathUtils.lerp(jumperGroup.rotation.x, Math.PI * 0.85, dt * 4);
      jumperGroup.rotation.z = -mx * 0.35;
    }

    // Update bungee cord line vertices
    const cordPositions = bungeeCordLine.geometry.attributes.position;
    cordPositions.setXYZ(0, ANCHOR_POS.x, ANCHOR_POS.y, ANCHOR_POS.z);
    cordPositions.setXYZ(1, posX, posY, posZ);
    cordPositions.needsUpdate = true;

    // Wind streaks
    if (phase !== 'ready') {
      windStreaks.forEach((s) => {
        s.position.y -= velY * 0.65 * dt;
        if (s.position.y > PLATFORM_Y + 4) s.position.y = 8;
        if (s.position.y < 6) s.position.y = PLATFORM_Y;
      });
    }

    // Coins
    for (let i = 0; i < coinObjects.length; i++) {
      const c = coinObjects[i];
      if (c.collected) continue;
      c.mesh.rotation.y += dt * 3;
      if (c.mesh.position.distanceTo(jumperGroup.position) < 3.0) {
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

    // Aerial Rings
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      if (r.passed) continue;
      r.mesh.rotation.z += dt * 1.4;
      if (r.mesh.position.distanceTo(jumperGroup.position) < 4.5) {
        r.passed = true;
        checkpoints += 1;
        score += 250;
        gameAudio.playCheckpoint();
        particles.spawnBurst(r.mesh.position, '#22D3EE', 18, 9);
        r.mesh.scale.setScalar(1.3);
      }
    }

    particles.update(dt);

    // Chase vs First-Person GoPro POV Camera with freefall wind micro-shake
    const targetFov = Math.abs(velY) > 18 ? 78 : 62;
    camera.fov += (targetFov - camera.fov) * dt * 4;
    camera.updateProjectionMatrix();

    const freefallShake = Math.abs(velY) > 20 ? (Math.random() - 0.5) * 0.28 : 0;
    if (cameraMode === 'pov') {
      camera.position.set(posX + freefallShake, posY + 0.4, posZ - 0.3 + freefallShake);
      camera.lookAt(posX, Math.max(0, posY - 22), posZ - 1.5);
    } else {
      camera.position.lerp(new THREE.Vector3(posX * 0.7 + freefallShake, posY + 5.2, posZ + 9.5), dt * 6);
      camera.lookAt(posX, Math.max(2, posY - 8), posZ - 2);
    }

    hudTickAccum += dt;
    if (hudTickAccum >= 0.07) {
      hudTickAccum = 0;
      emitHud();
    }

    renderer.render(scene, camera);
  }

  return {
    mount() {
      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2('#1C4E6E', 0.0042);

      const w = Math.max(320, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera = new THREE.PerspectiveCamera(62, w / h, 0.1, 360);

      renderer = createBaseRenderer(container);
      particles = createParticleSystem(scene);
      buildEnvironment();
      jumperGroup = buildJumper();
      jumperGroup.position.set(posX, posY, posZ);
      scene.add(jumperGroup);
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
      }, 700);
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
