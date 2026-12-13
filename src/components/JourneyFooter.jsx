import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { JOURNEY_STAGES } from '../data/rishikeshData';

export default function JourneyFooter({ currentIndex, onPrev, onNext, nextLabel }) {
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === JOURNEY_STAGES.length - 1;
  const currentStage = JOURNEY_STAGES[currentIndex];
  const nextStage = !isLast ? JOURNEY_STAGES[currentIndex + 1] : null;

  return (
    <footer className="border-t border-white/10 bg-[#0B1411]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          className="px-4 py-2 rounded-full border border-white/15 text-xs sm:text-sm font-medium text-[#F4F1EA] hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="text-center hidden sm:block">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#93A69C]">
            Step {currentStage.step} of {JOURNEY_STAGES.length} · {currentStage.flowLabel}
          </div>
          <div className="text-xs text-[#F4F1EA]/80 mt-0.5">{currentStage.title}</div>
        </div>

        {!isLast ? (
          <button
            type="button"
            onClick={onNext}
            className="px-5 py-2.5 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] text-xs sm:text-sm font-semibold transition flex items-center gap-2 cursor-pointer"
          >
            <span>{nextLabel || `Next: ${nextStage.title}`}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onPrev()}
            className="px-4 py-2 rounded-full border border-white/15 text-xs sm:text-sm font-medium text-[#93A69C] hover:text-[#F4F1EA] transition cursor-pointer"
          >
            Review Safety &amp; Pricing
          </button>
        )}
      </div>
    </footer>
  );
}
