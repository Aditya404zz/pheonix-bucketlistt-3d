import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Calendar,
  Clock,
  Compass,
  ExternalLink,
  Filter,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { DESTINATIONS } from '../data/destinationsData';
import {
  DURATION_FILTERS,
  SORT_OPTIONS,
  getAllCategories,
  getAllInterests,
  searchAndFilterExperiences,
} from '../modules/searchFilters';
import { getThemeArtworkUrl } from '../modules/media';

export default function SmartDiscoverScreen({
  initialDestinationId = 'all',
  savedExperienceIds = [],
  onToggleSaveExperience,
  onOpenExperience,
  onOpenDestination,
}) {
  const [query, setQuery] = useState('');
  const [destinationId, setDestinationId] = useState(initialDestinationId);
  const [category, setCategory] = useState('all');
  const [interest, setInterest] = useState('all');
  const [duration, setDuration] = useState('all');
  const [maxPrice, setMaxPrice] = useState(4000);
  const [minRating, setMinRating] = useState(0);
  const [accessibility, setAccessibility] = useState('all');
  const [selectedDate, setSelectedDate] = useState('');
  const [sortBy, setSortBy] = useState('recommended');
  const [isLoading, setIsLoading] = useState(false);

  const categories = useMemo(() => getAllCategories(), []);
  const interests = useMemo(() => getAllInterests(), []);

  useEffect(() => {
    setDestinationId(initialDestinationId);
  }, [initialDestinationId]);

  // Brief realistic transition state when filters change so loading states are testable and clean
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 160);
    return () => clearTimeout(timer);
  }, [query, destinationId, category, interest, duration, maxPrice, minRating, accessibility, selectedDate, sortBy]);

  const results = useMemo(
    () =>
      searchAndFilterExperiences({
        query,
        destinationId,
        category,
        interest,
        duration,
        maxPrice,
        minRating,
        accessibility,
        requireVerifiedAvailability: Boolean(selectedDate),
        selectedDate,
        sortBy,
      }),
    [query, destinationId, category, interest, duration, maxPrice, minRating, accessibility, selectedDate, sortBy]
  );

  const resetAllFilters = () => {
    setQuery('');
    setDestinationId('all');
    setCategory('all');
    setInterest('all');
    setDuration('all');
    setMaxPrice(4000);
    setMinRating(0);
    setAccessibility('all');
    setSelectedDate('');
    setSortBy('recommended');
  };

  return (
    <div className="screen-enter max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header + Search Bar */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs uppercase tracking-[0.2em] text-[#C8F169] font-semibold">
              Bucketlistt × Play Before You Go · Live Discovery
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#F4F1EA]">
              Discover Destinations &amp; Real Experiences
            </h1>
            <p className="text-xs sm:text-sm text-[#93A69C] max-w-2xl">
              Explore curated experiences across Rishikesh, Manali, Coorg, Hampi, Goa, Meghalaya, Udaipur, and Munnar — then book verified slots directly on Bucketlistt.com.
            </p>
          </div>
          <a
            href="https://www.bucketlistt.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#F59E0B] text-white text-xs sm:text-sm font-bold flex items-center gap-2 hover:brightness-110 transition shadow-lg"
          >
            <span>Visit Bucketlistt.com</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Search + Sort Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-8 relative">
            <Search className="w-4 h-4 text-[#93A69C] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by destination, experience, category, interest, or location (e.g. Rishikesh, kayaking, heritage, Solang)..."
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#121C18] border border-white/15 focus:border-[#C8F169] focus:outline-none text-sm text-[#F4F1EA] placeholder:text-[#93A69C]/70"
            />
          </div>

          <div className="lg:col-span-4 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#C8F169] shrink-0 hidden sm:block" />
            <select
              aria-label="Sort experiences"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl bg-[#121C18] border border-white/15 focus:border-[#C8F169] focus:outline-none text-sm text-[#F4F1EA]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Destination Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDestinationId('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
              destinationId === 'all'
                ? 'bg-[#C8F169] text-[#0B1411] border-[#C8F169] font-semibold'
                : 'bg-[#121C18] border-white/15 text-[#93A69C] hover:text-[#F4F1EA]'
            }`}
          >
            All 8 Destinations
          </button>
          {DESTINATIONS.map((d) => {
            const active = destinationId === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setDestinationId(d.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  active
                    ? 'text-[#0B1411] font-semibold'
                    : 'bg-[#121C18] border-white/15 text-[#E5DFD3]/85 hover:border-white/35'
                }`}
                style={active ? { backgroundColor: d.theme.accent, borderColor: d.theme.accent } : undefined}
              >
                {d.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters Sidebar + Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Filters Panel */}
        <aside className="lg:col-span-3 bg-[#121C18] border border-white/10 rounded-3xl p-5 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#C8F169] flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5" />
              <span>Filters</span>
            </span>
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs text-[#93A69C] hover:text-[#F4F1EA] flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold block">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA]"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Interest */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold block">
              Interest
            </label>
            <select
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA]"
            >
              <option value="all">All Interests</option>
              {interests.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </div>

          {/* Duration */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold block">
              Duration
            </label>
            <div className="space-y-1.5">
              {DURATION_FILTERS.map((df) => (
                <button
                  key={df.id}
                  type="button"
                  onClick={() => setDuration(df.id)}
                  className={`w-full px-3 py-2 rounded-xl border text-left text-xs transition cursor-pointer ${
                    duration === df.id
                      ? 'bg-[#172E25] border-[#C8F169] text-[#F4F1EA]'
                      : 'bg-[#0B1411] border-white/10 text-[#93A69C] hover:text-[#F4F1EA]'
                  }`}
                >
                  {df.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sample Price Range */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold">
                Max Sample Estimate
              </span>
              <span className="font-mono text-[#C8F169]">₹{maxPrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="800"
              max="4000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#C8F169] cursor-pointer"
            />
          </div>

          {/* Rating (Honest: filters real/local reviews only) */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold block">
              Minimum Rating (Actual Reviews)
            </label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA]"
            >
              <option value={0}>Any / Include Unrated Listings</option>
              <option value={4}>4.0+ ★ (Only with real/local reviews)</option>
              <option value={4.5}>4.5+ ★ (Only with real/local reviews)</option>
            </select>
            <p className="text-[11px] text-[#93A69C] leading-snug">
              We never fabricate ratings. Experiences without connected reviews stay unrated unless local reviews are added.
            </p>
          </div>

          {/* Accessibility */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold block">
              Accessibility &amp; Pace
            </label>
            <select
              value={accessibility}
              onChange={(e) => setAccessibility(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA]"
            >
              <option value="all">All Accessibility Levels</option>
              <option value="wheelchair">Wheelchair Accessible Only</option>
              <option value="easy_fitness">Easy Fitness Level</option>
            </select>
          </div>

          {/* Date Availability (Honest: only matches verified live availability) */}
          <div className="space-y-1.5 pt-2 border-t border-white/10">
            <label className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#C8F169]" />
              <span>Verified Date Availability</span>
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA]"
            />
            <p className="text-[11px] text-[#93A69C] leading-snug">
              Only shows results when reliable live availability data exists for that date.
            </p>
          </div>
        </aside>

        {/* Results Area */}
        <section className="lg:col-span-9 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#93A69C]">
            <span>
              Showing <strong className="text-[#F4F1EA]">{results.length}</strong> experience
              {results.length === 1 ? '' : 's'}
            </span>
            {destinationId !== 'all' && (
              <button
                type="button"
                onClick={() => onOpenDestination(destinationId)}
                className="text-[#C8F169] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Open Full {DESTINATIONS.find((d) => d.id === destinationId)?.name} Environment →</span>
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[1, 2, 3, 4].map((skeleton) => (
                <div
                  key={skeleton}
                  className="rounded-3xl bg-[#121C18] border border-white/10 overflow-hidden animate-pulse"
                >
                  <div className="h-44 bg-white/5" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 w-2/3 bg-white/10 rounded" />
                    <div className="h-3 w-full bg-white/5 rounded" />
                    <div className="h-3 w-1/2 bg-white/5 rounded" />
                  </div>
                </div>
              ))}
              <div className="md:col-span-2 flex items-center justify-center gap-2 text-xs text-[#93A69C] py-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#C8F169]" />
                <span>Updating discovery results...</span>
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-3xl bg-[#121C18] border border-white/10 p-8 sm:p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#142620] border border-white/10 mx-auto flex items-center justify-center text-[#C8F169]">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="font-editorial text-2xl text-[#F4F1EA]">
                  {selectedDate
                    ? 'No verified live availability for that date'
                    : minRating > 0
                    ? 'No listings match that verified rating filter yet'
                    : 'No matching experiences found'}
                </h2>
                <p className="text-xs sm:text-sm text-[#93A69C] leading-relaxed">
                  {selectedDate
                    ? 'Live provider availability calendars are not connected in this prototype, so we refuse to show fabricated open slots. Clear the date filter to browse all prototype experiences.'
                    : minRating > 0
                    ? 'Listings start with 0 fabricated reviews. Clear the minimum rating filter or add a local review on an experience page to test review intelligence.'
                    : 'Try broadening your search terms, raising the price slider, or resetting filters.'}
                </p>
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-5 py-2.5 rounded-full bg-[#C8F169] text-[#0B1411] text-xs font-semibold cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {results.map((exp) => {
                const isSaved = savedExperienceIds.includes(exp.id);
                const art = getThemeArtworkUrl(exp.media?.theme || exp.destinationId, 0);
                return (
                  <article
                    key={exp.id}
                    className="rounded-3xl bg-[#121C18] border border-white/10 hover:border-white/25 overflow-hidden flex flex-col justify-between transition group"
                  >
                    <div>
                      <div className="relative h-44 overflow-hidden">
                        <img
                          src={art}
                          alt={exp.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#121C18] via-transparent to-black/25" />

                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          <span className="px-2.5 py-1 rounded-full bg-[#0B1411]/85 border border-white/15 text-[11px] font-medium text-[#C8F169]">
                            {exp.destinationName}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-[#0B1411]/85 border border-white/15 text-[11px] text-[#E5DFD3]">
                            {exp.category}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleSaveExperience(exp.id)}
                          aria-label={isSaved ? `Remove ${exp.title} from wishlist` : `Save ${exp.title} to wishlist`}
                          className={`absolute top-3 right-3 w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition cursor-pointer ${
                            isSaved
                              ? 'bg-[#C8F169] border-[#C8F169] text-[#0B1411]'
                              : 'bg-[#0B1411]/75 border-white/20 text-[#F4F1EA] hover:border-[#C8F169]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="space-y-1">
                          <h2 className="font-editorial text-xl text-[#F4F1EA] leading-snug">
                            {exp.title}
                          </h2>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-[#93A69C]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#C8F169]" />
                              {exp.locationLabel}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-[#C8F169]" />
                              {exp.durationLabel}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-[#E5DFD3]/80 leading-relaxed line-clamp-2">
                          {exp.introduction}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          {exp.reviewSummary.hasData ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#C8F169]/15 text-[#C8F169] font-semibold">
                              <Star className="w-3 h-3" fill="currentColor" />
                              {exp.reviewSummary.averageRating} ({exp.reviewSummary.totalCount})
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-white/5 text-[#93A69C]">
                              No reviews connected yet
                            </span>
                          )}
                          <span className="px-2.5 py-1 rounded-full bg-white/5 text-[#93A69C]">
                            Ages {exp.ageRequirement?.minAge || 0}+ · {exp.accessibility?.fitnessLevel}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-[#93A69C]">
                          Sample Estimate
                        </div>
                        <div className="text-base font-bold font-mono text-[#F4F1EA]">
                          ₹{exp.price?.amount?.toLocaleString('en-IN')}
                          <span className="text-[11px] font-sans font-normal text-[#93A69C]"> / person</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenExperience(exp.id)}
                        className="px-4 py-2 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] text-xs font-semibold transition cursor-pointer"
                      >
                        Explore Details →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
