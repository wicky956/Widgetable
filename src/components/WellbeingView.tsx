import React, { useState } from 'react';
import { Moon, MapPin, Plus, Minus, Navigation } from 'lucide-react';
import type {
  AppStateSnapshot,
  DistanceUnit,
  MoodType,
} from '../types';
import { MOOD_OPTIONS } from '../data/seedData';
import {
  calculateHaversineDistance,
  computeSleepComparison,
  formatDistance,
} from '../utils/widgetMath';

interface WellbeingViewProps {
  state: AppStateSnapshot;
  onLogMood: (mood: MoodType, emoji: string, label: string, color: string, note: string) => void;
  onAdjustTracker: (id: string, delta: number) => void;
  onAddTracker: (label: string, emoji: string, goal: number) => void;
  onUpdateSleep: (hours: number) => void;
  onTogglePermission: (key: 'locationAccess' | 'sleepDataAccess') => void;
  onUpdateCoords: (lat: number, lon: number, city: string) => void;
}

export const WellbeingView: React.FC<WellbeingViewProps> = ({
  state,
  onLogMood,
  onAdjustTracker,
  onAddTracker,
  onUpdateSleep,
  onTogglePermission,
  onUpdateCoords,
}) => {
  const [selectedMood, setSelectedMood] = useState(MOOD_OPTIONS[2]);
  const [moodNote, setMoodNote] = useState('');
  const [distUnit, setDistUnit] = useState<DistanceUnit>('km');
  const [geoStatus, setGeoStatus] = useState<string | null>(null);

  const [newTrackerLabel, setNewTrackerLabel] = useState('');
  const [newTrackerEmoji, setNewTrackerEmoji] = useState('✨');

  const compareFriend = state.friends[0];
  const sleepStats = compareFriend
    ? computeSleepComparison(state.user.sleepHours, compareFriend.sleepHours, compareFriend.name)
    : null;

  const handleMoodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogMood(
      selectedMood.mood,
      selectedMood.emoji,
      selectedMood.label,
      selectedMood.color,
      moodNote.trim() || `Feeling ${selectedMood.label.toLowerCase()} right now`
    );
    setMoodNote('');
  };

  const handleUseRealLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is unavailable in this browser.');
      return;
    }
    setGeoStatus('Checking location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onUpdateCoords(pos.coords.latitude, pos.coords.longitude, 'Current Location');
        if (!state.user.permissions.locationAccess) onTogglePermission('locationAccess');
        setGeoStatus('Updated with live GPS coordinates.');
      },
      () => {
        setGeoStatus('Location permission declined — using saved city.');
      }
    );
  };

  const handleAddTracker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrackerLabel.trim()) return;
    onAddTracker(newTrackerLabel.trim(), newTrackerEmoji, 5);
    setNewTrackerLabel('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C241E]">
          Wellbeing &amp; Distance
        </h1>
        <p className="text-sm text-[#5B695E] mt-1">
          Mood Bubble, Mood Jar, sleep comparison, habit counters, and real-time distance.
        </p>
      </div>

      {/* Mood Bubble + Mood Jar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <form
          onSubmit={handleMoodSubmit}
          className="rounded-3xl bg-white border border-[#E4E8DF] p-5 space-y-4"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-[#1C241E]">Mood Bubble</h2>
            <p className="text-xs text-[#5B695E]">Drop a feeling bubble into your shared jar.</p>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {MOOD_OPTIONS.map((m) => (
              <button
                type="button"
                key={m.mood}
                onClick={() => setSelectedMood(m)}
                className={`py-2.5 px-1 rounded-2xl border flex flex-col items-center gap-1 transition-transform active:scale-95 ${
                  selectedMood.mood === m.mood
                    ? 'border-[#1C241E] scale-[1.03]'
                    : 'border-transparent'
                }`}
                style={{ backgroundColor: `${m.color}55` }}
              >
                <span className="text-xl leading-none">{m.emoji}</span>
                <span className="text-[10px] font-semibold text-[#1C241E]">{m.label}</span>
              </button>
            ))}
          </div>

          <input
            type="text"
            value={moodNote}
            onChange={(e) => setMoodNote(e.target.value)}
            maxLength={100}
            placeholder="Add a short reflection (optional)..."
            aria-label="Mood reflection note"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE2D7] bg-[#FAFBF9] text-xs"
          />

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#2E5A38] text-white text-xs font-semibold hover:bg-[#23472B] min-h-[44px]"
          >
            Drop {selectedMood.emoji} {selectedMood.label} into Mood Jar
          </button>
        </form>

        {/* Mood Jar visual vessel */}
        <div className="rounded-3xl bg-[#F5F0FA] border border-[#DDD0EC] p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#2F213E]">Mood Jar</h2>
            <p className="text-xs text-[#614E73] tabular-nums">
              {state.moods.length} bubbles captured together
            </p>
          </div>

          <div className="mx-auto w-full max-w-[260px] rounded-b-[42px] rounded-t-xl border-2 border-[#C5B3DA] bg-white/75 p-4 pt-6 flex flex-wrap-reverse justify-center gap-2 min-h-[150px] relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-4 rounded-md bg-[#C9B3DC] border border-[#A88FC0]" />
            {state.moods.slice(0, 12).map((entry) => (
              <div
                key={entry.id}
                title={`${entry.authorName}: ${entry.label} — ${entry.note}`}
                className="w-11 h-11 rounded-full flex items-center justify-center text-xl shadow-sm border border-white transition-transform hover:scale-110"
                style={{ backgroundColor: entry.color }}
              >
                {entry.emoji}
              </div>
            ))}
          </div>

          {state.moods[0] && (
            <div className="text-xs text-[#4C3B5E] text-center truncate">
              Latest: {state.moods[0].authorName} · {state.moods[0].label} — {state.moods[0].note}
            </div>
          )}
        </div>
      </div>

      {/* Sleep Comparison Widget */}
      {compareFriend && sleepStats && (
        <section className="rounded-3xl bg-[#EEF1F7] border border-[#CFD7E6] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1E2A42] flex items-center gap-2">
                <Moon className="w-5 h-5 text-[#405482]" />
                Sleep Comparison
              </h2>
              <p className="text-xs text-[#505E7A] mt-0.5">{sleepStats.winnerLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => onTogglePermission('sleepDataAccess')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                state.user.permissions.sleepDataAccess
                  ? 'bg-[#405482] text-white'
                  : 'bg-white text-[#405482] border border-[#B8C4DB]'
              }`}
            >
              {state.user.permissions.sleepDataAccess ? 'Sleep access: On' : 'Enable Sleep Access'}
            </button>
          </div>

          {state.user.permissions.sleepDataAccess ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#1E2A42]">
                  <span>You</span>
                  <span className="tabular-nums text-base font-display">
                    {state.user.sleepHours.toFixed(1)}h
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E6EAF2] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#405482] transition-all"
                    style={{ width: `${sleepStats.myPctOfGoal}%` }}
                  />
                </div>
                <input
                  type="range"
                  min="3"
                  max="12"
                  step="0.1"
                  value={state.user.sleepHours}
                  onChange={(e) => onUpdateSleep(Number(e.target.value))}
                  aria-label="Log your sleep hours"
                  className="w-full accent-[#405482]"
                />
              </div>

              <div className="rounded-2xl bg-white p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#1E2A42]">
                  <span>{compareFriend.name}</span>
                  <span className="tabular-nums text-base font-display">
                    {compareFriend.sleepHours.toFixed(1)}h
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E6EAF2] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#7A92C2] transition-all"
                    style={{ width: `${sleepStats.friendPctOfGoal}%` }}
                  />
                </div>
                <div className="text-[11px] text-[#505E7A] tabular-nums">
                  Quality score: {compareFriend.sleepQuality}% · Goal 8h
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#505E7A]">
              Grant Sleep Data access above to compare nightly rest with {compareFriend.name}.
            </p>
          )}
        </section>
      )}

      {/* Activity & Habit Tracker (+/- counters inspired by Video 1 & 2) */}
      <section className="rounded-3xl bg-white border border-[#E4E8DF] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1C241E]">
              Activity &amp; Habit Counters
            </h2>
            <p className="text-xs text-[#5B695E]">
              Tap + or − to log daily routines with friends.
            </p>
          </div>
          <form onSubmit={handleAddTracker} className="flex gap-1.5">
            <select
              value={newTrackerEmoji}
              onChange={(e) => setNewTrackerEmoji(e.target.value)}
              aria-label="Habit emoji"
              className="px-2 py-1.5 rounded-xl border border-[#DCE2D7] bg-[#FAFBF9] text-sm"
            >
              {['✨', '💧', '🏃', '📖', '🧘', '☕', '😂'].map((em) => (
                <option key={em} value={em}>
                  {em}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={newTrackerLabel}
              onChange={(e) => setNewTrackerLabel(e.target.value)}
              maxLength={24}
              placeholder="New habit..."
              aria-label="New habit label"
              className="w-32 sm:w-40 px-2.5 py-1.5 rounded-xl border border-[#DCE2D7] bg-[#FAFBF9] text-xs"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-[#2E5A38] text-white text-xs font-semibold"
            >
              Add
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {state.trackers.map((tr) => (
            <div
              key={tr.id}
              className="rounded-2xl bg-[#FAFBF9] border border-[#E5E9E0] p-4 flex flex-col items-center gap-3 text-center"
            >
              <div className="text-2xl leading-none">{tr.emoji}</div>
              <div>
                <div className="text-sm font-bold text-[#1C241E]">{tr.label}</div>
                <div className="text-[11px] text-[#647366] tabular-nums">Goal {tr.goal}</div>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onAdjustTracker(tr.id, -1)}
                  aria-label={`Decrease ${tr.label}`}
                  className="w-10 h-10 rounded-full bg-white border border-[#DCE2D7] flex items-center justify-center text-[#1C241E] hover:bg-[#EEF2EB]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-display text-2xl font-bold text-[#1C241E] tabular-nums min-w-[28px]">
                  {tr.count}
                </span>
                <button
                  type="button"
                  onClick={() => onAdjustTracker(tr.id, 1)}
                  aria-label={`Increase ${tr.label}`}
                  className="w-10 h-10 rounded-full bg-[#2E5A38] text-white flex items-center justify-center hover:bg-[#23472B]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Distance Widget */}
      <section className="rounded-3xl bg-[#ECF4F7] border border-[#C7DCE5] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A313B] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#366A80]" />
              Real-Time Distance
            </h2>
            <p className="text-xs text-[#4C6875] mt-0.5">
              Origin: {state.user.myCity}
              {geoStatus ? ` · ${geoStatus}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center p-0.5 rounded-xl bg-white/80 border border-[#C7DCE5]">
              {(['km', 'mile', 'yard'] as DistanceUnit[]).map((u) => (
                <button
                  type="button"
                  key={u}
                  onClick={() => setDistUnit(u)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                    distUnit === u ? 'bg-[#366A80] text-white' : 'text-[#4C6875]'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleUseRealLocation}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#C7DCE5] text-[#1A313B] text-xs font-semibold flex items-center gap-1"
            >
              <Navigation className="w-3.5 h-3.5" />
              Use GPS
            </button>
            <button
              type="button"
              onClick={() => onTogglePermission('locationAccess')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                state.user.permissions.locationAccess
                  ? 'bg-[#366A80] text-white'
                  : 'bg-white text-[#366A80]'
              }`}
            >
              {state.user.permissions.locationAccess ? 'Sharing On' : 'Paused'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {state.friends.map((f) => {
            const dist = calculateHaversineDistance(
              state.user.myLat,
              state.user.myLon,
              f.lat,
              f.lon,
              distUnit
            );
            return (
              <div
                key={f.id}
                className="rounded-2xl bg-white/90 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                    style={{ backgroundColor: f.avatarColor }}
                  >
                    {f.initials}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#1A313B] truncate">{f.name}</div>
                    <div className="text-[11px] text-[#4C6875] truncate">{f.cityLabel}</div>
                  </div>
                </div>
                <span className="font-display text-base font-bold text-[#1A313B] tabular-nums whitespace-nowrap">
                  {state.user.permissions.locationAccess ? formatDistance(dist, distUnit) : '—'}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
