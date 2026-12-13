import React, { useState } from 'react';
import {
  Award,
  Bookmark,
  CalendarDays,
  Compass,
  ExternalLink,
  Gamepad2,
  Globe2,
  Home,
  MapPin,
  Search,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { JOURNEY_STAGES } from '../data/rishikeshData';
import { gameAudio } from '../games/gameAudio';

const GAME_NAV = [
  { id: 'landing', label: 'Home', icon: Home },
  { id: 'tour3d', label: '3D Open World', icon: MapPin },
  { id: 'adventures', label: '3D Games', icon: Gamepad2 },
  { id: 'bucketlistt_hub', label: 'All-in-One Hub', icon: Compass },
  { id: 'adventure_quiz', label: 'Quiz', icon: Sparkles },
  { id: 'leaderboard', label: 'Rewards & Board', icon: Trophy },
];

const PLATFORM_NAV = [
  { id: 'orbit', label: 'World Orbit', icon: Globe2 },
  { id: 'discover', label: 'Discover', icon: Search },
  { id: 'destination', label: 'Destination', icon: MapPin },
  { id: 'wishlist', label: 'Wishlist', icon: Bookmark },
  { id: 'squad', label: 'Squad Room', icon: Users },
  { id: 'planner', label: 'Trip Planner', icon: CalendarDays },
];

const PLATFORM_VIEWS = new Set([
  'orbit',
  'discover',
  'destination',
  'experience',
  'wishlist',
  'squad',
  'planner',
  'classic',
]);

export default function Navbar({
  activeView,
  onNavigateView,
  activeDestinationName,
  wishlistCount,
  squadName,
  memberCount,
  classicStepIndex,
  onNavigateClassic,
  badgeCount = 0,
  treasureCount = 0,
  playerNickname = 'Trailblazer',
  passCount = 0,
}) {
  const isClassic = activeView === 'classic';
  const isPlatform = PLATFORM_VIEWS.has(activeView);
  const [muted, setMuted] = useState(() => gameAudio.isMuted());

  const handleToggleSound = () => {
    const next = !muted;
    setMuted(next);
    gameAudio.setMuted(next);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#050507]/80 backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-16 py-2 flex items-center justify-between gap-2">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigateView('landing')}
          className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
        >
          <div className="w-9 h-9 rounded-2xl bg-[#D2FF3A] text-[#050507] flex items-center justify-center transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3 shadow-[0_0_24px_rgba(210,255,58,0.35)]">
            <Compass className="w-5 h-5" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-editorial text-sm font-bold tracking-tight text-[#FAFAFA]">
              BUCKETLISTT
            </div>
            <div className="font-mono text-[10px] text-[#00E5FF] tracking-wider hidden sm:block uppercase">
              Play Before You Go
            </div>
          </div>
        </button>

        {/* Primary Floating-Pill Navigation */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-white/[0.04] border border-white/[0.08]"
        >
          {GAME_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              activeView === item.id ||
              (item.id === 'adventures' && (activeView === 'play' || activeView === 'rewards')) ||
              (item.id === 'discover' && isPlatform);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateView(item.id)}
                className={`px-2.5 xl:px-3 py-1.5 rounded-full text-xs whitespace-nowrap font-semibold transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#D2FF3A] text-[#050507] shadow-[0_0_18px_rgba(210,255,58,0.35)]'
                    : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.06]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.id === 'tour3d' && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] font-bold ${
                      active ? 'bg-[#050507]/15 text-[#050507]' : 'bg-[#FACC15]/25 text-[#FACC15]'
                    }`}
                  >
                    {treasureCount}/6
                  </span>
                )}
                {item.id === 'bucketlistt_hub' && passCount > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] font-bold ${
                      active ? 'bg-[#050507]/15 text-[#050507]' : 'bg-[#FF5E2B]/25 text-[#FF5E2B]'
                    }`}
                  >
                    {passCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Status & Audio Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://www.bucketlistt.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FF5E2B]/15 border border-[#FF5E2B]/40 hover:bg-[#FF5E2B] hover:text-white text-xs font-semibold text-[#FF5E2B] transition whitespace-nowrap"
            title="Visit Official Bucketlistt Website"
          >
            <span>Bucketlistt.com</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="p-2 rounded-full border border-white/10 bg-white/[0.04] hover:border-[#00E5FF] text-[#FAFAFA] transition cursor-pointer"
            title={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#FF5E2B]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#D2FF3A]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigateView('leaderboard')}
            className="px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.04] hover:border-[#D2FF3A]/60 transition text-xs text-[#FAFAFA] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Award className="w-3.5 h-3.5 text-[#D2FF3A]" />
            <span className="hidden sm:inline max-w-[95px] truncate font-medium">{playerNickname}</span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#D2FF3A]/15 text-[#D2FF3A] font-mono font-bold text-[11px]">
              {badgeCount}/6
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateView('squad')}
            className="hidden xl:flex px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.04] hover:border-[#00E5FF]/60 transition text-xs text-[#FAFAFA] items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Users className="w-3.5 h-3.5 text-[#00E5FF]" />
            <span className="max-w-[100px] truncate">{squadName}</span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#00E5FF]/15 text-[#00E5FF] font-mono font-bold text-[11px]">
              {memberCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Compact Game Navigation */}
      <div className="lg:hidden border-t border-white/[0.06] px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
        {GAME_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            activeView === item.id ||
            (item.id === 'adventures' && (activeView === 'play' || activeView === 'rewards')) ||
            (item.id === 'discover' && isPlatform);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateView(item.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] whitespace-nowrap font-semibold flex items-center gap-1 cursor-pointer ${
                active ? 'bg-[#D2FF3A] text-[#050507]' : 'text-[#A1A1AA] bg-white/[0.05]'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{item.label}</span>
              {item.id === 'tour3d' && (
                <span className="px-1 rounded-full bg-[#FACC15] text-[#050507] text-[10px] font-bold">
                  {treasureCount}/6
                </span>
              )}
              {item.id === 'bucketlistt_hub' && passCount > 0 && (
                <span className="px-1 rounded-full bg-[#FF5E2B] text-white text-[10px] font-bold">
                  {passCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sub-navigation for Real Experiences Platform */}
      {isPlatform && !isClassic && (
        <div className="border-t border-white/[0.07] bg-[#090A0F]/90 px-4 py-2 flex items-center justify-center gap-1.5 overflow-x-auto">
          {PLATFORM_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              activeView === item.id ||
              (item.id === 'discover' && activeView === 'experience');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateView(item.id)}
                className={`px-3 py-1 rounded-full text-[11px] whitespace-nowrap font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#00E5FF] text-[#050507]'
                    : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.06]'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>
                  {item.id === 'destination' && activeDestinationName
                    ? activeDestinationName
                    : item.label}
                </span>
                {item.id === 'wishlist' && wishlistCount > 0 && (
                  <span className="px-1.5 rounded-full bg-[#D2FF3A]/20 text-[#D2FF3A] text-[10px] font-bold">
                    {wishlistCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Classic Rishikesh 8-Step Sub-bar */}
      {isClassic && (
        <div className="border-t border-white/[0.07] bg-[#090A0F] px-4 py-2 flex items-center justify-center gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => onNavigateView('adventures')}
            className="px-2.5 py-1 rounded-lg text-[11px] whitespace-nowrap font-semibold text-[#00E5FF] hover:bg-white/5 cursor-pointer mr-1"
          >
            ← 3D Games
          </button>
          {JOURNEY_STAGES.map((stage, idx) => {
            const active = idx === classicStepIndex;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onNavigateClassic(idx)}
                className={`px-2.5 py-1 rounded-lg text-[11px] whitespace-nowrap font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#D2FF3A] text-[#050507] font-semibold'
                    : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/5'
                }`}
              >
                {stage.step}. {stage.flowLabel}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
