import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  Gamepad2,
  Gem,
  MapPin,
  Mountain,
  Play,
  ShieldCheck,
  Sparkles,
  Trophy,
  Waves,
  Wind,
  Zap,
} from 'lucide-react';
import {
  ADVENTURES_CATALOG,
  BUCKETLISTT_COMBOS,
  BUCKETLISTT_PLATFORM_PERKS,
  TOTAL_EXPLORER_BADGES,
} from '../data/adventuresConfig';
import { getDestinationArtworkUrl } from '../utils/mediaGenerators';

const ADVENTURE_ICONS = {
  rafting: Waves,
  paragliding: Wind,
  zipline: Zap,
  trekking: Mountain,
  camping: Flame,
  bungee: ArrowDown,
};

const VIBE_FILTERS = [
  { id: 'all', label: 'All 3D Worlds' },
  { id: 'adrenaline', label: 'Extreme Thrill', ids: ['bungee', 'paragliding', 'zipline'] },
  { id: 'water', label: 'Water & Rapids', ids: ['rafting'] },
  { id: 'nature', label: 'Mountains & Chill', ids: ['trekking', 'camping'] },
];

export default function AdventureSelectionScreen({
  playerProfile,
  treasureCount = 0,
  onPlayAdventure,
  onOpen3DTour,
  onOpenQuiz,
  onOpenLeaderboard,
  onExploreRealExperiences,
}) {
  const [vibeFilter, setVibeFilter] = useState('all');

  const artworkMap = useMemo(() => {
    const out = {};
    ADVENTURES_CATALOG.forEach((adv) => {
      out[adv.id] = getDestinationArtworkUrl(adv.theme.artTheme);
    });
    return out;
  }, []);

  const visibleAdventures = useMemo(() => {
    if (vibeFilter === 'all') return ADVENTURES_CATALOG;
    const activeVibe = VIBE_FILTERS.find((v) => v.id === vibeFilter);
    if (!activeVibe?.ids) return ADVENTURES_CATALOG;
    return ADVENTURES_CATALOG.filter((adv) => activeVibe.ids.includes(adv.id));
  }, [vibeFilter]);

  return (
    <div className="screen-enter max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-9">
      {/* Header + Vibe Filters */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.06] border border-white/15 font-mono text-[11px] uppercase tracking-[0.18em] text-[#D2FF3A] font-bold">
            <Gamepad2 className="w-3.5 h-3.5 text-[#00E5FF]" />
            <span>Interactive 3D Arcade · Pick Your Vibe</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold tracking-tight text-[#FAFAFA]">
            Drop Into Any Adventure
          </h1>
          <p className="text-sm sm:text-base text-[#A1A1AA]">
            Test the thrill in real-time 3D before booking the real trip. Unlock Explorer Badges to score instant pass perks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenQuiz}
            className="px-4 py-2.5 rounded-full bg-[#D2FF3A]/15 border border-[#D2FF3A]/45 text-xs sm:text-sm font-bold text-[#D2FF3A] hover:bg-[#D2FF3A] hover:text-[#050507] flex items-center gap-2 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Take Vibe Quiz</span>
          </button>
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="px-4 py-2.5 rounded-full bg-white/[0.05] border border-white/12 hover:border-[#00E5FF] text-xs sm:text-sm font-semibold text-[#FAFAFA] flex items-center gap-2 transition cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-[#00E5FF]" />
            <span>Board ({playerProfile.unlockedBadges.length}/{TOTAL_EXPLORER_BADGES} Badges)</span>
          </button>
        </div>
      </div>

      {/* Vibe Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {VIBE_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setVibeFilter(f.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              vibeFilter === f.id
                ? 'bg-[#FAFAFA] text-[#050507]'
                : 'bg-white/[0.04] border border-white/10 text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-white/25'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 6 Gen-Z Bento Adventure Cards */}
      {onOpen3DTour && (
        <article className="rounded-[28px] overflow-hidden border border-[#00E5FF]/40 bg-gradient-to-r from-[#071A21] via-[#0B0D14] to-[#171209] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-2xl">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="w-12 h-12 rounded-2xl bg-[#00E5FF]/15 border border-[#00E5FF]/45 flex items-center justify-center text-[#00E5FF] shrink-0">
              <Gem className="w-6 h-6 text-[#FACC15]" />
            </div>
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#00E5FF] font-bold">
                <span>Free-Roam 3D Rishikesh Valley · Treasure Hunt ({treasureCount}/6)</span>
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#FAFAFA]">
                Play the Open-World 3D Tour + Game Portals
              </h2>
              <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
                Explore Tapovan, Lakshman Jhula, Neelkanth Rock Climbing, Kunjapuri Ridge, and Devprayag Bungee in one connected 3D valley — collect 6 hidden treasures and step through portals straight into these mini-games!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpen3DTour}
            className="py-3.5 px-7 rounded-full bg-[#00E5FF] text-[#050507] hover:brightness-110 font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer shrink-0 shadow-lg"
          >
            <MapPin className="w-4 h-4" />
            <span>Enter 3D Open World</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </article>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleAdventures.map((adv) => {
          const Icon = ADVENTURE_ICONS[adv.id] || Gamepad2;
          const bestScore = playerProfile?.bestScores?.[adv.id] || 0;
          const badgeUnlocked = playerProfile?.unlockedBadges?.includes(adv.badge.name);

          return (
            <article
              key={adv.id}
              className="group relative rounded-[28px] overflow-hidden border border-white/[0.09] bg-[#0B0C10]/95 backdrop-blur-xl flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:border-white/30"
              style={{
                boxShadow: `0 24px 60px -24px rgba(0,0,0,0.9), 0 0 42px -24px ${adv.theme.glow}`,
              }}
            >
              {/* Photo Header */}
              <div className="relative h-56 overflow-hidden">
                <img
                  src={adv.photoUrl || artworkMap[adv.id]}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = artworkMap[adv.id];
                  }}
                  alt={adv.title}
                  className="w-full h-full object-cover saturate-115 transition-transform duration-700 group-hover:scale-110"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(to top, #0B0C10 6%, rgba(11,12,16,0.45) 55%, transparent 100%)`,
                  }}
                />

                {/* Top Floating Tags */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold text-[#050507] shadow-lg"
                    style={{ backgroundColor: adv.theme.accent }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>3D LIVE</span>
                  </span>

                  {badgeUnlocked ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#050507]/85 border border-[#D2FF3A]/60 text-[#D2FF3A] text-[11px] font-bold backdrop-blur-md">
                      <Award className="w-3.5 h-3.5" />
                      <span>{adv.badge.name}</span>
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-[#050507]/75 border border-white/15 text-[#FAFAFA] text-[11px] font-medium backdrop-blur-md">
                      {adv.difficulty}
                    </span>
                  )}
                </div>

                {/* Title Overlay */}
                <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between gap-2">
                  <h2 className="font-editorial text-2xl sm:text-[26px] font-bold text-[#FAFAFA] leading-tight">
                    {adv.title}
                  </h2>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 pt-3 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#A1A1AA] font-mono">
                    <span className="inline-flex items-center gap-1 text-[#FAFAFA]">
                      <Clock className="w-3.5 h-3.5" style={{ color: adv.theme.accent }} />
                      <span>{adv.duration}</span>
                    </span>
                    {bestScore > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#D2FF3A]/15 text-[#D2FF3A] font-bold">
                        PB {bestScore}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-[#D4D4D8] leading-relaxed">
                    {adv.description}
                  </p>

                  <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.07] text-[11px] text-[#A1A1AA] flex items-center justify-between gap-2">
                    <span className="truncate">{adv.realBooking.location}</span>
                    <span className="font-mono font-bold text-[#FAFAFA] shrink-0">
                      {adv.realBooking.priceEstimate.replace(' / person', '')}
                    </span>
                  </div>
                </div>

                {/* Play Now CTA */}
                <button
                  type="button"
                  data-adventure-play={adv.id}
                  onClick={() => onPlayAdventure(adv.id)}
                  className="w-full py-3.5 px-5 rounded-full font-extrabold text-sm text-[#050507] flex items-center justify-center gap-2 transition-all duration-200 group-hover:scale-[1.01] hover:brightness-110 cursor-pointer shadow-lg"
                  style={{
                    background: `linear-gradient(135deg, ${adv.theme.accent}, ${adv.theme.secondary})`,
                  }}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Play Now</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          );
        })}

        {/* Vibe Quiz Bento Banner */}
        <article className="md:col-span-2 lg:col-span-3 rounded-[28px] overflow-hidden border border-[#D2FF3A]/30 bg-gradient-to-r from-[#0F130B] via-[#0B0D14] to-[#130C11] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="w-12 h-12 rounded-2xl bg-[#D2FF3A]/15 border border-[#D2FF3A]/40 flex items-center justify-center text-[#D2FF3A] shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D2FF3A] font-bold">
                30-Second Vibe Match
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#FAFAFA]">
                Which adventure is perfect for you?
              </h2>
              <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
                Answer 4 quick vibe questions and we&apos;ll match you with Rafting, Paragliding, Zipline, Trekking, Camping, or Bungee — then launch straight into 3D.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenQuiz}
              className="py-3.5 px-6 rounded-full bg-[#D2FF3A] text-[#050507] hover:brightness-105 font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Take Adventure Quiz</span>
            </button>
            <button
              type="button"
              onClick={onExploreRealExperiences}
              className="py-3.5 px-5 rounded-full bg-white/[0.05] border border-white/15 hover:border-white/30 text-xs font-semibold text-[#FAFAFA] transition cursor-pointer"
            >
              Browse All Real Trips
            </button>
          </div>
        </article>
      </div>

      {/* Official Bucketlistt.com Marketplace Combos & Trust Perks */}
      <section className="rounded-[28px] border border-white/[0.1] bg-[#0B0C10]/90 backdrop-blur-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF5E2B] font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Merged with Bucketlistt.com · Official Real-World Combos</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#FAFAFA]">
              Play the 3D Preview, Then Book Directly on Bucketlistt
            </h2>
          </div>
          <a
            href="https://www.bucketlistt.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-full bg-[#FF5E2B] text-white text-xs sm:text-sm font-bold flex items-center gap-2 hover:brightness-110 transition shadow-lg"
          >
            <span>Open Bucketlistt.com</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Bucketlistt Platform Perks */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {BUCKETLISTT_PLATFORM_PERKS.map((perk) => (
            <div
              key={perk.label}
              className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-1"
            >
              <div className="text-xs font-bold text-[#D2FF3A] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{perk.label}</span>
              </div>
              <div className="text-[11px] text-[#A1A1AA]">{perk.detail}</div>
            </div>
          ))}
        </div>

        {/* Popular Combos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BUCKETLISTT_COMBOS.map((combo) => (
            <div
              key={combo.id}
              className="p-4 rounded-2xl bg-[#12141C] border border-white/[0.09] flex flex-col justify-between gap-4 hover:border-[#FF5E2B]/50 transition"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="px-2 py-0.5 rounded-full bg-[#00E5FF]/15 text-[#00E5FF] font-mono font-bold uppercase tracking-wider">
                    {combo.tag}
                  </span>
                  <span className="font-mono font-bold text-[#D2FF3A] text-xs">{combo.price}</span>
                </div>
                <h3 className="font-editorial text-sm font-bold text-[#FAFAFA] leading-snug">
                  {combo.title}
                </h3>
                <p className="text-[11px] text-[#A1A1AA]">{combo.location}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPlayAdventure(combo.playId)}
                  className="flex-1 py-2 px-3 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[11px] font-bold text-[#FAFAFA] cursor-pointer transition"
                >
                  Play 3D
                </button>
                <a
                  href={combo.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-3 rounded-full bg-[#FF5E2B] hover:brightness-110 text-[11px] font-bold text-white text-center flex items-center justify-center gap-1 transition"
                >
                  <span>Book</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
