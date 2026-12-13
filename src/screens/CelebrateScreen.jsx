import React, { useState } from 'react';
import {
  Check,
  Download,
  ExternalLink,
  MapPin,
  Share2,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { ACTIVITIES, DESTINATION } from '../data/rishikeshData';

export default function CelebrateScreen({
  selectedActivity,
  groupName,
  members,
  adventureProfile,
  squadActivities,
}) {
  const [copiedShare, setCopiedShare] = useState(false);
  const [showListingModal, setShowListingModal] = useState(false);

  const primaryActivity =
    ACTIVITIES.find((a) => a.id === (squadActivities[0] || selectedActivity)) || ACTIVITIES[0];
  const profileTitle = adventureProfile?.title || 'The Rapid Stormers';
  const profileBadge = adventureProfile?.badge || 'Grade III Squad Leader';

  const handleDownloadCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');

    // Card background
    const bg = ctx.createLinearGradient(0, 0, 1200, 720);
    bg.addColorStop(0, '#0B1612');
    bg.addColorStop(0.55, '#132820');
    bg.addColorStop(1, '#09120F');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 720);

    // Subtle lime glow
    const glow = ctx.createRadialGradient(980, 140, 10, 980, 140, 380);
    glow.addColorStop(0, 'rgba(200, 241, 105, 0.22)');
    glow.addColorStop(1, 'rgba(200, 241, 105, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1200, 720);

    // Border frame
    ctx.strokeStyle = 'rgba(200, 241, 105, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, 1136, 656);

    // Header
    ctx.fillStyle = '#C8F169';
    ctx.font = '600 18px Inter, sans-serif';
    ctx.fillText('BUCKETLISTT · PLAY BEFORE YOU GO', 72, 92);

    // Destination + Group
    ctx.fillStyle = '#F4F1EA';
    ctx.font = 'normal 58px Georgia, serif';
    ctx.fillText(groupName || 'Rishikesh Rapid Crew', 72, 175);

    ctx.fillStyle = '#93A69C';
    ctx.font = '500 24px Inter, sans-serif';
    ctx.fillText(`${DESTINATION.name}, ${DESTINATION.region} · ${primaryActivity.name}`, 72, 224);

    // Profile Box
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(72, 274, 1056, 150);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(72, 274, 1056, 150);

    ctx.fillStyle = '#C8F169';
    ctx.font = '600 16px Inter, sans-serif';
    ctx.fillText(`ADVENTURE PROFILE · ${profileBadge.toUpperCase()}`, 104, 322);

    ctx.fillStyle = '#F4F1EA';
    ctx.font = 'normal 34px Georgia, serif';
    ctx.fillText(profileTitle, 104, 372);

    // Member Avatars
    ctx.fillStyle = '#93A69C';
    ctx.font = '600 16px Inter, sans-serif';
    ctx.fillText(`SQUAD MEMBERS (${members.length})`, 72, 488);

    members.slice(0, 7).forEach((m, idx) => {
      const cx = 104 + idx * 92;
      const cy = 548;
      ctx.fillStyle = m.color || '#C8F169';
      ctx.beginPath();
      ctx.arc(cx, cy, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0B1411';
      ctx.font = '700 18px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(m.initials, cx, cy + 6);

      ctx.fillStyle = '#E5DFD3';
      ctx.font = '500 14px Inter, sans-serif';
      ctx.fillText(m.name.slice(0, 9), cx, cy + 52);
      ctx.textAlign = 'left';
    });

    // Footer
    ctx.fillStyle = '#93A69C';
    ctx.font = '500 16px Inter, sans-serif';
    ctx.fillText('Team Phoenix × Bucketlistt Prototype · Sample Card', 72, 654);

    const link = document.createElement('a');
    link.download = `feel-the-trip-${(groupName || 'rishikesh-squad').toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleShareCard = async () => {
    const shareText = `We're planning ${primaryActivity.name} in ${DESTINATION.name}! Squad: "${groupName}" (${members.length} members) · Profile: ${profileTitle}. Play Before You Go — Bucketlistt.`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Bucketlistt — Squad Card', text: shareText });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // ignore
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2200);
  };

  return (
    <div className="screen-enter max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8F169]/15 text-[#C8F169] text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Your Squad Is Ready</span>
        </div>
        <h1 className="font-editorial text-3xl sm:text-5xl text-[#F4F1EA]">
          From Group Chat to River Rapids
        </h1>
        <p className="text-sm text-[#93A69C] max-w-xl mx-auto">
          Download your personalised squad card, drop it into WhatsApp to lock dates, or bridge straight to the Bucketlistt activity listing.
        </p>
      </div>

      {/* Personalized Adventure Card */}
      <div className="relative rounded-3xl overflow-hidden border border-[#C8F169]/40 bg-gradient-to-br from-[#0F2019] via-[#132920] to-[#0B1411] p-6 sm:p-10 shadow-2xl space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs uppercase tracking-[0.22em] text-[#C8F169] font-semibold">
              BUCKETLISTT · SQUAD PASS
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#F4F1EA]">
              {groupName || 'Rishikesh Rapid Crew'}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#E5DFD3]/85">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#C8F169]" />
                {DESTINATION.name}, {DESTINATION.region}
              </span>
              <span>·</span>
              <span className="font-semibold text-[#C8F169]">{primaryActivity.name}</span>
            </div>
          </div>

          <div className="px-4 py-2 rounded-2xl bg-[#0B1411]/75 border border-white/15 text-right">
            <div className="text-[11px] uppercase tracking-wider text-[#93A69C]">Adventure Profile</div>
            <div className="text-sm font-semibold text-[#C8F169]">{profileTitle}</div>
            <div className="text-[11px] text-[#E5DFD3]/75">{profileBadge}</div>
          </div>
        </div>

        {/* Member Avatars */}
        <div className="p-5 rounded-2xl bg-[#0B1411]/65 border border-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#93A69C]">
            <span className="uppercase tracking-wider font-semibold flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#C8F169]" />
              <span>Confirmed Squad ({members.length})</span>
            </span>
            <span>{primaryActivity.stretch}</span>
          </div>

          <div className="flex flex-wrap gap-3">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#142620] border border-white/10"
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-[#0B1411]"
                  style={{ backgroundColor: m.color || '#C8F169' }}
                >
                  {m.initials}
                </div>
                <span className="text-xs font-medium text-[#F4F1EA]">{m.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadCard}
              className="px-5 py-2.5 rounded-full border border-white/20 bg-[#142620] hover:border-[#C8F169] text-xs sm:text-sm font-medium text-[#F4F1EA] flex items-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#C8F169]" />
              <span>Download Card (.png)</span>
            </button>

            <button
              type="button"
              onClick={handleShareCard}
              className="px-5 py-2.5 rounded-full border border-white/20 bg-[#142620] hover:border-[#C8F169] text-xs sm:text-sm font-medium text-[#F4F1EA] flex items-center gap-2 transition cursor-pointer"
            >
              {copiedShare ? <Check className="w-4 h-4 text-[#C8F169]" /> : <Share2 className="w-4 h-4 text-[#C8F169]" />}
              <span>{copiedShare ? 'Share Summary Copied!' : 'Share Squad Card'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowListingModal(true)}
            className="px-7 py-3.5 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] text-xs sm:text-sm font-bold flex items-center gap-2 transition shadow-lg shadow-[#C8F169]/20 cursor-pointer"
          >
            <span>Continue to Bucketlistt Listing</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Clearly Labelled Bucketlistt Demo Listing Bridge Modal */}
      {showListingModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-3xl bg-[#121C18] border border-[#C8F169]/40 p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-widest text-[#C8F169] font-semibold">
                  Bucketlistt Demo Listing Bridge (Placeholder)
                </div>
                <h3 className="font-editorial text-2xl text-[#F4F1EA] mt-1">
                  Rishikesh · {primaryActivity.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowListingModal(false)}
                className="p-1.5 rounded-full bg-white/5 text-[#93A69C] hover:text-[#F4F1EA] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#E5DFD3]/85 leading-relaxed">
              In production, clicking this CTA routes your pre-excited squad straight into the live Bucketlistt activity listing with your group size and activity preferences pre-filled.
            </p>

            <div className="p-4 rounded-2xl bg-[#0B1411] border border-white/10 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#93A69C]">Pre-filled Squad</span>
                <span className="font-semibold text-[#F4F1EA]">{groupName} ({members.length} travelers)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#93A69C]">Profile Match</span>
                <span className="font-semibold text-[#C8F169]">{profileTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#93A69C]">Sample Listing Price</span>
                <span className="font-mono font-semibold text-[#F4F1EA]">
                  ₹{primaryActivity.samplePrice.toLocaleString('en-IN')} / person
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowListingModal(false)}
                className="px-5 py-2.5 rounded-full bg-white/10 text-[#F4F1EA] text-xs font-semibold cursor-pointer"
              >
                Back to Celebration Card
              </button>
              <a
                href="https://www.bucketlistt.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-full bg-[#C8F169] text-[#0B1411] text-xs font-bold flex items-center gap-1.5"
              >
                <span>Open Bucketlistt.com</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
