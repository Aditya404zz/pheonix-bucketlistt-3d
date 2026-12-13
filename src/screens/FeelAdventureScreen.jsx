import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  ShieldCheck,
  Users,
  Volume2,
  VolumeX,
  Backpack,
  Eye,
} from 'lucide-react';
import { POV_DETAILS } from '../data/rishikeshData';
import { soundscape } from '../utils/ambientAudio';

const DURATION_SEC = 30;

export default function FeelAdventureScreen({ onProceedToSquad }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.55);
  const [currentTime, setCurrentTime] = useState(0);
  const [streamAttached, setStreamAttached] = useState(false);

  const isPlayingRef = useRef(isPlaying);
  const timeRef = useRef(currentTime);
  const volumeRef = useRef(volume);
  isPlayingRef.current = isPlaying;
  volumeRef.current = volume;

  // Render first-person rafting POV into canvas and stream to HTML5 <video>
  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');
    let activeStream = null;

    if (typeof canvas.captureStream === 'function') {
      try {
        activeStream = canvas.captureStream(30);
        video.srcObject = activeStream;
        video.muted = true;
        video.play().catch(() => {});
        setStreamAttached(true);
      } catch {
        setStreamAttached(false);
      }
    }

    let animId;
    let lastTs = performance.now();
    let uiTickAccum = 0;

    const drawFrame = (now) => {
      animId = requestAnimationFrame(drawFrame);
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (isPlayingRef.current) {
        timeRef.current = (timeRef.current + dt) % DURATION_SEC;
        uiTickAccum += dt;
        if (uiTickAccum >= 0.1) {
          uiTickAccum = 0;
          setCurrentTime(timeRef.current);
        }
      }

      const t = timeRef.current;
      const intensity = Math.sin(t * 0.45) * 0.5 + 0.5; // rapid surge intensity
      const bounceY = Math.sin(t * (7 + intensity * 4)) * (6 + intensity * 12);
      const roll = Math.sin(t * 3.1) * (0.02 + intensity * 0.035);

      ctx.save();
      ctx.clearRect(0, 0, 960, 540);
      ctx.translate(480, 270 + bounceY);
      ctx.rotate(roll);
      ctx.translate(-480, -270);

      // Sky
      const sky = ctx.createLinearGradient(0, 0, 0, 260);
      sky.addColorStop(0, '#0C1D18');
      sky.addColorStop(1, '#4C7A6B');
      ctx.fillStyle = sky;
      ctx.fillRect(-40, -40, 1040, 320);

      // Passing left & right Rishikesh canyon cliffs
      ctx.fillStyle = '#142B22';
      ctx.beginPath();
      ctx.moveTo(-40, -40);
      ctx.lineTo(290 + Math.sin(t * 1.4) * 24, 240);
      ctx.lineTo(-40, 420);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#10241C';
      ctx.beginPath();
      ctx.moveTo(1000, -40);
      ctx.lineTo(670 - Math.cos(t * 1.3) * 24, 240);
      ctx.lineTo(1000, 420);
      ctx.closePath();
      ctx.fill();

      // Rushing Ganga river perspective
      const river = ctx.createLinearGradient(0, 235, 0, 580);
      river.addColorStop(0, '#1C6E63');
      river.addColorStop(0.5, '#13524C');
      river.addColorStop(1, '#092B28');
      ctx.fillStyle = river;
      ctx.beginPath();
      ctx.moveTo(290, 238);
      ctx.lineTo(670, 238);
      ctx.lineTo(1020, 580);
      ctx.lineTo(-60, 580);
      ctx.closePath();
      ctx.fill();

      // Animated whitewater surge lines rushing toward camera
      for (let i = 0; i < 24; i++) {
        const p = ((i / 24 + t * (0.45 + intensity * 0.35)) % 1);
        const y = 244 + Math.pow(p, 1.8) * 300;
        const halfW = 140 + p * 340;
        ctx.strokeStyle = `rgba(244, 241, 234, ${0.15 + p * 0.5})`;
        ctx.lineWidth = 1.5 + p * 4;
        ctx.beginPath();
        const waveX = Math.sin(i * 2.3 + t * 5) * (20 + p * 35);
        ctx.moveTo(480 - halfW * 0.5 + waveX, y);
        ctx.quadraticCurveTo(480 + waveX, y - 8 * p, 480 + halfW * 0.5 + waveX, y + 4 * p);
        ctx.stroke();
      }

      // Splash spray droplets when hitting rapid crests
      if (intensity > 0.45) {
        ctx.fillStyle = `rgba(244, 241, 234, ${(intensity - 0.4) * 0.55})`;
        for (let s = 0; s < 22; s++) {
          const sx = 180 + ((s * 97 + Math.floor(t * 140)) % 600);
          const sy = 310 + ((s * 53 + Math.floor(t * 210)) % 180);
          ctx.beginPath();
          ctx.arc(sx, sy, 2 + (s % 4), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Foreground raft bow + safety perimeter rope
      ctx.fillStyle = '#E06432';
      ctx.beginPath();
      ctx.moveTo(150, 580);
      ctx.quadraticCurveTo(480, 415, 810, 580);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#F4F1EA';
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.moveTo(210, 560);
      ctx.quadraticCurveTo(480, 445, 750, 560);
      ctx.stroke();
      ctx.setLineDash([]);

      // Left & Right animated paddles
      const stroke = Math.sin(t * 4.2) * 18;
      ctx.strokeStyle = '#C8F169';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(140, 490);
      ctx.lineTo(75 + stroke, 385 - stroke * 0.5);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(820, 490);
      ctx.lineTo(885 - stroke, 385 + stroke * 0.5);
      ctx.stroke();

      ctx.restore();

      // Subtle HUD rapid label inside POV frame
      ctx.fillStyle = 'rgba(11, 20, 17, 0.72)';
      ctx.fillRect(24, 24, 270, 34);
      ctx.fillStyle = '#C8F169';
      ctx.font = '600 13px Inter, sans-serif';
      const rapidLabel =
        t < 10
          ? 'CALM ENTRY · SHIVPURI PUT-IN'
          : t < 20
          ? 'ROLLERCOASTER RAPID · GRADE III'
          : 'GOLF COURSE WAVE TRAIN · GRADE III';
      ctx.fillText(rapidLabel, 38, 46);
    };

    animId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(animId);
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
      if (video) {
        video.srcObject = null;
      }
      soundscape.stop();
    };
  }, []);

  // Sync Web Audio rapids rush with play & mute state
  useEffect(() => {
    if (isPlaying && !isMuted) {
      soundscape.start('rapids', volumeRef.current);
    } else {
      soundscape.stop();
    }
  }, [isPlaying, isMuted]);

  const handleTogglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    if (videoRef.current) {
      if (next) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    }
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (v > 0 && isMuted) setIsMuted(false);
    if (v === 0) setIsMuted(true);
    soundscape.setVolume(v);
  };

  const handleScrub = (e) => {
    const val = parseFloat(e.target.value);
    timeRef.current = val;
    setCurrentTime(val);
  };

  const formatSec = (s) => {
    const sec = Math.floor(s);
    return `0:${sec < 10 ? '0' : ''}${sec}`;
  };

  return (
    <div className="screen-enter max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs uppercase tracking-[0.2em] text-[#C8F169] font-semibold">
            Feel The Adventure · First-Person POV
          </div>
          <h1 className="font-editorial text-2xl sm:text-4xl text-[#F4F1EA]">
            {POV_DETAILS.title}
          </h1>
          <p className="text-xs text-[#E5DFD3]/75 bg-[#162B23] border border-[#C8F169]/30 inline-block px-3 py-1 rounded-full">
            {POV_DETAILS.footageNotice}
          </p>
        </div>

        <button
          type="button"
          onClick={onProceedToSquad}
          className="px-6 py-3 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] text-xs sm:text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
        >
          <Users className="w-4 h-4" />
          <span>Invite Your Squad</span>
        </button>
      </div>

      {/* Video Player Container */}
      <div className="rounded-3xl overflow-hidden border border-white/15 bg-[#08100D] shadow-2xl">
        <div className="relative aspect-video bg-[#08100D]">
          <canvas
            ref={canvasRef}
            className={`w-full h-full object-cover ${streamAttached ? 'hidden' : 'block'}`}
          />
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-full object-cover ${streamAttached ? 'block' : 'hidden'}`}
          />

          {/* Top Right Preview Tag */}
          <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-[#0B1411]/75 backdrop-blur-md border border-white/15 text-[11px] text-[#F4F1EA]">
            Preview Content · Simulated POV
          </div>

          {/* Center Play Overlay when Paused */}
          {!isPlaying && (
            <button
              type="button"
              onClick={handleTogglePlay}
              className="absolute inset-0 flex items-center justify-center bg-black/35 transition cursor-pointer"
              aria-label="Play POV Video"
            >
              <div className="w-16 h-16 rounded-full bg-[#C8F169] text-[#0B1411] flex items-center justify-center shadow-xl">
                <Play className="w-7 h-7 ml-0.5" fill="currentColor" />
              </div>
            </button>
          )}
        </div>

        {/* Custom HTML5 Video Controls Bar */}
        <div className="px-4 sm:px-6 py-4 bg-[#101B17] border-t border-white/10 space-y-3">
          {/* Timeline Scrubber */}
          <div className="flex items-center gap-3 text-xs font-mono text-[#93A69C]">
            <span>{formatSec(currentTime)}</span>
            <input
              type="range"
              min="0"
              max={DURATION_SEC}
              step="0.1"
              value={currentTime}
              onChange={handleScrub}
              aria-label="Video timeline"
              className="flex-1 accent-[#C8F169] cursor-pointer"
            />
            <span>{formatSec(DURATION_SEC)}</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="px-4 py-2 rounded-full bg-[#C8F169] text-[#0B1411] hover:bg-[#d5f688] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                className="px-3.5 py-2 rounded-full border border-white/15 bg-[#142620] text-xs text-[#F4F1EA] hover:border-[#C8F169] flex items-center gap-1.5 cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#93A69C]" /> : <Volume2 className="w-3.5 h-3.5 text-[#C8F169]" />}
                <span>{isMuted ? 'Sound Off' : 'Rapids Audio On'}</span>
              </button>

              <label className="hidden sm:flex items-center gap-2 text-xs text-[#93A69C]">
                <span>Vol</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-20 accent-[#C8F169] cursor-pointer"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px] text-[#93A69C]">
              <button
                type="button"
                onClick={() => { timeRef.current = 2; setCurrentTime(2); }}
                className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 cursor-pointer"
              >
                0:02 Put-In
              </button>
              <button
                type="button"
                onClick={() => { timeRef.current = 12; setCurrentTime(12); }}
                className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 cursor-pointer"
              >
                0:12 Rollercoaster
              </button>
              <button
                type="button"
                onClick={() => { timeRef.current = 22; setCurrentTime(22); }}
                className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 cursor-pointer"
              >
                0:22 Golf Course
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Details Grid */}
      <div className="space-y-4">
        <p className="text-sm sm:text-base text-[#E5DFD3]/90 max-w-3xl leading-relaxed">
          {POV_DETAILS.description}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-[#121C18] border border-white/10 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C8F169]">
              <Eye className="w-4 h-4" />
              <span>What to Expect</span>
            </div>
            <ul className="space-y-2.5">
              {POV_DETAILS.whatToExpect.map((item) => (
                <li key={item} className="text-xs sm:text-sm text-[#E5DFD3]/85 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C8F169] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#121C18] border border-white/10 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C8F169]">
              <Backpack className="w-4 h-4" />
              <span>Preparation Info</span>
            </div>
            <ul className="space-y-2.5">
              {POV_DETAILS.preparation.map((item) => (
                <li key={item} className="text-xs sm:text-sm text-[#E5DFD3]/85 flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8F169] shrink-0 mt-2" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#121C18] border border-white/10 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C8F169]">
              <ShieldCheck className="w-4 h-4" />
              <span>Provider-Sourced Safety</span>
            </div>
            <ul className="space-y-2.5">
              {POV_DETAILS.safetyInfo.map((item) => (
                <li key={item} className="text-xs sm:text-sm text-[#E5DFD3]/85 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#C8F169] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
