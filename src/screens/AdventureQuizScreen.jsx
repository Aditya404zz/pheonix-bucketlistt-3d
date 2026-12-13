import React, { useMemo, useState } from 'react';
import { ArrowRight, Play, RotateCcw, Sparkles } from 'lucide-react';
import {
  ADVENTURE_QUIZ_QUESTIONS,
  computeQuizRecommendation,
} from '../data/adventuresConfig';
import { getDestinationArtworkUrl } from '../utils/mediaGenerators';

export default function AdventureQuizScreen({
  onPlayAdventure,
  onBackToSelection,
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState([]);

  const isComplete = stepIdx >= ADVENTURE_QUIZ_QUESTIONS.length;
  const currentQ = ADVENTURE_QUIZ_QUESTIONS[Math.min(stepIdx, ADVENTURE_QUIZ_QUESTIONS.length - 1)];

  const result = useMemo(() => {
    if (!isComplete) return null;
    return computeQuizRecommendation(answers);
  }, [isComplete, answers]);

  const resultArtwork = useMemo(() => {
    if (!result?.recommended) return '';
    return getDestinationArtworkUrl(result.recommended.theme.artTheme);
  }, [result]);

  const handleChooseOption = (optIdx) => {
    const next = [...answers];
    next[stepIdx] = optIdx;
    setAnswers(next);
    setStepIdx(stepIdx + 1);
  };

  const handleRetake = () => {
    setAnswers([]);
    setStepIdx(0);
  };

  const progressPct = isComplete
    ? 100
    : Math.round(((stepIdx + 1) / ADVENTURE_QUIZ_QUESTIONS.length) * 100);

  return (
    <div className="screen-enter max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Header & Progress */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.06] border border-white/15 font-mono text-[11px] uppercase tracking-[0.18em] text-[#00E5FF] font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#D2FF3A]" />
            <span>Which adventure is perfect for you?</span>
          </div>
          <span className="font-mono text-xs text-[#A1A1AA] font-medium">
            {isComplete ? 'Match Ready!' : `Question ${stepIdx + 1} of ${ADVENTURE_QUIZ_QUESTIONS.length}`}
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#D2FF3A] via-[#00E5FF] to-[#FF5E2B] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {!isComplete ? (
        <div className="rounded-[28px] bg-[#0B0C10]/95 backdrop-blur-2xl border border-white/[0.1] p-6 sm:p-10 space-y-7 shadow-2xl">
          <div className="space-y-2">
            <div className="font-mono text-xs uppercase tracking-widest text-[#D2FF3A] font-bold">
              {currentQ.title}
            </div>
            <h1 className="font-editorial text-2xl sm:text-4xl font-bold text-[#FAFAFA]">
              {currentQ.question}
            </h1>
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            {currentQ.options.map((opt, idx) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleChooseOption(idx)}
                className="group p-5 rounded-2xl bg-[#12141C] border border-white/[0.08] hover:border-[#D2FF3A] hover:bg-white/[0.06] text-left transition flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-1">
                  <div className="text-sm sm:text-base font-bold text-[#FAFAFA] group-hover:text-white">
                    {opt.label}
                  </div>
                  <p className="text-xs sm:text-sm text-[#A1A1AA]">{opt.detail}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-[#A1A1AA] group-hover:text-[#D2FF3A] group-hover:translate-x-1 transition shrink-0" />
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            {stepIdx > 0 ? (
              <button
                type="button"
                onClick={() => setStepIdx(stepIdx - 1)}
                className="text-xs text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
              >
                ← Previous question
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={onBackToSelection}
              className="text-xs text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
            >
              Browse all adventures
            </button>
          </div>
        </div>
      ) : (
        /* Personalized Recommendation Card */
        <div className="rounded-[28px] overflow-hidden bg-[#0B0C10]/95 border border-white/[0.12] shadow-2xl">
          <div className="relative h-56 sm:h-64 overflow-hidden">
            <img
              src={result.recommended.photoUrl || resultArtwork}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = resultArtwork;
              }}
              alt={result.recommended.title}
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to top, #0B0C10 8%, rgba(11,12,16,0.45) 58%, transparent 100%)`,
              }}
            />
            <div className="absolute top-4 left-5 right-5 flex items-center justify-between">
              <span
                className="px-3.5 py-1 rounded-full text-xs font-bold text-[#060C0E]"
                style={{ backgroundColor: result.recommended.theme.accent }}
              >
                Your #1 Match
              </span>
              <button
                type="button"
                onClick={handleRetake}
                className="px-3.5 py-1.5 rounded-full bg-[#060C0E]/80 border border-white/20 text-xs text-[#E5DFD3] hover:text-white flex items-center gap-1.5 cursor-pointer backdrop-blur-md"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Quiz</span>
              </button>
            </div>
            <div className="absolute bottom-4 left-6 right-6">
              <div className="text-xs uppercase tracking-[0.2em] text-[#4ADE80] font-semibold">
                {result.recommended.badge.name} Persona
              </div>
              <h1 className="font-editorial text-3xl sm:text-5xl text-[#F4F1EA] mt-1">
                {result.recommended.title}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <p className="text-sm sm:text-base text-[#E5DFD3]/90 leading-relaxed">
              {result.recommended.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-[#12141C] border border-white/[0.08]">
                <div className="text-[#A1A1AA]">Difficulty</div>
                <div className="font-bold text-[#FAFAFA] mt-1">{result.recommended.difficulty}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#12141C] border border-white/[0.08]">
                <div className="text-[#A1A1AA]">Real-World Location</div>
                <div className="font-bold text-[#00E5FF] mt-1">{result.recommended.realBooking.location}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#12141C] border border-white/[0.08]">
                <div className="text-[#A1A1AA]">Runner-Up Match</div>
                <div className="font-bold text-[#D2FF3A] mt-1">{result.runnerUp.title}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onPlayAdventure(result.recommended.id)}
                className="flex-1 min-w-[220px] py-4 px-7 rounded-full font-bold text-sm sm:text-base text-[#060C0E] flex items-center justify-center gap-2.5 transition hover:brightness-110 cursor-pointer shadow-xl"
                style={{
                  background: `linear-gradient(135deg, ${result.recommended.theme.accent}, ${result.recommended.theme.secondary})`,
                }}
              >
                <Play className="w-5 h-5 fill-current" />
                <span>PLAY THIS ADVENTURE</span>
              </button>

              <button
                type="button"
                onClick={() => onPlayAdventure(result.runnerUp.id)}
                className="px-5 py-4 rounded-full bg-white/5 border border-white/15 hover:border-white/35 text-xs sm:text-sm font-medium text-[#E5DFD3] cursor-pointer"
              >
                Try {result.runnerUp.shortTitle} Instead
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
