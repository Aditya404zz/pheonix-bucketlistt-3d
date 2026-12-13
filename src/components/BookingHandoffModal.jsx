import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  ExternalLink,
  HelpCircle,
  ShieldAlert,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { DESTINATION_MAP } from '../data/destinationsData';
import { checkTravelerEligibility } from '../modules/experiences';
import { computeReviewIntelligence, getReviewsForExperience } from '../modules/reviews';

export default function BookingHandoffModal({
  experience,
  initialTravelerAge = 22,
  initialHasGuardian = false,
  squadMemberCount = 1,
  onClose,
}) {
  const [travelerCount, setTravelerCount] = useState(Math.max(1, squadMemberCount));
  const [ageInput, setAgeInput] = useState(String(initialTravelerAge));
  const [guardianChecked, setGuardianChecked] = useState(initialHasGuardian);

  const destination = DESTINATION_MAP[experience.destinationId];
  const eligibility = useMemo(
    () => checkTravelerEligibility(experience, ageInput, guardianChecked),
    [experience, ageInput, guardianChecked]
  );

  const reviewIntel = useMemo(
    () => computeReviewIntelligence(getReviewsForExperience(experience.id)),
    [experience.id]
  );

  const totalSampleEstimate = (experience.price?.amount || 0) * travelerCount;
  const hasHandoffUrl = Boolean(experience.bookingProvider?.handoffUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Trust and Booking Provider Handoff"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="max-w-2xl w-full rounded-3xl bg-[#121C18] border border-[#C8F169]/40 p-6 sm:p-8 space-y-6 shadow-2xl my-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#C8F169] font-semibold">
              Trust &amp; Authorized Booking Provider Handoff
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#F4F1EA]">
              {experience.title}
            </h2>
            <p className="text-xs text-[#93A69C]">
              {destination?.name}, {destination?.state} · {experience.durationLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking handoff modal"
            className="p-2 rounded-full bg-white/5 text-[#93A69C] hover:text-[#F4F1EA] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Transparent Pricing & Group Size */}
        <div className="p-4 rounded-2xl bg-[#0B1411] border border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div className="space-y-1">
            <div className="text-[11px] uppercase tracking-wider text-[#93A69C]">
              Transparent Sample Estimate ({experience.price.currency})
            </div>
            <div className="text-2xl font-bold font-mono text-[#F4F1EA]">
              ₹{totalSampleEstimate.toLocaleString('en-IN')}
              <span className="text-xs font-sans font-normal text-[#93A69C]">
                {' '}total ({travelerCount} × ₹{experience.price.amount.toLocaleString('en-IN')})
              </span>
            </div>
            <div className="text-[11px] text-amber-300">
              {experience.price.status === 'sample_estimate'
                ? 'Sample prototype estimate — confirm final live tariff with provider.'
                : 'Verified provider tariff'}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="handoffTravelers" className="text-[11px] text-[#93A69C] block">
              Travelers in Group
            </label>
            <input
              id="handoffTravelers"
              type="number"
              min="1"
              max="20"
              value={travelerCount}
              onChange={(e) => setTravelerCount(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-3 py-2 rounded-xl bg-[#121C18] border border-white/15 text-sm text-[#F4F1EA]"
            />
          </div>
        </div>

        {/* Inclusions / Exclusions & Policy Trust Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-[#0B1411] border border-white/10 space-y-2">
            <div className="font-semibold text-[#C8F169] flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              <span>Included</span>
            </div>
            <ul className="space-y-1 text-[#E5DFD3]/85">
              {experience.included.slice(0, 3).map((i) => (
                <li key={i}>• {i}</li>
              ))}
            </ul>
            <div className="font-semibold text-[#F3C969] flex items-center gap-1.5 pt-2">
              <XCircle className="w-3.5 h-3.5" />
              <span>Not Included</span>
            </div>
            <ul className="space-y-1 text-[#93A69C]">
              {experience.notIncluded.slice(0, 2).map((i) => (
                <li key={i}>• {i}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-[#0B1411] border border-white/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#F4F1EA] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#C8F169]" />
                <span>Provider &amp; Verification</span>
              </span>
            </div>
            <div className="text-[#E5DFD3]/90">
              <strong>Provider Attribution:</strong> {experience.bookingProvider.name}
            </div>
            <div className="text-[#E5DFD3]/90">
              <strong>Operator:</strong> {experience.operatorInfo.name}{' '}
              <span className="text-amber-300">
                ({experience.operatorInfo.verified ? 'Verified' : 'Unverified'})
              </span>
            </div>
            <div className="text-[#E5DFD3]/90">
              <strong>Cancellation:</strong> {experience.cancellationPolicy.summary}
            </div>
            <div className="text-[#93A69C]">
              <strong>Verified Review Sources:</strong> {reviewIntel.verifiedCount} connected ·{' '}
              <strong>Last Verified:</strong> {experience.bookingProvider.lastVerified || 'Not yet verified via live API'}
            </div>
          </div>
        </div>

        {/* Age & Safety Gate Inside Modal */}
        <div className="p-4 rounded-2xl bg-[#0B1411] border border-white/15 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#C8F169] flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Participant Age &amp; Safety Verification (Min Age {experience.ageRequirement.minAge}+)</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="text-xs text-[#93A69C] flex items-center gap-2">
              <span>Participant Age:</span>
              <input
                type="number"
                min="1"
                max="100"
                value={ageInput}
                onChange={(e) => setAgeInput(e.target.value)}
                className="w-20 px-2.5 py-1.5 rounded-lg bg-[#121C18] border border-white/15 text-xs text-[#F4F1EA]"
              />
            </label>

            {Number(ageInput) > 0 && Number(ageInput) < 18 && (
              <label className="flex items-center gap-2 text-xs text-[#E5DFD3] cursor-pointer">
                <input
                  type="checkbox"
                  checked={guardianChecked}
                  onChange={(e) => setGuardianChecked(e.target.checked)}
                  className="accent-[#C8F169]"
                />
                <span>Adult / Guardian (18+) supervising</span>
              </label>
            )}
          </div>

          <div
            className={`p-3 rounded-xl text-xs ${
              eligibility.eligible
                ? 'bg-[#172E25] border border-[#C8F169]/40 text-[#C8F169]'
                : 'bg-red-950/60 border border-red-400/40 text-red-200'
            }`}
          >
            <div className="font-semibold flex items-center gap-1.5">
              {eligibility.eligible ? (
                <ShieldCheck className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{eligibility.reason}</span>
            </div>
            {eligibility.guardianGuidance && (
              <div className="mt-1 opacity-90">{eligibility.guardianGuidance}</div>
            )}
          </div>
        </div>

        {/* Support & No-Fake-Payment Disclosure */}
        <div className="flex items-start gap-2 text-[11px] text-[#93A69C]">
          <HelpCircle className="w-4 h-4 text-[#C8F169] shrink-0 mt-0.5" />
          <span>
            Bucketlistt Play Before You Go does not process payments or collect card/UPI credentials. Support &amp; booking fulfillment are handled by the authorized external provider once live integration is verified.
          </span>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-full border border-white/15 text-xs text-[#E5DFD3] hover:bg-white/5 cursor-pointer"
          >
            Return to Experience
          </button>

          {!eligibility.eligible ? (
            <button
              type="button"
              disabled
              className="px-6 py-2.5 rounded-full bg-white/10 text-[#93A69C] text-xs font-semibold cursor-not-allowed"
            >
              Booking Handoff Disabled (Ineligible)
            </button>
          ) : hasHandoffUrl ? (
            <a
              href={experience.bookingProvider.handoffUrl}
              target="_blank"
              rel="noreferrer"
              className="px-6 py-2.5 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] text-xs font-bold flex items-center gap-1.5"
            >
              <span>Continue to {experience.bookingProvider.name}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="px-6 py-2.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-semibold cursor-not-allowed"
            >
              Authorized Provider Link Pending Verification
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
