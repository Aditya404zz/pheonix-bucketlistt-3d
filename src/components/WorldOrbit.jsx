import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  MoveHorizontal,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import { getThemeArtworkUrl } from '../modules/media';
import { getDestinationExperienceCount } from '../modules/destinations';

const TWO_PI = Math.PI * 2;

function normalizeAngle(rad) {
  let a = rad % TWO_PI;
  if (a > Math.PI) a -= TWO_PI;
  if (a < -Math.PI) a += TWO_PI;
  return a;
}

export default function WorldOrbit({
  destinations,
  selectedId,
  onSelectDestination,
  onEnterDestination,
}) {
  const stageRef = useRef(null);
  const globeRef = useRef(null);

  const count = destinations.length;
  const stepAngle = TWO_PI / count;

  const selectedIndex = Math.max(
    0,
    destinations.findIndex((d) => d.id === selectedId)
  );

  // Orbit rotation state in radians; angle = 0 places index 0 at front (+Z)
  const angleRef = useRef(-selectedIndex * stepAngle);
  const targetAngleRef = useRef(null);
  const velocityRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragLastXRef = useRef(0);
  const dragMovedRef = useRef(0);
  const hoveredRef = useRef(false);
  const autoRotateRef = useRef(true);

  const [autoRotate, setAutoRotate] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [orbitNodes, setOrbitNodes] = useState([]);
  const [stageSize, setStageSize] = useState({ w: 960, h: 480 });

  autoRotateRef.current = autoRotate;
  hoveredRef.current = isHovered;

  const thumbnails = useMemo(() => {
    const map = {};
    destinations.forEach((d) => {
      map[d.id] = getThemeArtworkUrl(d.id, 0);
    });
    return map;
  }, [destinations]);

  // Smoothly animate orbit toward newly selected destination when changed externally
  useEffect(() => {
    const desired = -selectedIndex * stepAngle;
    const diff = normalizeAngle(desired - angleRef.current);
    targetAngleRef.current = angleRef.current + diff;
  }, [selectedIndex, stepAngle]);

  // Observe container size for responsive 3D orbit radii
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      setStageSize({
        w: el.clientWidth || 960,
        h: el.clientHeight || 480,
      });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Central Three.js Atmospheric Core Globe synced to destination theme & orbit rotation
  const selectedDest = destinations[selectedIndex] || destinations[0];
  const accentColorRef = useRef(selectedDest.theme.accent);
  accentColorRef.current = selectedDest.theme.accent;

  useEffect(() => {
    const mount = globeRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.set(0, 0.35, 3.8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(220, 220);
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const sphereGeo = new THREE.IcosahedronGeometry(1.05, 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(accentColorRef.current),
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const coreSphere = new THREE.Mesh(sphereGeo, wireMat);
    scene.add(coreSphere);

    const innerGeo = new THREE.SphereGeometry(0.86, 24, 24);
    const innerMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#0B1411'),
      transparent: true,
      opacity: 0.88,
    });
    scene.add(new THREE.Mesh(innerGeo, innerMat));

    const ringGeo = new THREE.RingGeometry(1.26, 1.31, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(accentColorRef.current),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.4;
    scene.add(ring);

    let animId;
    const renderLoop = () => {
      animId = requestAnimationFrame(renderLoop);
      wireMat.color.lerp(new THREE.Color(accentColorRef.current), 0.08);
      ringMat.color.lerp(new THREE.Color(accentColorRef.current), 0.08);
      coreSphere.rotation.y = angleRef.current * 0.8;
      coreSphere.rotation.x = 0.22;
      ring.rotation.z += 0.004;
      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(animId);
      sphereGeo.dispose();
      wireMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, []);

  // Main 60fps 3D circular orbit projection loop
  useEffect(() => {
    let animId;
    let lastTs = performance.now();
    let lastProjectedAngle = null;
    let lastStageW = null;
    let lastStageH = null;

    const tick = (now) => {
      animId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (!draggingRef.current) {
        if (targetAngleRef.current !== null) {
          const delta = targetAngleRef.current - angleRef.current;
          angleRef.current += delta * Math.min(1, dt * 7.5);
          if (Math.abs(delta) < 0.002) {
            angleRef.current = targetAngleRef.current;
            targetAngleRef.current = null;
          }
        } else {
          // Apply drag inertia
          if (Math.abs(velocityRef.current) > 0.0005) {
            angleRef.current += velocityRef.current * dt;
            velocityRef.current *= Math.pow(0.08, dt);
          } else if (autoRotateRef.current && !hoveredRef.current) {
            // Hover pauses rotation cleanly so clicking any destination card is effortless
            angleRef.current += 0.19 * dt;
          }
        }
      }

      if (
        lastProjectedAngle !== null &&
        Math.abs(angleRef.current - lastProjectedAngle) < 0.00005 &&
        lastStageW === stageSize.w &&
        lastStageH === stageSize.h
      ) {
        return;
      }
      lastProjectedAngle = angleRef.current;
      lastStageW = stageSize.w;
      lastStageH = stageSize.h;

      const rx = Math.min(stageSize.w * 0.4, 450);
      const ry = Math.min(stageSize.h * 0.24, 108);

      const projected = destinations.map((dest, idx) => {
        const theta = angleRef.current + idx * stepAngle;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta); // +1 = front, -1 = back
        const depthNorm = (cosT + 1) / 2; // 0 (back) .. 1 (front)

        const x = sinT * rx;
        const y = cosT * ry * 0.72; // natural top-down 3D arc: front card sits lower, back cards higher
        const scale = 0.56 + depthNorm * 0.54; // 0.56 .. 1.10
        const opacity = 0.34 + Math.pow(depthNorm, 1.15) * 0.66;
        const zIndex = Math.round(depthNorm * 100);
        const rotateY = -sinT * 22;

        return {
          id: dest.id,
          idx,
          x,
          y,
          scale,
          opacity,
          zIndex,
          rotateY,
          depthNorm,
          isFront: cosT > 0.92,
        };
      });

      setOrbitNodes(projected);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [destinations, stepAngle, stageSize.w, stageSize.h]);

  const selectByStep = (dir) => {
    const nextIdx = (selectedIndex + dir + count) % count;
    onSelectDestination(destinations[nextIdx].id);
  };

  const handlePointerDown = (e) => {
    // Allow button clicks inside cards without hijacking drag unless moved
    draggingRef.current = true;
    setIsDragging(true);
    targetAngleRef.current = null;
    dragStartXRef.current = e.clientX;
    dragLastXRef.current = e.clientX;
    dragMovedRef.current = 0;
    velocityRef.current = 0;
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragLastXRef.current;
    dragLastXRef.current = e.clientX;
    dragMovedRef.current += Math.abs(dx);
    const angularDelta = dx * 0.0055;
    angleRef.current += angularDelta;
    velocityRef.current = angularDelta * 45;
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);

    // Snap frontmost destination as active if dragged substantially
    if (dragMovedRef.current > 10) {
      let bestIdx = 0;
      let bestCos = -Infinity;
      destinations.forEach((_, idx) => {
        const c = Math.cos(angleRef.current + idx * stepAngle);
        if (c > bestCos) {
          bestCos = c;
          bestIdx = idx;
        }
      });
      onSelectDestination(destinations[bestIdx].id);
    }
  };

  const handleNodeClick = (dest) => {
    if (dragMovedRef.current > 8) return;
    if (dest.id === selectedId) {
      onEnterDestination(dest.id);
    } else {
      onSelectDestination(dest.id);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectByStep(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectByStep(-1);
    }
  };

  return (
    <div
      className="relative select-none outline-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="3D World Orbit Destination Selector"
    >
      {/* Top Orbit Telemetry & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0B1411]/80 border border-white/15 backdrop-blur-md text-[11px] text-[#E5DFD3]">
          <MoveHorizontal className="w-3.5 h-3.5" style={{ color: selectedDest.theme.accent }} />
          <span>Drag orbit · Hover to slow · Click destination to bring forward</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="px-3 py-1.5 rounded-full bg-[#0B1411]/80 border border-white/15 text-xs text-[#E5DFD3] hover:border-white/35 flex items-center gap-1.5 transition cursor-pointer"
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{autoRotate ? 'Pause Orbit' : 'Resume Orbit'}</span>
          </button>

          <button
            type="button"
            onClick={() => selectByStep(-1)}
            aria-label="Previous destination"
            className="w-9 h-9 rounded-full bg-[#0B1411]/85 border border-white/15 hover:border-white/40 flex items-center justify-center text-[#F4F1EA] transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => selectByStep(1)}
            aria-label="Next destination"
            className="w-9 h-9 rounded-full bg-[#0B1411]/85 border border-white/15 hover:border-white/40 flex items-center justify-center text-[#F4F1EA] transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3D Orbital Stage */}
      <div
        ref={stageRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          handlePointerUp();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{ perspective: '1200px' }}
        className={`relative w-full h-[380px] sm:h-[440px] lg:h-[470px] flex items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-[#08100D]/55 backdrop-blur-sm ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Elliptical Orbit Track Ring */}
        <div
          aria-hidden="true"
          className="absolute w-[78%] max-w-[820px] h-[190px] sm:h-[220px] rounded-[100%] border border-dashed border-white/15 pointer-events-none"
          style={{
            boxShadow: `0 0 80px ${selectedDest.theme.glow}`,
          }}
        />

        {/* Central 3D Atmospheric Core Globe */}
        <div
          ref={globeRef}
          aria-hidden="true"
          className="w-[220px] h-[220px] pointer-events-none opacity-80 flex items-center justify-center"
        />

        {/* 8 Orbiting Destinations */}
        {orbitNodes.map((node) => {
          const dest = destinations[node.idx];
          const isSelected = dest.id === selectedId;
          const expCount = getDestinationExperienceCount(dest.id);

          return (
            <button
              key={dest.id}
              type="button"
              onClick={() => handleNodeClick(dest)}
              aria-pressed={isSelected}
              style={{
                transform: `translate3d(${node.x}px, ${node.y}px, 0) scale(${node.scale}) rotateY(${node.rotateY}deg)`,
                opacity: node.opacity,
                zIndex: node.zIndex,
                borderColor: isSelected ? dest.theme.accent : 'rgba(255,255,255,0.16)',
                boxShadow: isSelected
                  ? `0 22px 50px -12px rgba(0,0,0,0.85), 0 0 32px ${dest.theme.glow}`
                  : '0 14px 30px -10px rgba(0,0,0,0.7)',
              }}
              className={`absolute w-[176px] sm:w-[214px] rounded-2xl overflow-hidden border text-left bg-[#0C1713] transition-shadow duration-300 cursor-pointer group`}
            >
              <div className="relative h-24 sm:h-28 overflow-hidden">
                <img
                  src={thumbnails[dest.id]}
                  alt={`${dest.name}, ${dest.state}`}
                  draggable={false}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0C1713] via-[#0C1713]/25 to-transparent" />

                <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#0B1411]/80 backdrop-blur-md border border-white/10"
                    style={{ color: dest.theme.accent }}
                  >
                    {dest.state}
                  </span>
                  {dest.hasClassic3DGame && (
                    <span
                      title="Includes interactive 3D valley explorer"
                      className="px-1.5 py-0.5 rounded-full bg-[#C8F169] text-[#0B1411] text-[9px] font-bold flex items-center gap-0.5"
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      3D
                    </span>
                  )}
                </div>
              </div>

              <div className="p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-editorial text-base sm:text-lg text-[#F4F1EA] leading-tight">
                    {dest.name}
                  </h3>
                  <span className="text-[10px] font-mono text-[#93A69C]">{expCount} exp</span>
                </div>
                <p className="text-[11px] text-[#93A69C] line-clamp-1">{dest.environmentMood}</p>
              </div>
            </button>
          );
        })}

        {/* Hover / Pause Indicator */}
        {isHovered && autoRotate && (
          <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[#0B1411]/80 border border-white/10 text-[10px] text-[#93A69C] pointer-events-none flex items-center gap-1">
            <Compass className="w-3 h-3" style={{ color: selectedDest.theme.accent }} />
            <span>Paused on hover</span>
          </div>
        )}
      </div>

      {/* Quick Orbit Selector Dots for Accessibility */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {destinations.map((dest) => {
          const active = dest.id === selectedId;
          return (
            <button
              key={dest.id}
              type="button"
              onClick={() => onSelectDestination(dest.id)}
              className={`px-3 py-1 rounded-full text-xs transition cursor-pointer border ${
                active
                  ? 'text-[#0B1411] font-semibold'
                  : 'bg-[#0D1A15]/80 border-white/10 text-[#93A69C] hover:text-[#F4F1EA] hover:border-white/25'
              }`}
              style={
                active
                  ? { backgroundColor: dest.theme.accent, borderColor: dest.theme.accent }
                  : undefined
              }
            >
              {dest.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
