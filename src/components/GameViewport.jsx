import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Circle,
  Compass,
  Eye,
  Flag,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ADVENTURE_MAP } from '../data/adventuresConfig';
import { gameAudio } from '../games/gameAudio';
import {
  beginActiveGamePlay,
  pauseCurrentGame,
  restartCurrentGame,
  resumeCurrentGame,
  returnToAdventureSelection,
  setGameControlInput,
  startAdventureById,
  stopCurrentGame,
  toggleGameCameraMode,
  triggerGameSpecialAction,
} from '../games/gameManager';

const INITIAL_HUD = {
  score: 0,
  health: 100,
  maxHealth: 100,
  healthLabel: 'Health',
  coins: 0,
  totalCoins: 10,
  checkpoints: 0,
  totalCheckpoints: 6,
  progress: 0,
  timer: 0,
  speed: 0,
  altitude: null,
  distanceRemaining: null,
  boostReady: true,
  boostActive: false,
  combo: 1,
  cameraMode: 'chase',
  objectives: null,
  statusNote: '',
};

export default function GameViewport({
  adventureId,
  onCompleteAdventure,
  onReturnToSelection,
  returnLabel = 'Adventures',
}) {
  const mountRef = useRef(null);
  const adventure = ADVENTURE_MAP[adventureId] || ADVENTURE_MAP.rafting;

  const [gameState, setGameState] = useState('loading'); // loading | start | countdown | playing | paused | completed | gameover
  const [countdownText, setCountdownText] = useState('3');
  const [isMuted, setIsMuted] = useState(() => gameAudio.isMuted());
  const [showTouchControls, setShowTouchControls] = useState(true);
  const [gameOverInfo, setGameOverInfo] = useState(null);
  const [hud, setHud] = useState(INITIAL_HUD);

  // Store latest callback ref so game controller never hits stale closure
  const completeCbRef = useRef(onCompleteAdventure);
  completeCbRef.current = onCompleteAdventure;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setGameState('loading');
    setGameOverInfo(null);
    setHud(INITIAL_HUD);

    startAdventureById(adventure.id, container, {
      onStateChange: (nextState) => setGameState(nextState),
      onCountdownTick: (val) => setCountdownText(String(val)),
      onHudUpdate: (nextHud) => setHud((prev) => ({ ...prev, ...nextHud })),
      onComplete: (summary) => {
        completeCbRef.current?.(adventure.id, summary);
      },
      onGameOver: (reason, summary) => {
        setGameOverInfo({ reason, summary });
      },
    });

    return () => {
      stopCurrentGame();
    };
  }, [adventure.id]);

  const handleToggleMute = (e) => {
    e?.currentTarget?.blur();
    const next = !isMuted;
    setIsMuted(next);
    gameAudio.setMuted(next);
  };

  const handleStart = (e) => {
    e?.currentTarget?.blur();
    mountRef.current?.querySelector('canvas')?.focus();
    beginActiveGamePlay();
  };

  const handlePauseResume = (e) => {
    e?.currentTarget?.blur();
    if (gameState === 'playing') pauseCurrentGame();
    else if (gameState === 'paused') resumeCurrentGame();
  };

  const handleRestart = (e) => {
    e?.currentTarget?.blur();
    setGameOverInfo(null);
    setHud(INITIAL_HUD);
    restartCurrentGame();
  };

  const handleBack = () => {
    returnToAdventureSelection(onReturnToSelection);
  };

  const formatTimer = (sec) => {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
  };

  // Hold helper for touch/mouse buttons
  const bindHold = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      setGameControlInput(key, true);
    },
    onPointerUp: () => setGameControlInput(key, false),
    onPointerLeave: () => setGameControlInput(key, false),
    onPointerCancel: () => setGameControlInput(key, false),
  });

  const actionLabel =
    adventure.id === 'rafting'
      ? 'SURGE'
      : adventure.id === 'paragliding'
      ? 'THERMAL'
      : adventure.id === 'zipline'
      ? 'TURBO'
      : adventure.id === 'trekking'
      ? 'JUMP'
      : adventure.id === 'bungee'
      ? 'JUMP!'
      : 'INTERACT';

  const healthLabel =
    adventure.id === 'paragliding' || adventure.id === 'zipline'
      ? 'Stability'
      : adventure.id === 'trekking'
      ? 'Stamina'
      : 'Health';

  return (
    <div className="relative w-full h-[100dvh] min-h-[540px] bg-[#060C0E] overflow-hidden select-none">
      {/* 3D WebGL Canvas Mount */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Top Glassmorphic HUD Container (flows cleanly without overlapping on any viewport) */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-col gap-2 pointer-events-none">
        <div className="flex flex-wrap items-start justify-between gap-2">
          {/* Left HUD Stats */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-2 bg-[#071116]/80 border border-white/15 backdrop-blur-xl rounded-2xl px-3.5 py-2.5 shadow-xl">
          <div className="pr-2 border-r border-white/10">
            <div
              className="text-[10px] uppercase tracking-[0.18em] font-bold"
              style={{ color: adventure.theme.accent }}
            >
              {adventure.shortTitle}
            </div>
            <div className="text-lg sm:text-xl font-mono font-bold text-[#F4F1EA] leading-none">
              {hud.score.toLocaleString()}
              <span className="text-[10px] font-sans text-[#93A69C] ml-1">PTS</span>
            </div>
          </div>

          {/* Health / Stability / Stamina Bar */}
          {adventure.id !== 'camping' && (
            <div className="min-w-[105px] space-y-1 px-1">
              <div className="flex items-center justify-between text-[10px] text-[#E5DFD3]">
                <span className="flex items-center gap-1">
                  <Heart className="w-3 h-3 text-[#FF6B2C]" />
                  <span>{healthLabel}</span>
                </span>
                <span className="font-mono font-semibold">{hud.health}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${hud.health}%`,
                    backgroundColor:
                      hud.health > 50 ? '#4ADE80' : hud.health > 25 ? '#FBBF24' : '#EF4444',
                  }}
                />
              </div>
            </div>
          )}

          {/* Coins & Checkpoints */}
          <div className="flex items-center gap-3 text-xs pl-1">
            <div className="flex items-center gap-1 text-[#FBBF24] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {hud.coins}
                {adventure.id === 'camping' ? `/${hud.totalCoins}` : ''}
              </span>
              {hud.combo > 1 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[#FF6B2C] text-white text-[10px] font-bold animate-pulse">
                  x{hud.combo}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-[#22D3EE] font-semibold">
              <Flag className="w-3.5 h-3.5" />
              <span>
                {hud.checkpoints}/{hud.totalCheckpoints}
              </span>
            </div>
            {hud.altitude !== null && (
              <div className="hidden sm:flex items-center gap-1 text-[#38BDF8] font-mono">
                <span>ALT {hud.altitude}m</span>
              </div>
            )}
            {hud.speed > 0 && (
              <div className="hidden sm:flex items-center gap-1 text-[#4ADE80] font-mono">
                <span>{hud.speed} km/h</span>
              </div>
            )}
            {hud.distanceRemaining !== null && (
              <div className="hidden sm:flex items-center gap-1 text-[#FF6B2C] font-mono">
                <span>{hud.distanceRemaining}m left</span>
              </div>
            )}
            <div className="flex items-center gap-1 text-[#E5DFD3] font-mono">
              <Timer className="w-3.5 h-3.5 text-[#93A69C]" />
              <span>{formatTimer(hud.timer)}</span>
            </div>
          </div>
        </div>

        {/* Right HUD Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          {adventure.id !== 'camping' && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                toggleGameCameraMode();
              }}
              className={`px-3 py-2 rounded-xl border text-[11px] font-semibold backdrop-blur-md flex items-center gap-1.5 cursor-pointer transition ${
                hud.cameraMode === 'pov'
                  ? 'bg-[#22D3EE]/25 border-[#22D3EE] text-[#22D3EE]'
                  : 'bg-[#071116]/80 border-white/15 text-[#E5DFD3] hover:border-white/35'
              }`}
              title="Toggle First-Person GoPro POV (C key)"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{hud.cameraMode === 'pov' ? 'GoPro POV' : 'Chase Cam'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              setShowTouchControls((v) => !v);
            }}
            className="hidden md:inline-flex px-3 py-2 rounded-xl bg-[#071116]/80 border border-white/15 text-[11px] text-[#E5DFD3] hover:border-white/35 backdrop-blur-md cursor-pointer"
          >
            {showTouchControls ? 'Hide Touch Pad' : 'Show Touch Pad'}
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            className="p-2.5 rounded-xl bg-[#071116]/80 border border-white/15 text-[#F4F1EA] hover:border-[#22D3EE] backdrop-blur-md cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-[#FF6B2C]" /> : <Volume2 className="w-4 h-4 text-[#4ADE80]" />}
          </button>

          {(gameState === 'playing' || gameState === 'paused') && (
            <button
              type="button"
              onClick={handlePauseResume}
              className="p-2.5 rounded-xl bg-[#071116]/80 border border-white/15 text-[#F4F1EA] hover:border-[#22D3EE] backdrop-blur-md cursor-pointer"
              aria-label={gameState === 'paused' ? 'Resume game' : 'Pause game'}
            >
              {gameState === 'paused' ? <Play className="w-4 h-4 text-[#4ADE80]" /> : <Pause className="w-4 h-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={handleRestart}
            className="p-2.5 rounded-xl bg-[#071116]/80 border border-white/15 text-[#F4F1EA] hover:border-[#FBBF24] backdrop-blur-md cursor-pointer"
            title="Restart Adventure"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleBack}
            className="px-3.5 py-2 rounded-xl bg-[#071116]/80 border border-white/15 text-xs font-medium text-[#F4F1EA] hover:border-[#FF6B2C] backdrop-blur-md flex items-center gap-1.5 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-[#FF6B2C]" />
            <span className="hidden sm:inline">{returnLabel}</span>
          </button>
          </div>
        </div>

        {/* Progress Bar + Status Note */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex-1 max-w-md bg-[#071116]/75 border border-white/10 backdrop-blur-md rounded-full px-3 py-1.5 flex items-center gap-2.5">
            <span className="text-[10px] uppercase tracking-wider text-[#93A69C] font-semibold">
              Progress
            </span>
            <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${hud.progress}%`,
                  background: `linear-gradient(90deg, ${adventure.theme.accent}, ${adventure.theme.secondary})`,
                }}
              />
            </div>
            <span className="text-[11px] font-mono font-bold text-[#F4F1EA]">{hud.progress}%</span>
          </div>

          {hud.statusNote && (
            <div className="px-3 py-1 rounded-full bg-[#071116]/75 border border-white/10 text-[11px] text-[#E5DFD3] backdrop-blur-md self-start">
              {hud.statusNote}
            </div>
          )}
        </div>

        {/* Camping Objectives Checklist */}
        {adventure.id === 'camping' && hud.objectives && gameState === 'playing' && (
          <div className="bg-[#071116]/85 border border-[#FBBF24]/30 backdrop-blur-xl rounded-2xl p-3.5 space-y-2 max-w-xs self-start">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#FBBF24] font-bold">
              Camp Objectives
            </div>
            <ul className="space-y-1.5 text-xs">
              {hud.objectives.map((obj) => (
                <li
                  key={obj.label}
                  className={`flex items-center gap-2 ${
                    obj.done ? 'text-[#4ADE80] line-through opacity-80' : 'text-[#F4F1EA]'
                  }`}
                >
                  {obj.done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-[#93A69C] shrink-0" />
                  )}
                  <span>{obj.label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* On-Screen Mobile & Touch Controls */}
      {showTouchControls && gameState === 'playing' && (
        <div className="absolute bottom-4 left-4 right-4 z-20 flex items-end justify-between pointer-events-none">
          {/* Left Directional Pad */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              {...bindHold('left')}
              aria-label="Steer Left"
              className="w-14 h-14 rounded-2xl bg-[#071116]/75 active:bg-[#22D3EE]/35 border border-white/20 backdrop-blur-md flex items-center justify-center text-[#F4F1EA] cursor-pointer touch-none"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            {(adventure.id === 'paragliding' || adventure.id === 'trekking' || adventure.id === 'camping' || adventure.id === 'bungee') && (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  {...bindHold('up')}
                  aria-label="Up / Forward"
                  className="w-12 h-12 rounded-xl bg-[#071116]/75 active:bg-[#22D3EE]/35 border border-white/20 backdrop-blur-md flex items-center justify-center text-[#F4F1EA] cursor-pointer touch-none"
                >
                  <ArrowUp className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  {...bindHold('down')}
                  aria-label="Down / Slow"
                  className="w-12 h-12 rounded-xl bg-[#071116]/75 active:bg-[#22D3EE]/35 border border-white/20 backdrop-blur-md flex items-center justify-center text-[#F4F1EA] cursor-pointer touch-none"
                >
                  <ArrowDown className="w-5 h-5" />
                </button>
              </div>
            )}
            <button
              type="button"
              {...bindHold('right')}
              aria-label="Steer Right"
              className="w-14 h-14 rounded-2xl bg-[#071116]/75 active:bg-[#22D3EE]/35 border border-white/20 backdrop-blur-md flex items-center justify-center text-[#F4F1EA] cursor-pointer touch-none"
            >
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>

          {/* Right Special Action Button */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              triggerGameSpecialAction();
            }}
            className="pointer-events-auto px-5 h-14 rounded-2xl border border-white/25 backdrop-blur-md font-bold text-xs tracking-wider text-[#060C0E] flex items-center gap-2 shadow-xl active:scale-95 transition cursor-pointer touch-none"
            style={{
              background: hud.boostReady !== false
                ? `linear-gradient(135deg, ${adventure.theme.accent}, ${adventure.theme.secondary})`
                : 'rgba(30, 41, 59, 0.85)',
              color: hud.boostReady !== false ? '#060C0E' : '#94A3B8',
            }}
          >
            <Zap className="w-4 h-4" />
            <span>{actionLabel}</span>
          </button>
        </div>
      )}

      {/* START BRIEFING OVERLAY */}
      {(gameState === 'start' || gameState === 'loading') && (
        <div className="absolute inset-0 z-30 bg-[#060C0E]/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-3xl bg-[#0B161B]/95 border border-white/15 p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="space-y-2">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.18em] text-[#060C0E]"
                style={{ backgroundColor: adventure.theme.accent }}
              >
                <span>{adventure.title}</span>
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#F4F1EA]">
                Mission Briefing
              </h2>
              <p className="text-sm text-[#E5DFD3]/85 leading-relaxed">
                {adventure.mission}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#070E12] border border-white/10 space-y-2">
              <div className="text-[11px] uppercase tracking-wider text-[#93A69C] font-semibold">
                Controls
              </div>
              <p className="text-xs sm:text-sm text-[#F4F1EA]">{adventure.controlsHint}</p>
              <p className="text-[11px] text-[#93A69C]">
                Mobile touch buttons are also ready on screen.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleStart}
                className="flex-1 py-3.5 px-6 rounded-full font-bold text-sm text-[#060C0E] flex items-center justify-center gap-2 cursor-pointer transition hover:brightness-110 shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${adventure.theme.accent}, ${adventure.theme.secondary})`,
                }}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>LAUNCH {adventure.shortTitle.toUpperCase()}</span>
              </button>
              <button
                type="button"
                onClick={handleBack}
                className="px-5 py-3.5 rounded-full bg-white/5 border border-white/15 text-xs font-semibold text-[#E5DFD3] hover:border-white/35 cursor-pointer"
              >
                {returnLabel === 'Open World' ? 'Back to Open World' : 'Back'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3-2-1-GO! COUNTDOWN OVERLAY */}
      {gameState === 'countdown' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
          <div
            key={countdownText}
            className="animate-badge-pop text-7xl sm:text-8xl font-extrabold font-mono drop-shadow-[0_0_30px_rgba(34,211,238,0.65)]"
            style={{ color: countdownText === 'GO!' ? '#4ADE80' : '#F4F1EA' }}
          >
            {countdownText}
          </div>
        </div>
      )}

      {/* PAUSED OVERLAY */}
      {gameState === 'paused' && (
        <div className="absolute inset-0 z-30 bg-[#060C0E]/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-3xl bg-[#0B161B] border border-white/15 p-6 sm:p-8 text-center space-y-5 shadow-2xl">
            <h2 className="font-editorial text-3xl text-[#F4F1EA]">Game Paused</h2>
            <p className="text-xs text-[#93A69C]">
              Catch your breath! Resume your {adventure.title} run or switch adventures.
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handlePauseResume}
                className="w-full py-3 rounded-full bg-[#4ADE80] text-[#060C0E] font-bold text-sm cursor-pointer"
              >
                Resume Adventure
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="w-full py-3 rounded-full bg-white/5 border border-white/15 text-sm font-medium text-[#F4F1EA] cursor-pointer"
              >
                Restart
              </button>
              <button
                type="button"
                onClick={handleBack}
                className="w-full py-3 rounded-full bg-white/5 border border-white/15 text-sm font-medium text-[#93A69C] hover:text-[#F4F1EA] cursor-pointer"
              >
                Return to {returnLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER OVERLAY */}
      {gameState === 'gameover' && (
        <div className="absolute inset-0 z-30 bg-[#060C0E]/82 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-[#11151B] border border-[#FF6B2C]/45 p-6 sm:p-8 text-center space-y-5 shadow-2xl">
            <div className="text-xs uppercase tracking-[0.2em] text-[#FF6B2C] font-bold">
              Run Ended
            </div>
            <h2 className="font-editorial text-3xl text-[#F4F1EA]">Wipeout! Try Again</h2>
            <p className="text-xs sm:text-sm text-[#E5DFD3]/85">
              {gameOverInfo?.reason || 'You hit an obstacle before finishing the course.'}
            </p>

            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-[#070E12] border border-white/10">
                <div className="text-[#93A69C]">Score</div>
                <div className="font-mono font-bold text-base text-[#F4F1EA]">
                  {gameOverInfo?.summary?.score ?? hud.score}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#070E12] border border-white/10">
                <div className="text-[#93A69C]">Coins</div>
                <div className="font-mono font-bold text-base text-[#FBBF24]">
                  {gameOverInfo?.summary?.coins ?? hud.coins}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#070E12] border border-white/10">
                <div className="text-[#93A69C]">Progress</div>
                <div className="font-mono font-bold text-base text-[#22D3EE]">{hud.progress}%</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleRestart}
                className="flex-1 py-3.5 px-5 rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#F59E0B] text-white font-bold text-sm cursor-pointer"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={handleBack}
                className="flex-1 py-3.5 px-5 rounded-full bg-white/5 border border-white/15 text-sm font-medium text-[#F4F1EA] cursor-pointer"
              >
                Choose Another
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
