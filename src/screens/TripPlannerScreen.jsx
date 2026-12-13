import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Check,
  Info,
  MapPin,
  Plus,
  Share2,
  Trash2,
} from 'lucide-react';
import CesiumDestinationMap from '../components/CesiumDestinationMap';
import { DESTINATIONS, DESTINATION_MAP, EXPERIENCES, EXPERIENCE_MAP } from '../data/destinationsData';
import {
  addExperienceToDay,
  addItineraryDay,
  buildItineraryShareText,
  computeItineraryTotals,
  moveExperienceBetweenDays,
  removeExperienceFromDay,
  removeItineraryDay,
  reorderExperienceInDay,
  saveItineraryState,
  updateDayNotes,
} from '../modules/itinerary';

export default function TripPlannerScreen({
  itineraryState,
  onChangeItinerary,
  savedExperienceIds = [],
  onOpenExperience,
}) {
  const [selectedExpToAdd, setSelectedExpToAdd] = useState(
    savedExperienceIds[0] || EXPERIENCES[0].id
  );
  const [targetDayNum, setTargetDayNum] = useState(itineraryState.days[0]?.dayNumber || 1);
  const [mapDestinationId, setMapDestinationId] = useState(DESTINATIONS[0].id);
  const [copiedShare, setCopiedShare] = useState(false);

  const totals = useMemo(() => computeItineraryTotals(itineraryState), [itineraryState]);

  const savedList = useMemo(
    () => savedExperienceIds.map((id) => EXPERIENCE_MAP[id]).filter(Boolean),
    [savedExperienceIds]
  );

  const activeMapDestination =
    DESTINATION_MAP[mapDestinationId] ||
    DESTINATION_MAP[totals.destinationIds[0]] ||
    DESTINATIONS[0];

  const handleRename = (title) => {
    onChangeItinerary(saveItineraryState({ ...itineraryState, title }));
  };

  const handleAddExp = () => {
    onChangeItinerary(addExperienceToDay(itineraryState, selectedExpToAdd, targetDayNum));
  };

  const handleShare = async () => {
    const text = buildItineraryShareText(itineraryState);
    if (navigator.share) {
      try {
        await navigator.share({ title: itineraryState.title, text });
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
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2200);
  };

  return (
    <div className="screen-enter max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs uppercase tracking-[0.2em] text-[#C8F169] font-semibold">
            Visual Day-Wise Itinerary Builder
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#F4F1EA]">
            Trip Planner &amp; Destination Map
          </h1>
          <p className="text-xs sm:text-sm text-[#93A69C] max-w-2xl">
            Arrange saved or catalog experiences by day, add notes, inspect locations on the map, and see an estimated activity total based strictly on known sample prices.
          </p>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="px-5 py-2.5 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          {copiedShare ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
          <span>{copiedShare ? 'Itinerary Copied!' : 'Share Itinerary'}</span>
        </button>
      </div>

      {/* Top Controls: Title, Add Experience, Known-Price Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-[#121C18] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="itineraryTitle" className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold block">
                Itinerary Name
              </label>
              <input
                id="itineraryTitle"
                type="text"
                value={itineraryState.title}
                onChange={(e) => handleRename(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1411] border border-white/15 text-sm text-[#F4F1EA] focus:border-[#C8F169] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold">
                Add Experience to Day
              </div>
              <div className="flex gap-2">
                <select
                  aria-label="Choose experience"
                  value={selectedExpToAdd}
                  onChange={(e) => setSelectedExpToAdd(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA]"
                >
                  {savedList.length > 0 && (
                    <optgroup label="Saved in Wishlist">
                      {savedList.map((e) => (
                        <option key={`saved-${e.id}`} value={e.id}>
                          ★ {DESTINATION_MAP[e.destinationId]?.name}: {e.title}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="All Experiences">
                    {EXPERIENCES.map((e) => (
                      <option key={e.id} value={e.id}>
                        {DESTINATION_MAP[e.destinationId]?.name}: {e.title}
                      </option>
                    ))}
                  </optgroup>
                </select>

                <select
                  aria-label="Choose day"
                  value={targetDayNum}
                  onChange={(e) => setTargetDayNum(Number(e.target.value))}
                  className="px-2.5 py-2.5 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA]"
                >
                  {itineraryState.days.map((d) => (
                    <option key={d.dayNumber} value={d.dayNumber}>
                      {d.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleAddExp}
                  className="px-4 py-2 rounded-xl bg-[#C8F169] text-[#0B1411] text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>

          {savedList.length > 0 && (
            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-[#93A69C]">Quick-add from Wishlist:</span>
              {savedList.slice(0, 4).map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() =>
                    onChangeItinerary(addExperienceToDay(itineraryState, e.id, targetDayNum))
                  }
                  className="px-2.5 py-1 rounded-full bg-[#0B1411] border border-white/15 hover:border-[#C8F169] text-[11px] text-[#E5DFD3] cursor-pointer"
                >
                  + {e.title}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Known-Price-Only Total Estimator */}
        <aside className="lg:col-span-4 bg-[#121C18] border border-[#C8F169]/35 rounded-3xl p-5 sm:p-6 space-y-3">
          <div className="text-xs uppercase tracking-wider text-[#C8F169] font-semibold">
            Estimated Activity Total (Known Prices Only)
          </div>
          <div className="text-3xl font-bold font-mono text-[#F4F1EA]">
            ₹{totals.knownTotal.toLocaleString('en-IN')}
            <span className="text-xs font-sans font-normal text-[#93A69C]"> / person</span>
          </div>
          <div className="text-xs text-[#93A69C]">
            Calculated from {totals.knownCount} planned experience{totals.knownCount === 1 ? '' : 's'} with known sample estimates
            {totals.unpricedCount > 0 ? ` (${totals.unpricedCount} unpriced)` : ''}.
          </div>
          <div className="p-3 rounded-2xl bg-[#0B1411] border border-white/10 text-[11px] text-[#E5DFD3]/80 flex items-start gap-2">
            <Info className="w-3.5 h-3.5 text-[#C8F169] shrink-0 mt-0.5" />
            <span>
              Inter-city transit times, fuel, flights, and local cab fares are not fabricated here — confirm real transit independently.
            </span>
          </div>
        </aside>
      </div>

      {/* Day-Wise Columns */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs uppercase tracking-wider text-[#93A69C] font-semibold flex items-center gap-1.5">
            <CalendarDays className="w-4 h-4 text-[#C8F169]" />
            <span>Day-by-Day Schedule ({itineraryState.days.length} Days)</span>
          </div>

          <button
            type="button"
            onClick={() => onChangeItinerary(addItineraryDay(itineraryState))}
            className="px-3.5 py-1.5 rounded-full bg-[#142620] border border-[#C8F169]/40 text-[#C8F169] text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Day</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {itineraryState.days.map((day) => (
            <div
              key={day.dayNumber}
              className="bg-[#121C18] border border-white/10 rounded-3xl p-5 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-editorial text-2xl text-[#F4F1EA]">{day.label}</h2>
                  {itineraryState.days.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onChangeItinerary(removeItineraryDay(itineraryState, day.dayNumber))}
                      className="text-xs text-[#93A69C] hover:text-red-400 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Day</span>
                    </button>
                  )}
                </div>

                {day.experienceIds.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-[#0B1411] border border-dashed border-white/15 text-xs text-[#93A69C] text-center">
                    No experiences assigned to {day.label} yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {day.experienceIds.map((expId, idx) => {
                      const exp = EXPERIENCE_MAP[expId];
                      if (!exp) return null;
                      const dest = DESTINATION_MAP[exp.destinationId];
                      return (
                        <div
                          key={exp.id}
                          className="p-3.5 rounded-2xl bg-[#0B1411] border border-white/10 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <button
                                type="button"
                                onClick={() => onOpenExperience(exp.id)}
                                className="text-sm font-semibold text-[#F4F1EA] hover:text-[#C8F169] text-left cursor-pointer"
                              >
                                {exp.title}
                              </button>
                              <div className="text-[11px] text-[#93A69C] flex items-center gap-2 mt-0.5">
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-[#C8F169]" />
                                  {dest?.name}
                                </span>
                                <span>·</span>
                                <span>{exp.durationLabel}</span>
                                <span>·</span>
                                <span className="font-mono text-[#E5DFD3]">
                                  ₹{exp.price.amount.toLocaleString('en-IN')}*
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  onChangeItinerary(
                                    reorderExperienceInDay(itineraryState, day.dayNumber, exp.id, -1)
                                  )
                                }
                                className="p-1 text-[#93A69C] hover:text-[#F4F1EA] disabled:opacity-30 cursor-pointer"
                                aria-label="Move up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === day.experienceIds.length - 1}
                                onClick={() =>
                                  onChangeItinerary(
                                    reorderExperienceInDay(itineraryState, day.dayNumber, exp.id, 1)
                                  )
                                }
                                className="p-1 text-[#93A69C] hover:text-[#F4F1EA] disabled:opacity-30 cursor-pointer"
                                aria-label="Move down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeItinerary(
                                    removeExperienceFromDay(itineraryState, day.dayNumber, exp.id)
                                  )
                                }
                                className="p-1 text-[#93A69C] hover:text-red-400 cursor-pointer"
                                aria-label="Remove from day"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {itineraryState.days.length > 1 && (
                            <div className="flex items-center gap-2 text-[11px] text-[#93A69C]">
                              <span>Move to:</span>
                              <select
                                aria-label={`Move ${exp.title} to another day`}
                                value={day.dayNumber}
                                onChange={(e) =>
                                  onChangeItinerary(
                                    moveExperienceBetweenDays(
                                      itineraryState,
                                      day.dayNumber,
                                      Number(e.target.value),
                                      exp.id
                                    )
                                  )
                                }
                                className="px-2 py-0.5 rounded bg-[#121C18] border border-white/10 text-[#E5DFD3]"
                              >
                                {itineraryState.days.map((opt) => (
                                  <option key={opt.dayNumber} value={opt.dayNumber}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Day Notes */}
              <div className="pt-2 border-t border-white/10 space-y-1">
                <label className="text-[11px] text-[#93A69C] block">
                  {day.label} Notes (gear reminders, meetup plans, stay ideas)
                </label>
                <textarea
                  rows={2}
                  value={day.notes}
                  onChange={(e) =>
                    onChangeItinerary(updateDayNotes(itineraryState, day.dayNumber, e.target.value))
                  }
                  placeholder="Add notes for your squad..."
                  className="w-full px-3 py-2 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA] focus:border-[#C8F169] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Map View for Planned Destinations */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider text-[#C8F169] font-semibold">
              Interactive Destination &amp; Meeting-Point Map
            </div>
            <h2 className="font-editorial text-2xl text-[#F4F1EA]">
              Explore Destinations &amp; Markers on Map
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DESTINATIONS.map((d) => {
              const active = d.id === activeMapDestination.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setMapDestinationId(d.id)}
                  className={`px-3 py-1 rounded-full text-xs border transition cursor-pointer ${
                    active
                      ? 'text-[#0B1411] font-semibold'
                      : 'bg-[#121C18] border-white/15 text-[#93A69C] hover:text-[#F4F1EA]'
                  }`}
                  style={active ? { backgroundColor: d.theme.accent, borderColor: d.theme.accent } : undefined}
                >
                  {d.name}
                </button>
              );
            })}
          </div>
        </div>

        <CesiumDestinationMap
          destination={activeMapDestination}
          onSelectExperience={onOpenExperience}
        />
      </section>
    </div>
  );
}
