import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertCircle,
  Compass,
  Globe2,
  Loader2,
  MapPin,
  Navigation,
  Sparkles,
} from 'lucide-react';
import { EXPERIENCES } from '../data/destinationsData';
import { disposeSceneResources } from '../games/gameHelpers';
import { getOpenStreetMapUrl, getVerifiedDirectionsUrl, loadCesiumLibrary } from '../modules/maps';

export default function CesiumDestinationMap({
  destination,
  onSelectExperience,
}) {
  const cesiumContainerRef = useRef(null);
  const fallbackCanvasRef = useRef(null);
  const viewerRef = useRef(null);

  const [engineMode, setEngineMode] = useState('cesium'); // 'cesium' | 'relief'
  const [cesiumStatus, setCesiumStatus] = useState('loading'); // 'loading' | 'ready' | 'fallback'

  const destExperiences = useMemo(
    () => EXPERIENCES.filter((e) => e.destinationId === destination.id),
    [destination.id]
  );

  // Build unified markers list: Destination center, POIs, Experiences, and Meeting Points
  const markers = useMemo(() => {
    const list = [
      {
        id: `dest-${destination.id}`,
        kind: 'Verified Destination',
        title: `${destination.name}, ${destination.state}`,
        lat: destination.coordinates.lat,
        lng: destination.coordinates.lng,
        verified: destination.coordinates.verified,
        summary: `${destination.terrainType} · ${destination.elevation}`,
        meetingNote: null,
        photoSupplied: false,
        experienceId: null,
      },
    ];

    destination.pointsOfInterest.forEach((poi) => {
      list.push({
        id: poi.id,
        kind: `POI · ${poi.kind}`,
        title: poi.name,
        lat: poi.coords.lat,
        lng: poi.coords.lng,
        verified: !poi.coords.approximate,
        summary: poi.summary,
        meetingNote: null,
        photoSupplied: false,
        experienceId: null,
      });
    });

    destExperiences.forEach((exp) => {
      const coords = exp.meetingPoint?.coordinates || exp.meetingPoint?.approximateArea || destination.coordinates;
      list.push({
        id: `exp-${exp.id}`,
        kind: exp.meetingPoint?.coordsVerified ? 'Verified Meeting Point' : 'Experience Area (Approx.)',
        title: exp.title,
        lat: coords.lat,
        lng: coords.lng,
        verified: Boolean(exp.meetingPoint?.coordsVerified),
        summary: `${exp.durationLabel} · ${exp.locationLabel}`,
        meetingNote: exp.meetingPoint?.note || 'Exact meeting point confirmed after booking.',
        meetingLabel: exp.meetingPoint?.label,
        photoSupplied: Boolean(exp.meetingPoint?.photoSupplied),
        experienceId: exp.id,
      });
    });

    return list;
  }, [destination, destExperiences]);

  const [selectedMarkerId, setSelectedMarkerId] = useState(markers[0]?.id);

  useEffect(() => {
    setSelectedMarkerId(markers[0]?.id);
  }, [destination.id]);

  const selectedMarker = markers.find((m) => m.id === selectedMarkerId) || markers[0];

  // Try loading CesiumJS with OpenStreetMap Imagery (zero API keys)
  useEffect(() => {
    if (engineMode !== 'cesium') return;
    let disposed = false;
    let clickHandler = null;

    async function initCesium() {
      setCesiumStatus('loading');
      const Cesium = await loadCesiumLibrary();
      if (disposed || !cesiumContainerRef.current) return;

      if (!Cesium) {
        setCesiumStatus('fallback');
        return;
      }

      try {
        if (viewerRef.current && !viewerRef.current.isDestroyed()) {
          viewerRef.current.destroy();
        }
        cesiumContainerRef.current.innerHTML = '';

        const osmProvider = new Cesium.OpenStreetMapImageryProvider({
          url: 'https://tile.openstreetmap.org/',
        });

        const viewer = new Cesium.Viewer(cesiumContainerRef.current, {
          baseLayer: new Cesium.ImageryLayer(osmProvider),
          baseLayerPicker: false,
          geocoder: false,
          homeButton: false,
          sceneModePicker: false,
          navigationHelpButton: false,
          animation: false,
          timeline: false,
          fullscreenButton: false,
          infoBox: false,
          selectionIndicator: false,
        });

        viewerRef.current = viewer;

        markers.forEach((m) => {
          const color = m.experienceId
            ? Cesium.Color.fromCssColorString('#C8F169')
            : m.id.startsWith('dest-')
            ? Cesium.Color.fromCssColorString('#8EE3FF')
            : Cesium.Color.fromCssColorString('#F3C969');

          viewer.entities.add({
            id: m.id,
            name: m.title,
            position: Cesium.Cartesian3.fromDegrees(m.lng, m.lat, 120),
            point: {
              pixelSize: m.id.startsWith('dest-') ? 14 : 11,
              color,
              outlineColor: Cesium.Color.BLACK,
              outlineWidth: 2,
            },
            label: {
              text: m.title,
              font: '12px Inter, sans-serif',
              fillColor: Cesium.Color.WHITE,
              showBackground: true,
              backgroundColor: Cesium.Color.fromCssColorString('rgba(11,20,17,0.82)'),
              pixelOffset: new Cesium.Cartesian2(0, -18),
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 120000),
            },
          });
        });

        viewer.camera.flyTo({
          destination: Cesium.Cartesian3.fromDegrees(
            destination.coordinates.lng,
            destination.coordinates.lat,
            26000
          ),
          orientation: {
            heading: Cesium.Math.toRadians(15),
            pitch: Cesium.Math.toRadians(-48),
            roll: 0,
          },
          duration: 1.4,
        });

        clickHandler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
        clickHandler.setInputAction((movement) => {
          const picked = viewer.scene.pick(movement.position);
          if (Cesium.defined(picked) && picked.id?.id) {
            setSelectedMarkerId(picked.id.id);
          }
        }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

        setCesiumStatus('ready');
      } catch {
        setCesiumStatus('fallback');
      }
    }

    initCesium();

    return () => {
      disposed = true;
      if (clickHandler && !clickHandler.isDestroyed()) {
        clickHandler.destroy();
        clickHandler = null;
      }
      if (viewerRef.current && !viewerRef.current.isDestroyed()) {
        viewerRef.current.destroy();
        viewerRef.current = null;
      }
    };
  }, [destination.id, engineMode, markers]);

  // Three.js Topographic Relief Map when in 'relief' mode or Cesium fallback
  const showThreeRelief = engineMode === 'relief' || cesiumStatus === 'fallback';

  useEffect(() => {
    if (!showThreeRelief) return;
    const container = fallbackCanvasRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#08110E');
    const initW = Math.max(300, container.clientWidth);
    const initH = Math.max(240, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(
      48,
      initW / initH,
      0.1,
      100
    );
    camera.position.set(0, 7.2, 8.8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight('#b5d4c6', 0.85));
    const sun = new THREE.DirectionalLight('#ffe4b5', 1.15);
    sun.position.set(8, 12, 6);
    scene.add(sun);

    // Topographic terrain relief driven by destination coordinates
    const seed = destination.coordinates.lat * 0.37 + destination.coordinates.lng * 0.19;
    const geo = new THREE.PlaneGeometry(14, 11, 52, 42);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y =
        Math.sin(x * 0.65 + seed) * Math.cos(z * 0.55 - seed) * 0.75 +
        Math.sin((x + z) * 0.4) * 0.35 +
        0.5;
      pos.setY(i, Math.max(0.05, y));
    }
    geo.computeVertexNormals();

    const terrainMesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: destination.theme.ridge || '#1D4537',
        roughness: 0.85,
        flatShading: true,
      })
    );
    scene.add(terrainMesh);

    const wireOverlay = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        color: destination.theme.accent || '#C8F169',
        wireframe: true,
        transparent: true,
        opacity: 0.14,
      })
    );
    wireOverlay.position.y = 0.01;
    scene.add(wireOverlay);

    // Project lat/lng offsets into local relief coordinates
    const markerMeshes = markers.map((m) => {
      const dx = Math.max(-5.5, Math.min(5.5, (m.lng - destination.coordinates.lng) * 32));
      const dz = Math.max(-4.2, Math.min(4.2, -(m.lat - destination.coordinates.lat) * 32));
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(m.id === selectedMarker?.id ? 0.24 : 0.18, 16, 16),
        new THREE.MeshStandardMaterial({
          color: m.experienceId ? '#C8F169' : '#8EE3FF',
          emissive: m.experienceId ? '#C8F169' : '#8EE3FF',
          emissiveIntensity: 0.55,
        })
      );
      sphere.position.set(dx, 1.35, dz);
      sphere.userData = { markerId: m.id };
      scene.add(sphere);
      return sphere;
    });

    let yaw = 0.35;
    let dragging = false;
    let lastX = 0;

    const domEl = renderer.domElement;
    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onMove = (e) => {
      if (!dragging) return;
      yaw -= (e.clientX - lastX) * 0.007;
      lastX = e.clientX;
    };
    const onUp = () => {
      dragging = false;
    };
    const onResize = () => {
      if (!container) return;
      const nw = Math.max(300, container.clientWidth);
      const nh = Math.max(240, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    domEl.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('resize', onResize);

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!dragging) yaw += 0.0018;
      camera.position.x = Math.sin(yaw) * 10.5;
      camera.position.z = Math.cos(yaw) * 10.5;
      camera.lookAt(0, 0.5, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      disposeSceneResources(scene, renderer);
      container.innerHTML = '';
    };
  }, [showThreeRelief, destination, markers, selectedMarker?.id]);

  const directionsUrl = selectedMarker
    ? getVerifiedDirectionsUrl(selectedMarker.lat, selectedMarker.lng, selectedMarker.title)
    : null;
  const osmUrl = selectedMarker
    ? getOpenStreetMapUrl(selectedMarker.lat, selectedMarker.lng, 13)
    : null;

  return (
    <div className="bg-[#121C18] border border-white/10 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Left 8 Cols: Interactive Map Stage */}
      <div className="lg:col-span-8 relative h-[380px] sm:h-[440px] bg-[#08110E]">
        {!showThreeRelief ? (
          <div ref={cesiumContainerRef} className="w-full h-full" />
        ) : (
          <div ref={fallbackCanvasRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        )}

        {/* Top Engine Controls */}
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="px-3 py-1.5 rounded-full bg-[#0B1411]/85 backdrop-blur-md border border-white/15 text-[11px] text-[#F4F1EA] flex items-center gap-1.5 pointer-events-auto">
            {cesiumStatus === 'loading' && !showThreeRelief ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C8F169]" />
                <span>Connecting CesiumJS Terrain &amp; OSM Tiles...</span>
              </>
            ) : showThreeRelief ? (
              <>
                <Compass className="w-3.5 h-3.5 text-[#C8F169]" />
                <span>
                  3D Topographic Relief · {destination.name}{' '}
                  {cesiumStatus === 'fallback' ? '(Offline/Sandbox Fallback)' : ''}
                </span>
              </>
            ) : (
              <>
                <Globe2 className="w-3.5 h-3.5 text-[#C8F169]" />
                <span>CesiumJS 3D Geo Explorer · {destination.name}</span>
              </>
            )}
          </div>

          <div className="inline-flex rounded-full bg-[#0B1411]/85 border border-white/15 p-0.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => setEngineMode('cesium')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                engineMode === 'cesium' ? 'bg-[#C8F169] text-[#0B1411]' : 'text-[#93A69C]'
              }`}
            >
              CesiumJS
            </button>
            <button
              type="button"
              onClick={() => setEngineMode('relief')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                engineMode === 'relief' ? 'bg-[#C8F169] text-[#0B1411]' : 'text-[#93A69C]'
              }`}
            >
              3D Relief
            </button>
          </div>
        </div>
      </div>

      {/* Right 4 Cols: Markers, Meeting Point Info & Directions */}
      <aside className="lg:col-span-4 p-5 border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#C8F169] font-semibold">
              Map Markers &amp; Meeting Points
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {markers.map((m) => {
                const active = m.id === selectedMarker?.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMarkerId(m.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] border text-left transition cursor-pointer ${
                      active
                        ? 'bg-[#172E25] border-[#C8F169] text-[#C8F169] font-semibold'
                        : 'bg-[#0B1411] border-white/10 text-[#93A69C] hover:text-[#F4F1EA]'
                    }`}
                  >
                    {m.title}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedMarker && (
            <div className="p-4 rounded-2xl bg-[#0B1411] border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-[10px]">
                <span className="uppercase tracking-wider font-semibold text-[#C8F169]">
                  {selectedMarker.kind}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-medium ${
                    selectedMarker.verified
                      ? 'bg-[#C8F169]/15 text-[#C8F169]'
                      : 'bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {selectedMarker.verified ? 'Verified Area' : 'Approx. Area Only'}
                </span>
              </div>

              <h3 className="font-editorial text-lg text-[#F4F1EA]">{selectedMarker.title}</h3>
              <p className="text-xs text-[#E5DFD3]/85 leading-relaxed">{selectedMarker.summary}</p>

              <div className="text-[11px] font-mono text-[#93A69C] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#C8F169]" />
                <span>
                  {selectedMarker.lat.toFixed(4)}° N, {selectedMarker.lng.toFixed(4)}° E
                </span>
              </div>

              {selectedMarker.meetingNote && (
                <div className="p-2.5 rounded-xl bg-white/5 text-[11px] text-[#E5DFD3]/80 space-y-1">
                  <div className="font-semibold text-[#F3C969]">
                    Meeting Point: {selectedMarker.meetingLabel || 'Operator Confirmed'}
                  </div>
                  <div>{selectedMarker.meetingNote}</div>
                  {!selectedMarker.photoSupplied && (
                    <div className="text-[#93A69C] italic">Meeting-point photo not supplied yet.</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2">
          {selectedMarker?.experienceId && onSelectExperience && (
            <button
              type="button"
              onClick={() => onSelectExperience(selectedMarker.experienceId)}
              className="w-full py-2.5 rounded-full bg-[#C8F169] text-[#0B1411] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Inspect Experience Details</span>
            </button>
          )}

          {destination.coordinates.verified && directionsUrl && (
            <div className="grid grid-cols-2 gap-2">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="py-2 px-3 rounded-full bg-[#142620] border border-[#C8F169]/40 text-[#C8F169] text-[11px] font-semibold flex items-center justify-center gap-1 hover:bg-[#C8F169] hover:text-[#0B1411] transition"
              >
                <Navigation className="w-3 h-3" />
                <span>Directions</span>
              </a>
              <a
                href={osmUrl}
                target="_blank"
                rel="noreferrer"
                className="py-2 px-3 rounded-full bg-[#0B1411] border border-white/15 text-[#E5DFD3] text-[11px] font-medium flex items-center justify-center gap-1 hover:border-white/35 transition"
              >
                <span>OpenStreetMap</span>
              </a>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
