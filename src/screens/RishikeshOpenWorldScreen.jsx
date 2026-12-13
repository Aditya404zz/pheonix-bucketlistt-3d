import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  CheckCircle2,
  Compass,
  ExternalLink,
  Eye,
  Flame,
  Gamepad2,
  Gem,
  Map as MapIcon,
  MapPin,
  Navigation,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  OPEN_WORLD_SPOTS,
  OPEN_WORLD_SPOT_ORDER,
  TREASURE_CHESTS,
  loadTreasureState,
  saveTreasureState,
} from '../data/openWorldData';
import { createOpenWorldTour } from '../games/openWorldTour';

export default function RishikeshOpenWorldScreen({
  initialSpotId = 'tapovan',
  playerProfile,
  onPlayMiniGame,
  onOpenVibeQuiz,
  onOpenDestination,
  onOpenLeaderboard,
  onTreasureProgress,
  onUnlockTreasureBadge,
}) {
  const mountRef = useRef(null);
  const hudCanvasRef = useRef(null);
  const joyPadRef = useRef(null);
  const joyKnobRef = useRef(null);
  const tourRef = useRef(null);

  const [savedTreasure] = useState(() => loadTreasureState());
  const [rightTab, setRightTab] = useState('landmarks'); // 'landmarks' | 'treasure'
  const [telemetry, setTelemetry] = useState({
    selectedSpotId: OPEN_WORLD_SPOTS[initialSpotId] ? initialSpotId : 'tapovan',
    visitedSpotIds: [OPEN_WORLD_SPOTS[initialSpotId] ? initialSpotId : 'tapovan'],
    activeRide: null,
    rideStatusText: '',
    climbHeightM: 0,
    climbPhase: 'up',
    raftCrashed: false,
    raftCrashKind: 'stone',
    raftScore: 0,
    raftBestScore: 0,
    raftDistM: 0,
    raftLevel: 1,
    foundIds: savedTreasure.foundIds,
    nearestTreasure: null,
    nearbyPortal: null,
    camMode: 'chase',
    showTreasurePins: false,
  });

  const treasureCbRef = useRef(onUnlockTreasureBadge);
  treasureCbRef.current = onUnlockTreasureBadge;
  const treasureProgressCbRef = useRef(onTreasureProgress);
  treasureProgressCbRef.current = onTreasureProgress;

  const spotCbRef = useRef((sid) => {
    setTelemetry((prev) => ({
      ...prev,
      selectedSpotId: sid,
      visitedSpotIds: prev.visitedSpotIds.includes(sid)
        ? prev.visitedSpotIds
        : [...prev.visitedSpotIds, sid],
    }));
  });

  const launchCbRef = useRef(onPlayMiniGame);
  launchCbRef.current = onPlayMiniGame;

  useEffect(() => {
    const container = mountRef.current;
    const hudCanvas = hudCanvasRef.current;
    if (!container || !hudCanvas) return;

    const controller = createOpenWorldTour(container, hudCanvas, {
      initialSpotId,
      initialFoundIds: loadTreasureState().foundIds,
      onTelemetry: (snap) => setTelemetry(snap),
      onSpotChange: (sid) => spotCbRef.current(sid),
      onLaunchMiniGame: (gameId, spotId) => launchCbRef.current?.(gameId, spotId),
      onTreasureFound: (chest, nextFoundIds) => {
        const xpTotal = nextFoundIds.length * 200;
        saveTreasureState({ foundIds: nextFoundIds, xp: xpTotal });
        treasureProgressCbRef.current?.(nextFoundIds.length);
        if (nextFoundIds.length >= TREASURE_CHESTS.length) {
          treasureCbRef.current?.(xpTotal);
        }
      },
    });
    tourRef.current = controller;

    return () => {
      controller.dispose();
      tourRef.current = null;
    };
  }, [initialSpotId]);

  const activeSpot = OPEN_WORLD_SPOTS[telemetry.selectedSpotId] || OPEN_WORLD_SPOTS.tapovan;
  const foundCount = telemetry.foundIds.length;
  const totalTreasures = TREASURE_CHESTS.length;
  const treasureXp = foundCount * 200;
  const allTreasuresFound = foundCount >= totalTreasures;

  const bindDrive = (dir) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      tourRef.current?.setDriveInput(dir, true);
    },
    onPointerUp: () => tourRef.current?.setDriveInput(dir, false),
    onPointerLeave: () => tourRef.current?.setDriveInput(dir, false),
    onPointerCancel: () => tourRef.current?.setDriveInput(dir, false),
  });

  const handleJoyDown = (e) => {
    e.preventDefault();
    const pad = joyPadRef.current;
    const knob = joyKnobRef.current;
    if (!pad || !knob) return;
    pad.setPointerCapture?.(e.pointerId);
    const update = (cx, cy) => {
      const r = pad.getBoundingClientRect();
      const half = r.width * 0.5;
      let dx = cx - (r.left + half);
      let dy = cy - (r.top + half);
      const maxR = half - 14;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR && dist > 0) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      tourRef.current?.setJoystickInput(dx / maxR, dy / maxR, true);
    };
    update(e.clientX, e.clientY);
    const onMove = (ev) => update(ev.clientX, ev.clientY);
    const onUp = () => {
      knob.style.transform = 'translate(0px, 0px)';
      tourRef.current?.setJoystickInput(0, 0, false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  let primaryBtnLabel = activeSpot.rideLabel;
  if (telemetry.activeRide === 'rafting' && telemetry.raftCrashed) {
    primaryBtnLabel = 'Play Endless Rapids Again';
  } else if (telemetry.activeRide) {
    primaryBtnLabel = `Step Off ${activeSpot.label}`;
  }

  let topLeftStatus = `${activeSpot.label} · Free Roam`;
  if (telemetry.activeRide === 'rafting') {
    topLeftStatus = telemetry.raftCrashed
      ? `Crashed in Rapids · ${telemetry.raftDistM}m · Score ${telemetry.raftScore}`
      : `Endless Raft Lv ${telemetry.raftLevel} · ${telemetry.raftDistM}m · ${telemetry.raftScore} pts`;
  } else if (telemetry.activeRide === 'climbing') {
    topLeftStatus =
      telemetry.climbPhase === 'topout'
        ? `Summit Anchor Reached · ${telemetry.climbHeightM} m / 11.8 m`
        : telemetry.climbPhase === 'rappel'
        ? `Belayed Rappel · ${telemetry.climbHeightM} m / 11.8 m`
        : `Climbing Neelkanth Crag · ${telemetry.climbHeightM} m / 11.8 m`;
  } else if (telemetry.activeRide) {
    topLeftStatus = `Trying: ${activeSpot.label} (In-World)`;
  }

  return (
    <div className="screen-enter max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
      {/* Header Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.06] border border-[#00E5FF]/35 font-mono text-[11px] uppercase tracking-[0.18em] text-[#00E5FF] font-bold">
            <Compass className="w-3.5 h-3.5 text-[#D2FF3A]" />
            <span>Open-World 3D Rishikesh Tour · Treasure Hunt</span>
          </div>
          <h1 className="font-editorial text-2xl sm:text-4xl font-bold tracking-tight text-[#FAFAFA]">
            Roam Rishikesh &amp; Hunt Hidden Treasures
          </h1>
          <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-2xl">
            Walk across Lakshman Jhula &amp; Ram Jhula, test rock climbing, bungee, paragliding &amp; rapids in-world, unlock 6 hidden Treasure Chests, or step through cyan portals into full 3D arcade games!
          </p>
        </div>

        {/* Top Quick Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRightTab((t) => (t === 'treasure' ? 'landmarks' : 'treasure'))}
            className={`px-3.5 py-2 rounded-full border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              rightTab === 'treasure' || allTreasuresFound
                ? 'bg-[#FACC15] border-[#FACC15] text-[#050507]'
                : 'bg-[#FACC15]/15 border-[#FACC15]/45 text-[#FACC15] hover:bg-[#FACC15]/25'
            }`}
          >
            <Gem className="w-3.5 h-3.5" />
            <span>
              Treasures {foundCount}/{totalTreasures}
            </span>
          </button>

          <button
            type="button"
            onClick={() => tourRef.current?.toggleTreasurePins()}
            className={`px-3 py-2 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              telemetry.showTreasurePins
                ? 'bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF]'
                : 'bg-white/[0.05] border-white/15 text-[#A1A1AA] hover:text-[#FAFAFA]'
            }`}
            title="Show/Hide Treasure Diamonds on the Mini-Map"
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>{telemetry.showTreasurePins ? 'Map Hints On' : 'Show Chest Pins'}</span>
          </button>

          <button
            type="button"
            onClick={() => tourRef.current?.toggleCameraMode()}
            className="px-3 py-2 rounded-full border border-white/15 bg-white/[0.05] hover:border-[#D2FF3A] text-xs font-semibold text-[#FAFAFA] flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#D2FF3A]" />
            <span>{telemetry.camMode === 'high' ? 'Sky Cam' : 'Chase Cam'}</span>
          </button>

          <button
            type="button"
            onClick={() => tourRef.current?.resetCones()}
            className="p-2 rounded-full border border-white/15 bg-white/[0.05] hover:border-[#FF5E2B] text-[#FAFAFA] cursor-pointer"
            title="Reset Knockable Cones"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Open-World Stage + Inspector / Treasure Hunt */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 8 Cols: Interactive Three.js Valley + Mobile Touch Pad */}
        <div className="lg:col-span-8 space-y-3">
          <div className="relative h-[56vh] min-h-[380px] sm:h-[580px] rounded-[24px] overflow-hidden border border-white/[0.14] bg-[#071419] shadow-2xl select-none">
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
            <canvas
              ref={hudCanvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            />

            {/* Top-Left Telemetry & Live Treasure Radar */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5 max-w-[60%] pointer-events-none">
              <div className="px-3 py-1.5 rounded-full bg-[#05080C]/85 border border-white/15 backdrop-blur-md text-[11px] font-mono font-bold text-[#FAFAFA] w-fit">
                {topLeftStatus}
              </div>

              {telemetry.nearestTreasure && !allTreasuresFound && (
                <div className="px-3 py-1.5 rounded-2xl bg-[#05080C]/85 border border-[#FACC15]/40 backdrop-blur-md text-[11px] flex flex-wrap items-center gap-2 w-fit pointer-events-auto">
                  <Navigation
                    className="w-3.5 h-3.5 text-[#FACC15] shrink-0 transition-transform"
                    style={{ transform: `rotate(${telemetry.nearestTreasure.bearingDeg}deg)` }}
                  />
                  <span className="text-[#FACC15] font-mono font-bold">
                    {telemetry.nearestTreasure.distance}m · {telemetry.nearestTreasure.heat}
                  </span>
                  <span className="text-[#E4E4E7] hidden sm:inline truncate max-w-[200px]">
                    {telemetry.nearestTreasure.name}
                  </span>
                  {telemetry.nearestTreasure.distance <= 5.8 && (
                    <button
                      type="button"
                      onClick={() => tourRef.current?.openNearbyChest()}
                      className="px-2.5 py-0.5 rounded-full bg-[#D2FF3A] text-[#050507] font-bold text-[10px] cursor-pointer animate-pulse"
                    >
                      Open Chest (E)
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Center Prompt: Portal Launch or Raft Crash */}
            {telemetry.activeRide === 'rafting' && telemetry.raftCrashed && (
              <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-[90%] max-w-sm rounded-2xl bg-[#090F14]/95 border-2 border-[#FF5E2B] p-3.5 text-center space-y-2 shadow-2xl">
                <div className="text-sm font-extrabold text-[#FF5E2B]">
                  Crashed in the rapids — You lost!
                </div>
                <div className="text-xs text-[#E4E4E7]">
                  Hit a {telemetry.raftCrashKind === 'stone' ? 'river boulder' : 'driftwood log'} · {telemetry.raftDistM}m · Score {telemetry.raftScore}
                </div>
                <button
                  type="button"
                  onClick={() => tourRef.current?.startAdventureRide('rafting')}
                  className="px-4 py-1.5 rounded-full bg-[#FF5E2B] text-white text-xs font-bold cursor-pointer"
                >
                  Play Endless Rapids Again
                </button>
              </div>
            )}

            {telemetry.nearbyPortal && !telemetry.activeRide && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => onPlayMiniGame?.(telemetry.nearbyPortal.gameId, telemetry.nearbyPortal.spotId)}
                  className="px-4 py-2 rounded-full bg-[#00E5FF] text-[#050507] hover:brightness-110 font-extrabold text-xs flex items-center gap-2 shadow-[0_0_24px_rgba(0,229,255,0.45)] cursor-pointer whitespace-nowrap"
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>{telemetry.nearbyPortal.title} (E)</span>
                </button>
              </div>
            )}

            {/* Touch Steering Joystick */}
            <div
              ref={joyPadRef}
              onPointerDown={handleJoyDown}
              aria-label="Touch Steering Joystick"
              className="absolute left-3 bottom-3 w-20 h-20 rounded-full bg-[#050A0E]/55 border-2 border-white/35 touch-none cursor-pointer"
            >
              <div
                ref={joyKnobRef}
                className="absolute left-1/2 top-1/2 -ml-4 -mt-4 w-8 h-8 rounded-full bg-[#FF5E2B] border-2 border-white pointer-events-none"
              />
            </div>
          </div>

          {/* Crisp Keyboard / Button Controls Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid grid-cols-5 gap-1.5 flex-1 min-w-[260px]">
              <button
                type="button"
                {...bindDrive('left')}
                className="py-2.5 rounded-xl bg-[#12141C] border border-white/15 active:bg-[#D2FF3A] active:text-[#050507] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer select-none"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Left</span>
              </button>
              <button
                type="button"
                {...bindDrive('up')}
                className="py-2.5 rounded-xl bg-[#12141C] border border-white/15 active:bg-[#D2FF3A] active:text-[#050507] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer select-none"
              >
                <ArrowUp className="w-4 h-4" />
                <span className="hidden sm:inline">Forward</span>
              </button>
              <button
                type="button"
                {...bindDrive('down')}
                className="py-2.5 rounded-xl bg-[#12141C] border border-white/15 active:bg-[#D2FF3A] active:text-[#050507] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer select-none"
              >
                <ArrowDown className="w-4 h-4" />
                <span className="hidden sm:inline">Back</span>
              </button>
              <button
                type="button"
                {...bindDrive('right')}
                className="py-2.5 rounded-xl bg-[#12141C] border border-white/15 active:bg-[#D2FF3A] active:text-[#050507] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer select-none"
              >
                <ArrowRight className="w-4 h-4" />
                <span className="hidden sm:inline">Right</span>
              </button>
              <button
                type="button"
                {...bindDrive('jump')}
                className="py-2.5 rounded-xl bg-[#D2FF3A]/15 border border-[#D2FF3A]/45 active:bg-[#D2FF3A] active:text-[#050507] text-[#D2FF3A] text-xs font-bold cursor-pointer select-none"
              >
                Jump
              </button>
            </div>
            <div className="text-[11px] font-mono text-[#A1A1AA]">
              WASD/Arrows Move · Space Jump · E Portal/Chest · Drag to Orbit
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Dual-Tab Inspector (Landmarks & Games Portal vs Treasure Hunt) */}
        <aside className="lg:col-span-4 rounded-[24px] border border-white/[0.12] bg-[#0B0C10]/95 backdrop-blur-2xl overflow-hidden shadow-2xl">
          {/* Inspector Mode Tabs */}
          <div className="grid grid-cols-2 border-b border-white/[0.08] bg-white/[0.02] p-1.5 gap-1.5">
            <button
              type="button"
              onClick={() => setRightTab('landmarks')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                rightTab === 'landmarks'
                  ? 'bg-[#D2FF3A] text-[#050507]'
                  : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Spots &amp; Games</span>
            </button>
            <button
              type="button"
              onClick={() => setRightTab('treasure')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                rightTab === 'treasure'
                  ? 'bg-[#FACC15] text-[#050507]'
                  : 'text-[#FACC15] hover:bg-[#FACC15]/10'
              }`}
            >
              <Gem className="w-3.5 h-3.5" />
              <span>Treasure ({foundCount}/{totalTreasures})</span>
            </button>
          </div>

          {rightTab === 'landmarks' ? (
            <div className="p-5 space-y-4">
              {/* Primary In-World Action */}
              <button
                type="button"
                onClick={() => tourRef.current?.toggleAdventure()}
                className={`w-full py-3.5 px-4 rounded-full font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-lg ${
                  telemetry.activeRide && !telemetry.raftCrashed
                    ? 'bg-[#00E5FF] text-[#050507]'
                    : 'bg-gradient-to-r from-[#FF5E2B] to-[#F59E0B] text-white hover:brightness-110'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>{primaryBtnLabel}</span>
              </button>

              {/* Portal to Existing Dedicated 3D Games */}
              {activeSpot.miniGameId && (
                <button
                  type="button"
                  onClick={() => onPlayMiniGame?.(activeSpot.miniGameId, activeSpot.id)}
                  className="w-full py-3 px-4 rounded-2xl bg-[#12141C] border border-[#00E5FF]/55 hover:bg-[#00E5FF]/15 text-[#00E5FF] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>{activeSpot.miniGameLabel}</span>
                </button>
              )}
              {activeSpot.secondaryMiniGameId && (
                <button
                  type="button"
                  onClick={() => onPlayMiniGame?.(activeSpot.secondaryMiniGameId, activeSpot.id)}
                  className="w-full py-2.5 px-4 rounded-2xl bg-[#12141C] border border-[#D2FF3A]/45 hover:bg-[#D2FF3A]/15 text-[#D2FF3A] font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>{activeSpot.secondaryMiniGameLabel}</span>
                </button>
              )}
              {activeSpot.id === 'tapovan' && onOpenVibeQuiz && (
                <button
                  type="button"
                  onClick={onOpenVibeQuiz}
                  className="w-full py-2.5 px-4 rounded-2xl bg-[#D2FF3A]/15 border border-[#D2FF3A]/45 text-[#D2FF3A] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Take Adventure Vibe Quiz</span>
                </button>
              )}

              {/* 8 Landmark Pills */}
              <div className="flex flex-wrap gap-1.5">
                {OPEN_WORLD_SPOT_ORDER.map((sid) => {
                  const sp = OPEN_WORLD_SPOTS[sid];
                  const active = telemetry.selectedSpotId === sid;
                  const visited = telemetry.visitedSpotIds.includes(sid);
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => tourRef.current?.jumpToSpot(sid)}
                      className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition cursor-pointer flex items-center gap-1 ${
                        active
                          ? 'bg-[#FF5E2B] text-white'
                          : 'bg-white/[0.05] border border-white/10 text-[#A1A1AA] hover:text-[#FAFAFA]'
                      }`}
                    >
                      <span>{sp.label}</span>
                      {visited && <span>✓</span>}
                    </button>
                  );
                })}
              </div>

              {/* Spot Status Notice */}
              {telemetry.rideStatusText && (
                <div className="p-3 rounded-2xl bg-[#FF5E2B]/15 border border-[#FF5E2B]/45 text-xs text-[#FDBA74] leading-relaxed">
                  {telemetry.rideStatusText}
                </div>
              )}

              {/* Active Landmark Details */}
              <div className="space-y-3 pt-1 border-t border-white/[0.08]">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-editorial text-lg font-bold text-[#FAFAFA] leading-snug">
                    {activeSpot.title}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-white/[0.08] text-[10px] font-mono text-[#D2FF3A] shrink-0">
                    {telemetry.visitedSpotIds.length}/{OPEN_WORLD_SPOT_ORDER.length} visited
                  </span>
                </div>

                <p className="text-xs text-[#A1A1AA] leading-relaxed">{activeSpot.vibe}</p>

                <ul className="space-y-1.5 text-xs text-[#E4E4E7]">
                  {activeSpot.facts.map((fact) => (
                    <li key={fact} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] mt-1.5 shrink-0" />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center gap-2 pt-1">
                  {activeSpot.bookingUrl && (
                    <a
                      href={activeSpot.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-4 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-xs font-semibold text-[#FAFAFA] flex items-center justify-center gap-1.5 transition"
                    >
                      <span>Open Bucketlistt Page</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {onOpenDestination && (
                    <button
                      type="button"
                      onClick={() => onOpenDestination('rishikesh')}
                      className="py-2.5 px-3.5 rounded-full bg-white/[0.05] hover:border-white/30 border border-white/10 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
                    >
                      Guide
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 space-y-4">
              {/* Treasure Hunt Progress Summary */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#1B1707] to-[#0D1117] border border-[#FACC15]/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#FACC15] flex items-center gap-1.5">
                    <Gem className="w-4 h-4" />
                    <span>Himalayan Treasure Hunt</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#FACC15] text-[#050507] text-[11px] font-mono font-bold">
                    {treasureXp} XP
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FACC15] to-[#D2FF3A] transition-all duration-300"
                    style={{ width: `${Math.round((foundCount / totalTreasures) * 100)}%` }}
                  />
                </div>
                <p className="text-xs text-[#E4E4E7]">
                  {allTreasuresFound
                    ? 'All 6 hidden relics unlocked! You earned the "Treasure Hunter" Explorer Badge!'
                    : `Find all 6 hidden Rishikesh treasure chests (${foundCount}/6 found) using clues and the live compass radar.`}
                </p>
                {allTreasuresFound && onOpenLeaderboard && (
                  <button
                    type="button"
                    onClick={onOpenLeaderboard}
                    className="w-full py-2 rounded-full bg-[#D2FF3A] text-[#050507] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>View Unlocked Badge on Board ({playerProfile?.unlockedBadges?.length || 0})</span>
                  </button>
                )}
              </div>

              {/* 6 Treasure Clues List */}
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {TREASURE_CHESTS.map((chest) => {
                  const found = telemetry.foundIds.includes(chest.id);
                  return (
                    <div
                      key={chest.id}
                      className={`p-3 rounded-2xl border space-y-1.5 transition ${
                        found
                          ? 'bg-[#101C12] border-[#D2FF3A]/45'
                          : 'bg-[#12141C] border-white/[0.08]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-bold text-[#FAFAFA] flex items-center gap-1.5">
                          {found ? (
                            <CheckCircle2 className="w-4 h-4 text-[#D2FF3A] shrink-0" />
                          ) : (
                            <Flame className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
                          )}
                          <span>{chest.name}</span>
                        </div>
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                            found
                              ? 'bg-[#D2FF3A]/20 text-[#D2FF3A]'
                              : 'bg-white/[0.07] text-[#FACC15]'
                          }`}
                        >
                          {found ? 'COLLECTED' : `+${chest.xp} XP`}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#A1A1AA] leading-relaxed">
                        {found ? `Unlocked at ${chest.area}.` : `Clue: ${chest.clue}`}
                      </p>
                      {!found && (
                        <button
                          type="button"
                          onClick={() => {
                            const areaToSpot = {
                              't-conch': 'aarti',
                              't-emerald': 'tapovan',
                              't-compass': 'rafting',
                              't-scroll': 'paragliding',
                              't-carabiner': 'climbing',
                              't-key': 'aarti',
                            };
                            tourRef.current?.jumpToSpot(areaToSpot[chest.id] || 'tapovan');
                            setRightTab('landmarks');
                          }}
                          className="text-[11px] font-semibold text-[#00E5FF] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Navigation className="w-3 h-3" />
                          <span>Head near this area ({chest.area})</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
