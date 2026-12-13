import * as THREE from 'three';

export function createBaseRenderer(container) {
  const width = Math.max(320, container.clientWidth || window.innerWidth);
  const height = Math.max(240, container.clientHeight || window.innerHeight);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  container.innerHTML = '';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.tabIndex = 0;
  container.appendChild(renderer.domElement);

  return renderer;
}

export function createGradientSkyTexture(topColor, midColor, bottomColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topColor);
  grad.addColorStop(0.52, midColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSkyDome(topColor = '#0A2540', midColor = '#1E6091', bottomColor = '#89C2D9') {
  const tex = createGradientSkyTexture(topColor, midColor, bottomColor);
  const geo = new THREE.SphereGeometry(320, 28, 18);
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false });
  return new THREE.Mesh(geo, mat);
}

// Procedural multi-grain PBR texture (for realistic rock, soil, moss, bark, snow)
export function createSurfaceTexture(baseHex = '#475569', secondaryHex = '#334155', repeatX = 4, repeatY = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Organic layered mottling
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = i % 2 === 0 ? secondaryHex : 'rgba(255,255,255,0.06)';
    ctx.globalAlpha = 0.08 + (i % 5) * 0.03;
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const r = 6 + (i % 18);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Fine mineral / grit speckles
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.14)';
    ctx.fillRect((i * 47) % 256, (i * 97) % 256, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

// Scrolling realistic water material with whitewater foam streaks + glossy sun speculars
export function createAnimatedWaterMaterial(baseHex = '#0D9488', deepHex = '#064E4A', repeatX = 3, repeatY = 36) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, deepHex);
  grad.addColorStop(0.5, baseHex);
  grad.addColorStop(1, deepHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Rippling currents & whitewater foam streaks
  for (let i = 0; i < 65; i++) {
    const x = (i * 43) % 256;
    const y = (i * 79) % 256;
    const w = 10 + (i % 24);
    const h = 24 + (i % 48);
    ctx.fillStyle = i % 4 === 0 ? 'rgba(240, 253, 250, 0.34)' : 'rgba(56, 189, 248, 0.16)';
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.35, h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);

  return new THREE.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.14,
    roughness: 0.14,
    metalness: 0.28,
    emissive: deepHex,
    emissiveIntensity: 0.22,
  });
}

// Creates a seamless panoramic backdrop using real adventure photography + glowing atmospheric sun
export function createRealisticHorizonBackdrop(
  scene,
  photoUrl,
  {
    topColor = '#0A2540',
    midColor = '#1E6091',
    bottomColor = '#BAE6FD',
    sunColor = '#FFF3C4',
    sunPosition = new THREE.Vector3(60, 95, -240),
    horizonRadius = 240,
    horizonHeight = 140,
    horizonY = 18,
    photoOpacity = 0.72,
  } = {}
) {
  scene.add(createSkyDome(topColor, midColor, bottomColor));

  // Sun disc + additive soft glow halo
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(11, 20, 20),
    new THREE.MeshBasicMaterial({ color: sunColor })
  );
  sunDisc.position.copy(sunPosition);
  scene.add(sunDisc);

  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const gCtx = glowCanvas.getContext('2d');
  const rad = gCtx.createRadialGradient(64, 64, 4, 64, 64, 64);
  rad.addColorStop(0, 'rgba(255, 248, 220, 0.95)');
  rad.addColorStop(0.35, 'rgba(255, 200, 130, 0.42)');
  rad.addColorStop(1, 'rgba(255, 200, 130, 0)');
  gCtx.fillStyle = rad;
  gCtx.fillRect(0, 0, 128, 128);
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sunHalo.position.copy(sunPosition);
  sunHalo.scale.set(95, 95, 1);
  scene.add(sunHalo);

  // Curved 360° distant mountain vista using our real adventure photography
  if (photoUrl) {
    const alphaCanvas = document.createElement('canvas');
    alphaCanvas.width = 4;
    alphaCanvas.height = 128;
    const aCtx = alphaCanvas.getContext('2d');
    const aGrad = aCtx.createLinearGradient(0, 0, 0, 128);
    aGrad.addColorStop(0, '#000000'); // transparent top edge blending cleanly into sky dome
    aGrad.addColorStop(0.28, '#FFFFFF');
    aGrad.addColorStop(0.85, '#FFFFFF');
    aGrad.addColorStop(1, '#222222'); // soft blend into valley fog
    aCtx.fillStyle = aGrad;
    aCtx.fillRect(0, 0, 4, 128);
    const alphaMap = new THREE.CanvasTexture(alphaCanvas);

    const loader = new THREE.TextureLoader();
    const tex = loader.load(photoUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);

    const cylGeo = new THREE.CylinderGeometry(horizonRadius, horizonRadius, horizonHeight, 48, 1, true);
    const cylMat = new THREE.MeshBasicMaterial({
      map: tex,
      alphaMap,
      transparent: true,
      opacity: photoOpacity,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    const horizonCyl = new THREE.Mesh(cylGeo, cylMat);
    horizonCyl.position.y = horizonY;
    scene.add(horizonCyl);
    return horizonCyl;
  }
  return null;
}

export function createPineTree(scale = 1, foliageColor = '#1B5E3F') {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13 * scale, 0.24 * scale, 1.45 * scale, 8),
    new THREE.MeshStandardMaterial({ color: '#4A3222', roughness: 0.92 })
  );
  trunk.position.y = 0.72 * scale;
  trunk.castShadow = true;
  group.add(trunk);

  const baseCol = new THREE.Color(foliageColor);
  const tiers = [
    { r: 1.15, h: 1.85, y: 1.8, shade: 0.88 },
    { r: 0.92, h: 1.65, y: 2.65, shade: 0.96 },
    { r: 0.68, h: 1.45, y: 3.45, shade: 1.04 },
    { r: 0.42, h: 1.1, y: 4.15, shade: 1.12 },
  ];

  tiers.forEach((tier, idx) => {
    const col = baseCol.clone().multiplyScalar(tier.shade);
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.86,
      flatShading: true,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r * scale, tier.h * scale, 8), mat);
    cone.position.y = tier.y * scale;
    cone.rotation.y = idx * 0.55;
    cone.castShadow = true;
    group.add(cone);
  });

  return group;
}

export function createCoinMesh() {
  const group = new THREE.Group();
  const coinGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.14, 20);
  coinGeo.rotateX(Math.PI / 2);
  const coinMat = new THREE.MeshStandardMaterial({
    color: '#FBBF24',
    emissive: '#F59E0B',
    emissiveIntensity: 0.7,
    metalness: 0.78,
    roughness: 0.18,
  });
  const disc = new THREE.Mesh(coinGeo, coinMat);
  group.add(disc);

  const haloGeo = new THREE.TorusGeometry(0.7, 0.045, 8, 24);
  const haloMat = new THREE.MeshBasicMaterial({
    color: '#FEF08A',
    transparent: true,
    opacity: 0.7,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  group.add(halo);

  return group;
}

export function createCheckpointRing(radius = 3.2, color = '#22D3EE') {
  const group = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.18, 12, 40),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    })
  );
  group.add(outer);

  const inner = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.84, 0.07, 8, 32),
    new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.75,
    })
  );
  group.add(inner);

  return group;
}

export function createCloudCluster(scale = 1) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: '#F8FAFC',
    roughness: 0.98,
    metalness: 0.0,
    transparent: true,
    opacity: 0.84,
  });
  const puffs = [
    [0, 0, 0, 1.5],
    [1.35, -0.18, 0.2, 1.18],
    [-1.3, -0.22, -0.15, 1.24],
    [0.5, 0.58, -0.1, 1.15],
    [-0.5, 0.42, 0.25, 1.0],
  ];
  puffs.forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 14, 12), mat);
    m.position.set(x * scale, y * scale, z * scale);
    group.add(m);
  });
  return group;
}

export function createParticleSystem(scene) {
  const particles = [];
  const geo = new THREE.SphereGeometry(0.12, 6, 6);
  const matCache = new Map();

  function spawnBurst(origin, color = '#FBBF24', count = 14, speed = 7) {
    let mat = matCache.get(color);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
      matCache.set(color, mat);
    }
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const spd = speed * (0.45 + Math.random() * 0.75);
      const vx = Math.sin(phi) * Math.cos(theta) * spd;
      const vy = Math.abs(Math.cos(phi)) * spd * 0.85 + 1.2;
      const vz = Math.sin(phi) * Math.sin(theta) * spd;
      scene.add(mesh);
      particles.push({ mesh, vx, vy, vz, life: 0, maxLife: 0.55 + Math.random() * 0.35 });
    }
  }

  function update(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        scene.remove(p.mesh);
        particles.splice(i, 1);
        continue;
      }
      p.vy -= 11 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const alpha = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.1, alpha));
    }
  }

  function clear() {
    particles.forEach((p) => scene.remove(p.mesh));
    particles.length = 0;
    geo.dispose();
    matCache.forEach((m) => m.dispose());
    matCache.clear();
  }

  return { spawnBurst, update, clear };
}

export function disposeSceneResources(scene, renderer) {
  scene.traverse((obj) => {
    if (obj.geometry) {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (m.map) m.map.dispose();
        if (m.bumpMap) m.bumpMap.dispose();
        if (m.alphaMap) m.alphaMap.dispose();
        m.dispose();
      });
    }
  });
  if (renderer) {
    renderer.dispose();
  }
}
