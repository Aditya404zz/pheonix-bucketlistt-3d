import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  ExternalLink,
  Gamepad2,
  Gift,
  Lock,
  MapPin,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
  Users,
} from 'lucide-react';
import {
  BUCKETLISTT_FULL_CATALOG,
  BUCKETLISTT_HUB_CATEGORIES,
  BUCKETLISTT_PLATFORM_PERKS,
  BUCKETLISTT_PROFIT_ADDONS,
  TOTAL_EXPLORER_BADGES,
} from '../data/adventuresConfig';
import { DESTINATIONS } from '../data/destinationsData';
import { getThemeArtworkUrl } from '../modules/media';

export default function BucketlisttHubScreen({
  playerProfile,
  selectedIds = ['blt-rafting-16', 'blt-zipline', 'blt-camp-shivpuri'],
  onTogglePassItem,
  onSyncPassToApp,
  onPlayAdventure,
  onOpenDestination,
  onOpenSquadRoom,
  onOpenPlanner,
  onOpenQuiz,
}) {
  const [category, setCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [travelers, setTravelers] = useState(4);
  const [tripDate, setTripDate] = useState('2026-12-26');
  const [minTravelerAge, setMinTravelerAge] = useState(21);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedSplitLink, setCopiedSplitLink] = useState(false);
  const [syncedNotice, setSyncedNotice] = useState(false);
  const [passTier, setPassTier] = useState('saver'); // 'saver' (12% off + Free GoPro, Reschedule-Only) | 'flexi'
  const [selectedAddonIds, setSelectedAddonIds] = useState(['addon-gopro']);
  const [perkSecLeft, setPerkSecLeft] = useState(23 * 3600 + 58 * 60 + 42);

  useEffect(() => {
    const interval = setInterval(() => {
      setPerkSecLeft((s) => (s > 1 ? s - 1 : 23 * 3600 + 59 * 60));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatUrgencyTimer = (totalSec) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h < 10 ? '0' : ''}${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BUCKETLISTT_FULL_CATALOG.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery]);

  const selectedItems = useMemo(
    () => BUCKETLISTT_FULL_CATALOG.filter((item) => selectedIds.includes(item.id)),
    [selectedIds]
  );

  const perPersonTotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.price, 0),
    [selectedItems]
  );
  const badgeCount = playerProfile?.unlockedBadges?.length || 0;
  const explorerDiscountPct = badgeCount >= 2 ? 10 : badgeCount === 1 ? 5 : 0;
  const saverDiscountPct = passTier === 'saver' ? 12 : 0;

  const addonsTotal = useMemo(() => {
    if (selectedItems.length === 0) return 0;
    return BUCKETLISTT_PROFIT_ADDONS.reduce((sum, addon) => {
      if (!selectedAddonIds.includes(addon.id)) return sum;
      if (addon.id === 'addon-gopro' && passTier === 'saver') return sum; // Free with Saver Pass!
      return sum + (addon.pricingType === 'per_person' ? addon.price * travelers : addon.price);
    }, 0);
  }, [selectedItems.length, selectedAddonIds, passTier, travelers]);

  const rawGroupTotal = selectedItems.length === 0 ? 0 : perPersonTotal * travelers + addonsTotal;
  const explorerSavings = Math.round((perPersonTotal * travelers * explorerDiscountPct) / 100);
  const saverSavings = Math.round((perPersonTotal * travelers * saverDiscountPct) / 100);
  const groupTotal = Math.max(0, rawGroupTotal - explorerSavings - saverSavings);
  const reserveDeposit10 = Math.round(groupTotal * 0.1);
  const splitPerFriend = selectedItems.length === 0 ? 0 : Math.max(1, Math.round(reserveDeposit10 / travelers));

  const toggleAddon = (id) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCopySplitLink = async () => {
    const msg = `SQUAD LOCK-IN (Bucketlistt): Our ${selectedItems.length}-activity ${passTier === 'saver' ? 'Explorer Saver Pass' : 'Flexi Pass'} on ${tripDate} is ₹${groupTotal.toLocaleString('en-IN')} total for ${travelers} friends. Reserve spot today with just ₹${splitPerFriend.toLocaleString('en-IN')}/friend (10% lock-in)!`;
    try {
      await navigator.clipboard.writeText(msg);
    } catch {
      // ignore
    }
    setCopiedSplitLink(true);
    setTimeout(() => setCopiedSplitLink(false), 2500);
  };

  const ageWarnings = useMemo(
    () => selectedItems.filter((item) => minTravelerAge < item.minAge),
    [selectedItems, minTravelerAge]
  );

  const toggleItemInPass = (id) => {
    if (onTogglePassItem) onTogglePassItem(id);
  };

  const handleSyncToPlannerAndSquad = () => {
    if (onSyncPassToApp) {
      onSyncPassToApp(selectedItems);
    }
    setSyncedNotice(true);
    setTimeout(() => setSyncedNotice(false), 2600);
  };

  const handleCopySummary = async () => {
    const tierLabel = passTier === 'saver' ? 'Explorer Saver Pass (-12% + Free GoPro)' : 'Flexi Refundable Pass';
    const lines = [
      `BUCKETLISTT ALL-IN-ONE TRIP PASS (${playerProfile?.nickname || 'Explorer'})`,
      `Tier: ${tierLabel} · Date: ${tripDate} · Travelers: ${travelers}`,
      ...selectedItems.map((i) => `• ${i.title} — ₹${i.price.toLocaleString('en-IN')}/person`),
      `Final Group Estimate: ₹${groupTotal.toLocaleString('en-IN')}`,
      `10% Reserve Estimate: ₹${reserveDeposit10.toLocaleString('en-IN')} (₹${splitPerFriend.toLocaleString('en-IN')}/friend)`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
    } catch {
      // ignore
    }
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2400);
  };

  const handleDownloadPass = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1200, 760);
    grad.addColorStop(0, '#071116');
    grad.addColorStop(0.55, '#0F2229');
    grad.addColorStop(1, '#081014');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 760);

    ctx.strokeStyle = 'rgba(255, 107, 44, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 32, 1136, 696);

    ctx.fillStyle = '#22D3EE';
    ctx.font = '700 18px Inter, sans-serif';
    ctx.fillText('BUCKETLISTT · ALL-IN-ONE ADVENTURE PASS', 72, 90);

    ctx.fillStyle = '#F4F1EA';
    ctx.font = 'bold 48px Georgia, serif';
    ctx.fillText(`${playerProfile?.nickname || 'Explorer'}'s Adventure Itinerary`, 72, 158);

    ctx.fillStyle = '#93A69C';
    ctx.font = '500 21px Inter, sans-serif';
    ctx.fillText(
      `Date: ${tripDate}  ·  ${travelers} Travelers  ·  ${passTier === 'saver' ? 'Saver Pass (-12% + Free GoPro)' : 'Flexi Pass'}`,
      72,
      206
    );

    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(72, 240, 1056, 330);

    selectedItems.slice(0, 6).forEach((item, idx) => {
      const y = 292 + idx * 46;
      ctx.fillStyle = '#4ADE80';
      ctx.font = '600 20px Inter, sans-serif';
      ctx.fillText(`✓  ${item.title}`, 100, y);
      ctx.fillStyle = '#FBBF24';
      ctx.textAlign = 'right';
      ctx.fillText(`₹${item.price.toLocaleString('en-IN')} / person`, 1095, y);
      ctx.textAlign = 'left';
    });

    ctx.fillStyle = '#F4F1EA';
    ctx.font = 'bold 28px Inter, sans-serif';
    ctx.fillText(`Final Group Estimate: ₹${groupTotal.toLocaleString('en-IN')}`, 72, 636);

    ctx.fillStyle = '#FF6B2C';
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.fillText(
      `10% Reserve: ₹${reserveDeposit10.toLocaleString('en-IN')} (₹${splitPerFriend.toLocaleString('en-IN')} / friend)`,
      72,
      678
    );

    ctx.fillStyle = '#93A69C';
    ctx.font = '500 16px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('bucketlistt.com · Play Before You Go', 1125, 678);
    ctx.textAlign = 'left';

    const link = document.createElement('a');
    link.download = `bucketlistt-pass-${tripDate}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="screen-enter max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top All-in-One Hub Hero */}
      <section className="rounded-[28px] border border-white/[0.1] bg-[#0B0C10]/90 backdrop-blur-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF6B2C]/15 border border-[#FF6B2C]/40 text-xs uppercase tracking-[0.18em] text-[#FF6B2C] font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Unified Bucketlistt Super-Hub · Everything in One Place</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-5xl text-[#F4F1EA] leading-tight">
              All Bucketlistt Adventures, Combos &amp; Trip Tools — Right Here
            </h1>
            <p className="text-xs sm:text-sm text-[#E5DFD3]/85 leading-relaxed">
              No bouncing between tabs or separate sites: preview activities in 3D, compare every Rishikesh &amp; Pan-India experience, verify age/weight rules, build your 10% Reserve Pass, and coordinate with your squad on one screen.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenQuiz}
              className="px-4 py-2.5 rounded-full bg-[#4ADE80]/15 border border-[#4ADE80]/45 text-xs font-semibold text-[#4ADE80] hover:bg-[#4ADE80]/25 cursor-pointer transition"
            >
              Take Activity Quiz
            </button>
            <button
              type="button"
              onClick={onOpenSquadRoom}
              className="px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-xs font-semibold text-[#F4F1EA] hover:border-[#22D3EE] cursor-pointer transition"
            >
              Squad Voting Room
            </button>
            <button
              type="button"
              onClick={onOpenPlanner}
              className="px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-xs font-semibold text-[#F4F1EA] hover:border-[#FBBF24] cursor-pointer transition"
            >
              Day-by-Day Planner
            </button>
          </div>
        </div>

        {/* Bucketlistt Guarantees */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {BUCKETLISTT_PLATFORM_PERKS.map((perk) => (
            <div
              key={perk.label}
              className="p-3 rounded-2xl bg-[#060C0E]/80 border border-white/10 flex items-start gap-2.5"
            >
              <ShieldCheck className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#F4F1EA]">{perk.label}</div>
                <div className="text-[11px] text-[#93A69C]">{perk.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8 Pan-India Destinations Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs uppercase tracking-[0.2em] text-[#22D3EE] font-bold flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>Explore All 8 Bucketlistt Destinations Inside This App</span>
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {DESTINATIONS.map((dest) => (
            <button
              key={dest.id}
              type="button"
              onClick={() => onOpenDestination(dest.id)}
              className="group relative h-24 rounded-2xl overflow-hidden border border-white/15 hover:border-[#22D3EE] text-left p-2.5 flex flex-col justify-end cursor-pointer transition"
            >
              <img
                src={getThemeArtworkUrl(dest.id, 0)}
                alt={dest.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050B0E] via-[#050B0E]/45 to-transparent" />
              <div className="relative z-10">
                <div className="text-xs font-bold text-[#F4F1EA]">{dest.name}</div>
                <div className="text-[10px] text-[#93A69C] truncate">{dest.state}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Main Split Workspace: Left Catalog (8 cols) + Right Unified Trip Pass Builder (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Catalog */}
        <div className="lg:col-span-8 space-y-5">
          {/* Search + Category Tabs */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#93A69C] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Rafting, Bungee, Flying Fox, Giant Swing, Paragliding, Camping, Ganga Aarti, Rentals..."
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#0B151A] border border-white/15 text-sm text-[#F4F1EA] placeholder:text-[#64748B] focus:outline-none focus:border-[#22D3EE]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {BUCKETLISTT_HUB_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    category === cat.id
                      ? 'bg-gradient-to-r from-[#FF6B2C] to-[#F59E0B] text-white'
                      : 'bg-[#0B151A] border border-white/12 text-[#93A69C] hover:text-[#F4F1EA]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* All Activity Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredItems.map((item) => {
              const inPass = selectedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className={`rounded-[26px] overflow-hidden border transition flex flex-col justify-between bg-[#0B0C10]/95 backdrop-blur-xl ${
                    inPass ? 'border-[#D2FF3A]/65 shadow-lg shadow-[#D2FF3A]/10' : 'border-white/[0.09] hover:border-white/25'
                  }`}
                >
                  <div>
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src={item.photoUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B151A] via-[#0B151A]/35 to-transparent" />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#060C0E]/85 border border-white/15 text-[10px] font-bold uppercase tracking-wider text-[#22D3EE] backdrop-blur-md">
                          {item.badge}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-[#FF6B2C] text-white text-xs font-mono font-bold shadow">
                          ₹{item.price.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 left-3.5 right-3.5">
                        <h3 className="font-editorial text-lg sm:text-xl text-[#F4F1EA] leading-snug">
                          {item.title}
                        </h3>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <div className="text-xs text-[#22D3EE] font-medium">{item.subtitle}</div>
                      <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#93A69C]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#FF6B2C]" />
                          {item.location}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#4ADE80]" />
                          {item.duration}
                        </span>
                      </div>

                      <div className="text-[11px] text-[#E5DFD3]/75 space-y-1">
                        {item.inclusions.map((inc) => (
                          <div key={inc} className="flex items-center gap-1.5">
                            <Check className="w-3 h-3 text-[#4ADE80] shrink-0" />
                            <span>{inc}</span>
                          </div>
                        ))}
                      </div>

                      <div className="text-[10px] text-[#93A69C] pt-1 border-t border-white/8 flex flex-wrap items-center justify-between gap-1">
                        <span>Eligibility: Age {item.minAge}+ · {item.weightRange}</span>
                        {item.seasonAdvisory && (
                          <span className="text-[#FBBF24] font-medium">{item.seasonAdvisory}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Actions: Play 3D + Add to Unified Pass */}
                  <div className="p-4 pt-0 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPlayAdventure(item.play3dId)}
                      className="px-3.5 py-2.5 rounded-full bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-semibold text-[#F4F1EA] flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Gamepad2 className="w-3.5 h-3.5 text-[#22D3EE]" />
                      <span>Play 3D</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleItemInPass(item.id)}
                      className={`flex-1 py-2.5 px-4 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                        inPass
                          ? 'bg-[#4ADE80] text-[#060C0E]'
                          : 'bg-gradient-to-r from-[#FF6B2C] to-[#F59E0B] text-white hover:brightness-110'
                      }`}
                    >
                      {inPass ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Added to Pass</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to My Pass</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Right Sticky Panel: Unified Bucketlistt Trip Pass Builder */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 rounded-[28px] border border-[#D2FF3A]/35 bg-[#0B0C10]/95 backdrop-blur-2xl p-5 sm:p-6 space-y-5 shadow-2xl">
          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-[0.2em] text-[#FF6B2C] font-bold">
              All-in-One Trip Builder
            </div>
            <h2 className="font-editorial text-2xl text-[#F4F1EA]">
              My Unified Bucketlistt Pass
            </h2>
            <p className="text-xs text-[#93A69C]">
              Bundle activities, verify age eligibility, calculate 10% reserve, and export your pass — all on this page.
            </p>
          </div>

          {/* Date, Group Size, Min Age */}
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <label className="space-y-1 col-span-3 sm:col-span-1">
              <span className="text-[10px] text-[#93A69C] flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#22D3EE]" /> Date
              </span>
              <input
                type="date"
                value={tripDate}
                onChange={(e) => setTripDate(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-[#060C0E] border border-white/15 text-[#F4F1EA]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-[#93A69C] flex items-center gap-1">
                <Users className="w-3 h-3 text-[#4ADE80]" /> Travelers
              </span>
              <input
                type="number"
                min="1"
                max="20"
                value={travelers}
                onChange={(e) => setTravelers(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                className="w-full px-2.5 py-2 rounded-xl bg-[#060C0E] border border-white/15 text-[#F4F1EA]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-[#93A69C]">Min Age</span>
              <input
                type="number"
                min="4"
                max="80"
                value={minTravelerAge}
                onChange={(e) => setMinTravelerAge(Math.max(4, Number(e.target.value) || 18))}
                className="w-full px-2.5 py-2 rounded-xl bg-[#060C0E] border border-white/15 text-[#F4F1EA]"
              />
            </label>
          </div>

          {/* Selected Activities List */}
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {selectedItems.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#060C0E] border border-dashed border-white/15 text-xs text-[#93A69C] text-center">
                Tap &ldquo;Add to My Pass&rdquo; on any activity to build your unified itinerary.
              </div>
            ) : (
              selectedItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-[#060C0E] border border-white/10 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[#F4F1EA] truncate">{item.title}</div>
                    <div className="text-[11px] text-[#93A69C]">
                      ₹{item.price.toLocaleString('en-IN')} × {travelers} = ₹
                      {(item.price * travelers).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleItemInPass(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="p-1.5 rounded-lg text-[#93A69C] hover:text-[#FF6B2C] hover:bg-white/5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Age Eligibility Warning if applicable */}
          {ageWarnings.length > 0 && (
            <div className="p-3 rounded-2xl bg-amber-950/50 border border-amber-400/40 text-[11px] text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Minimum age notice for {minTravelerAge} yrs:{' '}
                {ageWarnings.map((w) => `${w.title} (${w.minAge}+)`).join(', ')}.
              </span>
            </div>
          )}

          {/* Anti-Cancellation Pass Tier Toggle: Saver vs Flexi */}
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-[#93A69C] font-semibold flex items-center justify-between">
              <span>Pass Cancellation Protection Tier</span>
              <span className="text-[#4ADE80]">Reduces Cancel Risk</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPassTier('saver')}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                  passTier === 'saver'
                    ? 'bg-[#112A22] border-[#4ADE80] text-[#F4F1EA]'
                    : 'bg-[#060C0E] border-white/10 text-[#93A69C] hover:border-white/25'
                }`}
              >
                <div className="font-bold flex items-center justify-between gap-1">
                  <span>Saver Pass</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#4ADE80] text-[#060C0E] font-extrabold">
                    -12%
                  </span>
                </div>
                <div className="text-[10px] mt-1 opacity-85">
                  Free GoPro + Free Date-Shift (No Cancel)
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPassTier('flexi')}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                  passTier === 'flexi'
                    ? 'bg-[#10222B] border-[#22D3EE] text-[#F4F1EA]'
                    : 'bg-[#060C0E] border-white/10 text-[#93A69C] hover:border-white/25'
                }`}
              >
                <div className="font-bold flex items-center justify-between gap-1">
                  <span>Flexi Pass</span>
                  <span className="text-[10px] text-[#22D3EE]">110% Credit</span>
                </div>
                <div className="text-[10px] mt-1 opacity-85">
                  Full Wallet Refund or Date Change
                </div>
              </button>
            </div>
          </div>

          {/* High-Margin Profit Add-Ons */}
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-[#93A69C] font-semibold">
              Pro Trip Upgrades &amp; Add-Ons
            </div>
            <div className="space-y-1.5">
              {BUCKETLISTT_PROFIT_ADDONS.map((addon) => {
                const checked = selectedAddonIds.includes(addon.id);
                const isFreeInSaver = addon.id === 'addon-gopro' && passTier === 'saver';
                return (
                  <label
                    key={addon.id}
                    className={`p-2.5 rounded-xl border flex items-start justify-between gap-2 text-xs cursor-pointer transition ${
                      checked
                        ? 'bg-[#0E1E24] border-[#22D3EE]/50'
                        : 'bg-[#060C0E] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="mt-0.5 accent-[#22D3EE]"
                      />
                      <div>
                        <div className="font-semibold text-[#F4F1EA]">{addon.title}</div>
                        <div className="text-[10px] text-[#93A69C]">{addon.detail}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 font-mono text-[11px]">
                      {isFreeInSaver ? (
                        <span className="text-[#4ADE80] font-bold">FREE</span>
                      ) : (
                        <span className="text-[#FBBF24]">
                          +₹{addon.price}
                          <span className="text-[9px] text-[#93A69C]">
                            {addon.pricingType === 'per_person' ? '/p' : ''}
                          </span>
                        </span>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Play-to-Unlock Explorer Perk Banner with 24h Urgency Timer */}
          <div
            className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
              badgeCount > 0
                ? 'bg-[#4ADE80]/10 border-[#4ADE80]/45 text-[#4ADE80]'
                : 'bg-[#060C0E] border-white/10 text-[#93A69C]'
            }`}
          >
            <div className="font-bold flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                <span>
                  {badgeCount > 0
                    ? `Play-to-Unlock Active: ${explorerDiscountPct}% Perk`
                    : 'Play Any 3D Game to Unlock Perks'}
                </span>
              </span>
              {badgeCount > 0 ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#060C0E]/80 text-[#FBBF24] font-mono text-[10px]">
                  <Timer className="w-3 h-3" />
                  <span>{formatUrgencyTimer(perkSecLeft)}</span>
                </span>
              ) : (
                <span className="font-mono">{badgeCount}/{TOTAL_EXPLORER_BADGES}</span>
              )}
            </div>
            <div className="text-[11px] opacity-90">
              {badgeCount >= 2
                ? `24h Urgency Perk: 10% off (-₹${explorerSavings.toLocaleString('en-IN')}) unlocked (${badgeCount}/${TOTAL_EXPLORER_BADGES} badges)!`
                : badgeCount === 1
                ? `24h Urgency Perk: 5% off (-₹${explorerSavings.toLocaleString('en-IN')}) unlocked! Win 1 more game for 10%.`
                : 'Complete a 3D adventure to unlock up to 10% Explorer Discount on your Pass.'}
            </div>
          </div>

          {/* Price, Saver Savings & Squad Split-Pay Lock */}
          <div className="p-4 rounded-2xl bg-[#060C0E] border border-white/12 space-y-2 text-xs">
            <div className="flex justify-between text-[#93A69C]">
              <span>Activities + Add-Ons ({travelers} travelers)</span>
              <span className="font-mono text-[#F4F1EA]">₹{rawGroupTotal.toLocaleString('en-IN')}</span>
            </div>
            {saverSavings > 0 && (
              <div className="flex justify-between text-[#4ADE80]">
                <span>Saver Pass Lock Discount (12%)</span>
                <span className="font-mono font-semibold">-₹{saverSavings.toLocaleString('en-IN')}</span>
              </div>
            )}
            {explorerSavings > 0 && (
              <div className="flex justify-between text-[#4ADE80]">
                <span>Explorer Badge Perk ({explorerDiscountPct}% Demo)</span>
                <span className="font-mono font-semibold">-₹{explorerSavings.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-[#F4F1EA]">
              <span>Final Group Estimate</span>
              <span className="font-mono text-[#4ADE80]">₹{groupTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-white/10 text-xs">
              <span className="text-[#22D3EE] font-semibold">10% Group Reserve</span>
              <span className="font-mono font-bold text-[#FBBF24]">
                ₹{reserveDeposit10.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between items-center pt-1 text-[11px] text-[#E5DFD3]">
              <span className="flex items-center gap-1 text-[#FF6B2C] font-semibold">
                <Lock className="w-3 h-3" />
                <span>Squad Split-Pay Lock / Friend</span>
              </span>
              <span className="font-mono font-bold text-[#F4F1EA]">
                ₹{splitPerFriend.toLocaleString('en-IN')} each
              </span>
            </div>
          </div>

          {/* In-App Pass Actions + Split-Pay Link + Sync + Official Bucketlistt Link */}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={handleCopySplitLink}
              className="w-full py-2.5 px-4 rounded-full bg-[#FF6B2C]/15 border border-[#FF6B2C]/50 text-[#FF6B2C] hover:bg-[#FF6B2C]/25 disabled:opacity-40 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition"
            >
              {copiedSplitLink ? <Check className="w-4 h-4 text-[#4ADE80]" /> : <Lock className="w-4 h-4" />}
              <span>
                {copiedSplitLink
                  ? 'Squad Split-Pay Invite Copied!'
                  : `Copy Squad Split-Pay Link (₹${splitPerFriend}/friend)`}
              </span>
            </button>

            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={handleSyncToPlannerAndSquad}
              className="w-full py-2.5 px-4 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/50 text-[#22D3EE] hover:bg-[#22D3EE]/25 disabled:opacity-40 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition"
            >
              {syncedNotice ? <Check className="w-4 h-4 text-[#4ADE80]" /> : <Gift className="w-4 h-4" />}
              <span>
                {syncedNotice ? 'Synced to Planner & Squad Room!' : 'Sync Pass to Trip Planner & Squad'}
              </span>
            </button>

            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={handleDownloadPass}
              className="w-full py-3 px-4 rounded-full bg-[#4ADE80] text-[#060C0E] disabled:opacity-40 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition hover:brightness-110"
            >
              <Download className="w-4 h-4" />
              <span>Download Bucketlistt Pass (.png)</span>
            </button>

            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={handleCopySummary}
              className="w-full py-2.5 px-4 rounded-full bg-white/8 border border-white/15 text-xs font-semibold text-[#F4F1EA] flex items-center justify-center gap-2 cursor-pointer hover:border-[#22D3EE]"
            >
              {copiedSummary ? <Check className="w-4 h-4 text-[#4ADE80]" /> : <Share2 className="w-4 h-4 text-[#22D3EE]" />}
              <span>{copiedSummary ? 'Trip Pass Copied for WhatsApp!' : 'Share Pass with Squad'}</span>
            </button>

            <a
              href="https://www.bucketlistt.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#F59E0B] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 hover:brightness-110 transition shadow-lg"
            >
              <span>Complete Booking on Bucketlistt.com</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <p className="text-[10px] text-[#93A69C] text-center">
              Estimate &amp; pass builder only — no payment collected here. Official checkout happens on Bucketlistt.com.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
