import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Gamepad2,
  MapPin,
  Search,
  Sparkles,
  Users,
  Wind,
} from 'lucide-react';
import WorldOrbit from '../components/WorldOrbit';
import { getThemeArtworkUrl } from '../modules/media';
import { getDestinationExperienceCount, getDestinationPriceRange } from '../modules/destinations';

export default function OrbitHomeScreen({
  destinations,
  selectedDestinationId,
  onSelectDestination,
  onEnterDestination,
  onOpenDiscovery,
  onOpenSquadRoom,
  onOpenClassicRishikesh,
}) {
  const [transitioning, setTransitioning] = useState(false);

  const activeDest =
    destinations.find((d) => d.id === selectedDestinationId) || destinations[0];

  const backdropUrl = useMemo(() => getThemeArtworkUrl(activeDest.id, 0), [activeDest.id]);
  const expCount = getDestinationExperienceCount(activeDest.id);
  const priceRange = getDestinationPriceRange(activeDest.id);

  const handleEnterWithTransition = (destId) => {
    setTransitioning(true);
    setTimeout(() => {
      setTransitioning(false);
      onEnterDestination(destId);
    }, 320);
  };

  return (
    <div
      className={`relative overflow-hidden transition-opacity duration-300 ${
        transitioning ? 'opacity-60 scale-[1.01]' : 'opacity-100'
      }`}
    >
      {/* Cinematic Environment Backdrop synced to active destination */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          key={activeDest.id}
          src={backdropUrl}
          alt=""
          className="w-full h-full object-cover opacity-30 transition-all duration-700 scale-105"
        />
        <div
          className="absolute inset-0 transition-colors duration-700"
          style={{
            background: `radial-gradient(circle at 50% 28%, ${activeDest.theme.glow}, transparent 58%), linear-gradient(to bottom, ${activeDest.theme.bgFrom}CC, #0B1411F2 68%, #0B1411)`,
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-14 space-y-8">
        {/* Editorial Intro + Quick Platform Entry */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B1411]/80 border border-white/15 text-[11px] uppercase tracking-[0.2em] text-[#E5DFD3]">
              <Compass className="w-3.5 h-3.5" style={{ color: activeDest.theme.accent }} />
              <span>BUCKETLISTT · Play Before You Go</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-5xl text-[#F4F1EA] leading-[1.08]">
              Step inside the destination before your squad decides.
            </h1>
            <p className="text-sm sm:text-base text-[#E5DFD3]/80 leading-relaxed">
              Rotate the 8-destination World Orbit to preview real terrains, 360° panoramas, verified details, and align your friends in the Squad Decision Room.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenDiscovery('')}
              className="px-4 py-2.5 rounded-full bg-[#121C18]/90 border border-white/15 hover:border-white/35 text-xs sm:text-sm text-[#F4F1EA] flex items-center gap-2 transition cursor-pointer"
            >
              <Search className="w-4 h-4" style={{ color: activeDest.theme.accent }} />
              <span>Search All Experiences</span>
            </button>
            <button
              type="button"
              onClick={onOpenSquadRoom}
              className="px-4 py-2.5 rounded-full bg-[#121C18]/90 border border-white/15 hover:border-white/35 text-xs sm:text-sm text-[#F4F1EA] flex items-center gap-2 transition cursor-pointer"
            >
              <Users className="w-4 h-4" style={{ color: activeDest.theme.accent }} />
              <span>Squad Decision Room</span>
            </button>
          </div>
        </div>

        {/* 3D Circular Rotating World Orbit */}
        <WorldOrbit
          destinations={destinations}
          selectedId={activeDest.id}
          onSelectDestination={onSelectDestination}
          onEnterDestination={handleEnterWithTransition}
        />

        {/* Selected Destination Cinematic Environment Spotlight */}
        <section
          className="rounded-3xl border border-white/15 bg-[#0C1713]/85 backdrop-blur-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center transition-all duration-500"
          style={{ boxShadow: `0 24px 60px -20px rgba(0,0,0,0.8), 0 0 40px -18px ${activeDest.theme.glow}` }}
        >
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold text-[#0B1411]"
                style={{ backgroundColor: activeDest.theme.accent }}
              >
                <MapPin className="w-3.5 h-3.5" />
                {activeDest.name}, {activeDest.state}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#E5DFD3]">
                {activeDest.coordinates.label} · {activeDest.elevation}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#93A69C]">
                {activeDest.terrainType}
              </span>
            </div>

            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#F4F1EA]">
                {activeDest.tagline}
              </h2>
              <p className="text-sm text-[#E5DFD3]/85 mt-2 leading-relaxed max-w-2xl">
                {activeDest.intro}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {activeDest.sensoryCues.map((cue) => (
                <span
                  key={cue}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121F1A] border border-white/10 text-xs text-[#E5DFD3]/90"
                >
                  <Wind className="w-3 h-3" style={{ color: activeDest.theme.accent }} />
                  {cue}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4 border-t lg:border-t-0 lg:border-l border-white/10 pt-5 lg:pt-0 lg:pl-6">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-[#09120F] border border-white/10">
                <div className="text-[#93A69C] text-[11px]">Best Window</div>
                <div className="font-medium text-[#F4F1EA] mt-0.5">{activeDest.bestSeason}</div>
              </div>
              <div className="p-3 rounded-2xl bg-[#09120F] border border-white/10">
                <div className="text-[#93A69C] text-[11px]">Prototype Experiences</div>
                <div className="font-medium text-[#F4F1EA] mt-0.5">
                  {expCount} listed{' '}
                  {priceRange && (
                    <span className="text-[#93A69C]">
                      · from ₹{priceRange.min.toLocaleString('en-IN')}*
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleEnterWithTransition(activeDest.id)}
                className="w-full py-3.5 px-5 rounded-full text-[#0B1411] font-semibold text-sm flex items-center justify-center gap-2 transition hover:brightness-110 cursor-pointer"
                style={{ backgroundColor: activeDest.theme.accent }}
              >
                <span>Enter {activeDest.name} Environment</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {activeDest.hasClassic3DGame && (
                <button
                  type="button"
                  onClick={onOpenClassicRishikesh}
                  className="w-full py-3 px-5 rounded-full bg-[#142620] border border-[#C8F169]/40 text-[#C8F169] hover:border-[#C8F169] font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>Launch Rishikesh 3D Valley Game &amp; Classic Flow</span>
                </button>
              )}
            </div>

            <p className="text-[11px] text-[#93A69C]">
              *Sample prototype pricing estimates shown; live availability and operator verification noted per experience.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
