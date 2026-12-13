import * as THREE from 'three';
import { gameAudio } from './gameAudio';
import {
  createBaseRenderer,
  createParticleSystem,
  createPineTree,
  createRealisticHorizonBackdrop,
  createSurfaceTexture,
  disposeSceneResources,
} from './gameHelpers';

// Forest Camping 3D Interactive Game
// Explore a starry Himalayan forest clearing at night with a glowing lantern,
// collect firewood & camping supplies, pitch your tent at the camp pad, and light the campfire!

export function createCampingController(container, callbacks = {}) {
  const ARENA_RADIUS = 19;

  let scene, camera, renderer, particles;
  let animId = null;
  let countdownTimer = null;
  let celebrationTimeout = null;
  let disposed = false;
  let state = 'start';

  const input = { left: false, right: false, up: false, down: false, action: false };

  let camperGroup, camperLantern, tentGroup, firepitGroup, campfireFlames, fireLight;
  let playerX = 0;
  let playerZ = 7.5;
  let playerYaw = Math.PI;

  let firewoodCount = 0;
  const firewoodTarget = 4;
  let gearCount = 0;
  const gearTarget = 3;
  let tentBuilt = false;
  let fireLit = false;

  let score = 0;
  let timer = 0;
  let hudTickAccum = 0;

  let customHint = '';
  let customHintTimer = 0;

  const collectibles = [];
  const fireflies = [];
  const emberParticles = [];
  const emberGeo = new THREE.SphereGeometry(0.06, 5, 5);
  const emberMat = new THREE.MeshBasicMaterial({ color: '#FBBF24' });

  const TENT_POS = new THREE.Vector3(-4.5, 0, -2.5);
  const FIREPIT_POS = new THREE.Vector3(2.2, 0, -1.8);

  function buildCamper() {
    const group = new THREE.Group();

    const jacket = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.72, 0.36),
      new THREE.MeshStandardMaterial({ color: '#FBBF24', roughness: 0.5 })
    );
    jacket.position.y = 0.95;
    jacket.castShadow = true;
    group.add(jacket);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#FDE68A', roughness: 0.45 })
    );
    head.position.y = 1.5;
    group.add(head);

    const legs = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.22, 0.6, 10),
      new THREE.MeshStandardMaterial({ color: '#1E293B' })
    );
    legs.position.y = 0.3;
    group.add(legs);

    // Handheld Lantern
    const lanternMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 0.28, 8),
      new THREE.MeshBasicMaterial({ color: '#FEF08A' })
    );
    lanternMesh.position.set(0.38, 0.9, -0.25);
    group.add(lanternMesh);

    camperLantern = new THREE.PointLight('#FDE047', 1.6, 11);
    camperLantern.position.set(0.38, 1.0, -0.35);
    group.add(camperLantern);

    return group;
  }

  function buildEnvironment() {
    createRealisticHorizonBackdrop(scene, './images/adventures/camping.jpg', {
      topColor: '#02050D',
      midColor: '#0A1628',
      bottomColor: '#132A2E',
      sunColor: '#F8FAFC',
      sunPosition: new THREE.Vector3(-42, 54, -95),
      horizonRadius: 120,
      horizonHeight: 72,
      horizonY: 16,
      photoOpacity: 0.58,
    });

    scene.add(new THREE.HemisphereLight('#94A3B8', '#071410', 0.52));
    const moonLight = new THREE.DirectionalLight('#CBD5E1', 0.72);
    moonLight.position.set(-25, 45, -18);
    moonLight.castShadow = true;
    scene.add(moonLight);

    const starGeo = new THREE.BufferGeometry();
    const starPositions = [];
    for (let i = 0; i < 280; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 135;
      starPositions.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) + 12,
        r * Math.sin(phi) * Math.sin(theta)
      );
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#F8FAFC', size: 0.9 })));

    // Textured Forest Floor Meadow
    const grassTex = createSurfaceTexture('#123326', '#091E16', 8, 8);
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(ARENA_RADIUS + 8, 48),
      new THREE.MeshStandardMaterial({
        map: grassTex,
        bumpMap: grassTex,
        bumpScale: 0.16,
        roughness: 0.94,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Dense Perimeter Pine Forest
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2;
      const rad = ARENA_RADIUS + 1.2 + (i % 3) * 2.1;
      const tree = createPineTree(1.5 + (i % 4) * 0.35, i % 2 === 0 ? '#0F4C3A' : '#14532D');
      tree.position.set(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
      scene.add(tree);
    }

    // Tent Pad Marker + Unpitched -> Pitched 3D Tent
    const padRing = new THREE.Mesh(
      new THREE.RingGeometry(1.7, 2.0, 28),
      new THREE.MeshBasicMaterial({ color: '#4ADE80', side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    padRing.rotation.x = -Math.PI / 2;
    padRing.position.set(TENT_POS.x, 0.04, TENT_POS.z);
    scene.add(padRing);

    tentGroup = new THREE.Group();
    tentGroup.position.copy(TENT_POS);
    const tentBody = new THREE.Mesh(
      new THREE.ConeGeometry(2.1, 2.3, 4),
      new THREE.MeshStandardMaterial({ color: '#FF6B2C', emissive: '#7C2D12', emissiveIntensity: 0.35, roughness: 0.65 })
    );
    tentBody.position.y = 1.15;
    tentBody.rotation.y = Math.PI / 4;
    tentBody.castShadow = true;
    tentGroup.add(tentBody);
    tentGroup.visible = false; // Revealed when built!
    scene.add(tentGroup);

    // Stone Firepit Ring
    firepitGroup = new THREE.Group();
    firepitGroup.position.copy(FIREPIT_POS);
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#64748B', roughness: 0.9, flatShading: true });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), stoneMat);
      stone.position.set(Math.cos(a) * 1.05, 0.16, Math.sin(a) * 1.05);
      firepitGroup.add(stone);
    }
    const fireRing = new THREE.Mesh(
      new THREE.RingGeometry(1.35, 1.6, 24),
      new THREE.MeshBasicMaterial({ color: '#FBBF24', side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
    );
    fireRing.rotation.x = -Math.PI / 2;
    fireRing.position.y = 0.04;
    firepitGroup.add(fireRing);

    // Animated Campfire Flames (initially hidden until lit)
    campfireFlames = new THREE.Group();
    const flameColors = ['#FF6B2C', '#FBBF24', '#FEF08A'];
    flameColors.forEach((col, idx) => {
      const f = new THREE.Mesh(
        new THREE.ConeGeometry(0.55 - idx * 0.13, 1.35 - idx * 0.2, 6),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 })
      );
      f.position.y = 0.68 - idx * 0.08;
      campfireFlames.add(f);
    });
    campfireFlames.visible = false;
    firepitGroup.add(campfireFlames);

    fireLight = new THREE.PointLight('#FF7A1A', 0, 22);
    fireLight.position.set(0, 1.3, 0);
    firepitGroup.add(fireLight);
    scene.add(firepitGroup);

    // Glowing Fireflies drifting around forest
    const ffGeo = new THREE.SphereGeometry(0.08, 6, 6);
    const ffMat = new THREE.MeshBasicMaterial({ color: '#C8F169' });
    for (let i = 0; i < 24; i++) {
      const ff = new THREE.Mesh(ffGeo, ffMat);
      const a = Math.random() * Math.PI * 2;
      const r = 3 + Math.random() * 14;
      ff.position.set(Math.cos(a) * r, 1.0 + Math.random() * 2.6, Math.sin(a) * r);
      scene.add(ff);
      fireflies.push({ mesh: ff, basePos: ff.position.clone(), phase: Math.random() * 10 });
    }
  }

  function populateItems() {
    collectibles.length = 0;

    // 4 Firewood bundles
    const woodCoords = [
      [-11, 5],
      [10, 7],
      [-12, -9],
      [11, -10],
    ];
    const woodMat = new THREE.MeshStandardMaterial({ color: '#92400E', emissive: '#B45309', emissiveIntensity: 0.25 });
    woodCoords.forEach(([x, z], idx) => {
      const group = new THREE.Group();
      for (let k = 0; k < 3; k++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.1, 7), woodMat);
        log.rotation.z = Math.PI / 2;
        log.position.set(0, 0.15 + (k === 2 ? 0.22 : 0), k === 1 ? 0.24 : k === 2 ? 0.12 : 0);
        group.add(log);
      }
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.85, 1.02, 20),
        new THREE.MeshBasicMaterial({ color: '#FBBF24', side: THREE.DoubleSide })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.05;
      group.add(halo);
      group.position.set(x, 0, z);
      scene.add(group);
      collectibles.push({ id: `wood-${idx}`, type: 'wood', mesh: group, collected: false });
    });

    // 3 Camping Gear Kits (Tent Pack, Lantern Supply, Water/Provisions)
    const gearCoords = [
      [-9, 11],
      [0, -13],
      [12, 0],
    ];
    const gearColors = ['#22D3EE', '#4ADE80', '#FF6B2C'];
    gearCoords.forEach(([x, z], idx) => {
      const group = new THREE.Group();
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.6, 0.8),
        new THREE.MeshStandardMaterial({
          color: gearColors[idx],
          emissive: gearColors[idx],
          emissiveIntensity: 0.45,
          roughness: 0.35,
        })
      );
      crate.position.y = 0.5;
      group.add(crate);

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.85, 1.02, 20),
        new THREE.MeshBasicMaterial({ color: gearColors[idx], side: THREE.DoubleSide })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.05;
      group.add(halo);
      group.position.set(x, 0, z);
      scene.add(group);
      collectibles.push({ id: `gear-${idx}`, type: 'gear', mesh: group, collected: false });
    });
  }

  function tryInteract() {
    if (state !== 'playing') return;

    const pPos = new THREE.Vector3(playerX, 0, playerZ);

    // Check tent building
    if (!tentBuilt && pPos.distanceTo(TENT_POS) < 3.4) {
      if (gearCount >= gearTarget) {
        tentBuilt = true;
        tentGroup.visible = true;
        score += 300;
        gameAudio.playCheckpoint();
        particles.spawnBurst(TENT_POS.clone().add(new THREE.Vector3(0, 1.4, 0)), '#4ADE80', 22, 8);
        emitHud();
      } else {
        customHint = `Collect all ${gearTarget} Tent & Gear kits first (${gearCount}/${gearTarget})!`;
        customHintTimer = 2.5;
        emitHud();
      }
    }

    // Check campfire lighting
    if (!fireLit && pPos.distanceTo(FIREPIT_POS) < 3.4) {
      if (firewoodCount >= firewoodTarget && tentBuilt) {
        fireLit = true;
        campfireFlames.visible = true;
        fireLight.intensity = 4.5;
        score += 450;
        gameAudio.playCampfireIgnite();
        particles.spawnBurst(FIREPIT_POS.clone().add(new THREE.Vector3(0, 1.0, 0)), '#FF6B2C', 28, 10);
        emitHud();

        // Short celebratory watch of the warm campfire before victory screen
        celebrationTimeout = setTimeout(() => {
          if (disposed || state !== 'playing') return;
          state = 'completed';
          gameAudio.stopAmbient();
          gameAudio.playVictory();
          emitHud();
          callbacks.onStateChange?.('completed');
          callbacks.onComplete?.({
            score: Math.round(score),
            coins: firewoodCount + gearCount,
            checkpoints: 4,
            totalCheckpoints: 4,
            timeSec: Math.round(timer),
            badgeEarned: 'Wild Explorer',
          });
        }, 1600);
      } else {
        customHint = !tentBuilt
          ? 'Pitch your Tent at the Green Pad before lighting the fire!'
          : `Gather all ${firewoodTarget} Firewood bundles first (${firewoodCount}/${firewoodTarget})!`;
        customHintTimer = 2.5;
        emitHud();
      }
    }
  }

  function emitHud() {
    const objs = [
      { label: `Gather Firewood (${firewoodCount}/${firewoodTarget})`, done: firewoodCount >= firewoodTarget },
      { label: `Collect Tent & Gear (${gearCount}/${gearTarget})`, done: gearCount >= gearTarget },
      { label: 'Pitch Tent at Green Pad', done: tentBuilt },
      { label: 'Light Campfire at Stone Pit', done: fireLit },
    ];
    const doneCount = objs.filter((o) => o.done).length;
    const progress = Math.round((doneCount / objs.length) * 100);

    let statusNote = 'Walk around the starry forest to gather firewood & gear';
    if (customHintTimer > 0 && customHint) {
      statusNote = customHint;
    } else if (gearCount >= gearTarget && !tentBuilt) {
      statusNote = 'Go to the Green Tent Pad & press Space / Interact to pitch tent!';
    } else if (tentBuilt && firewoodCount >= firewoodTarget && !fireLit) {
      statusNote = 'Head to the Stone Firepit & press Space / Interact to light the fire!';
    } else if (fireLit) {
      statusNote = 'Campfire Lit! Enjoy the Himalayan starry night!';
    }

    callbacks.onHudUpdate?.({
      score: Math.round(score),
      health: 100,
      maxHealth: 100,
      coins: firewoodCount + gearCount,
      totalCoins: firewoodTarget + gearTarget,
      checkpoints: doneCount,
      totalCheckpoints: objs.length,
      progress,
      timer,
      objectives: objs,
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
    if (e.code === 'Space' || k === 'e') {
      input.action = true;
      tryInteract();
    }
  }

  function handleKeyUp(e) {
    if (e.code === 'Space' && (state === 'playing' || state === 'countdown')) e.preventDefault();
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') input.left = false;
    if (k === 'arrowright' || k === 'd') input.right = false;
    if (k === 'arrowup' || k === 'w') input.up = false;
    if (k === 'arrowdown' || k === 's') input.down = false;
    if (e.code === 'Space' || k === 'e') input.action = false;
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

    const t = now * 0.001;

    // Fireflies always drift
    fireflies.forEach((f) => {
      f.mesh.position.x = f.basePos.x + Math.sin(t * 1.1 + f.phase) * 0.9;
      f.mesh.position.y = f.basePos.y + Math.cos(t * 1.6 + f.phase) * 0.4;
    });

    // Flickering campfire if lit
    if (fireLit) {
      fireLight.intensity = 4.2 + Math.sin(t * 16) * 0.7;
      campfireFlames.scale.y = 0.9 + Math.sin(t * 14) * 0.16;
      campfireFlames.rotation.y += dt * 3.5;

      if (Math.random() < 0.35 && emberParticles.length < 20) {
        const em = new THREE.Mesh(emberGeo, emberMat);
        em.position.copy(FIREPIT_POS).add(new THREE.Vector3((Math.random() - 0.5) * 0.4, 0.8, (Math.random() - 0.5) * 0.4));
        scene.add(em);
        emberParticles.push({ mesh: em, life: 0 });
      }
    }
    for (let i = emberParticles.length - 1; i >= 0; i--) {
      const em = emberParticles[i];
      em.life += dt;
      em.mesh.position.y += dt * 2.2;
      em.mesh.scale.setScalar(Math.max(0.05, 1 - em.life * 0.9));
      if (em.life > 1.1) {
        scene.remove(em.mesh);
        emberParticles.splice(i, 1);
      }
    }

    if (state === 'start' || state === 'countdown') {
      camperGroup.position.set(playerX, 0, playerZ);
      camera.position.set(playerX + Math.sin(t * 0.4) * 2.5, 6.2, playerZ + 11.5);
      camera.lookAt(0, 1.2, -1);
      renderer.render(scene, camera);
      return;
    }

    if (state !== 'playing') {
      renderer.render(scene, camera);
      return;
    }

    timer += dt;
    if (customHintTimer > 0) customHintTimer = Math.max(0, customHintTimer - dt);

    // 2D XZ movement across clearing
    const mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const mz = (input.down ? 1 : 0) - (input.up ? 1 : 0);

    if (mx !== 0 || mz !== 0) {
      const len = Math.hypot(mx, mz);
      const nx = mx / len;
      const nz = mz / len;
      playerX += nx * 8.2 * dt;
      playerZ += nz * 8.2 * dt;
      const targetYaw = Math.atan2(nx, nz) + Math.PI;
      playerYaw = targetYaw;
    }

    const dist = Math.hypot(playerX, playerZ);
    if (dist > ARENA_RADIUS - 1.5) {
      const scale = (ARENA_RADIUS - 1.5) / dist;
      playerX *= scale;
      playerZ *= scale;
    }

    const isWalking = mx !== 0 || mz !== 0;
    const walkBob = isWalking ? Math.abs(Math.sin(timer * 10)) * 0.08 : 0;
    camperGroup.position.set(playerX, walkBob, playerZ);
    camperGroup.rotation.y = playerYaw;

    // Collectibles spin & auto-pickup
    const pVec = new THREE.Vector3(playerX, 0, playerZ);
    for (let i = 0; i < collectibles.length; i++) {
      const item = collectibles[i];
      if (item.collected) continue;
      item.mesh.rotation.y += dt * 1.6;
      if (item.mesh.position.distanceTo(pVec) < 1.95) {
        item.collected = true;
        item.mesh.visible = false;
        if (item.type === 'wood') firewoodCount += 1;
        else gearCount += 1;
        score += 150;
        gameAudio.playCoin();
        particles.spawnBurst(item.mesh.position.clone().add(new THREE.Vector3(0, 0.5, 0)), '#FBBF24', 14, 6);
        emitHud();
      }
    }

    // Auto-trigger tent / firepit when standing inside pad with required items
    if (!tentBuilt && gearCount >= gearTarget && pVec.distanceTo(TENT_POS) < 2.2) {
      tryInteract();
    }
    if (tentBuilt && !fireLit && firewoodCount >= firewoodTarget && pVec.distanceTo(FIREPIT_POS) < 2.2) {
      tryInteract();
    }

    particles.update(dt);

    camera.position.lerp(new THREE.Vector3(playerX * 0.72, 7.6, playerZ + 11.2), dt * 5);
    camera.lookAt(playerX * 0.5, 1.0, playerZ - 3.5);

    hudTickAccum += dt;
    if (hudTickAccum >= 0.12) {
      hudTickAccum = 0;
      emitHud();
    }

    renderer.render(scene, camera);
  }

  return {
    mount() {
      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2('#07111A', 0.014);

      const w = Math.max(320, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera = new THREE.PerspectiveCamera(56, w / h, 0.1, 260);

      renderer = createBaseRenderer(container);
      particles = createParticleSystem(scene);
      buildEnvironment();
      camperGroup = buildCamper();
      camperGroup.position.set(playerX, 0, playerZ);
      scene.add(camperGroup);
      populateItems();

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
          gameAudio.startAmbient('night');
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
        gameAudio.startAmbient('night');
        callbacks.onStateChange?.('playing');
      }
    },

    setInput(key, active) {
      if (key in input) input[key] = active;
    },

    triggerAction() {
      tryInteract();
    },

    dispose() {
      disposed = true;
      if (animId) cancelAnimationFrame(animId);
      if (countdownTimer) clearInterval(countdownTimer);
      if (celebrationTimeout) clearTimeout(celebrationTimeout);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      gameAudio.stopAmbient();
      if (particles) particles.clear();
      emberGeo.dispose();
      emberMat.dispose();
      if (scene) disposeSceneResources(scene, renderer);
      if (container) container.innerHTML = '';
    },
  };
}
