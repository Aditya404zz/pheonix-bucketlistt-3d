import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Clock,
  Compass,
  Gamepad2,
  MapPin,
  Sparkles,
  Users,
  Wind,
} from 'lucide-react';
import { DESTINATIONS, EXPERIENCES } from '../data/destinationsData';
import Panorama360Viewer from '../components/Panorama360Viewer';
import CesiumDestinationMap from '../components/CesiumDestinationMap';
import { getThemeArtworkUrl } from '../modules/media';

export default function DestinationDetailScreen({
  destination,
  savedDestinationIds = [],
  savedExperienceIds = [],
  onToggleSaveDestination,
  onToggleSaveExperience,
  onSelectDestination,
  onOpenExperience,
  onBackToOrbit,
  onOpenDiscoveryForDest,
  onOpenSquadRoom,
  onLaunchClassicRishikesh3D,
  onLaunchClassicRishikeshPOV,
}) {
  const destExperiences = useMemo(
    () => EXPERIENCES.filter((e) => e.destinationId === destination.id),
    [destination.id]
  );

  const heroArt = useMemo(() => getThemeArtworkUrl(destination.id, 0), [destination.id]);
  const isDestSaved = savedDestinationIds.includes(destination.id);

  return (
    <div className="screen-enter">
      {/* Immersive Destination Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <img
          src={heroArt}
          alt={`${destination.name}, ${destination.state}`}
          className="absolute inset-0 w-full h-full object-cover opacity-40 scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 75% 25%, ${destination.theme.glow}, transparent 55%), linear-gradient(to top, #0B1411, ${destination.theme.bgFrom}B8 55%, #0B1411CC)`,
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
          {/* Top Breadcrumb & Destination Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToOrbit}
              className="px-3.5 py-1.5 rounded-full bg-[#0B1411]/80 border border-white/15 text-xs text-[#F4F1EA] hover:border-white/35 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to World Orbit</span>
            </button>

            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
              {DESTINATIONS.map((d) => {
                const active = d.id === destination.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onSelectDestination(d.id)}
                    className={`px-3 py-1 rounded-full text-[11px] whitespace-nowrap border transition cursor-pointer ${
                      active
                        ? 'text-[#0B1411] font-semibold'
                        : 'bg-[#0B1411]/70 border-white/10 text-[#93A69C] hover:text-[#F4F1EA]'
                    }`}
                    style={
                      active ? { backgroundColor: d.theme.accent, borderColor: d.theme.accent } : undefined
                    }
                  >
                    {d.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold text-[#0B1411]"
                  style={{ backgroundColor: destination.theme.accent }}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {destination.name}, {destination.state}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#0B1411]/75 border border-white/15 text-[#E5DFD3]">
                  {destination.coordinates.label} · {destination.elevation}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#0B1411]/75 border border-white/15 text-[#93A69C]">
                  {destination.environmentMood}
                </span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl text-[#F4F1EA] leading-[1.06]">
                {destination.tagline}
              </h1>
              <p className="text-sm sm:text-base text-[#E5DFD3]/85 max-w-2xl leading-relaxed">
                {destination.intro}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {destination.sensoryCues.map((cue) => (
                  <span
                    key={cue}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B1411]/75 border border-white/10 text-xs text-[#E5DFD3]"
                  >
                    <Wind className="w-3.5 h-3.5" style={{ color: destination.theme.accent }} />
                    {cue}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onToggleSaveDestination(destination.id)}
                className={`w-full py-3 px-5 rounded-full border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                  isDestSaved
                    ? 'bg-[#C8F169] border-[#C8F169] text-[#0B1411]'
                    : 'bg-[#0B1411]/85 border-white/20 text-[#F4F1EA] hover:border-white/40'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={isDestSaved ? 'currentColor' : 'none'} />
                <span>{isDestSaved ? 'Destination Saved in Wishlist' : `Save ${destination.name} to Wishlist`}</span>
              </button>

              <button
                type="button"
                onClick={onOpenSquadRoom}
                className="w-full py-3 px-5 rounded-full bg-[#121C18]/90 border border-white/15 hover:border-white/35 text-xs sm:text-sm font-medium text-[#F4F1EA] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4" style={{ color: destination.theme.accent }} />
                <span>Vote in Squad Decision Room</span>
              </button>

              {destination.hasClassic3DGame && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onLaunchClassicRishikesh3D}
                    className="py-2.5 px-3 rounded-full bg-[#162C24] border border-[#C8F169]/45 text-[#C8F169] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>3D Valley Game</span>
                  </button>
                  <button
                    type="button"
                    onClick={onLaunchClassicRishikeshPOV}
                    className="py-2.5 px-3 rounded-full bg-[#162C24] border border-[#C8F169]/45 text-[#C8F169] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Rafting POV</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
        {/* 360° Interactive Environment Preview */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div
                className="text-xs uppercase tracking-[0.2em] font-semibold"
                style={{ color: destination.theme.accent }}
              >
                Immersive Environment Preview
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#F4F1EA] mt-1">
                Stand Inside {destination.name} (360° Interactive Panorama)
              </h2>
            </div>
            <div className="text-xs text-[#93A69C]">
              Best Window: <span className="text-[#F4F1EA]">{destination.bestSeason}</span>
            </div>
          </div>

          <Panorama360Viewer
            destinationId={destination.id}
            destinationName={destination.name}
            accentColor={destination.theme.accent}
          />
        </section>

        {/* Interactive Geographical Map (CesiumJS / 3D Relief) */}
        <section className="space-y-4">
          <div>
            <div
              className="text-xs uppercase tracking-[0.2em] font-semibold"
              style={{ color: destination.theme.accent }}
            >
              Geographical Terrain &amp; Meeting Points
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#F4F1EA] mt-1">
              Interactive Map of {destination.name}
            </h2>
          </div>
          <CesiumDestinationMap
            destination={destination}
            onSelectExperience={onOpenExperience}
          />
        </section>

        {/* Points of Interest & Terrain Highlights */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-[#121C18] border border-white/10 rounded-3xl p-6 space-y-4">
            <div
              className="text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5"
              style={{ color: destination.theme.accent }}
            >
              <Compass className="w-4 h-4" />
              <span>Environment Highlights</span>
            </div>
            <ul className="space-y-3">
              {destination.highlights.map((h) => (
                <li key={h} className="text-sm text-[#E5DFD3]/90 flex items-start gap-2.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                    style={{ backgroundColor: destination.theme.accent }}
                  />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <div className="pt-3 border-t border-white/10 flex flex-wrap gap-1.5">
              {destination.interests.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-[#93A69C]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs uppercase tracking-wider text-[#93A69C] font-semibold">
              Notable Geographic Points of Interest (Approximate Area Pins)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {destination.pointsOfInterest.map((poi) => (
                <div
                  key={poi.id}
                  className="p-5 rounded-3xl bg-[#121C18] border border-white/10 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-semibold uppercase tracking-wider"
                      style={{ color: destination.theme.accent }}
                    >
                      {poi.kind}
                    </span>
                    <span className="text-[10px] font-mono text-[#93A69C]">
                      ~{poi.coords.lat.toFixed(2)}°, {poi.coords.lng.toFixed(2)}°
                    </span>
                  </div>
                  <h3 className="font-editorial text-lg text-[#F4F1EA]">{poi.name}</h3>
                  <p className="text-xs text-[#93A69C] leading-relaxed">{poi.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Experiences in this Destination */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div
                className="text-xs uppercase tracking-[0.2em] font-semibold"
                style={{ color: destination.theme.accent }}
              >
                Explore Before Booking
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#F4F1EA] mt-1">
                Experiences in {destination.name} ({destExperiences.length})
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onOpenDiscoveryForDest(destination.id)}
              className="text-xs text-[#C8F169] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Filter &amp; compare in Smart Discovery</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {destExperiences.map((exp) => {
              const saved = savedExperienceIds.includes(exp.id);
              const art = getThemeArtworkUrl(exp.media?.theme || destination.id, 0);
              return (
                <article
                  key={exp.id}
                  className="rounded-3xl bg-[#121C18] border border-white/10 hover:border-white/25 overflow-hidden flex flex-col justify-between transition"
                >
                  <div>
                    <div className="relative h-48 overflow-hidden">
                      <img src={art} alt={exp.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#121C18] via-transparent to-black/25" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0B1411]/85 border border-white/15 text-[11px] text-[#E5DFD3]">
                        {exp.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleSaveExperience(exp.id)}
                        className={`absolute top-3 right-3 w-9 h-9 rounded-full border flex items-center justify-center transition cursor-pointer ${
                          saved
                            ? 'bg-[#C8F169] border-[#C8F169] text-[#0B1411]'
                            : 'bg-[#0B1411]/80 border-white/20 text-[#F4F1EA]'
                        }`}
                        aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                      >
                        <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <div className="p-5 space-y-2.5">
                      <h3 className="font-editorial text-xl text-[#F4F1EA]">{exp.title}</h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#93A69C]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" style={{ color: destination.theme.accent }} />
                          {exp.locationLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" style={{ color: destination.theme.accent }} />
                          {exp.durationLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[#E5DFD3]/80 leading-relaxed">{exp.introduction}</p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#93A69C]">
                        Sample Estimate
                      </div>
                      <div className="text-base font-bold font-mono text-[#F4F1EA]">
                        ₹{exp.price.amount.toLocaleString('en-IN')}
                        <span className="text-[11px] font-sans font-normal text-[#93A69C]"> / person</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenExperience(exp.id)}
                      className="px-5 py-2.5 rounded-full text-[#0B1411] font-semibold text-xs flex items-center gap-1.5 transition hover:brightness-110 cursor-pointer"
                      style={{ backgroundColor: destination.theme.accent }}
                    >
                      <span>Open Full Experience</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
