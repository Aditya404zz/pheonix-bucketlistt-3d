import React, { useMemo, useState } from 'react';
import { Camera, Compass, Eye, Play } from 'lucide-react';
import Panorama360Viewer from './Panorama360Viewer';
import { getThemeArtworkUrl } from '../modules/media';

export default function MediaGallery({
  experience,
  destination,
  onLaunchPOV,
}) {
  const [mode, setMode] = useState('gallery'); // 'gallery' | '360'
  const [activeSlide, setActiveSlide] = useState(0);

  const captions = experience?.media?.galleryCaptions || [
    `${destination.name} Environment View`,
    `${experience.title} Corridor`,
    `${experience.locationLabel}`,
  ];

  const slides = useMemo(
    () =>
      captions.map((caption, idx) => ({
        caption,
        url: getThemeArtworkUrl(experience?.media?.theme || destination.id, idx),
      })),
    [captions, experience?.media?.theme, destination.id]
  );

  return (
    <div className="space-y-3">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-[#121C18] border border-white/15 p-1">
          <button
            type="button"
            onClick={() => setMode('gallery')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              mode === 'gallery' ? 'bg-[#C8F169] text-[#0B1411]' : 'text-[#93A69C] hover:text-[#F4F1EA]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Media Gallery ({slides.length})</span>
          </button>

          {experience?.media?.has360Preview && (
            <button
              type="button"
              onClick={() => setMode('360')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                mode === '360' ? 'bg-[#C8F169] text-[#0B1411]' : 'text-[#93A69C] hover:text-[#F4F1EA]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>360° Simulated Preview</span>
            </button>
          )}
        </div>

        {experience?.media?.hasSimulatedPOV && onLaunchPOV && (
          <button
            type="button"
            onClick={onLaunchPOV}
            className="px-4 py-1.5 rounded-full bg-[#162C24] border border-[#C8F169]/50 text-[#C8F169] hover:bg-[#C8F169] hover:text-[#0B1411] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Launch Simulated First-Person POV</span>
          </button>
        )}
      </div>

      {mode === '360' ? (
        <Panorama360Viewer
          destinationId={destination.id}
          destinationName={destination.name}
          accentColor={destination.theme.accent}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Primary Hero Frame */}
          <div className="lg:col-span-9 relative h-[320px] sm:h-[420px] rounded-3xl overflow-hidden border border-white/15 bg-[#08100D]">
            <img
              src={slides[activeSlide]?.url}
              alt={slides[activeSlide]?.caption}
              className="w-full h-full object-cover transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/90 via-transparent to-black/25" />
            <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0B1411]/80 border border-white/15 text-[11px] text-[#E5DFD3] flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" style={{ color: destination.theme.accent }} />
              <span>Illustrative Destination Concept Artwork (Non-Scraped)</span>
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[#93A69C]">
                  Frame {activeSlide + 1} of {slides.length}
                </div>
                <div className="text-sm sm:text-base font-medium text-[#F4F1EA]">
                  {slides[activeSlide]?.caption}
                </div>
              </div>
            </div>
          </div>

          {/* Thumbnail Stack */}
          <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 gap-3">
            {slides.map((s, idx) => {
              const active = idx === activeSlide;
              return (
                <button
                  key={s.caption}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className={`relative h-24 lg:h-[132px] rounded-2xl overflow-hidden border text-left transition cursor-pointer ${
                    active ? 'border-[#C8F169] ring-1 ring-[#C8F169]' : 'border-white/10 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={s.url} alt={s.caption} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <span className="absolute bottom-2 left-2.5 right-2.5 text-[11px] text-[#F4F1EA] font-medium line-clamp-1">
                    {s.caption}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
