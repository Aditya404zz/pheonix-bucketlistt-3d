import React, { useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Edit3,
  Gamepad2,
  Gift,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import {
  ADVENTURE_MAP,
  ADVENTURES_CATALOG,
  TOTAL_EXPLORER_BADGES,
  TREASURE_BADGE,
} from '../data/adventuresConfig';

export default function LeaderboardScreen({
  playerProfile,
  leaderboardEntries,
  onUpdateNickname,
  onPlayAdventure,
  onBackToSelection,
}) {
  const [filterAdv, setFilterAdv] = useState('all');
  const [editingNick, setEditingNick] = useState(false);
  const [nickInput, setNickInput] = useState(playerProfile.nickname || 'Trailblazer');
  const [copiedRef, setCopiedRef] = useState(false);

  const filtered =
    filterAdv === 'all'
      ? leaderboardEntries
      : leaderboardEntries.filter((e) => e.adventureId === filterAdv);

  const handleSaveNick = (e) => {
    e.preventDefault();
    const cleaned = nickInput.trim().slice(0, 18) || 'Trailblazer';
    onUpdateNickname(cleaned);
    setEditingNick(false);
  };

  const handleCopyReferral = async () => {
    const text = `Join me on Bucketlistt — Play Before You Go! Use my Explorer Code "${playerProfile.referralCode}" and try to beat my high scores!`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2400);
  };

  return (
    <div className="screen-enter max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Header & Player Profile Card */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#112128] border border-[#FBBF24]/35 text-[11px] uppercase tracking-[0.18em] text-[#FBBF24] font-semibold">
            <Trophy className="w-3.5 h-3.5" />
            <span>Demo Leaderboard &amp; Explorer Profile</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#F4F1EA]">
            Adventurer Rankings &amp; Badges
          </h1>
          <p className="text-xs sm:text-sm text-[#93A69C]">
            Clearly labeled prototype demo leaderboard combining your local runs with sample explorers.
          </p>
        </div>

        {/* Player Nickname Editor */}
        <div className="p-4 rounded-2xl bg-[#0B0C10]/90 border border-white/[0.1] flex flex-wrap items-center gap-4">
          {!editingNick ? (
            <>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#93A69C]">Player Nickname</div>
                <div className="text-base font-bold text-[#22D3EE]">{playerProfile.nickname}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNickInput(playerProfile.nickname);
                  setEditingNick(true);
                }}
                className="px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs text-[#E5DFD3] hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </>
          ) : (
            <form onSubmit={handleSaveNick} className="flex items-center gap-2">
              <input
                type="text"
                value={nickInput}
                onChange={(e) => setNickInput(e.target.value)}
                maxLength={18}
                className="px-3 py-1.5 rounded-xl bg-[#070E12] border border-[#22D3EE]/50 text-sm text-[#F4F1EA] focus:outline-none"
                placeholder="Enter nickname"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-[#4ADE80] text-[#060C0E] text-xs font-bold cursor-pointer"
              >
                Save
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Explorer Badge Collection (7 Badges) */}
      <section className="rounded-[28px] bg-[#0B0C10]/90 backdrop-blur-xl border border-white/[0.09] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#E5DFD3] flex items-center gap-2">
            <Award className="w-4 h-4 text-[#FBBF24]" />
            <span>Your Explorer Badges ({playerProfile.unlockedBadges.length}/{TOTAL_EXPLORER_BADGES})</span>
          </h2>
          <button
            type="button"
            onClick={onBackToSelection}
            className="text-xs text-[#22D3EE] hover:underline cursor-pointer"
          >
            Play to unlock more →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {ADVENTURES_CATALOG.map((adv) => {
            const unlocked = playerProfile.unlockedBadges.includes(adv.badge.name);
            const best = playerProfile.bestScores?.[adv.id] || 0;
            return (
              <button
                key={adv.id}
                type="button"
                onClick={() => onPlayAdventure(adv.id)}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer space-y-2 ${
                  unlocked
                    ? 'bg-[#0F1E24] border-white/25'
                    : 'bg-[#070E12] border-white/8 opacity-65 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Award
                    className="w-6 h-6"
                    style={{ color: unlocked ? adv.badge.color : '#64748B' }}
                  />
                  <span className="text-[10px] font-mono text-[#93A69C]">
                    {best > 0 ? `${best} pts` : 'Unplayed'}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#F4F1EA]">{adv.badge.name}</div>
                <div className="text-[11px] text-[#93A69C]">{adv.shortTitle}</div>
              </button>
            );
          })}
          {(() => {
            const unlocked = playerProfile.unlockedBadges.includes(TREASURE_BADGE.badge.name);
            const best = playerProfile.bestScores?.treasure || 0;
            return (
              <div
                className={`p-4 rounded-2xl border text-left transition space-y-2 ${
                  unlocked
                    ? 'bg-[#1B1707] border-[#FACC15]/45'
                    : 'bg-[#070E12] border-white/8 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Award
                    className="w-6 h-6"
                    style={{ color: unlocked ? TREASURE_BADGE.badge.color : '#64748B' }}
                  />
                  <span className="text-[10px] font-mono text-[#93A69C]">
                    {best > 0 ? `${best} XP` : '6 Chests'}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#F4F1EA]">{TREASURE_BADGE.badge.name}</div>
                <div className="text-[11px] text-[#93A69C]">Open World</div>
              </div>
            );
          })()}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Leaderboard Table */}
        <section className="lg:col-span-8 rounded-[28px] bg-[#0B0C10]/90 backdrop-blur-xl border border-white/[0.09] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[#F4F1EA] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#22D3EE]" />
              <span>High Scores (Demo Board)</span>
            </h2>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFilterAdv('all')}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                  filterAdv === 'all'
                    ? 'bg-[#22D3EE] text-[#060C0E] font-bold'
                    : 'bg-white/5 text-[#93A69C] hover:text-white'
                }`}
              >
                All
              </button>
              {ADVENTURES_CATALOG.map((adv) => (
                <button
                  key={adv.id}
                  type="button"
                  onClick={() => setFilterAdv(adv.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                    filterAdv === adv.id
                      ? 'bg-[#FF6B2C] text-white font-bold'
                      : 'bg-white/5 text-[#93A69C] hover:text-white'
                  }`}
                >
                  {adv.shortTitle}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setFilterAdv('treasure')}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                  filterAdv === 'treasure'
                    ? 'bg-[#FACC15] text-[#060C0E] font-bold'
                    : 'bg-white/5 text-[#93A69C] hover:text-white'
                }`}
              >
                Treasure
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {filtered.slice(0, 12).map((entry, idx) => {
              const adv = ADVENTURE_MAP[entry.adventureId];
              return (
                <div
                  key={entry.id}
                  className={`px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 text-xs sm:text-sm ${
                    entry.isCurrentUser
                      ? 'bg-[#10272E] border-[#22D3EE]/50'
                      : 'bg-[#070E12] border-white/8'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-xs ${
                        idx === 0
                          ? 'bg-[#FBBF24] text-[#060C0E]'
                          : idx === 1
                          ? 'bg-[#CBD5E1] text-[#060C0E]'
                          : idx === 2
                          ? 'bg-[#F97316] text-white'
                          : 'bg-white/10 text-[#93A69C]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <div className="font-semibold text-[#F4F1EA] flex items-center gap-2">
                        <span>{entry.nickname}</span>
                        {entry.isCurrentUser && (
                          <span className="px-2 py-0.5 rounded-full bg-[#4ADE80]/20 text-[#4ADE80] text-[10px]">
                            You
                          </span>
                        )}
                        {entry.isDemo && (
                          <span className="text-[10px] text-[#64748B]">(Demo)</span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#93A69C]">
                        {adv?.title || '3D Open World Treasure Hunt'} · {entry.badge}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono font-bold text-base text-[#FBBF24]">
                    {entry.score.toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Referral & Friend Challenge Concept Card */}
        <aside className="lg:col-span-4 rounded-[28px] bg-gradient-to-br from-[#10131C] to-[#0B0C10] border border-[#D2FF3A]/30 p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="w-11 h-11 rounded-2xl bg-[#4ADE80]/15 border border-[#4ADE80]/35 flex items-center justify-center text-[#4ADE80]">
              <Gift className="w-5 h-5" />
            </div>
            <h2 className="font-editorial text-2xl text-[#F4F1EA]">
              Squad Referral &amp; Challenge
            </h2>
            <p className="text-xs sm:text-sm text-[#E5DFD3]/80 leading-relaxed">
              Challenge friends to beat your virtual high score before locking in group trip dates on Bucketlistt.
            </p>

            <div className="p-4 rounded-2xl bg-[#060C0E] border border-white/10 space-y-1.5">
              <div className="text-[10px] uppercase tracking-wider text-[#93A69C]">
                Your Explorer Code (Demo Concept)
              </div>
              <div className="font-mono font-bold text-lg text-[#4ADE80]">
                {playerProfile.referralCode}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleCopyReferral}
              className="w-full py-3.5 px-5 rounded-full bg-[#4ADE80] text-[#060C0E] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {copiedRef ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedRef ? 'Challenge Invite Copied!' : 'Copy Friend Challenge Invite'}</span>
            </button>

            <button
              type="button"
              onClick={onBackToSelection}
              className="w-full py-3 px-5 rounded-full bg-white/5 border border-white/15 text-xs font-semibold text-[#F4F1EA] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Gamepad2 className="w-4 h-4 text-[#22D3EE]" />
              <span>Play Another Adventure</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
