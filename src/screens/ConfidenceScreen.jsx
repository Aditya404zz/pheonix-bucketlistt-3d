import React, { useState } from 'react';
import {
  AlertCircle,
  Backpack,
  Check,
  ChevronDown,
  Copy,
  HeartHandshake,
  IndianRupee,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CONFIDENCE_DATA } from '../data/rishikeshData';

export default function ConfidenceScreen({ onProceedToCelebrate }) {
  const [openMyth, setOpenMyth] = useState(0);
  const [copiedParentNote, setCopiedParentNote] = useState(false);

  const handleCopyParentNote = async () => {
    const text = [
      'Rishikesh Trip Safety & Preparation Summary (Demo):',
      ...CONFIDENCE_DATA.parentSummary.map((line) => `• ${line}`),
      `• Sample Pricing: ₹${CONFIDENCE_DATA.samplePricing.basePerPerson}/person`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard restrictions
    }
    setCopiedParentNote(true);
    setTimeout(() => setCopiedParentNote(false), 2200);
  };

  return (
    <div className="screen-enter max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs uppercase tracking-[0.2em] text-[#C8F169] font-semibold">
            Zero Doubt Before You Book
          </div>
          <h1 className="font-editorial text-2xl sm:text-4xl text-[#F4F1EA]">
            Confidence, Safety &amp; Clarity
          </h1>
          <p className="text-xs text-[#93A69C] inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#142620] border border-white/10">
            <AlertCircle className="w-3.5 h-3.5 text-[#C8F169]" />
            <span>{CONFIDENCE_DATA.sampleNotice}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onProceedToCelebrate}
          className="px-6 py-3 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] text-xs sm:text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Generate Squad Adventure Card</span>
        </button>
      </div>

      {/* Top Grid: Preparation + Safety + Sample Pricing */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Preparation Guide */}
        <section className="bg-[#121C18] border border-white/10 rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C8F169]">
            <Backpack className="w-4 h-4" />
            <span>Activity Preparation Guide</span>
          </div>
          <div className="space-y-3">
            {CONFIDENCE_DATA.preparationGuide.map((prep) => (
              <div key={prep.item} className="p-3.5 rounded-2xl bg-[#0D1613] border border-white/10 space-y-1">
                <div className="text-sm font-semibold text-[#F4F1EA]">{prep.item}</div>
                <p className="text-xs text-[#93A69C] leading-relaxed">{prep.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Safety Information */}
        <section className="bg-[#121C18] border border-white/10 rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C8F169]">
            <ShieldCheck className="w-4 h-4" />
            <span>Safety Protocols</span>
          </div>
          <ul className="space-y-3">
            {CONFIDENCE_DATA.safetyStandards.map((std) => (
              <li
                key={std}
                className="p-3.5 rounded-2xl bg-[#0D1613] border border-white/10 text-xs sm:text-sm text-[#E5DFD3]/90 flex items-start gap-2.5"
              >
                <ShieldCheck className="w-4 h-4 text-[#C8F169] shrink-0 mt-0.5" />
                <span>{std}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Sample Price & Cancellation */}
        <section className="bg-[#121C18] border border-[#C8F169]/30 rounded-3xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C8F169] flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4" />
                <span>Sample Pricing &amp; Cancellation</span>
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-white/5 text-[#93A69C]">Sample Data</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#0D1613] border border-white/10 space-y-1">
              <div className="text-3xl font-bold font-mono text-[#F4F1EA]">
                ₹{CONFIDENCE_DATA.samplePricing.basePerPerson.toLocaleString('en-IN')}
                <span className="text-xs font-sans font-normal text-[#93A69C]"> / person (sample)</span>
              </div>
              <div className="text-xs text-[#C8F169]">
                10% simulated squad hold: ₹{CONFIDENCE_DATA.samplePricing.depositPerPerson}/person
              </div>
            </div>

            <ul className="space-y-2">
              {CONFIDENCE_DATA.samplePricing.includes.map((inc) => (
                <li key={inc} className="text-xs text-[#E5DFD3]/85 flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#C8F169] shrink-0 mt-0.5" />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-[#93A69C] pt-3 border-t border-white/10 leading-relaxed">
            {CONFIDENCE_DATA.samplePricing.cancellation}
          </p>
        </section>
      </div>

      {/* Bottom Row: Myth-Buster + Parent-Friendly Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Myth-Buster */}
        <section className="lg:col-span-7 bg-[#121C18] border border-white/10 rounded-3xl p-6 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#C8F169]">
            First-Timer Myth-Buster
          </div>
          <div className="space-y-3">
            {CONFIDENCE_DATA.mythBusters.map((item, idx) => {
              const isOpen = openMyth === idx;
              return (
                <div
                  key={item.myth}
                  className="rounded-2xl bg-[#0D1613] border border-white/10 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenMyth(isOpen ? -1 : idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-[#F4F1EA]">{item.myth}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#C8F169] transition-transform shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs sm:text-sm text-[#93A69C] leading-relaxed border-t border-white/5 pt-3">
                      <span className="text-[#C8F169] font-semibold">Reality: </span>
                      {item.fact}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Parent-Friendly Info */}
        <section className="lg:col-span-5 bg-[#121C18] border border-white/10 rounded-3xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C8F169]">
                <HeartHandshake className="w-4 h-4" />
                <span>Parent-Friendly Reassurance</span>
              </div>
            </div>
            <p className="text-xs text-[#93A69C] leading-relaxed">
              Built for college trips—share these safety facts straight with parents so approval doesn’t stall your plan:
            </p>
            <ul className="space-y-2.5">
              {CONFIDENCE_DATA.parentSummary.map((line) => (
                <li key={line} className="text-xs sm:text-sm text-[#E5DFD3]/90 flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8F169] shrink-0 mt-2" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={handleCopyParentNote}
            className="w-full py-2.5 rounded-full border border-[#C8F169]/40 bg-[#172E25] text-[#C8F169] hover:bg-[#C8F169] hover:text-[#0B1411] text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {copiedParentNote ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedParentNote ? 'Copied Summary for Parents!' : 'Copy Parent Summary'}</span>
          </button>
        </section>
      </div>
    </div>
  );
}
