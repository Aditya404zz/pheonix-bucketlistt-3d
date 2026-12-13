// Procedural visual & equirectangular 360° panorama generators for FEEL THE TRIP.
// Ensures crisp, zero-broken-link atmospheric artwork and a genuine seamless 360° Rishikesh gorge texture.

export function createRishikeshPanoramaCanvas() {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // 1. Sky gradient (golden Himalayan dawn transitioning to deep zenith)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.56);
  skyGrad.addColorStop(0, '#091512');
  skyGrad.addColorStop(0.45, '#132B24');
  skyGrad.addColorStop(0.78, '#2D5244');
  skyGrad.addColorStop(0.95, '#B78C5A');
  skyGrad.addColorStop(1, '#E6C690');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle stars near upper sky
  ctx.fillStyle = 'rgba(244, 241, 234, 0.45)';
  for (let i = 0; i < 140; i++) {
    const sx = ((i * 397) % width);
    const sy = ((i * 131) % (height * 0.25));
    const r = (i % 3 === 0) ? 1.4 : 0.8;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sun glow on eastern horizon (wraps cleanly around x=520)
  const sunGrad = ctx.createRadialGradient(520, height * 0.47, 10, 520, height * 0.47, 320);
  sunGrad.addColorStop(0, 'rgba(255, 238, 195, 0.9)');
  sunGrad.addColorStop(0.3, 'rgba(232, 184, 110, 0.45)');
  sunGrad.addColorStop(1, 'rgba(232, 184, 110, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, width, height * 0.65);

  // Seamless periodic ridge helper (repeats at x=0 and x=width)
  function drawSeamlessRidge(baseY, amp1, amp2, freq1, freq2, color, mistAlpha = 0) {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 4) {
      const t = (x / width) * Math.PI * 2;
      const y =
        baseY -
        Math.sin(t * freq1 + 0.5) * amp1 -
        Math.cos(t * freq2 - 0.8) * amp2 -
        Math.sin(t * (freq1 + freq2)) * (amp2 * 0.45);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    if (mistAlpha > 0) {
      const mist = ctx.createLinearGradient(0, baseY - amp1, 0, baseY + 80);
      mist.addColorStop(0, `rgba(229, 223, 211, 0)`);
      mist.addColorStop(1, `rgba(229, 223, 211, ${mistAlpha})`);
      ctx.fillStyle = mist;
      ctx.fillRect(0, baseY - amp1, width, amp1 + 80);
    }
  }

  // Distant Himalayan snow-dusted peaks
  drawSeamlessRidge(height * 0.48, 95, 42, 3, 7, '#274239', 0.14);
  // Mid forested Shivalik cliffs
  drawSeamlessRidge(height * 0.53, 70, 35, 2, 5, '#193229', 0.1);
  // Close canyon walls
  drawSeamlessRidge(height * 0.58, 52, 22, 4, 9, '#0F221B', 0);

  // 2. Lower half: Ganga river water & forested shore
  const waterGrad = ctx.createLinearGradient(0, height * 0.54, 0, height);
  waterGrad.addColorStop(0, '#1C5B52');
  waterGrad.addColorStop(0.35, '#144943');
  waterGrad.addColorStop(0.75, '#0D2F2B');
  waterGrad.addColorStop(1, '#081815');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, height * 0.54, width, height * 0.46);

  // Sun reflection shimmer on the Ganga
  for (let i = 0; i < 65; i++) {
    const ry = height * 0.55 + i * 5.2;
    const spread = 45 + i * 3.5;
    const rx = 520 + Math.sin(i * 1.9) * (spread * 0.35);
    ctx.fillStyle = `rgba(244, 224, 175, ${Math.max(0.03, 0.34 - i * 0.0045)})`;
    ctx.fillRect(rx - spread * 0.4, ry, spread * 0.8, 2);
  }

  // Whitewater rapid foam streaks
  ctx.strokeStyle = 'rgba(244, 241, 234, 0.24)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 42; i++) {
    const y = height * 0.57 + (i % 12) * 26;
    const xStart = (i * 173) % width;
    const len = 38 + (i % 5) * 22;
    ctx.beginPath();
    ctx.moveTo(xStart, y);
    ctx.quadraticCurveTo(xStart + len * 0.5, y - 4, xStart + len, y + 2);
    ctx.stroke();
  }

  // Sandy riverbank & glowing riverside camp tents (around x=1380)
  ctx.fillStyle = '#293028';
  ctx.beginPath();
  ctx.ellipse(1380, height * 0.62, 220, 32, 0, 0, Math.PI * 2);
  ctx.fill();

  const campPositions = [1310, 1365, 1425];
  campPositions.forEach((cx) => {
    const cy = height * 0.605;
    ctx.fillStyle = '#D9C7A3';
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy);
    ctx.lineTo(cx, cy - 22);
    ctx.lineTo(cx + 18, cy);
    ctx.closePath();
    ctx.fill();
    // Warm tent glow
    const glow = ctx.createRadialGradient(cx, cy - 6, 1, cx, cy - 6, 22);
    glow.addColorStop(0, 'rgba(255, 196, 98, 0.55)');
    glow.addColorStop(1, 'rgba(255, 196, 98, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 24, cy - 28, 48, 36);
  });

  // Suspension bridge silhouette across the gorge near x=980
  ctx.strokeStyle = 'rgba(11, 20, 17, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(860, height * 0.51);
  ctx.quadraticCurveTo(980, height * 0.535, 1100, height * 0.51);
  ctx.stroke();
  // Bridge towers
  ctx.fillStyle = 'rgba(11, 20, 17, 0.8)';
  ctx.fillRect(856, height * 0.46, 7, height * 0.075);
  ctx.fillRect(1097, height * 0.46, 7, height * 0.075);

  return canvas;
}

const REAL_DEST_PHOTOS = {
  rafting: './images/adventures/rafting.jpg',
  camping: './images/adventures/camping.jpg',
  mountains: './images/adventures/trekking.jpg',
  manali_ridge: './images/adventures/paragliding.jpg',
  gorge: './images/adventures/zipline.jpg',
  coorg: './images/destinations/coorg.jpg',
  hampi: './images/destinations/hampi.jpg',
  goa: './images/destinations/goa.jpg',
  udaipur: './images/destinations/udaipur.jpg',
  munnar: './images/destinations/munnar.jpg',
  meghalaya: './images/destinations/meghalaya.jpg',
};

const artworkCache = new Map();

export function getDestinationArtworkUrl(theme = 'gorge') {
  if (REAL_DEST_PHOTOS[theme]) {
    return REAL_DEST_PHOTOS[theme];
  }
  if (artworkCache.has(theme)) {
    return artworkCache.get(theme);
  }

  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');

  const palettes = {
    gorge: { skyTop: '#081411', skyMid: '#15342B', skyBot: '#C2955D', ridge1: '#1E3C32', ridge2: '#11251E', water: '#164F49' },
    rafting: { skyTop: '#091715', skyMid: '#1A403A', skyBot: '#98C4B8', ridge1: '#17362D', ridge2: '#0D201A', water: '#1B6660' },
    mountains: { skyTop: '#0A131A', skyMid: '#1C3542', skyBot: '#E4BA7C', ridge1: '#233D47', ridge2: '#13242A', water: '#183431' },
    camping: { skyTop: '#070E12', skyMid: '#112426', skyBot: '#465F54', ridge1: '#132722', ridge2: '#0A1713', water: '#103532' },
  };
  const pal = palettes[theme] || palettes.gorge;

  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(0.55, pal.skyMid);
  sky.addColorStop(1, pal.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 540);

  // Sun / Moon radial light
  const lightX = theme === 'camping' ? 700 : 480;
  const lightY = theme === 'camping' ? 140 : 260;
  const rad = ctx.createRadialGradient(lightX, lightY, 6, lightX, lightY, 260);
  rad.addColorStop(0, theme === 'camping' ? 'rgba(235, 240, 220, 0.7)' : 'rgba(255, 226, 175, 0.85)');
  rad.addColorStop(1, 'rgba(255, 226, 175, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 960, 420);

  // Layered Himalayan ridges
  function ridge(yBase, amp, freq, color) {
    ctx.beginPath();
    ctx.moveTo(0, 540);
    for (let x = 0; x <= 960; x += 8) {
      const y = yBase - Math.sin(x * freq) * amp - Math.cos(x * freq * 2.1) * (amp * 0.45);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(960, 540);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  ridge(265, 58, 0.008, pal.ridge1);
  ridge(315, 42, 0.012, pal.ridge2);

  // River canyon V-cut
  const river = ctx.createLinearGradient(0, 310, 0, 540);
  river.addColorStop(0, pal.water);
  river.addColorStop(1, '#071412');
  ctx.fillStyle = river;
  ctx.beginPath();
  ctx.moveTo(410, 315);
  ctx.lineTo(560, 315);
  ctx.lineTo(820, 540);
  ctx.lineTo(140, 540);
  ctx.closePath();
  ctx.fill();

  // Whitewater streaks for rafting / gorge
  if (theme === 'rafting' || theme === 'gorge') {
    ctx.strokeStyle = 'rgba(244, 241, 234, 0.42)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 18; i++) {
      const y = 345 + i * 10;
      const spread = 60 + i * 12;
      ctx.beginPath();
      ctx.moveTo(480 - spread * 0.4 + Math.sin(i) * 20, y);
      ctx.lineTo(480 + spread * 0.4 + Math.cos(i) * 20, y + 3);
      ctx.stroke();
    }
  }

  // Campfire glow & tent silhouettes for camping
  if (theme === 'camping') {
    [340, 620].forEach((tx) => {
      ctx.fillStyle = '#D9C7A3';
      ctx.beginPath();
      ctx.moveTo(tx - 38, 430);
      ctx.lineTo(tx, 375);
      ctx.lineTo(tx + 38, 430);
      ctx.closePath();
      ctx.fill();
    });
    const fireGlow = ctx.createRadialGradient(480, 445, 4, 480, 445, 85);
    fireGlow.addColorStop(0, 'rgba(255, 185, 80, 0.95)');
    fireGlow.addColorStop(0.4, 'rgba(255, 130, 50, 0.4)');
    fireGlow.addColorStop(1, 'rgba(255, 130, 50, 0)');
    ctx.fillStyle = fireGlow;
    ctx.fillRect(380, 355, 200, 175);
  }

  const url = canvas.toDataURL('image/jpeg', 0.88);
  artworkCache.set(theme, url);
  return url;
}
