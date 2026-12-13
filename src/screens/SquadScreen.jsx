import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Link2,
  Plus,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { ACTIVITIES, CONFIDENCE_DATA, SAMPLE_FRIENDS } from '../data/rishikeshData';

export default function SquadScreen({
  groupName,
  onChangeGroupName,
  members,
  onAddMember,
  onRemoveMember,
  squadActivities,
  onToggleSquadActivity,
  onProceedToConfidence,
}) {
  const [customFriend, setCustomFriend] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [showInvitePreview, setShowInvitePreview] = useState(false);

  const slug = (groupName || 'rishikesh-crew')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const inviteLink = `https://feelthetrip.demo/join?squad=${slug || 'rishikesh-crew'}&dest=rishikesh&act=${squadActivities[0] || 'rafting'}`;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
    } catch {
      // Fallback handled by UI feedback
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    const trimmed = customFriend.trim();
    if (!trimmed) return;
    const initials = trimmed
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    onAddMember({
      id: 'custom-' + Date.now(),
      name: trimmed,
      role: 'Squad Member',
      initials: initials || 'FR',
      color: '#C8F169',
    });
    setCustomFriend('');
  };

  // Live Group Preference Summary
  const preferenceSummary = useMemo(() => {
    const selectedObjects = ACTIVITIES.filter((a) => squadActivities.includes(a.id));
    const totalEstimatedPerPerson = selectedObjects.reduce((sum, a) => sum + a.samplePrice, 0) || 2499;
    const depositPerPerson = Math.round(totalEstimatedPerPerson * 0.1);
    const totalGroupDeposit = depositPerPerson * members.length;

    return {
      selectedObjects,
      topActivity: selectedObjects[0]?.name || 'Ganga River Rafting',
      totalEstimatedPerPerson,
      depositPerPerson,
      totalGroupDeposit,
    };
  }, [squadActivities, members.length]);

  return (
    <div className="screen-enter max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs uppercase tracking-[0.2em] text-[#C8F169] font-semibold">
            Turn Group Chat Into a Plan · Demo Squad
          </div>
          <h1 className="font-editorial text-2xl sm:text-4xl text-[#F4F1EA]">
            Assemble Your Rishikesh Squad
          </h1>
          <p className="text-xs sm:text-sm text-[#93A69C]">
            Name your crew, add friends, vote on activities, and share a direct 3D preview invite instead of a plain text link.
          </p>
        </div>

        <button
          type="button"
          onClick={onProceedToConfidence}
          className="px-6 py-3 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] text-xs sm:text-sm font-semibold transition cursor-pointer"
        >
          Review Safety &amp; Parent Info →
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Group Setup & Friends */}
        <div className="lg:col-span-7 space-y-6">
          {/* Group Name + Invite Link */}
          <div className="bg-[#121C18] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="space-y-2">
              <label htmlFor="squadNameInput" className="text-xs uppercase tracking-wider text-[#93A69C] font-semibold block">
                Trip Group Name
              </label>
              <input
                id="squadNameInput"
                type="text"
                value={groupName}
                onChange={(e) => onChangeGroupName(e.target.value)}
                placeholder="e.g. Hostel Block C Rapids"
                className="w-full px-4 py-3 rounded-xl bg-[#0B1411] border border-white/15 focus:border-[#C8F169] focus:outline-none text-sm sm:text-base text-[#F4F1EA]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-wider text-[#93A69C] font-semibold flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-[#C8F169]" />
                  <span>Shareable Squad Invitation Link</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowInvitePreview(!showInvitePreview)}
                  className="text-[#C8F169] hover:underline cursor-pointer"
                >
                  {showInvitePreview ? 'Hide preview' : 'Preview friend view'}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0B1411] border border-white/10 text-xs font-mono text-[#93A69C] truncate">
                  {inviteLink}
                </div>
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="px-4 py-2.5 rounded-xl bg-[#1A332A] border border-[#C8F169]/40 text-[#C8F169] hover:bg-[#C8F169] hover:text-[#0B1411] text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied!' : 'Copy Invite Link'}</span>
                </button>
              </div>

              {showInvitePreview && (
                <div className="p-3.5 rounded-xl bg-[#142620] border border-[#C8F169]/30 text-xs space-y-1">
                  <div className="font-semibold text-[#C8F169]">
                    Friend Invite Card Preview (Demo)
                  </div>
                  <p className="text-[#E5DFD3]/85">
                    “You’re invited to <span className="font-semibold">{groupName || 'Rishikesh Crew'}</span>! Step into the 3D Rishikesh Gorge &amp; preview {preferenceSummary.topActivity} before we lock slots.”
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Squad Members */}
          <div className="bg-[#121C18] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-wider text-[#93A69C] font-semibold flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#C8F169]" />
                <span>Squad Members ({members.length})</span>
              </div>
              <span className="text-xs text-[#93A69C]">Local demo roster</span>
            </div>

            {/* Active Members */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bg-[#0D1613] border border-white/10 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-[#0B1411] shrink-0"
                      style={{ backgroundColor: m.color || '#C8F169' }}
                    >
                      {m.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#F4F1EA] truncate">{m.name}</div>
                      <div className="text-[11px] text-[#93A69C] truncate">{m.role}</div>
                    </div>
                  </div>
                  {!m.isHost && (
                    <button
                      type="button"
                      onClick={() => onRemoveMember(m.id)}
                      className="p-1.5 text-[#93A69C] hover:text-red-400 transition cursor-pointer"
                      aria-label={`Remove ${m.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* One-Click Sample Friends */}
            <div className="space-y-2">
              <div className="text-xs text-[#93A69C]">Quick-add sample friends:</div>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_FRIENDS.map((sf) => {
                  const alreadyIn = members.some((m) => m.id === sf.id);
                  return (
                    <button
                      key={sf.id}
                      type="button"
                      disabled={alreadyIn}
                      onClick={() => onAddMember(sf)}
                      className={`px-3 py-1.5 rounded-full border text-xs flex items-center gap-1.5 transition ${
                        alreadyIn
                          ? 'bg-[#C8F169]/10 border-[#C8F169]/40 text-[#C8F169] cursor-default'
                          : 'bg-[#0D1613] border-white/15 text-[#F4F1EA] hover:border-[#C8F169] cursor-pointer'
                      }`}
                    >
                      {alreadyIn ? <Check className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                      <span>{sf.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add Custom Friend */}
            <form onSubmit={handleAddCustom} className="flex gap-2">
              <input
                type="text"
                value={customFriend}
                onChange={(e) => setCustomFriend(e.target.value)}
                placeholder="Add another friend's name..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#0B1411] border border-white/15 focus:border-[#C8F169] focus:outline-none text-xs sm:text-sm text-[#F4F1EA]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#1A332A] text-[#C8F169] hover:bg-[#C8F169] hover:text-[#0B1411] text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right: Activity Preferences + Summary + 10% Split Simulation */}
        <div className="lg:col-span-5 space-y-6">
          {/* Preferred Activities */}
          <div className="bg-[#121C18] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="text-xs uppercase tracking-wider text-[#93A69C] font-semibold">
              Preferred Squad Activities
            </div>
            <div className="space-y-2.5">
              {ACTIVITIES.map((act) => {
                const selected = squadActivities.includes(act.id);
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => onToggleSquadActivity(act.id)}
                    className={`w-full p-3.5 rounded-2xl border text-left transition flex items-center justify-between gap-3 cursor-pointer ${
                      selected
                        ? 'bg-[#172E25] border-[#C8F169] text-[#F4F1EA]'
                        : 'bg-[#0D1613] border-white/10 text-[#93A69C] hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{act.name}</div>
                      <div className="text-[11px] opacity-75">{act.stretch} · Sample ₹{act.samplePrice.toLocaleString('en-IN')}</div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                        selected ? 'bg-[#C8F169] border-[#C8F169] text-[#0B1411]' : 'border-white/25'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group Preference Summary & 10% Visual Commitment Split */}
          <div className="bg-[#121C18] border border-[#C8F169]/30 rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-wider text-[#C8F169] font-semibold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>Group Preference Summary</span>
              </div>
              <span className="text-xs px-2 py-0.5 rounded bg-[#C8F169]/15 text-[#C8F169] font-medium">
                {members.length} Travelers
              </span>
            </div>

            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between py-1.5 border-b border-white/10">
                <span className="text-[#93A69C]">Squad Name</span>
                <span className="font-semibold text-[#F4F1EA]">{groupName || 'Rishikesh Crew'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/10">
                <span className="text-[#93A69C]">Top Activity Pick</span>
                <span className="font-semibold text-[#C8F169]">{preferenceSummary.topActivity}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/10">
                <span className="text-[#93A69C]">Selected Experiences</span>
                <span className="font-medium text-[#F4F1EA]">
                  {preferenceSummary.selectedObjects.map((o) => o.name.split(' ')[0]).join(' + ') || 'Rafting'}
                </span>
              </div>
            </div>

            {/* 10% Initial Payment Split Visual Simulation */}
            <div className="p-4 rounded-2xl bg-[#0B1411] border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#F4F1EA] flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-[#C8F169]" />
                  <span>Proposed 10% Squad Hold Split</span>
                </span>
                <span className="text-[11px] text-[#93A69C]">Simulation Only</span>
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <div>
                  <div className="text-2xl font-bold text-[#C8F169] font-mono">
                    ₹{preferenceSummary.depositPerPerson.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-[#93A69C]">per friend (10% of ₹{preferenceSummary.totalEstimatedPerPerson.toLocaleString('en-IN')})</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-[#F4F1EA] font-mono">
                    ₹{preferenceSummary.totalGroupDeposit.toLocaleString('en-IN')} total
                  </div>
                  <div className="text-[11px] text-[#93A69C]">across {members.length} members</div>
                </div>
              </div>

              <p className="text-[11px] text-[#93A69C] leading-relaxed pt-1 border-t border-white/10">
                Visual simulation only ({CONFIDENCE_DATA.sampleNotice.split('—')[0].trim()}). No real payments or payment credentials are collected here.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
