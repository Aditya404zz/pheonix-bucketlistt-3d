import React, { useMemo } from 'react';
import { ArrowRight, Gamepad2, MapPin, Sparkles, Waves, Mountain, Flame } from 'lucide-react';
import { ACTIVITIES, DESTINATION, PERSONALITIES } from '../data/rishikeshData';
import { getDestinationArtworkUrl } from '../utils/mediaGenerators';

export default function DiscoverScreen({
  selectedActivity,
  onSelectActivity,
  selectedPersonality,
  onSelectPersonality,
  onExplore,
  onPlay3DGame,
}) {
  const activeActivityObj = ACTIVITIES.find((a) => a.id === selectedActivity) || ACTIVITIES[0];
  const heroArt = useMemo(
    () => getDestinationArtworkUrl(activeActivityObj.artTheme || 'gorge'),
    [activeActivityObj.artTheme]
  );

  return (
    <div className="screen-enter">
      {/* Cinematic Hero Section */}
      <section className="relative min-h-[78vh] flex items-end overflow-hidden border-b border-white/10">
        {/* Background Visual */}
        <img
          src={heroArt}
          alt="Rishikesh Ganga Gorge atmospheric landscape"
          className="absolute inset-0 w-full h-full object-cover scale-105 transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1411] via-[#0B1411]/55 to-[#0B1411]/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1411]/90 via-[#0B1411]/45 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          {/* Left Editorial Headline */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#142620]/85 border border-white/15 backdrop-blur-md text-xs text-[#F4F1EA]">
              <MapPin className="w-3.5 h-3.5 text-[#C8F169]" />
              <span className="font-medium">{DESTINATION.name}, {DESTINATION.region}</span>
              <span className="text-[#93A69C] hidden sm:inline">· {DESTINATION.coordinates}</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-[#F4F1EA] leading-[1.06]">
                Your next adventure is waiting.
              </h1>
              <p className="text-lg sm:text-xl text-[#C8F169] font-light tracking-wide">
                Explore Rishikesh before you actually visit.
              </p>
            </div>

            <p className="text-sm sm:text-base text-[#E5DFD3]/85 max-w-xl leading-relaxed">
              {DESTINATION.intro}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onExplore}
                className="px-7 py-3.5 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] font-semibold text-sm sm:text-base transition transform hover:-translate-y-0.5 flex items-center gap-2.5 cursor-pointer shadow-lg shadow-[#C8F169]/15"
              >
                <span>Explore Rishikesh</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onPlay3DGame}
                className="px-5 py-3.5 rounded-full bg-[#142620]/90 border border-[#C8F169]/45 text-[#F4F1EA] hover:border-[#C8F169] hover:text-[#C8F169] font-medium text-sm transition flex items-center gap-2 cursor-pointer backdrop-blur-md"
              >
                <Gamepad2 className="w-4 h-4 text-[#C8F169]" />
                <span>Play 3D Rishikesh Game</span>
              </button>
            </div>
          </div>

          {/* Right Selection Panel */}
          <div className="lg:col-span-5 bg-[#0D1A15]/80 backdrop-blur-xl border border-white/15 rounded-2xl p-5 sm:p-6 space-y-5">
            {/* Activity Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.18em] text-[#93A69C] font-semibold">
                  1. Choose Activity Focus
                </span>
                <span className="text-[#C8F169] font-medium">{activeActivityObj.status}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ACTIVITIES.map((act) => {
                  const active = act.id === selectedActivity;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => onSelectActivity(act.id)}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? 'bg-[#162C24] border-[#C8F169] text-[#F4F1EA]'
                          : 'bg-[#121615]/70 border-white/10 text-[#93A69C] hover:border-white/25 hover:text-[#F4F1EA]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold truncate">{act.name}</span>
                        {act.isFullExperience && (
                          <span className="w-2 h-2 rounded-full bg-[#C8F169] shrink-0" title="Full Experience Available" />
                        )}
                      </div>
                      <div className="text-[11px] opacity-75 mt-1 truncate">{act.grade}</div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#93A69C] leading-relaxed">
                {activeActivityObj.tagline}
              </p>
            </div>

            <div className="border-t border-white/10" />

            {/* Adventure Personality Selection */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.18em] text-[#93A69C] font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C8F169]" />
                  2. Your Adventure Personality
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PERSONALITIES.map((p) => {
                  const active = p.id === selectedPersonality;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectPersonality(p.id)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? 'bg-[#C8F169]/15 border-[#C8F169] text-[#F4F1EA]'
                          : 'bg-[#121615]/60 border-white/10 text-[#93A69C] hover:border-white/25'
                      }`}
                    >
                      <div className="text-xs font-semibold">{p.label}</div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#E5DFD3]/80">
                {(PERSONALITIES.find((p) => p.id === selectedPersonality) || PERSONALITIES[0]).summary}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Atmospheric Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#142620] border border-white/10 flex items-center justify-center shrink-0 text-[#C8F169]">
            <Waves className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#F4F1EA]">Flagship: Shivpuri River Rafting</h2>
            <p className="text-xs text-[#93A69C] mt-1 leading-relaxed">
              Full interactive preview covering 16 km of Grade II–III rapids, 360° gorge exploration, POV rapid footage, and squad planning.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#142620] border border-white/10 flex items-center justify-center shrink-0 text-[#C8F169]">
            <Mountain className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#F4F1EA]">3D Valley &amp; Ridge Orientation</h2>
            <p className="text-xs text-[#93A69C] mt-1 leading-relaxed">
              Understand the canyon scale, river elevation, and riverside camp proximity before convincing your group chat.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#142620] border border-white/10 flex items-center justify-center shrink-0 text-[#C8F169]">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#F4F1EA]">Built to Convert Group Chats</h2>
            <p className="text-xs text-[#93A69C] mt-1 leading-relaxed">
              Take the quick vibe quiz, experience the rapids together, assemble your squad, and share your trip card directly to Bucketlistt.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
