import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Link2,
  Lock,
  Plus,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { DESTINATIONS, DESTINATION_MAP, EXPERIENCES, EXPERIENCE_MAP } from '../data/destinationsData';
import { SAMPLE_FRIENDS } from '../data/rishikeshData';
import {
  buildSquadInviteLink,
  castSquadVote,
  computeSquadDecisionSummary,
  saveSquadRoomState,
} from '../modules/squadVoting';

const VOTE_OPTIONS = [
  { id: 'interested', label: 'Interested', activeClass: 'bg-[#C8F169] text-[#0B1411] border-[#C8F169]' },
  { id: 'maybe', label: 'Maybe', activeClass: 'bg-[#F3C969] text-[#0B1411] border-[#F3C969]' },
  { id: 'not_interested', label: 'Not Interested', activeClass: 'bg-red-400 text-[#0B1411] border-red-400' },
];

export default function SquadDecisionRoomScreen({
  squadState,
  onChangeSquadState,
  onOpenDestination,
  onOpenExperience,
  onAddExperienceToPlanner,
}) {
  const [activeVoterId, setActiveVoterId] = useState(squadState.members[0]?.id || 'host');
  const [customFriendName, setCustomFriendName] = useState('');
  const [addDestId, setAddDestId] = useState(DESTINATIONS[0].id);
  const [addExpId, setAddExpId] = useState(EXPERIENCES[0].id);
  const [copiedLink, setCopiedLink] = useState(false);

  const summary = useMemo(() => computeSquadDecisionSummary(squadState), [squadState]);
  const inviteLink = useMemo(() => buildSquadInviteLink(squadState), [squadState]);

  const activeVoter =
    squadState.members.find((m) => m.id === activeVoterId) || squadState.members[0];

  const updateState = (next) => {
    onChangeSquadState(saveSquadRoomState(next));
  };

  const handleRenameSquad = (name) => {
    updateState({ ...squadState, squadName: name });
  };

  const handleAddMember = (member) => {
    if (squadState.members.some((m) => m.id === member.id)) return;
    updateState({ ...squadState, members: [...squadState.members, member] });
  };

  const handleAddCustomFriend = (e) => {
    e.preventDefault();
    const trimmed = customFriendName.trim();
    if (!trimmed) return;
    const initials = trimmed
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const member = {
      id: `member-${Date.now()}`,
      name: trimmed,
      role: 'Squad Voter',
      initials: initials || 'SQ',
      color: '#7CE8C1',
    };
    handleAddMember(member);
    setCustomFriendName('');
    setActiveVoterId(member.id);
  };

  const handleRemoveMember = (id) => {
    const nextMembers = squadState.members.filter((m) => m.id !== id);
    const nextVotes = { ...squadState.votes };
    delete nextVotes[id];
    if (activeVoterId === id && nextMembers[0]) {
      setActiveVoterId(nextMembers[0].id);
    }
    updateState({ ...squadState, members: nextMembers, votes: nextVotes });
  };

  const handleAddCandidateDest = () => {
    if (squadState.candidateDestinationIds.includes(addDestId)) return;
    updateState({
      ...squadState,
      candidateDestinationIds: [...squadState.candidateDestinationIds, addDestId],
    });
  };

  const handleRemoveCandidateDest = (destId) => {
    updateState({
      ...squadState,
      candidateDestinationIds: squadState.candidateDestinationIds.filter((id) => id !== destId),
    });
  };

  const handleAddCandidateExp = () => {
    if (squadState.candidateExperienceIds.includes(addExpId)) return;
    updateState({
      ...squadState,
      candidateExperienceIds: [...squadState.candidateExperienceIds, addExpId],
    });
  };

  const handleRemoveCandidateExp = (expId) => {
    updateState({
      ...squadState,
      candidateExperienceIds: squadState.candidateExperienceIds.filter((id) => id !== expId),
      shortlistedExperienceIds: squadState.shortlistedExperienceIds.filter((id) => id !== expId),
    });
  };

  const handleToggleShortlist = (expId) => {
    const exists = squadState.shortlistedExperienceIds.includes(expId);
    const shortlistedExperienceIds = exists
      ? squadState.shortlistedExperienceIds.filter((id) => id !== expId)
      : [...squadState.shortlistedExperienceIds, expId];
    updateState({ ...squadState, shortlistedExperienceIds });
  };

  const handleVote = (kind, itemId, vote) => {
    if (!activeVoter) return;
    const next = castSquadVote(squadState, {
      memberId: activeVoter.id,
      kind,
      itemId,
      vote,
    });
    onChangeSquadState(next);
  };

  const handleLockFinalChoice = (destinationId, experienceId) => {
    updateState({
      ...squadState,
      finalChoice: {
        destinationId,
        experienceId,
        lockedAt: new Date().toISOString(),
      },
    });
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
    } catch {
      // ignore clipboard errors
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  return (
    <div className="screen-enter max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header + Honest LocalStorage Sync Notice */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs uppercase tracking-[0.2em] text-[#C8F169] font-semibold">
              Squad Decision Room
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#F4F1EA]">
              Compare Group Preferences &amp; Decide Together
            </h1>
            <p className="text-xs sm:text-sm text-[#93A69C] max-w-2xl">
              Shortlist destinations and experiences, vote Interested / Maybe / Not Interested per member, spot diverging preferences, and lock your final group choice.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#142620]/70 border border-[#C8F169]/30 flex items-start gap-3 text-xs text-[#E5DFD3]/90">
          <Info className="w-4 h-4 text-[#C8F169] shrink-0 mt-0.5" />
          <div>
            <strong className="text-[#C8F169]">Single-Device Prototype Storage:</strong> Votes, members, and shortlists are persisted in your browser’s <code>LocalStorage</code> so you can test multi-member decision flows locally. Real-time voting across separate friends’ devices requires a live backend synchronization service (e.g., WebSockets / database API).
          </div>
        </div>
      </div>

      {/* Top Row: Squad Identity, Invite Link & Members + Active Voter Switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#121C18] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="roomSquadName" className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold block">
                Squad Name
              </label>
              <input
                id="roomSquadName"
                type="text"
                value={squadState.squadName}
                onChange={(e) => handleRenameSquad(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1411] border border-white/15 text-sm text-[#F4F1EA] focus:border-[#C8F169] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold flex items-center gap-1">
                <Link2 className="w-3 h-3 text-[#C8F169]" />
                <span>Shareable Squad Link</span>
              </div>
              <div className="flex gap-2">
                <div className="flex-1 px-3 py-2.5 rounded-xl bg-[#0B1411] border border-white/10 text-xs font-mono text-[#93A69C] truncate">
                  {inviteLink}
                </div>
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="px-3.5 py-2 rounded-xl bg-[#1A332A] border border-[#C8F169]/40 text-[#C8F169] hover:bg-[#C8F169] hover:text-[#0B1411] text-xs font-semibold flex items-center gap-1 transition cursor-pointer shrink-0"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Squad Members & Active Local Voter */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="uppercase tracking-wider text-[#93A69C] font-semibold flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#C8F169]" />
                <span>Squad Members ({squadState.members.length}) — Click a member to vote as them</span>
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {squadState.members.map((m) => {
                const isVoting = activeVoter?.id === m.id;
                const hasNotVoted = summary.membersNotVoted.some((u) => u.id === m.id);
                return (
                  <div
                    key={m.id}
                    className={`flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-full border transition ${
                      isVoting
                        ? 'bg-[#C8F169]/15 border-[#C8F169] text-[#F4F1EA]'
                        : 'bg-[#0B1411] border-white/15 text-[#E5DFD3]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveVoterId(m.id)}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-[#0B1411]"
                        style={{ backgroundColor: m.color || '#C8F169' }}
                      >
                        {m.initials}
                      </span>
                      <span className="text-xs font-medium">{m.name}</span>
                      {hasNotVoted && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-[#93A69C]">
                          0 votes
                        </span>
                      )}
                    </button>
                    {!m.isHost && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(m.id)}
                        aria-label={`Remove ${m.name}`}
                        className="text-[#93A69C] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add Friend Controls */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {SAMPLE_FRIENDS.filter((sf) => !squadState.members.some((m) => m.id === sf.id))
                .slice(0, 4)
                .map((sf) => (
                  <button
                    key={sf.id}
                    type="button"
                    onClick={() => handleAddMember(sf)}
                    className="px-2.5 py-1 rounded-full bg-[#0B1411] border border-white/10 text-[11px] text-[#93A69C] hover:text-[#F4F1EA] hover:border-[#C8F169] flex items-center gap-1 cursor-pointer"
                  >
                    <UserPlus className="w-3 h-3" />
                    <span>+ {sf.name}</span>
                  </button>
                ))}
            </div>

            <form onSubmit={handleAddCustomFriend} className="flex gap-2">
              <input
                type="text"
                value={customFriendName}
                onChange={(e) => setCustomFriendName(e.target.value)}
                placeholder="Add friend's name to local squad..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA] focus:border-[#C8F169] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#1A332A] text-[#C8F169] hover:bg-[#C8F169] hover:text-[#0B1411] text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right: Group Decision Summary Dashboard */}
        <aside className="lg:col-span-5 bg-[#121C18] border border-[#C8F169]/35 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="text-xs uppercase tracking-wider text-[#C8F169] font-semibold flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            <span>Group Decision Summary</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#0B1411] border border-white/10 space-y-1">
              <div className="text-[#93A69C] text-[11px]">Most Preferred Destination</div>
              <div className="font-editorial text-lg text-[#F4F1EA]">
                {summary.mostPreferredDestination?.item.name || 'None yet'}
              </div>
              {summary.mostPreferredDestination && (
                <div className="text-[11px] text-[#C8F169]">
                  {summary.mostPreferredDestination.interested} Interested · {summary.mostPreferredDestination.maybe} Maybe
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0B1411] border border-white/10 space-y-1">
              <div className="text-[#93A69C] text-[11px]">Most Preferred Experience</div>
              <div className="font-editorial text-base text-[#F4F1EA] line-clamp-2">
                {summary.mostPreferredExperience?.item.title || 'None yet'}
              </div>
              {summary.mostPreferredExperience && (
                <div className="text-[11px] text-[#C8F169]">
                  {summary.mostPreferredExperience.interested} Interested · {summary.mostPreferredExperience.maybe} Maybe
                </div>
              )}
            </div>
          </div>

          {/* Members Who Have Not Voted */}
          <div className="p-3.5 rounded-2xl bg-[#0B1411] border border-white/10 space-y-1.5 text-xs">
            <div className="text-[#93A69C] font-semibold text-[11px] uppercase tracking-wider">
              Members Who Have Not Voted ({summary.membersNotVoted.length})
            </div>
            {summary.membersNotVoted.length === 0 ? (
              <div className="text-[#C8F169] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Every squad member has cast at least one vote!</span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {summary.membersNotVoted.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveVoterId(m.id)}
                    className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/15 text-[#E5DFD3] hover:border-[#C8F169] cursor-pointer"
                  >
                    {m.name} (tap to vote)
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Different Preferences / Split Opinions */}
          <div className="p-3.5 rounded-2xl bg-[#0B1411] border border-white/10 space-y-1.5 text-xs">
            <div className="text-[#F3C969] font-semibold text-[11px] uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Different Preferences ({summary.divergentItems.length})</span>
            </div>
            {summary.divergentItems.length === 0 ? (
              <div className="text-[#93A69C]">No conflicting Interested vs Not Interested splits yet.</div>
            ) : (
              <ul className="space-y-1">
                {summary.divergentItems.map((d) => (
                  <li key={`${d.kind}-${d.id}`} className="text-[#E5DFD3]/90">
                    <span className="text-[#F3C969]">{d.kind}:</span> {d.name} ({d.interested} Interested vs {d.notInterested} Not Interested)
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Final Group Choice */}
          <div className="p-4 rounded-2xl bg-[#162C24] border border-[#C8F169]/45 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#C8F169] flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                <span>Final Group Choice</span>
              </span>
              {squadState.finalChoice?.lockedAt && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#C8F169] text-[#0B1411] font-bold">
                  Locked
                </span>
              )}
            </div>

            {summary.lockedDest || summary.lockedExp ? (
              <div className="text-xs space-y-1 text-[#F4F1EA]">
                <div>Destination: <strong>{summary.lockedDest?.name || 'Not locked'}</strong></div>
                <div>Experience: <strong>{summary.lockedExp?.title || 'Not locked'}</strong></div>
              </div>
            ) : (
              <p className="text-xs text-[#E5DFD3]/80">
                Lock the current top consensus choice once your squad finishes voting.
              </p>
            )}

            <button
              type="button"
              onClick={() =>
                handleLockFinalChoice(
                  summary.mostPreferredDestination?.item.id || null,
                  summary.mostPreferredExperience?.item.id || null
                )
              }
              className="w-full py-2.5 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock Top Consensus Choice</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Voting Arena: Destinations + Experiences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Destination Voting */}
        <section className="bg-[#121C18] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs uppercase tracking-wider text-[#C8F169] font-semibold">
                1. Destination Comparison &amp; Voting
              </div>
              <div className="text-xs text-[#93A69C]">
                Voting as <strong className="text-[#F4F1EA]">{activeVoter?.name}</strong>
              </div>
            </div>

            <div className="flex gap-1.5">
              <select
                aria-label="Select destination to add"
                value={addDestId}
                onChange={(e) => setAddDestId(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA]"
              >
                {DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddCandidateDest}
                className="px-3 py-1.5 rounded-xl bg-[#1A332A] text-[#C8F169] text-xs font-semibold cursor-pointer"
              >
                + Share
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {summary.destinationRankings.map((row) => {
              const myVote = squadState.votes?.[activeVoter?.id]?.destinations?.[row.id];
              return (
                <div
                  key={row.id}
                  className="p-4 rounded-2xl bg-[#0B1411] border border-white/10 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenDestination(row.item.id)}
                        className="font-editorial text-lg text-[#F4F1EA] hover:text-[#C8F169] text-left cursor-pointer"
                      >
                        {row.item.name}, {row.item.state}
                      </button>
                      <div className="text-[11px] text-[#93A69C]">
                        {row.interested} Interested · {row.maybe} Maybe · {row.notInterested} Not Interested · {row.unvoted.length} unvoted
                      </div>
                    </div>

                    {squadState.candidateDestinationIds.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCandidateDest(row.id)}
                        className="text-[#93A69C] hover:text-red-400 cursor-pointer"
                        aria-label={`Remove ${row.item.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {VOTE_OPTIONS.map((opt) => {
                      const active = myVote === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleVote('destination', row.id, opt.id)}
                          className={`px-3 py-1 rounded-full border text-[11px] font-semibold transition cursor-pointer ${
                            active
                              ? opt.activeClass
                              : 'bg-[#121C18] border-white/15 text-[#93A69C] hover:text-[#F4F1EA]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Per-member vote badges */}
                  {row.voters.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {row.voters.map(({ member, vote }) => (
                        <span
                          key={member.id}
                          className="px-2 py-0.5 rounded bg-white/5 text-[10px] text-[#E5DFD3]"
                        >
                          {member.name}: {vote.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Experience Voting & Shortlist */}
        <section className="bg-[#121C18] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs uppercase tracking-wider text-[#C8F169] font-semibold">
                2. Experience Voting &amp; Shortlist
              </div>
              <div className="text-xs text-[#93A69C]">
                Shortlisted: {squadState.shortlistedExperienceIds.length} experience(s)
              </div>
            </div>

            <div className="flex gap-1.5">
              <select
                aria-label="Select experience to add"
                value={addExpId}
                onChange={(e) => setAddExpId(e.target.value)}
                className="max-w-[190px] px-2.5 py-1.5 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA]"
              >
                {EXPERIENCES.map((e) => (
                  <option key={e.id} value={e.id}>
                    {DESTINATION_MAP[e.destinationId]?.name}: {e.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddCandidateExp}
                className="px-3 py-1.5 rounded-xl bg-[#1A332A] text-[#C8F169] text-xs font-semibold cursor-pointer"
              >
                + Share
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {summary.experienceRankings.map((row) => {
              const myVote = squadState.votes?.[activeVoter?.id]?.experiences?.[row.id];
              const shortlisted = squadState.shortlistedExperienceIds.includes(row.id);
              return (
                <div
                  key={row.id}
                  className="p-4 rounded-2xl bg-[#0B1411] border border-white/10 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenExperience(row.item.id)}
                        className="font-editorial text-base sm:text-lg text-[#F4F1EA] hover:text-[#C8F169] text-left cursor-pointer"
                      >
                        {row.item.title}
                      </button>
                      <div className="text-[11px] text-[#93A69C]">
                        {DESTINATION_MAP[row.item.destinationId]?.name} · Sample ₹{row.item.price.amount.toLocaleString('en-IN')} · {row.interested} Interested · {row.maybe} Maybe · {row.notInterested} Not Interested
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleShortlist(row.id)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border cursor-pointer ${
                          shortlisted
                            ? 'bg-[#C8F169] border-[#C8F169] text-[#0B1411]'
                            : 'bg-white/5 border-white/15 text-[#93A69C]'
                        }`}
                      >
                        {shortlisted ? '★ Shortlisted' : '☆ Shortlist'}
                      </button>
                      {squadState.candidateExperienceIds.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveCandidateExp(row.id)}
                          className="text-[#93A69C] hover:text-red-400 cursor-pointer"
                          aria-label={`Remove ${row.item.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {VOTE_OPTIONS.map((opt) => {
                        const active = myVote === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleVote('experience', row.id, opt.id)}
                            className={`px-3 py-1 rounded-full border text-[11px] font-semibold transition cursor-pointer ${
                              active
                                ? opt.activeClass
                                : 'bg-[#121C18] border-white/15 text-[#93A69C] hover:text-[#F4F1EA]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    {onAddExperienceToPlanner && (
                      <button
                        type="button"
                        onClick={() => onAddExperienceToPlanner(row.item.id, 1)}
                        className="text-[11px] text-[#C8F169] hover:underline cursor-pointer"
                      >
                        + Add to Trip Planner
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
