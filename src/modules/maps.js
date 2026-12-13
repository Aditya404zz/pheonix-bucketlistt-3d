// Maps & Geography Module
// Uses verified destination-level coordinates and optional approximate area coordinates.
// Never fabricates exact meeting-point coordinates when unverified.

export function getVerifiedDirectionsUrl(lat, lng, label = '') {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const query = encodeURIComponent(`${lat},${lng}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}${label ? `&query_place_id=` : ''}`;
}

export function getOpenStreetMapUrl(lat, lng, zoom = 12) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`;
}

let cesiumPromise = null;

/**
 * Dynamically loads CesiumJS from official release CDN (using OpenStreetMap imagery, zero API key required).
 * Returns window.Cesium on success, or null if offline / blocked so callers can fall back cleanly.
 */
export function loadCesiumLibrary() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.Cesium) return Promise.resolve(window.Cesium);
  if (cesiumPromise) return cesiumPromise;

  cesiumPromise = new Promise((resolve) => {
    const cssId = 'cesium-widgets-css';
    if (!document.getElementById(cssId)) {
      const link = document.createElement('link');
      link.id = cssId;
      link.rel = 'stylesheet';
      link.href = 'https://cesium.com/downloads/cesiumjs/releases/1.124/Build/Cesium/Widgets/widgets.css';
      document.head.appendChild(link);
    }

    const script = document.createElement('script');
    script.src = 'https://cesium.com/downloads/cesiumjs/releases/1.124/Build/Cesium/Cesium.js';
    script.async = true;
    const timeout = setTimeout(() => resolve(null), 7000);

    script.onload = () => {
      clearTimeout(timeout);
      resolve(window.Cesium || null);
    };
    script.onerror = () => {
      clearTimeout(timeout);
      resolve(null);
    };
    document.head.appendChild(script);
  });

  return cesiumPromise;
}
