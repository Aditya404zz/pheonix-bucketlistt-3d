import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { QUIZ_QUESTIONS, generateAdventureProfile } from '../data/rishikeshData';

export default function QuizScreen({
  quizAnswers,
  onUpdateAnswer,
  adventureProfile,
  quizCompleted,
  onCompleteQuiz,
  onContinueToImmersive,
}) {
  const [stepIdx, setStepIdx] = useState(quizCompleted ? QUIZ_QUESTIONS.length : 0);
  const showingResult = stepIdx >= QUIZ_QUESTIONS.length;
  const currentQuestion = QUIZ_QUESTIONS[Math.min(stepIdx, QUIZ_QUESTIONS.length - 1)];

  const progressPct = showingResult
    ? 100
    : Math.round(((stepIdx + 1) / QUIZ_QUESTIONS.length) * 100);

  const handleSelectOption = (value) => {
    const updated = { ...quizAnswers, [currentQuestion.id]: value };
    onUpdateAnswer(currentQuestion.id, value);

    if (stepIdx < QUIZ_QUESTIONS.length - 1) {
      setStepIdx(stepIdx + 1);
    } else {
      const profile = generateAdventureProfile(updated);
      onCompleteQuiz(profile, updated);
      setStepIdx(QUIZ_QUESTIONS.length);
    }
  };

  const handleRetake = () => {
    setStepIdx(0);
  };

  const activeProfile = adventureProfile || generateAdventureProfile(quizAnswers);

  return (
    <div className="screen-enter max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Header + Progress */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs uppercase tracking-[0.2em] text-[#C8F169] font-semibold">
            Personalise Your Rishikesh Trip
          </span>
          <span className="text-xs text-[#93A69C] font-medium">
            {showingResult ? 'Profile Ready' : `Question ${stepIdx + 1} of ${QUIZ_QUESTIONS.length}`}
          </span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-[#142620] overflow-hidden">
          <div
            className="h-full bg-[#C8F169] rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {!showingResult ? (
        /* Question Card */
        <div className="bg-[#121C18] border border-white/10 rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2">
            <div className="text-xs text-[#93A69C] uppercase tracking-widest">
              {currentQuestion.stepTitle}
            </div>
            <h1 className="font-editorial text-2xl sm:text-4xl text-[#F4F1EA]">
              {currentQuestion.question}
            </h1>
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            {currentQuestion.options.map((opt) => {
              const isSelected = quizAnswers[currentQuestion.id] === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectOption(opt.value)}
                  className={`group p-5 rounded-2xl border text-left transition flex items-center justify-between gap-4 cursor-pointer ${
                    isSelected
                      ? 'bg-[#172E25] border-[#C8F169] text-[#F4F1EA]'
                      : 'bg-[#0D1613] border-white/10 text-[#F4F1EA] hover:border-[#C8F169]/60 hover:bg-[#13221C]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="text-base sm:text-lg font-semibold flex items-center gap-2">
                      <span>{opt.label}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#C8F169]" />}
                    </div>
                    <p className="text-xs sm:text-sm text-[#93A69C]">{opt.detail}</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[#93A69C] group-hover:text-[#C8F169] group-hover:translate-x-1 transition shrink-0" />
                </button>
              );
            })}
          </div>

          {stepIdx > 0 && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setStepIdx(stepIdx - 1)}
                className="text-xs text-[#93A69C] hover:text-[#F4F1EA] transition cursor-pointer"
              >
                ← Previous question
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Personalized Profile Result */
        <div className="bg-[#121C18] border border-[#C8F169]/35 rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8F169]/15 text-[#C8F169] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{activeProfile.badge}</span>
              </div>
              <h1 className="font-editorial text-3xl sm:text-4xl text-[#F4F1EA]">
                {activeProfile.title}
              </h1>
            </div>

            <button
              type="button"
              onClick={handleRetake}
              className="px-3.5 py-2 rounded-full border border-white/15 text-xs text-[#93A69C] hover:text-[#F4F1EA] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Quiz</span>
            </button>
          </div>

          <p className="text-sm sm:text-base text-[#E5DFD3]/90 leading-relaxed max-w-2xl">
            {activeProfile.summary}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#0D1613] border border-white/10 space-y-1">
              <div className="text-[11px] uppercase tracking-wider text-[#93A69C]">Matched Experience</div>
              <div className="text-sm font-semibold text-[#F4F1EA]">{activeProfile.recommendedActivity}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[#0D1613] border border-white/10 space-y-1">
              <div className="text-[11px] uppercase tracking-wider text-[#93A69C]">Recommended Stretch</div>
              <div className="text-sm font-semibold text-[#C8F169]">{activeProfile.recommendedStretch}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[#0D1613] border border-white/10 space-y-1">
              <div className="text-[11px] uppercase tracking-wider text-[#93A69C]">Group Dynamic</div>
              <div className="text-sm font-semibold text-[#F4F1EA]">{activeProfile.companionMode}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
            <div className="text-xs text-[#93A69C]">
              Profile saved for your squad card. Ready to step inside the valley?
            </div>
            <button
              type="button"
              onClick={onContinueToImmersive}
              className="px-6 py-3 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] font-semibold text-sm flex items-center gap-2 transition cursor-pointer"
            >
              <span>Step Into 360° Rishikesh</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
