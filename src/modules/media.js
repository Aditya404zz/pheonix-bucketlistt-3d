// Multi-destination procedural artwork & 360° equirectangular panorama generator.
// Gives every destination (Rishikesh, Manali, Coorg, Hampi, Goa, Meghalaya, Udaipur, Munnar)
// its own visual identity without relying on external copyrighted photos or broken URLs.

const THEME_PALETTES = {
  rishikesh: {
    skyTop: '#071310', skyMid: '#15342B', skyBot: '#C2955D',
    ridge1: '#1E3C32', ridge2: '#11251E', water: '#19635B',
    sunColor: 'rgba(255, 226, 175, 0.85)', feature: 'river_gorge',
  },
  rafting: {
    skyTop: '#091715', skyMid: '#1A403A', skyBot: '#98C4B8',
    ridge1: '#17362D', ridge2: '#0D201A', water: '#1B6660',
    sunColor: 'rgba(244, 241, 234, 0.78)', feature: 'whitewater',
  },
  camping: {
    skyTop: '#070E12', skyMid: '#112426', skyBot: '#465F54',
    ridge1: '#132722', ridge2: '#0A1713', water: '#103532',
    sunColor: 'rgba(235, 240, 220, 0.65)', feature: 'camp',
  },
  mountains: {
    skyTop: '#0A131A', skyMid: '#1C3542', skyBot: '#E4BA7C',
    ridge1: '#233D47', ridge2: '#13242A', water: '#183431',
    sunColor: 'rgba(255, 226, 175, 0.85)', feature: 'peaks',
  },
  manali: {
    skyTop: '#07101A', skyMid: '#16324B', skyBot: '#A8D8EE',
    ridge1: '#294861', ridge2: '#152838', water: '#2A6B88',
    sunColor: 'rgba(220, 245, 255, 0.88)', feature: 'snow_peaks',
  },
  manali_ridge: {
    skyTop: '#08131E', skyMid: '#1E3F5E', skyBot: '#CBE9F8',
    ridge1: '#2F516C', ridge2: '#162B3D', water: '#2E6C8A',
    sunColor: 'rgba(230, 248, 255, 0.9)', feature: 'snow_peaks',
  },
  manali_cedar: {
    skyTop: '#081217', skyMid: '#143038', skyBot: '#7DB2B8',
    ridge1: '#1E3D3A', ridge2: '#0F2220', water: '#215B69',
    sunColor: 'rgba(230, 245, 235, 0.75)', feature: 'cedar_falls',
  },
  coorg: {
    skyTop: '#06120D', skyMid: '#133226', skyBot: '#84B89E',
    ridge1: '#1A4030', ridge2: '#0E241A', water: '#1D5948',
    sunColor: 'rgba(222, 248, 232, 0.72)', feature: 'mist_hills',
  },
  coorg_mist: {
    skyTop: '#071410', skyMid: '#16382B', skyBot: '#9CC7B0',
    ridge1: '#1E4635', ridge2: '#0F281E', water: '#1B5645',
    sunColor: 'rgba(232, 250, 240, 0.75)', feature: 'mist_hills',
  },
  coorg_estate: {
    skyTop: '#09150E', skyMid: '#1A3A24', skyBot: '#B4CFA1',
    ridge1: '#234A2C', ridge2: '#132A18', water: '#22523D',
    sunColor: 'rgba(246, 236, 194, 0.78)', feature: 'terraces',
  },
  hampi: {
    skyTop: '#160E07', skyMid: '#3B2611', skyBot: '#F2BC6B',
    ridge1: '#5E3F21', ridge2: '#332110', water: '#2D5860',
    sunColor: 'rgba(255, 218, 138, 0.9)', feature: 'boulders',
  },
  hampi_boulders: {
    skyTop: '#170F07', skyMid: '#432A12', skyBot: '#F4C572',
    ridge1: '#654424', ridge2: '#372311', water: '#2B535B',
    sunColor: 'rgba(255, 224, 150, 0.92)', feature: 'boulders',
  },
  hampi_river: {
    skyTop: '#140F09', skyMid: '#2D2719', skyBot: '#DCA85E',
    ridge1: '#4D3C25', ridge2: '#292014', water: '#266168',
    sunColor: 'rgba(255, 214, 145, 0.85)', feature: 'boulders',
  },
  goa: {
    skyTop: '#150C0B', skyMid: '#391D1A', skyBot: '#F59668',
    ridge1: '#4B2820', ridge2: '#271410', water: '#165D75',
    sunColor: 'rgba(255, 196, 145, 0.9)', feature: 'coast',
  },
  goa_mangrove: {
    skyTop: '#0A1314', skyMid: '#183638', skyBot: '#E8A579',
    ridge1: '#1E4136', ridge2: '#10241D', water: '#155C69',
    sunColor: 'rgba(255, 212, 162, 0.85)', feature: 'coast',
  },
  goa_coast: {
    skyTop: '#160D0C', skyMid: '#41201C', skyBot: '#F69D6B',
    ridge1: '#552D22', ridge2: '#2B1611', water: '#17617A',
    sunColor: 'rgba(255, 200, 150, 0.9)', feature: 'coast',
  },
  meghalaya: {
    skyTop: '#051212', skyMid: '#0D2F2E', skyBot: '#6CDAC2',
    ridge1: '#16453C', ridge2: '#0B2722', water: '#117D82',
    sunColor: 'rgba(202, 255, 240, 0.78)', feature: 'canyon_falls',
  },
  meghalaya_canyon: {
    skyTop: '#051311', skyMid: '#0F332D', skyBot: '#7ADDC3',
    ridge1: '#17483D', ridge2: '#0A2821', water: '#12767A',
    sunColor: 'rgba(210, 255, 242, 0.78)', feature: 'canyon_falls',
  },
  meghalaya_river: {
    skyTop: '#061314', skyMid: '#103438', skyBot: '#7CE8D6',
    ridge1: '#1A4440', ridge2: '#0D2725', water: '#138990',
    sunColor: 'rgba(215, 255, 248, 0.82)', feature: 'whitewater',
  },
  udaipur: {
    skyTop: '#100A18', skyMid: '#281A3D', skyBot: '#DBA6F5',
    ridge1: '#3E2B57', ridge2: '#221633', water: '#22476A',
    sunColor: 'rgba(247, 215, 255, 0.82)', feature: 'lake_palace',
  },
  udaipur_lake: {
    skyTop: '#0F0B1A', skyMid: '#241B40', skyBot: '#CE9CF0',
    ridge1: '#392A56', ridge2: '#1F1532', water: '#235076',
    sunColor: 'rgba(255, 224, 245, 0.84)', feature: 'lake_palace',
  },
  udaipur_dusk: {
    skyTop: '#130A18', skyMid: '#311A3F', skyBot: '#E8A4CA',
    ridge1: '#452A4E', ridge2: '#26152E', water: '#234366',
    sunColor: 'rgba(255, 206, 224, 0.86)', feature: 'lake_palace',
  },
  munnar: {
    skyTop: '#07140B', skyMid: '#15341E', skyBot: '#B4EC88',
    ridge1: '#214A27', ridge2: '#112A15', water: '#1E5448',
    sunColor: 'rgba(242, 255, 204, 0.82)', feature: 'terraces',
  },
  munnar_sunrise: {
    skyTop: '#09150D', skyMid: '#1D4126', skyBot: '#F2D388',
    ridge1: '#26532D', ridge2: '#132E17', water: '#20564A',
    sunColor: 'rgba(255, 238, 178, 0.9)', feature: 'terraces',
  },
  munnar_tea: {
    skyTop: '#07130B', skyMid: '#15341E', skyBot: '#A9E682',
    ridge1: '#235129', ridge2: '#112C15', water: '#1C5145',
    sunColor: 'rgba(230, 255, 204, 0.8)', feature: 'terraces',
  },
};

const REAL_PHOTO_THEMES = {
  rafting: './images/adventures/rafting.jpg',
  rishikesh: './images/adventures/rafting.jpg',
  camping: './images/adventures/camping.jpg',
  mountains: './images/adventures/trekking.jpg',
  manali: './images/adventures/trekking.jpg',
  manali_ridge: './images/adventures/paragliding.jpg',
  manali_cedar: './images/adventures/trekking.jpg',
  gorge: './images/adventures/zipline.jpg',
  coorg: './images/destinations/coorg.jpg',
  coorg_mist: './images/destinations/coorg.jpg',
  coorg_estate: './images/destinations/coorg.jpg',
  hampi: './images/destinations/hampi.jpg',
  hampi_boulders: './images/destinations/hampi.jpg',
  hampi_river: './images/destinations/hampi.jpg',
  goa: './images/destinations/goa.jpg',
  goa_mangrove: './images/destinations/goa.jpg',
  goa_coast: './images/destinations/goa.jpg',
  udaipur: './images/destinations/udaipur.jpg',
  udaipur_lake: './images/destinations/udaipur.jpg',
  udaipur_dusk: './images/destinations/udaipur.jpg',
  munnar: './images/destinations/munnar.jpg',
  munnar_sunrise: './images/destinations/munnar.jpg',
  munnar_tea: './images/destinations/munnar.jpg',
  meghalaya: './images/destinations/meghalaya.jpg',
  meghalaya_canyon: './images/destinations/meghalaya.jpg',
  meghalaya_river: './images/destinations/meghalaya.jpg',
};

const cardUrlCache = new Map();

export function getThemeArtworkUrl(themeKey = 'rishikesh', variant = 0) {
  if (REAL_PHOTO_THEMES[themeKey]) {
    return REAL_PHOTO_THEMES[themeKey];
  }
  const cacheKey = `${themeKey}:${variant}`;
  if (cardUrlCache.has(cacheKey)) return cardUrlCache.get(cacheKey);

  const pal = THEME_PALETTES[themeKey] || THEME_PALETTES.rishikesh;
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');

  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 355);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(0.55, pal.skyMid);
  sky.addColorStop(1, pal.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 540);

  // Subtle stars in upper sky
  ctx.fillStyle = 'rgba(244, 241, 234, 0.35)';
  for (let i = 0; i < 42; i++) {
    const sx = ((i * 197 + variant * 71) % 960);
    const sy = ((i * 53) % 130);
    ctx.fillRect(sx, sy, 1.4, 1.4);
  }

  // Sun / Celestial glow
  const lightX = variant === 1 ? 680 : variant === 2 ? 280 : 480;
  const lightY = pal.feature === 'camp' ? 140 : 255;
  const rad = ctx.createRadialGradient(lightX, lightY, 6, lightX, lightY, 270);
  rad.addColorStop(0, pal.sunColor);
  rad.addColorStop(1, 'rgba(255, 226, 175, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 960, 440);

  const drawRidge = (yBase, amp, freq, color, phase = 0) => {
    ctx.beginPath();
    ctx.moveTo(0, 540);
    for (let x = 0; x <= 960; x += 8) {
      const y = yBase - Math.sin(x * freq + phase) * amp - Math.cos(x * freq * 2.1 - phase) * (amp * 0.42);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(960, 540);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  if (pal.feature === 'snow_peaks') {
    // Sharp alpine peaks with snow caps
    drawRidge(250, 88, 0.011, '#3D5F78', variant);
    ctx.fillStyle = 'rgba(240, 248, 255, 0.55)';
    for (let px = 120; px < 900; px += 220) {
      ctx.beginPath();
      ctx.moveTo(px + variant * 15, 165);
      ctx.lineTo(px - 44 + variant * 15, 225);
      ctx.lineTo(px + 44 + variant * 15, 225);
      ctx.closePath();
      ctx.fill();
    }
    drawRidge(325, 45, 0.013, pal.ridge2, variant + 1);
  } else if (pal.feature === 'boulders') {
    drawRidge(295, 36, 0.009, pal.ridge1, variant);
    // Granite monolith boulders
    ctx.fillStyle = pal.ridge2;
    [180, 320, 520, 710, 830].forEach((bx, idx) => {
      const bw = 55 + (idx % 3) * 26;
      const bh = 48 + (idx % 2) * 32;
      ctx.beginPath();
      ctx.ellipse(bx + variant * 12, 325 - bh * 0.35, bw, bh, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (pal.feature === 'terraces') {
    drawRidge(255, 52, 0.008, pal.ridge1, variant);
    drawRidge(305, 42, 0.011, pal.ridge2, variant + 0.6);
    // Sculpted contour terrace bands
    ctx.strokeStyle = 'rgba(200, 241, 105, 0.16)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 5; row++) {
      ctx.beginPath();
      for (let x = 0; x <= 960; x += 24) {
        const y = 330 + row * 28 + Math.sin(x * 0.015 + row) * 14;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else {
    drawRidge(265, 58, 0.008, pal.ridge1, variant);
    drawRidge(318, 42, 0.012, pal.ridge2, variant + 0.8);
  }

  // Water / Lake / Sea / Canyon River
  const waterGrad = ctx.createLinearGradient(0, 320, 0, 540);
  waterGrad.addColorStop(0, pal.water);
  waterGrad.addColorStop(1, '#071110');
  ctx.fillStyle = waterGrad;

  if (pal.feature === 'coast' || pal.feature === 'lake_palace') {
    ctx.fillRect(0, 335, 960, 205);
    // Water shimmer
    ctx.fillStyle = 'rgba(255, 232, 200, 0.22)';
    for (let i = 0; i < 16; i++) {
      ctx.fillRect(lightX - 90 + Math.sin(i) * 30, 348 + i * 11, 180 - i * 6, 2);
    }
    if (pal.feature === 'lake_palace') {
      // Silhouette ghat & dome pavilion
      ctx.fillStyle = '#181024';
      ctx.fillRect(390, 305, 180, 32);
      ctx.beginPath();
      ctx.arc(480, 305, 26, Math.PI, 0);
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(410, 318);
    ctx.lineTo(560, 318);
    ctx.lineTo(830, 540);
    ctx.lineTo(130, 540);
    ctx.closePath();
    ctx.fill();
  }

  // Waterfall mist or whitewater streaks
  if (pal.feature === 'whitewater' || pal.feature === 'river_gorge') {
    ctx.strokeStyle = 'rgba(244, 241, 234, 0.38)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 16; i++) {
      const y = 345 + i * 11;
      const spread = 56 + i * 12;
      ctx.beginPath();
      ctx.moveTo(480 - spread * 0.4 + Math.sin(i) * 18, y);
      ctx.lineTo(480 + spread * 0.4 + Math.cos(i) * 18, y + 3);
      ctx.stroke();
    }
  } else if (pal.feature === 'canyon_falls' || pal.feature === 'cedar_falls') {
    ctx.fillStyle = 'rgba(235, 255, 248, 0.42)';
    ctx.fillRect(468, 255, 16, 130);
    ctx.fillRect(492, 268, 9, 117);
  } else if (pal.feature === 'camp') {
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
    fireGlow.addColorStop(1, 'rgba(255, 130, 50, 0)');
    ctx.fillStyle = fireGlow;
    ctx.fillRect(380, 355, 200, 175);
  }

  const url = canvas.toDataURL('image/jpeg', 0.88);
  cardUrlCache.set(cacheKey, url);
  return url;
}

export function createDestinationPanoramaCanvas(destinationId = 'rishikesh') {
  const pal = THEME_PALETTES[destinationId] || THEME_PALETTES.rishikesh;
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Seamless equirectangular sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.56);
  skyGrad.addColorStop(0, pal.skyTop);
  skyGrad.addColorStop(0.55, pal.skyMid);
  skyGrad.addColorStop(1, pal.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Stars
  ctx.fillStyle = 'rgba(244, 241, 234, 0.4)';
  for (let i = 0; i < 140; i++) {
    const sx = (i * 397) % width;
    const sy = (i * 131) % (height * 0.25);
    ctx.beginPath();
    ctx.arc(sx, sy, i % 3 === 0 ? 1.4 : 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Horizon sun
  const sunGrad = ctx.createRadialGradient(540, height * 0.47, 10, 540, height * 0.47, 340);
  sunGrad.addColorStop(0, pal.sunColor);
  sunGrad.addColorStop(1, 'rgba(255, 230, 180, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, width, height * 0.68);

  function drawSeamlessRidge(baseY, amp1, amp2, freq1, freq2, color) {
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
  }

  drawSeamlessRidge(height * 0.48, 92, 38, 3, 7, pal.ridge1);
  drawSeamlessRidge(height * 0.54, 65, 28, 2, 5, pal.ridge2);

  // Lower hemisphere terrain / water
  const waterGrad = ctx.createLinearGradient(0, height * 0.54, 0, height);
  waterGrad.addColorStop(0, pal.water);
  waterGrad.addColorStop(0.45, pal.ridge2);
  waterGrad.addColorStop(1, '#060D0B');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, height * 0.54, width, height * 0.46);

  // Horizon reflection shimmer
  for (let i = 0; i < 55; i++) {
    const ry = height * 0.55 + i * 5.2;
    const spread = 45 + i * 3.2;
    const rx = 540 + Math.sin(i * 1.9) * (spread * 0.35);
    ctx.fillStyle = `rgba(244, 224, 175, ${Math.max(0.02, 0.28 - i * 0.004)})`;
    ctx.fillRect(rx - spread * 0.4, ry, spread * 0.8, 2);
  }

  return canvas;
}
