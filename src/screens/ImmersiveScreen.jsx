import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Compass,
  Expand,
  Info,
  Map,
  Minimize2,
  Move,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DESTINATION } from '../data/rishikeshData';
import { createRishikeshPanoramaCanvas } from '../utils/mediaGenerators';
import { soundscape } from '../utils/ambientAudio';

export default function ImmersiveScreen({ onOpen3DMap }) {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [lookAngles, setLookAngles] = useState({ yaw: 0, pitch: 0 });
  const resetViewRef = useRef(() => {});
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      72,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      1100
    );
    camera.position.set(0, 0, 0.01);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Equirectangular 360° Sphere
    const panoCanvas = createRishikeshPanoramaCanvas();
    const texture = new THREE.CanvasTexture(panoCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;

    const geometry = new THREE.SphereGeometry(500, 64, 40);
    geometry.scale(-1, 1, 1); // Render inward
    const material = new THREE.MeshBasicMaterial({ map: texture });
    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    let isDragging = false;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let lon = 90;
    let lat = -2;
    let startLon = 90;
    let startLat = -2;
    let targetFov = 72;

    resetViewRef.current = () => {
      lon = 90;
      lat = -2;
      targetFov = 72;
    };

    const onPointerDown = (e) => {
      isDragging = true;
      pointerStartX = e.clientX;
      pointerStartY = e.clientY;
      startLon = lon;
      startLat = lat;
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      lon = (pointerStartX - e.clientX) * 0.18 + startLon;
      lat = (e.clientY - pointerStartY) * 0.16 + startLat;
      lat = Math.max(-65, Math.min(65, lat));
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onWheel = (e) => {
      e.preventDefault();
      targetFov = Math.max(42, Math.min(92, targetFov + e.deltaY * 0.04));
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId;
    let frameCount = 0;
    const target = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isDragging && autoRotateRef.current) {
        lon += 0.06;
      }

      camera.fov += (targetFov - camera.fov) * 0.12;
      camera.updateProjectionMatrix();

      const phi = THREE.MathUtils.degToRad(90 - lat);
      const theta = THREE.MathUtils.degToRad(lon);
      target.x = 500 * Math.sin(phi) * Math.cos(theta);
      target.y = 500 * Math.cos(phi);
      target.z = 500 * Math.sin(phi) * Math.sin(theta);
      camera.lookAt(target);
      renderer.render(scene, camera);

      frameCount++;
      if (frameCount % 12 === 0) {
        setLookAngles({
          yaw: ((Math.round(lon) % 360) + 360) % 360,
          pitch: Math.round(lat),
        });
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      soundscape.stop();
    };
  }, []);

  const toggleSound = () => {
    if (soundOn) {
      soundscape.stop();
      setSoundOn(false);
    } else {
      soundscape.start('ambient', 0.35);
      setSoundOn(true);
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && stageRef.current) {
        await stageRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Gracefully ignore if browser restricts fullscreen
    }
  };

  return (
    <div className="screen-enter max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs uppercase tracking-[0.2em] text-[#C8F169] font-semibold">
            360° Destination Immersion
          </div>
          <h1 className="font-editorial text-2xl sm:text-4xl text-[#F4F1EA]">
            Stand Inside the Rishikesh Gorge
          </h1>
          <p className="text-xs text-[#93A69C]">
            Sample Interactive 360° Panorama — Illustrative Rishikesh Valley Simulation (Not Live Footage)
          </p>
        </div>

        <button
          type="button"
          onClick={onOpen3DMap}
          className="px-5 py-2.5 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] text-xs sm:text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
        >
          <Map className="w-4 h-4" />
          <span>Explore Interactive 3D Map</span>
        </button>
      </div>

      {/* 360° Viewer Stage */}
      <div
        ref={stageRef}
        className="relative w-full h-[58vh] min-h-[380px] max-h-[680px] rounded-3xl overflow-hidden border border-white/15 bg-[#08100D]"
      >
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Top Left Sample Badge + Compass */}
        <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="px-3 py-1.5 rounded-full bg-[#0B1411]/75 backdrop-blur-md border border-white/15 text-xs text-[#F4F1EA] flex items-center gap-2 pointer-events-auto">
            <Move className="w-3.5 h-3.5 text-[#C8F169]" />
            <span>Drag to look 360° · Scroll to zoom</span>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B1411]/75 backdrop-blur-md border border-white/15 text-xs font-mono text-[#93A69C]">
              <Compass className="w-3.5 h-3.5 text-[#C8F169]" />
              <span>{lookAngles.yaw}°</span>
            </div>

            <button
              type="button"
              onClick={() => setAutoRotate(!autoRotate)}
              className={`px-3 py-1.5 rounded-full backdrop-blur-md border text-xs font-medium transition cursor-pointer ${
                autoRotate
                  ? 'bg-[#C8F169]/20 border-[#C8F169]/60 text-[#C8F169]'
                  : 'bg-[#0B1411]/75 border-white/15 text-[#93A69C]'
              }`}
            >
              {autoRotate ? 'Auto-Pan On' : 'Auto-Pan Off'}
            </button>

            <button
              type="button"
              onClick={() => resetViewRef.current()}
              className="p-2 rounded-full bg-[#0B1411]/75 backdrop-blur-md border border-white/15 text-[#F4F1EA] hover:border-[#C8F169] transition cursor-pointer"
              title="Reset camera angle"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className={`px-3 py-1.5 rounded-full backdrop-blur-md border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                soundOn
                  ? 'bg-[#C8F169] border-[#C8F169] text-[#0B1411]'
                  : 'bg-[#0B1411]/75 border-white/15 text-[#F4F1EA] hover:border-white/35'
              }`}
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{soundOn ? 'River Sound On' : 'Ambient Sound'}</span>
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 rounded-full bg-[#0B1411]/75 backdrop-blur-md border border-white/15 text-[#F4F1EA] hover:border-[#C8F169] transition cursor-pointer"
              title="Toggle fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Expand className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Bottom Destination Info Glass Panel */}
        <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3 pointer-events-none">
          {showInfo ? (
            <div className="max-w-lg p-4 rounded-2xl bg-[#0B1411]/80 backdrop-blur-md border border-white/15 space-y-2 pointer-events-auto">
              <div className="flex items-center justify-between gap-4">
                <div className="text-xs font-semibold text-[#C8F169] uppercase tracking-wider">
                  {DESTINATION.name} · {DESTINATION.elevation}
                </div>
                <button
                  type="button"
                  onClick={() => setShowInfo(false)}
                  className="text-[11px] text-[#93A69C] hover:text-[#F4F1EA] cursor-pointer"
                >
                  Hide
                </button>
              </div>
              <p className="text-xs text-[#E5DFD3]/90 leading-relaxed">
                Look east toward the morning sun rising over Shivalik cliffs, follow the whitewater curve of the Ganga below, and spot the Shivpuri riverside camp sandbanks.
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowInfo(true)}
              className="px-3.5 py-2 rounded-full bg-[#0B1411]/80 backdrop-blur-md border border-white/15 text-xs text-[#F4F1EA] flex items-center gap-1.5 w-fit pointer-events-auto cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 text-[#C8F169]" />
              <span>Destination Info</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
