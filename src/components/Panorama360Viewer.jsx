import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Compass, Move, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { createDestinationPanoramaCanvas } from '../modules/media';
import { soundscape } from '../utils/ambientAudio';

export default function Panorama360Viewer({ destinationId, destinationName, accentColor = '#C8F169' }) {
  const containerRef = useRef(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [lookAngles, setLookAngles] = useState({ yaw: 90, pitch: 0 });
  const resetViewRef = useRef(() => {});
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const initW = Math.max(280, container.clientWidth);
    const initH = Math.max(220, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(
      70,
      initW / initH,
      0.1,
      1100
    );
    camera.position.set(0, 0, 0.01);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const panoCanvas = createDestinationPanoramaCanvas(destinationId);
    const texture = new THREE.CanvasTexture(panoCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;

    const geometry = new THREE.SphereGeometry(500, 64, 40);
    geometry.scale(-1, 1, 1);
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
    let targetFov = 70;

    resetViewRef.current = () => {
      lon = 90;
      lat = -2;
      targetFov = 70;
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
        lon += 0.055;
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
  }, [destinationId]);

  useEffect(() => {
    return () => {
      soundscape.stop();
    };
  }, []);

  const toggleSound = () => {
    if (soundOn) {
      soundscape.stop();
      setSoundOn(false);
    } else {
      soundscape.start('ambient', 0.32);
      setSoundOn(true);
    }
  };

  return (
    <div className="relative w-full h-[360px] sm:h-[440px] rounded-3xl overflow-hidden border border-white/15 bg-[#08100D]">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="px-3 py-1.5 rounded-full bg-[#0B1411]/80 backdrop-blur-md border border-white/15 text-[11px] text-[#F4F1EA] flex items-center gap-2 pointer-events-auto">
          <Move className="w-3.5 h-3.5" style={{ color: accentColor }} />
          <span>360° Simulated Terrain · {destinationName} (Drag / Scroll)</span>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0B1411]/80 backdrop-blur-md border border-white/15 text-[11px] font-mono text-[#93A69C]">
            <Compass className="w-3 h-3" style={{ color: accentColor }} />
            <span>{lookAngles.yaw}°</span>
          </div>

          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="px-2.5 py-1 rounded-full bg-[#0B1411]/80 border border-white/15 text-[11px] text-[#F4F1EA] cursor-pointer"
          >
            {autoRotate ? 'Auto-Pan On' : 'Auto-Pan Off'}
          </button>

          <button
            type="button"
            onClick={() => resetViewRef.current()}
            title="Reset camera angle"
            className="p-1.5 rounded-full bg-[#0B1411]/80 border border-white/15 text-[#F4F1EA] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleSound}
            className={`px-2.5 py-1 rounded-full border text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
              soundOn
                ? 'text-[#0B1411]'
                : 'bg-[#0B1411]/80 border-white/15 text-[#F4F1EA]'
            }`}
            style={soundOn ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
          >
            {soundOn ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            <span>{soundOn ? 'Sound On' : 'Ambience'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
