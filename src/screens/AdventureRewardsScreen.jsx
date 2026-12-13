import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Compass,
  ExternalLink,
  Flag,
  MapPin,
  RotateCcw,
  Share2,
  Sparkles,
  Timer,
  Trophy,
  Users,
} from 'lucide-react';
import { ADVENTURE_MAP, BUCKETLISTT_PLATFORM_PERKS } from '../data/adventuresConfig';
import { getDestinationArtworkUrl } from '../utils/mediaGenerators';

export default function AdventureRewardsScreen({
  adventureId,
  runSummary,
  playerProfile,
  onReplayAdventure,
  onReturnToSelection,
  returnLabel = 'Try Another Adventure',
  onOpenLeaderboard,
  onOpenAllInOneHub,
}) {
  const adventure = ADVENTURE_MAP[adventureId] || ADVENTURE_MAP.rafting;
  const [shareCopied, setShareCopied] = useState(false);
  const [challengeCopied, setChallengeCopied] = useState(false);

  const artworkUrl = useMemo(
    () => getDestinationArtworkUrl(adventure.theme.artTheme),
    [adventure.theme.artTheme]
  );

  const score = runSummary?.score ?? 1250;
  const coins = runSummary?.coins ?? 0;
  const checkpoints = runSummary?.checkpoints ?? 0;
  const totalCheckpoints = runSummary?.totalCheckpoints ?? 6;
  const timeSec = runSummary?.timeSec ?? 45;

  const formatSec = (s) => {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
  };

  const handleShare = async () => {
    const text = `I just earned the "${adventure.badge.name}" badge in ${adventure.title} with ${score} pts on Bucketlistt — Play Before You Go! Can you beat my run?`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Bucketlistt Adventure Badge', text });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2400);
  };

  const handleChallengeFriends = async () => {
    const challengeMsg = `CHALLENGE FROM ${playerProfile?.nickname || 'Trailblazer'}: I scored ${score} pts in ${adventure.title} (${adventure.badge.name})! Play before you go on Bucketlistt and try to beat my score — then let's book the real trip at ${adventure.realBooking.location}!`;
    try {
      await navigator.clipboard.writeText(challengeMsg);
    } catch {
      // ignore
    }
    setChallengeCopied(true);
    setTimeout(() => setChallengeCopied(false), 2600);
  };

  return (
    <div className="screen-enter max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      {/* Celebratory Explorer Badge & Score Hero */}
      <section
        className="relative rounded-[28px] overflow-hidden border border-white/[0.1] bg-[#0B0C10]/95 backdrop-blur-2xl p-6 sm:p-10 shadow-2xl"
        style={{
          boxShadow: `0 25px 70px -20px rgba(0,0,0,0.85), 0 0 60px -24px ${adventure.theme.glow}`,
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Badge Emblem */}
          <div className="lg:col-span-4 flex flex-col items-center text-center space-y-4">
            <div
              className="animate-badge-pop relative w-36 h-36 rounded-full flex flex-col items-center justify-center border-4 shadow-2xl"
              style={{
                borderColor: adventure.badge.color,
                background: `radial-gradient(circle, ${adventure.theme.glow}, #071116 72%)`,
              }}
            >
              <Award className="w-14 h-14" style={{ color: adventure.badge.color }} />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F4F1EA] mt-1">
                Unlocked
              </span>
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-[#93A69C] font-semibold">
                Explorer Badge Earned
              </div>
              <h2
                className="font-editorial text-2xl sm:text-3xl font-bold mt-1"
                style={{ color: adventure.badge.color }}
              >
                {adventure.badge.name}
              </h2>
              <p className="text-xs text-[#E5DFD3]/75 mt-1">{adventure.badge.tagline}</p>
            </div>
          </div>

          {/* Right Run Telemetry & Social CTAs */}
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4ADE80]/15 text-[#4ADE80] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Adventure Completed · {adventure.title}</span>
              </div>
              <h1 className="font-editorial text-3xl sm:text-5xl text-[#F4F1EA]">
                Epic Run, {playerProfile?.nickname || 'Explorer'}!
              </h1>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-[#12141C] border border-white/[0.08]">
                <div className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">Final Score</div>
                <div className="text-2xl font-mono font-bold text-[#FAFAFA] mt-1">
                  {score.toLocaleString()}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#12141C] border border-white/[0.08]">
                <div className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">Coins / Gear</div>
                <div className="text-2xl font-mono font-bold text-[#D2FF3A] mt-1 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>{coins}</span>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#12141C] border border-white/[0.08]">
                <div className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">Checkpoints</div>
                <div className="text-2xl font-mono font-bold text-[#00E5FF] mt-1 flex items-center gap-1.5">
                  <Flag className="w-4 h-4" />
                  <span>
                    {checkpoints}/{totalCheckpoints}
                  </span>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#12141C] border border-white/[0.08]">
                <div className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">Time</div>
                <div className="text-2xl font-mono font-bold text-[#FF5E2B] mt-1 flex items-center gap-1.5">
                  <Timer className="w-4 h-4" />
                  <span>{formatSec(timeSec)}</span>
                </div>
              </div>
            </div>

            {/* Challenge & Share Action Row */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleChallengeFriends}
                className="px-5 py-3 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/50 hover:bg-[#22D3EE]/25 text-xs sm:text-sm font-semibold text-[#F4F1EA] flex items-center gap-2 transition cursor-pointer"
              >
                {challengeCopied ? <Check className="w-4 h-4 text-[#4ADE80]" /> : <Users className="w-4 h-4 text-[#22D3EE]" />}
                <span>{challengeCopied ? 'Challenge Copied for Friends!' : 'Challenge Your Friends'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="px-5 py-3 rounded-full bg-white/5 border border-white/15 hover:border-white/35 text-xs sm:text-sm font-medium text-[#F4F1EA] flex items-center gap-2 transition cursor-pointer"
              >
                {shareCopied ? <Check className="w-4 h-4 text-[#4ADE80]" /> : <Share2 className="w-4 h-4 text-[#FBBF24]" />}
                <span>{shareCopied ? 'Adventure Shared!' : 'Share My Adventure'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="px-4 py-3 rounded-full bg-white/5 border border-white/15 hover:border-[#FBBF24]/50 text-xs sm:text-sm font-medium text-[#E5DFD3] flex items-center gap-2 transition cursor-pointer"
              >
                <Trophy className="w-4 h-4 text-[#FBBF24]" />
                <span>View Leaderboard</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* REAL BOOKING CONVERSION — MOST IMPORTANT */}
      <section className="rounded-[28px] overflow-hidden border border-[#FF5E2B]/40 bg-[#0B0C10]/95 backdrop-blur-2xl shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Experience Real Photo */}
          <div className="lg:col-span-5 relative min-h-[260px]">
            <img
              src={adventure.photoUrl || artworkUrl}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = artworkUrl;
              }}
              alt={adventure.realBooking.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091014] via-transparent to-[#091014]/35" />
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#060C0E]/85 border border-white/15 text-xs text-[#F4F1EA] backdrop-blur-md">
                <MapPin className="w-3.5 h-3.5 text-[#FF6B2C]" />
                <span>{adventure.realBooking.location}</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-[#FF6B2C] text-white text-xs font-bold">
                {adventure.realBooking.priceEstimate}
              </span>
            </div>
          </div>

          {/* Conversion Copy & Direct Bucketlistt CTA */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="text-xs uppercase tracking-[0.2em] text-[#FF6B2C] font-bold">
                Real-World Bucketlistt Recommendation
              </div>
              <h2 className="font-editorial text-2xl sm:text-4xl text-[#F4F1EA] leading-tight">
                You conquered the virtual adventure.
                <span className="block text-[#4ADE80]">Now experience it for real.</span>
              </h2>
              <div className="text-base sm:text-lg font-semibold text-[#22D3EE]">
                {adventure.realBooking.title}
              </div>

              <ul className="space-y-2 text-xs sm:text-sm text-[#E5DFD3]/85">
                {adventure.realBooking.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* Bucketlistt.com Booking Guarantees */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {BUCKETLISTT_PLATFORM_PERKS.map((perk) => (
                  <div
                    key={perk.label}
                    className="px-2.5 py-2 rounded-xl bg-[#070E12] border border-white/10 text-[11px]"
                  >
                    <div className="font-semibold text-[#22D3EE]">{perk.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={adventure.realBooking.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="animate-pulse-glow px-7 py-4 rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#F59E0B] text-white font-bold text-sm sm:text-base flex items-center gap-2.5 transition hover:brightness-110 shadow-xl"
              >
                <span>BOOK THIS REAL ADVENTURE</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              {onOpenAllInOneHub && (
                <button
                  type="button"
                  onClick={onOpenAllInOneHub}
                  className="px-5 py-3.5 rounded-full bg-[#4ADE80]/15 border border-[#4ADE80]/55 hover:bg-[#4ADE80]/25 text-xs sm:text-sm font-bold text-[#4ADE80] flex items-center gap-2 cursor-pointer transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Claim 24h Explorer Perk in Hub</span>
                </button>
              )}

              <button
                type="button"
                onClick={onReplayAdventure}
                className="px-5 py-3.5 rounded-full bg-white/5 border border-white/15 hover:border-white/35 text-xs sm:text-sm font-medium text-[#F4F1EA] flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>

              <button
                type="button"
                onClick={onReturnToSelection}
                className="px-5 py-3.5 rounded-full bg-white/5 border border-white/15 hover:border-[#22D3EE] text-xs sm:text-sm font-medium text-[#22D3EE] flex items-center gap-2 cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>{returnLabel}</span>
              </button>
            </div>

            <p className="text-[11px] text-[#93A69C]">
              Redirects directly to the official Bucketlistt activity page for real booking &amp; live slots.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
