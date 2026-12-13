import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MessageSquarePlus,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import {
  addLocalReview,
  clearLocalReviewsForExperience,
  computeReviewIntelligence,
  filterAndSearchReviews,
  getReviewsForExperience,
} from '../modules/reviews';

export default function ReviewIntelligence({ experienceId, experienceTitle }) {
  const [revision, setRevision] = useState(0);
  const [ratingFilter, setRatingFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Local device review submission state (explicitly unverified prototype entry)
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const reviews = useMemo(() => getReviewsForExperience(experienceId), [experienceId, revision]);
  const intel = useMemo(() => computeReviewIntelligence(reviews), [reviews]);
  const filteredReviews = useMemo(
    () => filterAndSearchReviews(reviews, { ratingFilter, query }),
    [reviews, ratingFilter, query]
  );

  const handleSubmitLocalReview = (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    addLocalReview(experienceId, {
      author: author.trim() || 'Local Traveler',
      rating,
      text: reviewText,
    });
    setAuthor('');
    setRating(5);
    setReviewText('');
    setShowAddForm(false);
    setRevision((r) => r + 1);
  };

  const handleClearLocal = () => {
    clearLocalReviewsForExperience(experienceId);
    setRevision((r) => r + 1);
  };

  return (
    <section className="bg-[#121C18] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs uppercase tracking-[0.2em] text-[#C8F169] font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Review Intelligence</span>
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl text-[#F4F1EA]">
            Traveler Feedback &amp; AI Synthesis
          </h2>
          <p className="text-xs text-[#93A69C]">
            Summaries and metrics are computed strictly from actual available review records — never fabricated.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="px-4 py-2 rounded-full border border-[#C8F169]/40 bg-[#142620] text-[#C8F169] hover:bg-[#C8F169] hover:text-[#0B1411] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>{showAddForm ? 'Close Review Form' : 'Add Local Review Note'}</span>
          </button>

          {reviews.some((r) => !r.verifiedSource) && (
            <button
              type="button"
              onClick={handleClearLocal}
              title="Clear local test reviews for this experience"
              className="p-2 rounded-full border border-white/15 text-[#93A69C] hover:text-red-400 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Optional Local Review Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmitLocalReview}
          className="p-5 rounded-2xl bg-[#0B1411] border border-[#C8F169]/30 space-y-4"
        >
          <div className="text-xs text-[#E5DFD3]/85">
            Add a genuine field note or test review for <strong>{experienceTitle}</strong>. Entries are stored in LocalStorage and clearly tagged as <em>Local Device Entry (Not Provider-Verified)</em>.
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Your name (optional)"
              className="px-3.5 py-2.5 rounded-xl bg-[#121C18] border border-white/15 text-xs text-[#F4F1EA] focus:border-[#C8F169] focus:outline-none"
            />
            <select
              aria-label="Rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="px-3.5 py-2.5 rounded-xl bg-[#121C18] border border-white/15 text-xs text-[#F4F1EA]"
            >
              <option value={5}>5 ★ — Exceptional</option>
              <option value={4}>4 ★ — Very Good</option>
              <option value={3}>3 ★ — Mixed / Average</option>
              <option value={2}>2 ★ — Below Expectations</option>
              <option value={1}>1 ★ — Poor</option>
            </select>
          </div>
          <textarea
            rows={3}
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Share what stood out (guide, safety briefing, scenery, steep steps, wait time, weather)..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#121C18] border border-white/15 text-xs text-[#F4F1EA] focus:border-[#C8F169] focus:outline-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#C8F169] text-[#0B1411] text-xs font-semibold cursor-pointer"
            >
              Save Local Review &amp; Recompute Synthesis
            </button>
          </div>
        </form>
      )}

      {/* Honest Empty State when 0 reviews exist */}
      {!intel.hasData ? (
        <div className="rounded-2xl bg-[#0B1411] border border-white/10 p-8 text-center space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#142620] border border-white/10 mx-auto flex items-center justify-center text-[#93A69C]">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h3 className="font-editorial text-xl text-[#F4F1EA]">
            No Verified Review Data Connected Yet
          </h3>
          <p className="text-xs sm:text-sm text-[#93A69C] max-w-lg mx-auto leading-relaxed">
            No live GetYourGuide/Viator review feed is attached to this listing yet, and Bucketlistt refuses to invent fake star ratings, quotes, or review counts. Once verified provider reviews are connected — or when you add a local field note above — Review Intelligence will synthesize highlights and concerns here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Metrics + AI Synthesis Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Overall Rating & Distribution */}
            <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0B1411] border border-white/10 space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-4xl font-bold font-mono text-[#F4F1EA] flex items-center gap-2">
                    <span>{intel.averageRating}</span>
                    <Star className="w-6 h-6 text-[#C8F169]" fill="currentColor" />
                  </div>
                  <div className="text-xs text-[#93A69C] mt-1">
                    Based on {intel.totalCount} {intel.totalCount === 1 ? 'review' : 'reviews'} (
                    {intel.verifiedCount} provider-verified)
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = intel.distribution[star] || 0;
                  const pct = intel.totalCount > 0 ? Math.round((count / intel.totalCount) * 100) : 0;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingFilter(ratingFilter === String(star) ? 'all' : String(star))}
                      className="w-full flex items-center gap-2.5 text-xs cursor-pointer group"
                    >
                      <span className="w-8 text-left text-[#E5DFD3] font-mono">{star}★</span>
                      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-[#C8F169] rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-[#93A69C] font-mono">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AI Summary, Positive Highlights & Common Concerns */}
            <div className="lg:col-span-7 p-5 rounded-2xl bg-[#0B1411] border border-white/10 space-y-4">
              <div className="text-xs uppercase tracking-wider text-[#C8F169] font-semibold">
                Synthesized Summary (From Actual Review Content)
              </div>
              <p className="text-xs sm:text-sm text-[#E5DFD3]/90 leading-relaxed">
                {intel.summaryStatement}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#C8F169] flex items-center gap-1.5">
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>Positive Highlights</span>
                  </div>
                  {intel.positiveHighlights.length > 0 ? (
                    <ul className="space-y-1.5">
                      {intel.positiveHighlights.map((h) => (
                        <li key={h.key} className="text-xs text-[#E5DFD3]/85 flex items-center justify-between gap-2">
                          <span>{h.label}</span>
                          <span className="text-[11px] font-mono text-[#93A69C]">{h.mentions}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#93A69C]">No recurring positive topics detected in current text.</p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#F3C969] flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Common Concerns</span>
                  </div>
                  {intel.commonConcerns.length > 0 ? (
                    <ul className="space-y-1.5">
                      {intel.commonConcerns.map((c) => (
                        <li key={c.key} className="text-xs text-[#E5DFD3]/85 flex items-center justify-between gap-2">
                          <span>{c.label}</span>
                          <span className="text-[11px] font-mono text-[#93A69C]">{c.mentions}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#93A69C]">No recurring concerns detected in current text.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Keyword Search + Rating Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#93A69C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search reviews by keyword (e.g. guide, safety, steep, sunset)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA] focus:border-[#C8F169] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter reviews by rating"
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-[#0B1411] border border-white/15 text-xs text-[#F4F1EA]"
            >
              <option value="all">All Ratings ({reviews.length})</option>
              {[5, 4, 3, 2, 1].map((s) => (
                <option key={s} value={String(s)}>
                  {s} Stars ({intel.distribution[s] || 0})
                </option>
              ))}
            </select>
          </div>

          {/* Recent Reviews List */}
          <div className="space-y-3">
            {filteredReviews.length === 0 ? (
              <div className="p-5 rounded-2xl bg-[#0B1411] border border-white/10 text-xs text-[#93A69C] text-center">
                No reviews match your current keyword or rating filter.
              </div>
            ) : (
              filteredReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-[#0B1411] border border-white/10 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#F4F1EA]">{rev.author}</span>
                      <span className="inline-flex items-center gap-0.5 text-xs font-mono text-[#C8F169]">
                        {rev.rating}★
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {rev.verifiedSource ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C8F169]/15 text-[#C8F169] text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified Booking Source
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-white/5 text-[#93A69C] text-[10px]">
                          {rev.sourceLabel || 'Unverified Prototype Entry'}
                        </span>
                      )}
                      <span className="text-[11px] text-[#93A69C]">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#E5DFD3]/90 leading-relaxed">{rev.text}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
