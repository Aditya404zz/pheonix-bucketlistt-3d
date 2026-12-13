import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Building2,
  CalendarPlus,
  Check,
  Clock,
  Compass,
  ExternalLink,
  Info,
  MapPin,
  Navigation,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import MediaGallery from '../components/MediaGallery';
import ReviewIntelligence from '../components/ReviewIntelligence';
import { DESTINATION_MAP } from '../data/destinationsData';
import { checkTravelerEligibility, getRelatedExperiences } from '../modules/experiences';
import { getOpenStreetMapUrl, getVerifiedDirectionsUrl } from '../modules/maps';
import { getThemeArtworkUrl } from '../modules/media';

export default function ExperienceDetailScreen({
  experience,
  isSaved,
  collections = [],
  onToggleSave,
  onAddToCollection,
  onAddToPlanner,
  onOpenSquadRoom,
  onOpenExperience,
  onOpenDestination,
  onBackToDiscover,
  onLaunchPOV,
  onOpenBookingHandoff,
}) {
  const destination = DESTINATION_MAP[experience.destinationId];
  const related = useMemo(() => getRelatedExperiences(experience, 3), [experience]);

  // Age & Guardian Eligibility Check (PART 4 & PART 10)
  const [travelerAge, setTravelerAge] = useState('22');
  const [hasGuardian, setHasGuardian] = useState(false);
  const [addedPlannerNotice, setAddedPlannerNotice] = useState(false);
  const [selectedCollectionId, setSelectedCollectionId] = useState(collections[0]?.id || '');

  useEffect(() => {
    if (collections.length > 0 && !collections.some((c) => c.id === selectedCollectionId)) {
      setSelectedCollectionId(collections[0].id);
    }
  }, [collections, selectedCollectionId]);

  const eligibility = useMemo(
    () => checkTravelerEligibility(experience, travelerAge, hasGuardian),
    [experience, travelerAge, hasGuardian]
  );

  const areaCoords = experience.meetingPoint?.approximateArea || destination.coordinates;
  const directionsUrl = getVerifiedDirectionsUrl(areaCoords.lat, areaCoords.lng, destination.name);
  const osmUrl = getOpenStreetMapUrl(areaCoords.lat, areaCoords.lng, 12);

  const handleQuickPlannerAdd = () => {
    if (onAddToPlanner) {
      onAddToPlanner(experience.id, 1);
      setAddedPlannerNotice(true);
      setTimeout(() => setAddedPlannerNotice(false), 2000);
    }
  };

  return (
    <div className="screen-enter max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={onBackToDiscover}
            className="px-3.5 py-1.5 rounded-full bg-[#121C18] border border-white/15 text-[#F4F1EA] hover:border-white/35 flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Discovery</span>
          </button>
          <span className="text-[#93A69C]">/</span>
          <button
            type="button"
            onClick={() => onOpenDestination(destination.id)}
            className="text-[#C8F169] hover:underline cursor-pointer"
          >
            {destination.name}, {destination.state}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleSave(experience.id)}
            className={`px-4 py-2 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              isSaved
                ? 'bg-[#C8F169] border-[#C8F169] text-[#0B1411]'
                : 'bg-[#121C18] border-white/15 text-[#F4F1EA] hover:border-[#C8F169]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
            <span>{isSaved ? 'Saved in Wishlist' : 'Save Experience'}</span>
          </button>
        </div>
      </div>

      {/* Title & Key Facts Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className="px-3 py-1 rounded-full font-semibold text-[#0B1411]"
            style={{ backgroundColor: destination.theme.accent }}
          >
            {experience.category}
          </span>
          {(experience.interests || []).map((tag) => (
            <span key={tag} className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[#93A69C]">
              {tag}
            </span>
          ))}
        </div>

        <h1 className="font-editorial text-3xl sm:text-5xl text-[#F4F1EA] leading-tight">
          {experience.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#E5DFD3]/85">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#C8F169]" />
            {experience.locationLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#C8F169]" />
            {experience.durationLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#93A69C]">
            <AlertTriangle className="w-4 h-4 text-[#F3C969]" />
            Ages {experience.ageRequirement?.minAge || 0}+
          </span>
        </div>
      </div>

      {/* 1 & 2. Large Cinematic Media Gallery + 360° / POV Preview */}
      <MediaGallery
        experience={experience}
        destination={destination}
        onLaunchPOV={experience.media?.hasSimulatedPOV ? onLaunchPOV : null}
      />

      {/* Main Content + Booking & Safety Eligibility Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 Cols: Complete Experience Details */}
        <div className="lg:col-span-8 space-y-6">
          {/* 3. Experience Introduction */}
          <section className="bg-[#121C18] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-3">
            <h2 className="font-editorial text-2xl text-[#F4F1EA]">Experience Introduction</h2>
            <p className="text-sm sm:text-base text-[#E5DFD3]/90 leading-relaxed">
              {experience.introduction}
            </p>
          </section>

          {/* 7 & 8. What's Included / What's Not Included */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-[#121C18] border border-white/10 rounded-3xl p-6 space-y-3">
              <h3 className="text-xs uppercase tracking-wider font-semibold text-[#C8F169]">
                What’s Included
              </h3>
              <ul className="space-y-2.5">
                {experience.included.map((item) => (
                  <li key={item} className="text-xs sm:text-sm text-[#E5DFD3]/90 flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#C8F169] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#121C18] border border-white/10 rounded-3xl p-6 space-y-3">
              <h3 className="text-xs uppercase tracking-wider font-semibold text-[#F3C969]">
                What’s Not Included
              </h3>
              <ul className="space-y-2.5">
                {experience.notIncluded.map((item) => (
                  <li key={item} className="text-xs sm:text-sm text-[#93A69C] flex items-start gap-2">
                    <XCircle className="w-4 h-4 text-[#F3C969] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 9, 10 & 11. Visitor Info, Age/Accessibility & Safety */}
          <section className="bg-[#121C18] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2.5">
                <h3 className="text-xs uppercase tracking-wider font-semibold text-[#C8F169] flex items-center gap-1.5">
                  <Info className="w-4 h-4" />
                  <span>Important Visitor Information</span>
                </h3>
                <ul className="space-y-2">
                  {experience.visitorInfo.map((info) => (
                    <li key={info} className="text-xs sm:text-sm text-[#E5DFD3]/85 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C8F169] shrink-0 mt-2" />
                      <span>{info}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs uppercase tracking-wider font-semibold text-[#C8F169] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Safety Information</span>
                </h3>
                <ul className="space-y-2">
                  {experience.safetyInfo.map((item) => (
                    <li key={item} className="text-xs sm:text-sm text-[#E5DFD3]/85 flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#C8F169] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#0B1411] border border-white/10 space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-[#93A69C]">Age Requirement</div>
                <div className="text-xs sm:text-sm text-[#F4F1EA] font-medium">
                  {experience.ageRequirement.summary}
                </div>
                <div className="text-[11px] text-[#93A69C]">{experience.ageRequirement.guardianGuidance}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#0B1411] border border-white/10 space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-[#93A69C]">Accessibility &amp; Fitness</div>
                <div className="text-xs sm:text-sm text-[#F4F1EA] font-medium">
                  {experience.accessibility.wheelchairAccessible ? 'Wheelchair Accessible' : 'Not Wheelchair Accessible'} · Fitness: {experience.accessibility.fitnessLevel}
                </div>
                <div className="text-[11px] text-[#93A69C]">{experience.accessibility.summary}</div>
              </div>
            </div>
          </section>

          {/* 12 & 13. Operator Identity & Cancellation Policy (Transparent Verification Status) */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-[#121C18] border border-white/10 rounded-3xl p-6 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs uppercase tracking-wider font-semibold text-[#C8F169] flex items-center gap-1.5">
                  <Building2 className="w-4 h-4" />
                  <span>Operator Information</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-semibold">
                  {experience.operatorInfo.verified ? 'Verified Operator' : 'Unverified in Prototype'}
                </span>
              </div>
              <div className="text-sm font-semibold text-[#F4F1EA]">{experience.operatorInfo.name}</div>
              <p className="text-xs text-[#93A69C]">{experience.operatorInfo.note}</p>
            </div>

            <div className="bg-[#121C18] border border-white/10 rounded-3xl p-6 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs uppercase tracking-wider font-semibold text-[#C8F169]">
                  Cancellation Policy
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-semibold">
                  {experience.cancellationPolicy.verified ? 'Verified Policy' : 'Unverified Policy'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#E5DFD3]/85 leading-relaxed">
                {experience.cancellationPolicy.summary}
              </p>
              <div className="flex flex-wrap gap-2 text-[11px] text-[#93A69C]">
                <span>Free Cancellation: {experience.cancellationPolicy.freeCancellation ? 'Yes (Verified)' : 'Not Verified'}</span>
                <span>·</span>
                <span>Instant Confirmation: {experience.cancellationPolicy.instantConfirmation ? 'Yes' : 'Not Verified'}</span>
              </div>
            </div>
          </section>

          {/* 15 & 16. Meeting-Point Information & Map Location */}
          <section className="bg-[#121C18] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-editorial text-2xl text-[#F4F1EA]">Meeting Point &amp; Area Map</h2>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 text-[11px] font-medium">
                {experience.meetingPoint.coordsVerified
                  ? 'Exact Pin Verified'
                  : 'Exact Pin Unverified (Approximate Area Only)'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-2">
                <div className="text-sm font-semibold text-[#F4F1EA]">
                  {experience.meetingPoint.label}
                </div>
                <p className="text-xs text-[#93A69C] leading-relaxed">
                  {experience.meetingPoint.note}
                </p>
                <div className="text-xs font-mono text-[#E5DFD3]/80">
                  Reference Area: {areaCoords.lat.toFixed(4)}° N, {areaCoords.lng.toFixed(4)}° E
                </div>
                {!experience.meetingPoint.photoSupplied && (
                  <div className="text-[11px] text-[#93A69C] italic">
                    Meeting-point photo not supplied by operator yet.
                  </div>
                )}
                <div className="flex flex-wrap gap-2 pt-2">
                  {directionsUrl && (
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-full bg-[#142620] border border-[#C8F169]/40 text-[#C8F169] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#C8F169] hover:text-[#0B1411] transition"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Area Directions (Google Maps)</span>
                    </a>
                  )}
                  {osmUrl && (
                    <a
                      href={osmUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-full bg-[#0B1411] border border-white/15 text-[#E5DFD3] text-xs flex items-center gap-1.5 hover:border-white/35 transition"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>OpenStreetMap</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-[#0B1411] border border-white/10 p-4 space-y-2">
                <div className="text-[11px] uppercase tracking-wider text-[#93A69C]">
                  Destination Terrain Reference
                </div>
                <div className="text-xs text-[#E5DFD3]">
                  {destination.name} ({destination.coordinates.label}) · {destination.elevation}
                </div>
                <button
                  type="button"
                  onClick={() => onOpenDestination(destination.id)}
                  className="text-xs text-[#C8F169] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Explore {destination.name} POIs &amp; 360° Terrain →</span>
                </button>
              </div>
            </div>
          </section>

          {/* 14. Reviews and Ratings (Review Intelligence) */}
          <ReviewIntelligence
            experienceId={experience.id}
            experienceTitle={experience.title}
          />
        </div>

        {/* Right 4 Cols: Pricing, Availability, Age Gate & Trust Handoff */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="bg-[#121C18] border border-[#C8F169]/35 rounded-3xl p-6 space-y-5">
            {/* 6. Price & Currency */}
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold">
                  Sample Estimate ({experience.price.currency})
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-semibold">
                  Unverified Tariff
                </span>
              </div>
              <div className="text-3xl font-bold font-mono text-[#F4F1EA]">
                ₹{experience.price.amount.toLocaleString('en-IN')}
                <span className="text-xs font-sans font-normal text-[#93A69C]"> / {experience.price.per}</span>
              </div>
              <p className="text-[11px] text-[#93A69C]">{experience.price.note}</p>
            </div>

            {/* Availability Honesty */}
            <div className="p-3.5 rounded-2xl bg-[#0B1411] border border-white/10 text-xs space-y-1">
              <div className="font-semibold text-[#E5DFD3]">Live Date Availability</div>
              <div className="text-[#93A69C]">
                {experience.availability.verified
                  ? 'Verified live dates available.'
                  : experience.availability.note}
              </div>
            </div>

            {/* Age & Safety Eligibility Check */}
            <div className="p-4 rounded-2xl bg-[#0B1411] border border-white/15 space-y-3">
              <div className="text-xs font-semibold text-[#C8F169] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                <span>Traveler Age &amp; Safety Check</span>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] text-[#93A69C] block">
                  Participant Age (Required minimum: {experience.ageRequirement.minAge}+)
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={travelerAge}
                  onChange={(e) => setTravelerAge(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#121C18] border border-white/15 text-sm text-[#F4F1EA] focus:border-[#C8F169] focus:outline-none"
                />
              </div>

              {Number(travelerAge) > 0 && Number(travelerAge) < 18 && (
                <label className="flex items-start gap-2 text-xs text-[#E5DFD3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasGuardian}
                    onChange={(e) => setHasGuardian(e.target.checked)}
                    className="mt-0.5 accent-[#C8F169]"
                  />
                  <span>Adult / parent guardian (18+) is accompanying &amp; supervising</span>
                </label>
              )}

              <div
                className={`p-3 rounded-xl text-xs leading-relaxed ${
                  eligibility.eligible
                    ? 'bg-[#172E25] border border-[#C8F169]/40 text-[#C8F169]'
                    : 'bg-red-950/50 border border-red-400/40 text-red-200'
                }`}
              >
                <div className="font-semibold">{eligibility.reason}</div>
                {eligibility.guardianGuidance && (
                  <div className="mt-1 opacity-90">{eligibility.guardianGuidance}</div>
                )}
              </div>
            </div>

            {/* Booking Handoff CTA (Strictly Disabled When Ineligible) */}
            <button
              type="button"
              disabled={!eligibility.eligible}
              onClick={() => onOpenBookingHandoff(experience, { travelerAge: Number(travelerAge), hasGuardian })}
              className="w-full py-3.5 px-5 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] disabled:bg-white/10 disabled:text-[#93A69C] disabled:cursor-not-allowed font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>
                {eligibility.eligible
                  ? 'Continue to Provider Handoff'
                  : 'Booking Disabled (Age / Safety Requirement)'}
              </span>
              <ExternalLink className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-[#93A69C] text-center">
              Provider: {experience.bookingProvider.name}. No payment is collected inside this prototype.
            </p>

            {/* Quick Plan & Squad Actions */}
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <button
                type="button"
                onClick={handleQuickPlannerAdd}
                className="w-full py-2.5 px-4 rounded-full bg-[#0B1411] border border-white/15 hover:border-[#C8F169] text-xs font-medium text-[#F4F1EA] flex items-center justify-center gap-2 cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4 text-[#C8F169]" />
                <span>{addedPlannerNotice ? 'Added to Trip Planner Day 1!' : 'Add to Trip Planner'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenSquadRoom}
                className="w-full py-2.5 px-4 rounded-full bg-[#0B1411] border border-white/15 hover:border-[#C8F169] text-xs font-medium text-[#F4F1EA] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4 text-[#C8F169]" />
                <span>Share &amp; Vote in Squad Room</span>
              </button>

              {collections.length > 0 && onAddToCollection && (
                <div className="flex gap-2">
                  <select
                    aria-label="Choose collection"
                    value={selectedCollectionId}
                    onChange={(e) => setSelectedCollectionId(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA]"
                  >
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onAddToCollection(selectedCollectionId, experience.id)}
                    className="px-3 py-2 rounded-xl bg-[#142620] border border-[#C8F169]/40 text-xs font-semibold text-[#C8F169] cursor-pointer"
                  >
                    + Collection
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* 17. Related Experiences */}
      <section className="space-y-4 pt-4 border-t border-white/10">
        <h2 className="font-editorial text-2xl text-[#F4F1EA]">Related Experiences</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {related.map((rel) => {
            const relDest = DESTINATION_MAP[rel.destinationId];
            return (
              <button
                key={rel.id}
                type="button"
                onClick={() => onOpenExperience(rel.id)}
                className="rounded-3xl bg-[#121C18] border border-white/10 hover:border-[#C8F169]/50 overflow-hidden text-left transition cursor-pointer group"
              >
                <div className="relative h-36 overflow-hidden">
                  <img
                    src={getThemeArtworkUrl(rel.media?.theme || rel.destinationId, 1)}
                    alt={rel.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121C18] via-transparent to-transparent" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#0B1411]/85 text-[10px] text-[#C8F169] font-medium">
                    {relDest?.name}
                  </span>
                </div>
                <div className="p-4 space-y-1.5">
                  <h3 className="font-editorial text-lg text-[#F4F1EA] line-clamp-1">{rel.title}</h3>
                  <div className="flex items-center justify-between text-xs text-[#93A69C]">
                    <span>{rel.durationLabel}</span>
                    <span className="font-mono text-[#F4F1EA]">
                      ₹{rel.price.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
