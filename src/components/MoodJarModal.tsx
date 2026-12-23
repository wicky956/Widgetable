import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Menu,
  Sparkles,
  Volume2,
  Vibrate,
  X,
  Calendar,
  Maximize2,
} from 'lucide-react';
import type { MoodEntry, MoodType } from '../types';
import { MOOD_IMPACT_CHIPS, MOOD_JAR_ORBS } from '../data/seedData';

interface MoodJarModalProps {
  moods: MoodEntry[];
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  jarStyle: 'classic' | 'blossom' | 'starlight';
  jarSize: 'small' | 'large';
  onLogMood: (
    mood: MoodType,
    emoji: string,
    label: string,
    color: string,
    note: string,
    tags?: string[],
    impacts?: string[]
  ) => void;
  onToggleSetting: (key: 'soundEnabled' | 'vibrationEnabled') => void;
  onChangeJarStyle: (style: 'classic' | 'blossom' | 'starlight') => void;
  onChangeJarSize: (size: 'small' | 'large') => void;
  onClose: () => void;
}

interface MarbleBody {
  id: string;
  emoji: string;
  color: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

function playSoftClink(enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180 + Math.random() * 240, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(760, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch {
    // Web Audio unavailable
  }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const MoodJarModal: React.FC<MoodJarModalProps> = ({
  moods,
  soundEnabled,
  vibrationEnabled,
  jarStyle,
  jarSize,
  onLogMood,
  onToggleSetting,
  onChangeJarStyle,
  onChangeJarSize,
  onClose,
}) => {
  const [view, setView] = useState<'jar' | 'history'>('jar');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedOrb, setSelectedOrb] = useState<(typeof MOOD_JAR_ORBS)[number] | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedImpacts, setSelectedImpacts] = useState<string[]>([]);
  const [note, setNote] = useState('');

  // Physics simulation state for marbles inside the jar
  const bodiesRef = useRef<MarbleBody[]>([]);
  const [, setTick] = useState(0);
  const jarWidth = jarSize === 'large' ? 290 : 246;
  const jarHeight = jarSize === 'large' ? 295 : 250;
  const marbleRadius = jarSize === 'large' ? 19 : 21;

  // Sync existing moods into jar bodies cleanly on mount
  useEffect(() => {
    const existingIds = new Set(bodiesRef.current.map((b) => b.id));
    moods.slice(0, 28).forEach((m, idx) => {
      if (!existingIds.has(m.id)) {
        const col = idx % 5;
        const row = Math.floor(idx / 5);
        bodiesRef.current.push({
          id: m.id,
          emoji: m.emoji,
          color: m.color,
          x: 42 + col * ((jarWidth - 84) / 4) + (Math.random() - 0.5) * 14,
          y: Math.max(36, jarHeight - 30 - row * (marbleRadius * 1.9)),
          vx: (Math.random() - 0.5) * 1.2,
          vy: 0,
          r: marbleRadius,
        });
      }
    });
  }, [moods, jarWidth, jarHeight, marbleRadius]);

  // Smooth requestAnimationFrame gravity + wall/marble bounce physics
  useEffect(() => {
    let rafId = 0;
    const gravity = 0.42;
    const bounce = 0.56;
    const friction = 0.985;

    const step = () => {
      const bodies = bodiesRef.current;
      let moved = false;
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        b.vy += gravity;
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= friction;

        // Bottom wall
        const floorY = jarHeight - b.r - 12;
        if (b.y > floorY) {
          if (Math.abs(b.vy) > 3.2) {
            playSoftClink(soundEnabled);
          }
          b.y = floorY;
          b.vy = -b.vy * bounce;
          if (Math.abs(b.vy) < 0.35) b.vy = 0;
        }
        // Side walls
        const minX = b.r + 18;
        const maxX = jarWidth - b.r - 18;
        if (b.x < minX) {
          b.x = minX;
          b.vx = Math.abs(b.vx) * bounce;
        } else if (b.x > maxX) {
          b.x = maxX;
          b.vx = -Math.abs(b.vx) * bounce;
        }

        if (Math.abs(b.vx) > 0.08 || Math.abs(b.vy) > 0.08) moved = true;
      }

      // Simple circle-circle collision resolution
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i];
          const b = bodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r + 1;
          if (dist > 0 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) / 2;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const relNorm = rvx * nx + rvy * ny;
            if (relNorm < 0) {
              const imp = -relNorm * 0.55;
              a.vx -= imp * nx;
              a.vy -= imp * ny;
              b.vx += imp * nx;
              b.vy += imp * ny;
            }
            moved = true;
          }
        }
      }

      if (moved) {
        setTick((t) => (t + 1) % 100000);
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [jarWidth, jarHeight, soundEnabled]);

  const handleDropSubmit = () => {
    if (!selectedOrb) return;
    const id = `mood-${Date.now()}`;
    bodiesRef.current.push({
      id,
      emoji: selectedOrb.emoji,
      color: selectedOrb.color,
      x: jarWidth / 2 + (Math.random() - 0.5) * 44,
      y: -18,
      vx: (Math.random() - 0.5) * 4.5,
      vy: 1.5,
      r: marbleRadius,
    });
    if (vibrationEnabled && navigator.vibrate) {
      try {
        navigator.vibrate(20);
      } catch {
        // vibrate unsupported
      }
    }
    onLogMood(
      selectedOrb.mood,
      selectedOrb.emoji,
      selectedOrb.label,
      selectedOrb.color,
      note.trim() || `Feeling ${selectedOrb.label.toLowerCase()}`,
      selectedTags,
      selectedImpacts
    );
    setSelectedOrb(null);
    setSelectedTags([]);
    setSelectedImpacts([]);
    setNote('');
  };

  const toggleChip = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const currentMonthIdx = new Date().getMonth();

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-[#EAF5FF] via-[#F2F8FE] to-[#DCECF9] flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-20 px-4 sm:px-6 h-14 flex items-center justify-between bg-[#EAF5FF]/85 backdrop-blur-md">
        {view === 'history' ? (
          <button
            type="button"
            onClick={() => setView('jar')}
            aria-label="Back to jar"
            className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#1C2C3A] shadow-xs"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Mood Jar"
            className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#1C2C3A] shadow-xs"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        <h2 className="font-display text-lg font-extrabold text-[#1A2B3A]">
          {view === 'history' ? 'History' : 'My Mood Jar'}
        </h2>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open jar menu"
          className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#1C2C3A] shadow-xs"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* 12-MONTH JAR SHELF HISTORY (matches ref video 05:56) */}
      {view === 'history' ? (
        <div className="max-w-lg w-full mx-auto px-5 py-6 space-y-6 flex-1">
          <div className="text-center font-display text-lg font-extrabold text-[#1A2B3A]">
            {new Date().getFullYear()}
          </div>
          <div className="grid grid-cols-3 gap-x-4 gap-y-6">
            {MONTHS.map((m, idx) => {
              const isCurrent = idx === currentMonthIdx;
              const jarMoods = isCurrent ? moods.slice(0, 6) : [];
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setView('jar')}
                  className="flex flex-col items-center gap-2"
                >
                  <div className="w-full rounded-b-3xl rounded-t-lg bg-white/80 border-2 border-white shadow-[0_8px_16px_rgba(92,135,178,0.16)] h-24 p-2 pt-3 relative flex flex-wrap-reverse justify-center items-end gap-0.5 overflow-hidden">
                    <div className="w-12 h-2 rounded-sm bg-[#CFD7DE] absolute -top-0.5 left-1/2 -translate-x-1/2" />
                    {jarMoods.map((entry) => (
                      <span
                        key={entry.id}
                        className="w-4 h-4 rounded-full glossy-orb"
                        style={{ backgroundColor: entry.color }}
                      />
                    ))}
                  </div>
                  <span
                    className={`px-3 py-0.5 rounded-full text-xs font-bold ${
                      isCurrent ? 'bg-[#3B82F6] text-white' : 'text-[#4B6175]'
                    }`}
                  >
                    {m}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="max-w-lg w-full mx-auto px-5 py-6 flex-1 flex flex-col items-center justify-between gap-6">
          {/* Interactive Glossy Glass Jar */}
          <div className="relative flex flex-col items-center mt-2">
            {/* Lid */}
            <div
              className={`h-7 rounded-t-xl rounded-b-sm shadow-sm z-10 border border-white/70 ${
                jarStyle === 'starlight'
                  ? 'w-36 bg-gradient-to-b from-[#FFE599] to-[#E3B23C]'
                  : jarStyle === 'blossom'
                  ? 'w-36 bg-gradient-to-b from-[#FFD4E5] to-[#E898B8]'
                  : 'w-36 bg-gradient-to-b from-[#E7ECEF] via-[#CBD4DB] to-[#B7C2CB]'
              }`}
            />

            {/* Jar Vessel */}
            <div
              className="relative -mt-1 overflow-hidden border-[3px] border-white/90 shadow-[0_24px_48px_rgba(92,135,178,0.22),inset_0_0_24px_rgba(255,255,255,0.9)] transition-all duration-300"
              style={{
                width: `${jarWidth}px`,
                height: `${jarHeight}px`,
                borderRadius:
                  jarStyle === 'blossom'
                    ? '46% 46% 40% 40% / 26% 26% 32% 32%'
                    : jarStyle === 'starlight'
                    ? '38px 38px 52px 52px'
                    : '44px 44px 40px 40px',
                background:
                  jarStyle === 'blossom'
                    ? 'linear-gradient(145deg, rgba(255,244,248,0.88), rgba(235,248,255,0.65))'
                    : jarStyle === 'starlight'
                    ? 'linear-gradient(145deg, rgba(236,240,255,0.9), rgba(220,235,255,0.65))'
                    : 'linear-gradient(145deg, rgba(255,255,255,0.86), rgba(220,236,248,0.58))',
              }}
            >
              {/* Glossy Glass Reflection Streaks */}
              <div className="pointer-events-none absolute top-4 left-4 w-5 h-32 rounded-full bg-white/55 blur-[1px]" />
              <div className="pointer-events-none absolute top-10 right-5 w-3 h-20 rounded-full bg-white/40 blur-[1px]" />

              {/* Physics-driven Mood Orbs */}
              {bodiesRef.current.map((b) => (
                <div
                  key={b.id}
                  className="absolute rounded-full flex items-center justify-center glossy-orb select-none pointer-events-none"
                  style={{
                    width: `${b.r * 2}px`,
                    height: `${b.r * 2}px`,
                    left: `${b.x - b.r}px`,
                    top: `${b.y - b.r}px`,
                    background: `radial-gradient(circle at 32% 30%, #ffffffb8, ${b.color} 58%, ${b.color} 100%)`,
                    fontSize: `${Math.round(b.r * 0.95)}px`,
                  }}
                >
                  {b.emoji}
                </div>
              ))}
            </div>
          </div>

          {/* Month + Style/Size Controls (matches ref video 04:58) */}
          <div className="w-full flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => setView('history')}
              className="px-4 py-2 rounded-full bg-white shadow-xs text-xs font-extrabold text-[#2A3C4C] hover:bg-[#F1F8FF]"
            >
              {MONTHS[currentMonthIdx]} {new Date().getFullYear()}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangeJarStyle(
                    jarStyle === 'classic'
                      ? 'blossom'
                      : jarStyle === 'blossom'
                      ? 'starlight'
                      : 'classic'
                  )
                }
                aria-label="Switch jar style"
                className="w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#9353D3] hover:bg-[#F6EEFF]"
              >
                <Sparkles className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeJarSize(jarSize === 'small' ? 'large' : 'small')}
                aria-label="Toggle jar size"
                className="w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#2B3D4D] hover:bg-[#F1F8FF]"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom 5 Glossy Mood Orbs Dock */}
          <div className="w-full rounded-[28px] bg-white shadow-[0_10px_28px_rgba(74,118,168,0.14)] p-4 space-y-3">
            <div className="grid grid-cols-5 gap-2">
              {MOOD_JAR_ORBS.map((orb) => (
                <button
                  key={orb.mood}
                  type="button"
                  onClick={() => setSelectedOrb(orb)}
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <span
                    className="w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-2xl sm:text-3xl glossy-orb transition-transform group-hover:scale-110 active:scale-95"
                    style={{
                      background: `radial-gradient(circle at 32% 28%, ${orb.gradientFrom}, ${orb.gradientTo})`,
                    }}
                  >
                    {orb.emoji}
                  </span>
                  <span className="text-[11px] font-bold text-[#3D5062]">{orb.label}</span>
                </button>
              ))}
            </div>
            <div className="text-center text-xs font-semibold text-[#5C7288] pt-1">
              Tap a mood bubble to drop it into the jar!
            </div>
          </div>
        </div>
      )}

      {/* Color-Matched Mood Reflection Entry Sheet (matches ref video 05:00 & 05:08) */}
      {selectedOrb && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between p-6 overflow-y-auto transition-colors"
          style={{ backgroundColor: selectedOrb.sheetBg }}
        >
          <div className="max-w-lg w-full mx-auto space-y-6">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedOrb(null)}
                className="text-sm font-bold text-[#384A58]"
              >
                Cancel
              </button>
            </div>

            <div className="text-center space-y-2">
              <div
                className="mx-auto w-24 h-24 rounded-full flex items-center justify-center text-5xl glossy-orb animate-float-gentle"
                style={{
                  background: `radial-gradient(circle at 32% 28%, ${selectedOrb.gradientFrom}, ${selectedOrb.gradientTo})`,
                }}
              >
                {selectedOrb.emoji}
              </div>
              <h3 className="font-display text-2xl font-extrabold text-[#1E2C36]">
                {selectedOrb.label}
              </h3>
            </div>

            <div className="space-y-2.5">
              <div className="text-sm font-bold text-[#273844]">
                What best describes this feeling?
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedOrb.tags.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleChip(selectedTags, setSelectedTags, tag)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                        active
                          ? 'bg-[#1D2D36] text-white'
                          : 'bg-white/90 text-[#2A3B47] hover:bg-white'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-sm font-bold text-[#273844]">
                What&apos;s having the biggest impact on you?
              </div>
              <div className="flex flex-wrap gap-2">
                {MOOD_IMPACT_CHIPS.map((imp) => {
                  const active = selectedImpacts.includes(imp);
                  return (
                    <button
                      key={imp}
                      type="button"
                      onClick={() => toggleChip(selectedImpacts, setSelectedImpacts, imp)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                        active
                          ? 'bg-[#1D2D36] text-white'
                          : 'bg-white/90 text-[#2A3B47] hover:bg-white'
                      }`}
                    >
                      {imp}
                    </button>
                  );
                })}
              </div>
            </div>

            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              maxLength={140}
              placeholder="Make a note..."
              className="w-full rounded-2xl bg-black/5 px-4 py-3 text-sm text-[#1E2C36] placeholder:text-[#4D6170] outline-none"
            />
          </div>

          <div className="max-w-lg w-full mx-auto pt-4">
            <button
              type="button"
              onClick={handleDropSubmit}
              className="w-full py-3.5 rounded-full text-white font-display font-bold text-base shadow-md"
              style={{ backgroundColor: selectedOrb.btnColor }}
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Drawer Menu (Sound / Vibration / History — matches ref video 05:37) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-[32px] bg-white p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-[#DCE3DA] mx-auto" />
            <div className="text-xs font-bold text-[#6B7A6E]">General</div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3 font-bold text-sm text-[#1A2B1C]">
                <Volume2 className="w-5 h-5 text-[#4CB82A]" />
                Sound
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                onClick={() => onToggleSetting('soundEnabled')}
                className={`w-12 h-7 rounded-full p-1 transition-colors ${
                  soundEnabled ? 'bg-[#45B321]' : 'bg-[#D0D7CE]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    soundEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3 font-bold text-sm text-[#1A2B1C]">
                <Vibrate className="w-5 h-5 text-[#4CB82A]" />
                Vibration
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={vibrationEnabled}
                onClick={() => onToggleSetting('vibrationEnabled')}
                className={`w-12 h-7 rounded-full p-1 transition-colors ${
                  vibrationEnabled ? 'bg-[#45B321]' : 'bg-[#D0D7CE]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    vibrationEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setView('history');
                setDrawerOpen(false);
              }}
              className="w-full flex items-center justify-between py-3 px-4 rounded-2xl bg-[#F4F8F2] text-sm font-bold text-[#1A2B1C]"
            >
              <span className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-[#3B82F6]" />
                My History (12-month shelf)
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
