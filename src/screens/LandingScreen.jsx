import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Gamepad2,
  Gem,
  Globe2,
  MapPin,
  Play,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { ADVENTURES_CATALOG } from '../data/adventuresConfig';
import { createCloudCluster, disposeSceneResources } from '../games/gameHelpers';
import WorldOrbit from '../components/WorldOrbit';

const HERO_BACKDROPS = [
  './images/adventures/trekking.jpg',
  './images/adventures/paragliding.jpg',
  './images/adventures/rafting.jpg',
];

export default function LandingScreen({
  destinations = [],
  selectedDestinationId = 'rishikesh',
  onSelectDestination,
  onEnterDestination,
  onStartAdventure,
  onOpen3DTour,
  onExploreRealExperiences,
  onOpenAllInOneHub,
  onOpenQuiz,
  onOpenLeaderboard,
  onSelectAdventureDirect,
  treasureCount = 0,
}) {
  const bgMountRef = useRef(null);
  const [transitioning, setTransitioning] = useState(false);
  const [backdropIdx, setBackdropIdx] = useState(0);

  const activeDest =
    destinations.find((d) => d.id === selectedDestinationId) || destinations[0];

  useEffect(() => {
    const interval = setInterval(() => {
      setBackdropIdx((prev) => (prev + 1) % HERO_BACKDROPS.length);
    }, 6500);
    return () => clearInterval(interval);
  }, []);

  // Transparent 3D WebGL atmosphere layer (drifting clouds + neon dust motes + parallax)
  useEffect(() => {
    const container = bgMountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const w = Math.max(320, container.clientWidth);
    const h = Math.max(240, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(52, w / h, 0.1, 240);
    camera.position.set(0, 6, 30);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight('#E0F2FE', '#09090B', 0.9));
    const sun = new THREE.DirectionalLight('#FF5E2B', 1.2);
    sun.position.set(-20, 24, 10);
    scene.add(sun);

    const clouds = [];
    for (let i = 0; i < 8; i++) {
      const c = createCloudCluster(2.6 + (i % 3) * 0.9);
      c.position.set((i - 3.5) * 14, 10 + (i % 3) * 4, -22 - (i % 4) * 10);
      c.traverse((child) => {
        if (child.material) {
          child.material = child.material.clone();
          child.material.opacity = 0.2;
        }
      });
      scene.add(c);
      clouds.push({ mesh: c, speed: 0.45 + (i % 3) * 0.25 });
    }

    const makeParticles = (count, color, size) => {
      const geo = new THREE.BufferGeometry();
      const arr = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        arr[i * 3] = (Math.random() - 0.5) * 85;
        arr[i * 3 + 1] = (Math.random() - 0.2) * 36;
        arr[i * 3 + 2] = (Math.random() - 0.5) * 65 - 8;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const pts = new THREE.Points(
        geo,
        new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.72 })
      );
      scene.add(pts);
      return pts;
    };

    const cyanMotes = makeParticles(160, '#00E5FF', 0.24);
    const limeMotes = makeParticles(120, '#D2FF3A', 0.26);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const nw = Math.max(320, container.clientWidth);
      const nh = Math.max(240, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let animId;
    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      const t = now * 0.0004;

      camera.position.x += (pointerX * 2.2 - camera.position.x) * 0.04;
      camera.position.y += (6 - pointerY * 1.2 - camera.position.y) * 0.04;
      camera.lookAt(0, 5, -24);

      clouds.forEach((c) => {
        c.mesh.position.x += c.speed * 0.015;
        if (c.mesh.position.x > 60) c.mesh.position.x = -60;
      });

      cyanMotes.rotation.y = t * 0.14;
      limeMotes.rotation.y = -t * 0.11;
      limeMotes.position.y = Math.sin(t * 2.5) * 0.9;

      renderer.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      disposeSceneResources(scene, renderer);
      container.innerHTML = '';
    };
  }, []);

  const triggerStart = () => {
    setTransitioning(true);
    setTimeout(() => {
      setTransitioning(false);
      onStartAdventure();
    }, 240);
  };

  return (
    <div
      className={`relative min-h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between transition-all duration-300 ${
        transitioning ? 'opacity-60 scale-[1.01]' : 'opacity-100'
      }`}
    >
      {/* Photorealistic Crossfading Adventure Vistas */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {HERO_BACKDROPS.map((src, idx) => (
          <img
            key={src}
            src={src}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-[1800ms] ease-out saturate-125 ${
              idx === backdropIdx ? 'opacity-65 scale-105' : 'opacity-0 scale-110'
            }`}
          />
        ))}
      </div>

      {/* Live 3D Clouds & Luminous Particle Layer */}
      <div ref={bgMountRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Gen-Z Obsidian + Neon Mesh Overlays */}
      <div className="absolute inset-0 bg-grid-modern pointer-events-none opacity-45" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/55 to-[#050507]/35 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#050507]/92 via-[#050507]/50 to-transparent pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 82% 20%, rgba(210, 255, 58, 0.14), transparent 44%), radial-gradient(circle at 20% 78%, rgba(0, 229, 255, 0.14), transparent 45%)',
        }}
      />

      {/* Main Kinetic Gen-Z Hero */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-10 sm:pt-14 pb-8 flex-1 flex flex-col justify-center">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl text-[11px] font-mono font-bold tracking-[0.18em] uppercase text-[#D2FF3A] shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#D2FF3A] animate-ping" />
            <span>Bucketlistt · Play Before You Go</span>
          </div>

          <div className="space-y-4">
            <h1 className="font-editorial text-5xl sm:text-7xl lg:text-[84px] font-bold tracking-tighter text-[#FAFAFA] leading-[0.95] drop-shadow-[0_14px_34px_rgba(0,0,0,0.85)]">
              YOUR ADVENTURE
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#D2FF3A] via-[#00E5FF] to-[#FF5E2B]">
                STARTS HERE
              </span>
            </h1>

            <p className="text-base sm:text-xl text-[#E4E4E7]/90 font-medium max-w-xl leading-relaxed">
              Don&apos;t just dream about adventure.{' '}
              <span className="text-[#D2FF3A] font-bold">Play it.</span> Then{' '}
              <span className="text-[#FF5E2B] font-bold">live it.</span>
            </p>
          </div>

          {/* Primary CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={triggerStart}
              className="animate-pulse-glow px-8 py-4 rounded-full bg-[#D2FF3A] text-[#050507] font-extrabold text-sm sm:text-base tracking-tight flex items-center gap-2.5 transition transform hover:-translate-y-0.5 hover:brightness-105 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>START YOUR ADVENTURE</span>
            </button>

            {onOpen3DTour && (
              <button
                type="button"
                onClick={onOpen3DTour}
                className="px-7 py-4 rounded-full bg-[#00E5FF]/15 border-2 border-[#00E5FF]/70 text-[#00E5FF] hover:bg-[#00E5FF] hover:text-[#050507] font-extrabold text-sm sm:text-base flex items-center gap-2.5 backdrop-blur-xl transition cursor-pointer shadow-[0_0_26px_rgba(0,229,255,0.22)]"
              >
                <MapPin className="w-5 h-5" />
                <span>3D OPEN WORLD &amp; TREASURE HUNT</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExploreRealExperiences}
              className="px-7 py-4 rounded-full bg-white/[0.06] border border-white/20 text-[#FAFAFA] hover:border-[#00E5FF] hover:bg-white/[0.1] font-bold text-sm sm:text-base flex items-center gap-2 backdrop-blur-xl transition cursor-pointer"
            >
              <Compass className="w-5 h-5 text-[#00E5FF]" />
              <span>EXPLORE REAL EXPERIENCES</span>
            </button>
          </div>

          {/* Sleek Quick-Jump Chips */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {onOpenAllInOneHub && (
              <button
                type="button"
                onClick={onOpenAllInOneHub}
                className="px-4 py-2 rounded-full bg-[#FF5E2B]/20 border border-[#FF5E2B]/50 hover:bg-[#FF5E2B]/30 text-xs sm:text-sm font-semibold text-[#FAFAFA] flex items-center gap-2 transition cursor-pointer backdrop-blur-xl"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FF5E2B]" />
                <span>All-in-One Bucketlistt Hub (14+ Options)</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenQuiz}
              className="px-4 py-2 rounded-full bg-white/[0.05] border border-white/15 hover:border-[#D2FF3A]/70 text-xs sm:text-sm font-medium text-[#FAFAFA] flex items-center gap-2 transition cursor-pointer backdrop-blur-xl"
            >
              <Zap className="w-3.5 h-3.5 text-[#D2FF3A]" />
              <span>Vibe Quiz</span>
            </button>
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="px-4 py-2 rounded-full bg-white/[0.05] border border-white/15 hover:border-[#00E5FF]/70 text-xs sm:text-sm font-medium text-[#FAFAFA] flex items-center gap-2 transition cursor-pointer backdrop-blur-xl"
            >
              <Trophy className="w-3.5 h-3.5 text-[#00E5FF]" />
              <span>Badges &amp; Board</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Gen-Z Bento Quick-Launch Grid */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pb-7 space-y-3">
        {onOpen3DTour && (
          <div className="rounded-[24px] bg-gradient-to-r from-[#0A1E26]/90 via-[#0E131E]/90 to-[#1E140B]/90 border border-[#00E5FF]/40 backdrop-blur-2xl p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#00E5FF]/15 border border-[#00E5FF]/45 flex items-center justify-center text-[#00E5FF] shrink-0">
                <Gem className="w-5 h-5 text-[#FACC15]" />
              </div>
              <div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00E5FF]">
                  NEW · IRL Rishikesh Valley + 6-Chest Treasure Hunt ({treasureCount}/6 Found)
                </div>
                <div className="font-editorial text-sm sm:text-base font-bold text-[#FAFAFA]">
                  Walk Tapovan, cross Lakshman &amp; Ram Jhula, climb Neelkanth Crag &amp; launch any mini-game from portals!
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpen3DTour}
              className="px-5 py-2.5 rounded-full bg-[#00E5FF] text-[#050507] hover:brightness-110 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition"
            >
              <span>Enter 3D Tour</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="rounded-[28px] bg-[#0B0C10]/75 border border-white/[0.1] backdrop-blur-2xl p-4 sm:p-5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5 px-1">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#E4E4E7]">
              <Gamepad2 className="w-4 h-4 text-[#D2FF3A]" />
              <span>6 Playable 3D Worlds · Drop In Now</span>
            </div>
            <span className="text-[11px] font-mono text-[#00E5FF] uppercase tracking-wider">
              WebGL · 60FPS · Mobile Ready
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {ADVENTURES_CATALOG.map((adv) => (
              <button
                key={adv.id}
                type="button"
                onClick={() => onSelectAdventureDirect(adv.id)}
                className="group relative overflow-hidden text-left p-3.5 rounded-2xl bg-[#12141C] border border-white/[0.1] hover:border-white/40 transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between gap-2 min-h-[106px]"
              >
                {adv.photoUrl && (
                  <>
                    <img
                      src={adv.photoUrl}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-75 group-hover:scale-110 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/55 to-transparent" />
                  </>
                )}
                <div className="relative z-10 flex items-center justify-between gap-1">
                  <span
                    className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase text-[#050507]"
                    style={{ backgroundColor: adv.theme.accent }}
                  >
                    3D
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-white/70 group-hover:text-[#D2FF3A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </div>
                <div className="relative z-10">
                  <div className="font-editorial text-xs sm:text-sm font-bold text-[#FAFAFA] truncate">
                    {adv.title}
                  </div>
                  <div className="font-mono text-[10px] text-[#A1A1AA] mt-0.5">
                    {adv.duration.split(' ')[0]} · Play →
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive 3D World Orbit Section Right Below Hero on Home Page */}
      {destinations.length > 0 && (
        <section className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-4 pb-16 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 font-mono text-[11px] uppercase tracking-[0.18em] text-[#00E5FF] font-bold">
                <Globe2 className="w-3.5 h-3.5 text-[#D2FF3A]" />
                <span>Interactive 3D World Orbit · 8 Destinations</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#FAFAFA]">
                Spin the Orbit. Preview Real Destinations.
              </h2>
            </div>

            {activeDest && onEnterDestination && (
              <button
                type="button"
                onClick={() => onEnterDestination(activeDest.id)}
                className="px-5 py-3 rounded-full bg-[#D2FF3A] text-[#050507] hover:brightness-105 font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition self-start md:self-auto shadow-lg"
              >
                <MapPin className="w-4 h-4" />
                <span>Explore {activeDest.name}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <WorldOrbit
            destinations={destinations}
            selectedId={selectedDestinationId}
            onSelectDestination={onSelectDestination}
            onEnterDestination={onEnterDestination}
          />
        </section>
      )}
    </div>
  );
}
