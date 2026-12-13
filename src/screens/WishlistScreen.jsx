import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  Compass,
  FolderPlus,
  GitCompareArrows,
  MapPin,
  Share2,
  Trash2,
} from 'lucide-react';
import { DESTINATION_MAP, EXPERIENCE_MAP } from '../data/destinationsData';
import { buildCollectionSharePayload } from '../modules/wishlists';
import { computeReviewIntelligence, getReviewsForExperience } from '../modules/reviews';
import { getThemeArtworkUrl } from '../modules/media';

export default function WishlistScreen({
  wishlistState,
  onToggleSaveExperience,
  onToggleSaveDestination,
  onCreateCollection,
  onDeleteCollection,
  onToggleInCollection,
  onToggleCompare,
  onOpenExperience,
  onOpenDestination,
  onOpenDiscovery,
}) {
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');
  const [activeCollectionId, setActiveCollectionId] = useState(
    wishlistState.collections[0]?.id || 'col-shortlist'
  );
  const [copiedId, setCopiedId] = useState(null);

  const savedDestinations = useMemo(
    () =>
      (wishlistState.savedDestinationIds || [])
        .map((id) => DESTINATION_MAP[id])
        .filter(Boolean),
    [wishlistState.savedDestinationIds]
  );

  const savedExperiences = useMemo(
    () =>
      (wishlistState.savedExperienceIds || [])
        .map((id) => EXPERIENCE_MAP[id])
        .filter(Boolean),
    [wishlistState.savedExperienceIds]
  );

  const comparedExperiences = useMemo(
    () =>
      (wishlistState.compareIds || [])
        .map((id) => EXPERIENCE_MAP[id])
        .filter(Boolean),
    [wishlistState.compareIds]
  );

  const activeCollection =
    wishlistState.collections.find((c) => c.id === activeCollectionId) ||
    wishlistState.collections[0];

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    onCreateCollection(newColName, newColDesc);
    setNewColName('');
    setNewColDesc('');
  };

  const handleShareCollection = async (col) => {
    const payload = buildCollectionSharePayload(col);
    const fullText = `${payload.text}\n${payload.url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `Bucketlistt · ${col.name}`, text: payload.text, url: payload.url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(fullText);
    } catch {
      // ignore
    }
    setCopiedId(col.id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  return (
    <div className="screen-enter max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs uppercase tracking-[0.2em] text-[#C8F169] font-semibold">
            Personal Travel Collection · Saved Locally
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#F4F1EA]">
            Wishlist &amp; Curated Collections
          </h1>
          <p className="text-xs sm:text-sm text-[#93A69C] max-w-2xl">
            Organize saved destinations and experiences into named collections, compare options side-by-side, and share links with friends. Stored in browser LocalStorage for single-device prototype use.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenDiscovery}
          className="px-5 py-2.5 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Compass className="w-4 h-4" />
          <span>Discover More Experiences</span>
        </button>
      </div>

      {/* Saved Destinations */}
      <section className="space-y-4">
        <div className="text-xs uppercase tracking-wider text-[#93A69C] font-semibold">
          Saved Destinations ({savedDestinations.length})
        </div>

        {savedDestinations.length === 0 ? (
          <div className="p-6 rounded-3xl bg-[#121C18] border border-white/10 text-xs sm:text-sm text-[#93A69C]">
            No destinations saved yet. Open any destination from the World Orbit to bookmark its environment here.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {savedDestinations.map((dest) => (
              <div
                key={dest.id}
                className="rounded-2xl bg-[#121C18] border border-white/10 overflow-hidden flex flex-col justify-between"
              >
                <div className="relative h-28">
                  <img
                    src={getThemeArtworkUrl(dest.id, 0)}
                    alt={dest.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121C18] via-transparent to-transparent" />
                  <button
                    type="button"
                    onClick={() => onToggleSaveDestination(dest.id)}
                    aria-label={`Remove ${dest.name}`}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-[#0B1411]/80 text-[#93A69C] hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-4 space-y-2">
                  <div className="font-editorial text-lg text-[#F4F1EA]">{dest.name}</div>
                  <div className="text-[11px] text-[#93A69C]">{dest.environmentMood}</div>
                  <button
                    type="button"
                    onClick={() => onOpenDestination(dest.id)}
                    className="text-xs font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                    style={{ color: dest.theme.accent }}
                  >
                    <span>Enter Environment</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Named Collections + Saved Experiences */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Collections Sidebar */}
        <aside className="lg:col-span-4 bg-[#121C18] border border-white/10 rounded-3xl p-5 space-y-5">
          <div className="text-xs uppercase tracking-wider text-[#C8F169] font-semibold">
            Named Collections ({wishlistState.collections.length})
          </div>

          <div className="space-y-2">
            {wishlistState.collections.map((col) => {
              const active = col.id === activeCollection?.id;
              return (
                <div
                  key={col.id}
                  className={`p-3.5 rounded-2xl border transition ${
                    active
                      ? 'bg-[#172E25] border-[#C8F169]'
                      : 'bg-[#0B1411] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveCollectionId(col.id)}
                      className="text-left flex-1 cursor-pointer"
                    >
                      <div className="text-sm font-semibold text-[#F4F1EA]">{col.name}</div>
                      <div className="text-[11px] text-[#93A69C] mt-0.5">
                        {col.experienceIds.length} experience{col.experienceIds.length === 1 ? '' : 's'}
                      </div>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleShareCollection(col)}
                        title="Share collection"
                        className="p-1.5 rounded-lg bg-white/5 text-[#C8F169] hover:bg-[#C8F169] hover:text-[#0B1411] transition cursor-pointer"
                      >
                        {copiedId === col.id ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                      </button>
                      {wishlistState.collections.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteCollection(col.id)}
                          title="Delete collection"
                          className="p-1.5 rounded-lg bg-white/5 text-[#93A69C] hover:text-red-400 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Create Named Collection */}
          <form onSubmit={handleCreate} className="pt-4 border-t border-white/10 space-y-2.5">
            <div className="text-xs font-semibold text-[#E5DFD3] flex items-center gap-1.5">
              <FolderPlus className="w-3.5 h-3.5 text-[#C8F169]" />
              <span>Create New Collection</span>
            </div>
            <input
              type="text"
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              placeholder="e.g. October Long Weekend"
              className="w-full px-3 py-2 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA] focus:border-[#C8F169] focus:outline-none"
            />
            <input
              type="text"
              value={newColDesc}
              onChange={(e) => setNewColDesc(e.target.value)}
              placeholder="Short note (optional)"
              className="w-full px-3 py-2 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA] focus:border-[#C8F169] focus:outline-none"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-full bg-[#C8F169] text-[#0B1411] text-xs font-semibold cursor-pointer"
            >
              Create Collection
            </button>
          </form>
        </aside>

        {/* Saved Experiences List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs uppercase tracking-wider text-[#93A69C] font-semibold">
              Saved Experiences ({savedExperiences.length})
            </div>
            {activeCollection && (
              <div className="text-xs text-[#C8F169]">
                Active collection: <strong>{activeCollection.name}</strong> ({activeCollection.experienceIds.length} items)
              </div>
            )}
          </div>

          {savedExperiences.length === 0 ? (
            <div className="p-8 rounded-3xl bg-[#121C18] border border-white/10 text-center space-y-3">
              <Bookmark className="w-8 h-8 text-[#93A69C] mx-auto" />
              <div className="font-editorial text-xl text-[#F4F1EA]">Your saved travel collection is empty</div>
              <p className="text-xs text-[#93A69C] max-w-md mx-auto">
                Bookmark experiences from Smart Discovery or any Destination Page to organize them into collections and compare them side-by-side.
              </p>
              <button
                type="button"
                onClick={onOpenDiscovery}
                className="px-5 py-2 rounded-full bg-[#C8F169] text-[#0B1411] text-xs font-semibold cursor-pointer"
              >
                Browse Experiences
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedExperiences.map((exp) => {
                const dest = DESTINATION_MAP[exp.destinationId];
                const inActiveCol = activeCollection?.experienceIds.includes(exp.id);
                const inCompare = wishlistState.compareIds.includes(exp.id);
                const reviewStats = computeReviewIntelligence(getReviewsForExperience(exp.id));

                return (
                  <article
                    key={exp.id}
                    className="rounded-3xl bg-[#121C18] border border-white/10 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-36">
                        <img
                          src={getThemeArtworkUrl(exp.media?.theme || exp.destinationId, 0)}
                          alt={exp.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#121C18] via-transparent to-black/25" />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#0B1411]/85 text-[11px] text-[#C8F169]">
                          {dest?.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleSaveExperience(exp.id)}
                          aria-label={`Remove ${exp.title} from wishlist`}
                          className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-[#0B1411]/85 text-[#93A69C] hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="p-4 space-y-2">
                        <h3 className="font-editorial text-lg text-[#F4F1EA]">{exp.title}</h3>
                        <div className="text-xs text-[#93A69C] flex items-center gap-2">
                          <MapPin className="w-3 h-3 text-[#C8F169]" />
                          <span>{exp.durationLabel}</span>
                          <span>·</span>
                          <span className="font-mono text-[#F4F1EA]">
                            ₹{exp.price.amount.toLocaleString('en-IN')}*
                          </span>
                        </div>
                        <div className="text-[11px] text-[#93A69C]">
                          {reviewStats.hasData
                            ? `Actual Reviews: ${reviewStats.averageRating}★ (${reviewStats.totalCount})`
                            : 'No reviews connected yet'}
                        </div>
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-2 border-t border-white/10 flex flex-wrap items-center gap-2">
                      {activeCollection && (
                        <button
                          type="button"
                          onClick={() => onToggleInCollection(activeCollection.id, exp.id)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                            inActiveCol
                              ? 'bg-[#C8F169] border-[#C8F169] text-[#0B1411]'
                              : 'bg-[#0B1411] border-white/15 text-[#E5DFD3]'
                          }`}
                        >
                          {inActiveCol ? `✓ In ${activeCollection.name}` : `+ ${activeCollection.name}`}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleCompare(exp.id)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border flex items-center gap-1 transition cursor-pointer ${
                          inCompare
                            ? 'bg-[#172E25] border-[#C8F169] text-[#C8F169]'
                            : 'bg-[#0B1411] border-white/15 text-[#93A69C] hover:text-[#F4F1EA]'
                        }`}
                      >
                        <GitCompareArrows className="w-3 h-3" />
                        <span>{inCompare ? 'Comparing' : 'Compare'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenExperience(exp.id)}
                        className="ml-auto text-xs text-[#C8F169] hover:underline cursor-pointer"
                      >
                        Open →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Side-by-Side Comparison Matrix (Up to 3 Experiences) */}
      <section className="bg-[#121C18] border border-white/10 rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs uppercase tracking-wider text-[#C8F169] font-semibold flex items-center gap-1.5">
              <GitCompareArrows className="w-4 h-4" />
              <span>Compare Saved Experiences ({comparedExperiences.length}/3)</span>
            </div>
            <p className="text-xs text-[#93A69C] mt-0.5">
              Select up to 3 saved experiences above using the Compare button to inspect trade-offs side by side.
            </p>
          </div>
        </div>

        {comparedExperiences.length < 2 ? (
          <div className="p-5 rounded-2xl bg-[#0B1411] border border-white/10 text-xs text-[#93A69C]">
            Select at least 2 saved experiences to compare duration, sample cost, age restrictions, fitness level, and policy status side-by-side.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[#93A69C]">
                  <th className="py-3 pr-4 font-semibold">Attribute</th>
                  {comparedExperiences.map((exp) => (
                    <th key={exp.id} className="py-3 px-4 font-editorial text-base text-[#F4F1EA]">
                      {exp.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-[#E5DFD3]">
                <tr>
                  <td className="py-3 pr-4 text-[#93A69C]">Destination</td>
                  {comparedExperiences.map((e) => (
                    <td key={e.id} className="py-3 px-4">
                      {DESTINATION_MAP[e.destinationId]?.name}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#93A69C]">Duration</td>
                  {comparedExperiences.map((e) => (
                    <td key={e.id} className="py-3 px-4">
                      {e.durationLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#93A69C]">Sample Estimate</td>
                  {comparedExperiences.map((e) => (
                    <td key={e.id} className="py-3 px-4 font-mono text-[#C8F169]">
                      ₹{e.price.amount.toLocaleString('en-IN')} ({e.price.currency})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#93A69C]">Minimum Age</td>
                  {comparedExperiences.map((e) => (
                    <td key={e.id} className="py-3 px-4">
                      {e.ageRequirement.minAge}+ years
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#93A69C]">Fitness &amp; Access</td>
                  {comparedExperiences.map((e) => (
                    <td key={e.id} className="py-3 px-4">
                      {e.accessibility.fitnessLevel} · {e.accessibility.wheelchairAccessible ? 'Wheelchair OK' : 'Not wheelchair accessible'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#93A69C]">360° / POV Preview</td>
                  {comparedExperiences.map((e) => (
                    <td key={e.id} className="py-3 px-4">
                      {e.media.hasSimulatedPOV ? '360° + Simulated POV' : e.media.has360Preview ? '360° Terrain' : 'Gallery Only'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-[#93A69C]">Cancellation / Operator</td>
                  {comparedExperiences.map((e) => (
                    <td key={e.id} className="py-3 px-4 text-amber-300">
                      {e.cancellationPolicy.verified ? 'Verified' : 'Unverified in prototype'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
