import React, { useState } from 'react';
import {
  ChevronLeft,
  Flame,
  Menu,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
  X,
  Calendar,
  Settings,
} from 'lucide-react';
import type { TrackerCounter } from '../types';
import { TRACKER_CATALOG } from '../data/seedData';

interface TrackerModalProps {
  trackers: TrackerCounter[];
  onAdjust: (id: string, delta: number) => void;
  onReset: (id: string) => void;
  onAddTracker: (label: string, emoji: string, goal: number, accentHex: string) => void;
  onDeleteTracker: (id: string) => void;
  onClose: () => void;
}

function getTrackerMood(count: number, label: string) {
  const isWater = label.toLowerCase().includes('drink') || label.toLowerCase().includes('water');
  if (isWater) {
    if (count === 0) return { bg: 'from-[#F7C648] to-[#F39619]', caption: 'water plz', face: '🥺🥤' };
    if (count === 1) return { bg: 'from-[#2BA8FF] to-[#8AD9FF]', caption: 'SOS drink', face: '👨‍⚕️🥤' };
    if (count === 2) return { bg: 'from-[#F5AF19] to-[#F8CE65]', caption: 'Drink Now', face: '🧐🥤' };
    if (count >= 6) return { bg: 'from-[#36C574] to-[#8FE8A9]', caption: 'Hydration pro!', face: '😎💧' };
    return { bg: 'from-[#9A74F7] to-[#CFA8FF]', caption: 'drink some?', face: '👀🥤' };
  }
  const mod = count % 4;
  if (mod === 0) return { bg: 'from-[#8EA6FF] to-[#C8D4FF]', caption: 'The Anticipation', face: '😌' };
  if (mod === 1) return { bg: 'from-[#FF9AC0] to-[#FFD2E3]', caption: 'Good start!', face: '🥰' };
  if (mod === 2) return { bg: 'from-[#6ED6A5] to-[#B7F2D3]', caption: 'On a roll!', face: '🤩' };
  return { bg: 'from-[#FFB25A] to-[#FFE0A6]', caption: 'Streak energy!', face: '🔥' };
}

export const TrackerModal: React.FC<TrackerModalProps> = ({
  trackers,
  onAdjust,
  onReset,
  onAddTracker,
  onDeleteTracker,
  onClose,
}) => {
  const [subView, setSubView] = useState<'counter' | 'catalog' | 'manage' | 'history'>(
    trackers.length > 0 ? 'counter' : 'catalog'
  );
  const [activeId, setActiveId] = useState<string>(trackers[0]?.id || '');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TrackerCounter | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [customLabel, setCustomLabel] = useState('');
  const [customEmoji, setCustomEmoji] = useState('✨');

  const active = trackers.find((t) => t.id === activeId) || trackers[0];
  const mood = active
    ? getTrackerMood(active.count, active.label)
    : { bg: 'from-[#F7C648] to-[#F39619]', caption: 'Let’s track!', face: '✨' };

  const daysInMonth = Array.from({ length: 31 }, (_, i) => i + 1);
  const todayDay = new Date().getDate();

  const handleTapPlus = () => {
    if (!active) return;
    onAdjust(active.id, 1);
    setBurstKey((k) => k + 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto">
      {/* FULL-SCREEN COLOR-SHIFTING COUNTER (matches ref video 02:10–02:45 & 03:35) */}
      {subView === 'counter' && active && (
        <div
          className={`min-h-full bg-gradient-to-b ${mood.bg} text-white flex flex-col justify-between transition-all duration-500 relative overflow-hidden`}
        >
          {/* Falling Droplet / Sparkle Particle Burst */}
          <div key={burstKey} className="pointer-events-none absolute inset-0 overflow-hidden">
            {burstKey > 0 &&
              Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className="absolute text-xl animate-drop-particle"
                  style={{
                    left: `${8 + i * 7.5}%`,
                    top: '-10px',
                    animationDelay: `${(i % 4) * 0.12}s`,
                  }}
                >
                  {active.emoji}
                </span>
              ))}
          </div>

          {/* Header */}
          <div className="relative z-10 px-4 sm:px-6 h-14 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close tracker"
              className="w-10 h-10 rounded-full bg-white/25 backdrop-blur-xs flex items-center justify-center text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="font-display text-lg font-extrabold">My Tracker</h2>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open tracker menu"
              className="w-10 h-10 rounded-full bg-white/25 backdrop-blur-xs flex items-center justify-center text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Switcher Pills */}
          <div className="relative z-10 px-5 flex items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1 flex items-center gap-2 overflow-x-auto pb-1">
              {trackers.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveId(t.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors ${
                    t.id === active.id
                      ? 'bg-white text-[#1C2C1E]'
                      : 'bg-white/25 text-white hover:bg-white/35'
                  }`}
                >
                  {t.emoji} {t.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSubView('catalog')}
                className="px-3 py-1.5 rounded-full bg-white/30 text-white text-xs font-bold shrink-0"
              >
                + Add
              </button>
            </div>
            <div className="flex items-center gap-1 bg-white/25 px-3 py-1.5 rounded-full text-sm font-extrabold tabular-nums shrink-0">
              <Flame className="w-4 h-4 text-[#FFE066] fill-[#FFE066]" />
              {active.streak || 1}
            </div>
          </div>

          {/* Central Character & Count */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-4 px-6 py-8 text-center">
            <div className="flex items-center gap-2 font-display text-5xl font-extrabold tabular-nums drop-shadow-sm">
              <span>{active.emoji}</span>
              <span>{active.count}</span>
            </div>
            <div className="text-lg font-bold text-white/95">{mood.caption}</div>
            <div className="w-36 h-36 rounded-[36px] bg-white/28 backdrop-blur-xs shadow-xl flex items-center justify-center text-6xl animate-float-gentle">
              {mood.face}
            </div>

            {/* Big Circular − / + / ↺ Controls (matches ref video 02:11) */}
            <div className="flex items-center justify-center gap-6 pt-4">
              <button
                type="button"
                onClick={() => onAdjust(active.id, -1)}
                aria-label={`Decrease ${active.label}`}
                className="w-14 h-14 rounded-full bg-white text-[#1A2B1C] shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
              >
                <Minus className="w-6 h-6 stroke-[3]" />
              </button>
              <button
                type="button"
                onClick={handleTapPlus}
                aria-label={`Increase ${active.label}`}
                className="w-20 h-20 rounded-full bg-white text-[#1A2B1C] shadow-xl flex items-center justify-center hover:scale-105 active:scale-90 transition-transform"
              >
                <Plus className="w-10 h-10 stroke-[3]" />
              </button>
              <button
                type="button"
                onClick={() => onReset(active.id)}
                aria-label={`Reset ${active.label}`}
                className="w-14 h-14 rounded-full bg-white text-[#1A2B1C] shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
              >
                <RotateCcw className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* Bottom Today Log Card */}
          <div className="relative z-10 px-5 pb-6 max-w-lg w-full mx-auto">
            <div className="rounded-3xl bg-white/90 text-[#1A2B1C] p-4 shadow-lg space-y-2">
              <div className="text-xs font-extrabold text-[#405242]">Today</div>
              {active.logs && active.logs.length > 0 ? (
                <div className="max-h-24 overflow-y-auto space-y-1.5 soft-scroll">
                  {active.logs.slice(0, 5).map((log) => (
                    <div key={log.id} className="flex items-center justify-between text-xs">
                      <span className="text-[#5C705E] font-mono tabular-nums">
                        {new Date(log.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <span className="font-bold text-[#256D1B]">
                        {active.emoji} {log.delta > 0 ? `+${log.delta}` : log.delta}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6B7E6D] text-center py-2">
                  Tap + to record your first {active.label.toLowerCase()} today!
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RECORD WITH FRIENDS CATALOG (matches ref video 01:28–02:09) */}
      {subView === 'catalog' && (
        <div className="min-h-full bg-gradient-to-b from-[#E5F7D8] to-[#F7FBF4] flex flex-col">
          <div className="sticky top-0 z-10 px-4 sm:px-6 h-14 flex items-center justify-between bg-[#E5F7D8]/90 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setSubView(trackers.length > 0 ? 'counter' : 'catalog')}
              aria-label="Back"
              className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#1A2B1C] shadow-xs"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-display text-lg font-extrabold text-[#1A2B1C]">
              Record with friends
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#1A2B1C] shadow-xs"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="max-w-lg w-full mx-auto px-5 py-4 space-y-5 flex-1">
            <p className="text-xs text-[#4F634D] text-center">
              Select an activity you&apos;d like to record with friends, or create your own.
            </p>

            {/* Custom add box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customLabel.trim()) return;
                onAddTracker(customLabel.trim(), customEmoji, 5, '#45B321');
                setCustomLabel('');
                setSubView('counter');
              }}
              className="rounded-3xl border-2 border-dashed border-[#4CB82A] bg-[#F2FCEC] p-4 flex gap-2"
            >
              <select
                value={customEmoji}
                onChange={(e) => setCustomEmoji(e.target.value)}
                className="px-2 rounded-xl bg-white text-lg"
                aria-label="Activity emoji"
              >
                {['✨', '☕', '🏋️', '📚', '🎮', '🌿', '🍓'].map((em) => (
                  <option key={em} value={em}>
                    {em}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                maxLength={24}
                placeholder="Add your own activity..."
                className="flex-1 px-3 py-2 rounded-xl bg-white text-xs font-semibold outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#45B321] text-white text-xs font-bold"
              >
                Add
              </button>
            </form>

            {/* 2-Column Vibrant Gradient Catalog */}
            <div className="grid grid-cols-2 gap-3.5 pb-6">
              {TRACKER_CATALOG.map((item) => {
                const exists = trackers.some(
                  (t) => t.label.toLowerCase() === item.label.toLowerCase()
                );
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={exists}
                    onClick={() => {
                      onAddTracker(item.label, item.emoji, item.goal, item.accentHex);
                      setSubView('counter');
                    }}
                    className={`rounded-3xl p-4 text-left bg-gradient-to-br ${item.gradient} text-[#1A2B1C] shadow-sm transition-transform hover:scale-[1.02] relative overflow-hidden min-h-[146px] flex flex-col justify-between ${
                      exists ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="text-xs font-extrabold truncate">{item.label}</div>
                    <div className="text-4xl text-center my-1">{item.emoji}</div>
                    <div className="text-[11px] font-bold opacity-85 text-center">
                      {exists ? 'Added' : item.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ACTIVITY MANAGEMENT (matches ref video 03:12–03:33) */}
      {subView === 'manage' && (
        <div className="min-h-full bg-[#F8FAF6] flex flex-col">
          <div className="px-4 sm:px-6 h-14 flex items-center justify-between bg-white border-b border-[#E7EDE3]">
            <button
              type="button"
              onClick={() => setSubView('counter')}
              className="w-10 h-10 rounded-full bg-[#F2F5F0] flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-display text-lg font-extrabold text-[#1A2B1C]">
              Activity Management
            </h2>
            <div className="w-10" />
          </div>

          <div className="max-w-lg w-full mx-auto px-5 py-6 space-y-3">
            {trackers.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl bg-white border border-[#E5ECE2] p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 font-bold text-sm text-[#1A2B1C]">
                  <span className="text-2xl">{t.emoji}</span>
                  <span>{t.label}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(t)}
                  aria-label={`Delete ${t.label}`}
                  className="w-9 h-9 rounded-xl bg-[#FCECEC] text-[#D13F3F] flex items-center justify-center hover:bg-[#FADADA]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() => setSubView('catalog')}
              className="w-full py-3.5 rounded-2xl border-2 border-dashed border-[#4CB82A] bg-[#F1FCEB] text-[#2F8214] font-bold text-sm flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Activity
            </button>
          </div>
        </div>
      )}

      {/* MONTHLY STAMP CALENDAR HISTORY (matches ref video 03:48) */}
      {subView === 'history' && active && (
        <div className="min-h-full bg-[#FFF5F7] flex flex-col">
          <div className="px-4 sm:px-6 h-14 flex items-center justify-between bg-white/90">
            <button
              type="button"
              onClick={() => setSubView('counter')}
              className="w-10 h-10 rounded-full bg-[#F5F0F2] flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-display text-lg font-extrabold text-[#1A2B1C]">History</h2>
            <div className="w-10" />
          </div>

          <div className="max-w-lg w-full mx-auto px-5 py-6 space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white p-4 flex items-center justify-between">
                <span className="text-xs font-bold text-[#5C665E]">Today&apos;s Streak</span>
                <span className="font-display text-2xl font-extrabold text-[#E87A24] tabular-nums">
                  🔥 {active.streak || 1}
                </span>
              </div>
              <div className="rounded-2xl bg-white p-4 flex items-center justify-between">
                <span className="text-xs font-bold text-[#5C665E]">Best Streak</span>
                <span className="font-display text-2xl font-extrabold text-[#D19E1E] tabular-nums">
                  🏆 {Math.max(active.streak || 1, 5)}
                </span>
              </div>
            </div>

            <div className="rounded-3xl bg-[#E12D53] text-white p-5 flex items-center justify-between">
              <span className="text-5xl">{active.emoji}</span>
              <div className="text-right">
                <div className="font-display text-4xl font-extrabold tabular-nums">
                  {active.count}
                </div>
                <div className="text-xs font-bold text-white/85">this month</div>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-5 space-y-3 shadow-xs">
              <div className="text-sm font-extrabold text-[#1A2B1C] flex items-center justify-between">
                <span>{new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' })}</span>
                <span className="text-xs text-[#E12D53]">{active.label}</span>
              </div>
              <div className="grid grid-cols-7 gap-2 text-center">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <span key={`${d}-${i}`} className="text-[10px] font-bold text-[#8A948D]">
                    {d}
                  </span>
                ))}
                {daysInMonth.map((day) => {
                  const isToday = day === todayDay;
                  return (
                    <div
                      key={day}
                      className={`rounded-xl py-2 flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                        isToday
                          ? 'bg-[#FFE5EC] text-[#C82346] ring-2 ring-[#E12D53]'
                          : 'bg-[#F8FAF8] text-[#7D8780]'
                      }`}
                    >
                      <span>{day}</span>
                      <span className="text-xs leading-none">
                        {isToday && active.count > 0 ? active.emoji : '·'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drawer Menu */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-[32px] bg-white p-6 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-[#DCE3DA] mx-auto mb-2" />
            <button
              type="button"
              onClick={() => {
                setSubView('manage');
                setDrawerOpen(false);
              }}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#F4F8F2] text-sm font-bold text-[#1A2B1C] flex items-center gap-3"
            >
              <Settings className="w-5 h-5 text-[#4CB82A]" />
              Activity Management
            </button>
            <button
              type="button"
              onClick={() => {
                setSubView('history');
                setDrawerOpen(false);
              }}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#F4F8F2] text-sm font-bold text-[#1A2B1C] flex items-center gap-3"
            >
              <Calendar className="w-5 h-5 text-[#E12D53]" />
              My History
            </button>
            <button
              type="button"
              onClick={() => {
                setSubView('catalog');
                setDrawerOpen(false);
              }}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#45B321] text-white text-sm font-bold flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add New Activity
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-[28px] bg-white p-6 text-center space-y-4 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-[#1A2B1C]">
              Are you sure you want to delete it?
            </h3>
            <p className="text-xs text-[#5E6E60]">
              All records for {deleteTarget.label} will be removed.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="py-3 rounded-2xl bg-[#F1F5EF] font-bold text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteTracker(deleteTarget.id);
                  setDeleteTarget(null);
                  if (trackers.length <= 1) setSubView('catalog');
                }}
                className="py-3 rounded-2xl bg-[#EE5253] text-white font-bold text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
