import React, { useState } from 'react';
import { ChevronLeft, Moon, X } from 'lucide-react';
import type { FriendProfile, UserState } from '../types';
import { computeSleepComparison } from '../utils/widgetMath';

interface SleepModalProps {
  user: UserState;
  friend: FriendProfile | undefined;
  onUpdateSleep: (hours: number, bedtime?: string, goalHours?: number) => void;
  onTogglePermission: () => void;
  onClose: () => void;
}

const SLEEP_STAGES = [
  { label: 'Awake', pct: 8, color: '#FF9E6B' },
  { label: 'REM', pct: 22, color: '#86B6FF' },
  { label: 'Light', pct: 46, color: '#58D69B' },
  { label: 'Deep', pct: 24, color: '#6E7FF3' },
];

export const SleepModal: React.FC<SleepModalProps> = ({
  user,
  friend,
  onUpdateSleep,
  onTogglePermission,
  onClose,
}) => {
  const [bedtime, setBedtime] = useState(user.bedtime || '23:00');
  const [goalHours, setGoalHours] = useState(user.sleepGoalHours || 8);

  const compare = friend
    ? computeSleepComparison(user.sleepHours, friend.sleepHours, friend.name)
    : null;

  const qualityLabel =
    user.sleepHours >= 7.5 ? 'Excellent' : user.sleepHours >= 6 ? 'Restful' : 'Poor';

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-[#EBF9E5] via-[#F6FBF4] to-white flex flex-col overflow-y-auto">
      {/* Top Bar */}
      <div className="sticky top-0 z-10 px-4 sm:px-6 h-14 flex items-center justify-between bg-[#EBF9E5]/90 backdrop-blur-md">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#1A2B1C] shadow-xs"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="font-display text-lg font-extrabold text-[#1A2B1C]">My Sleep</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sleep view"
          className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#1A2B1C] shadow-xs"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="max-w-lg w-full mx-auto px-5 py-6 space-y-6 flex-1">
        {/* Tilted Preview Cards (matches ref video 01:04) */}
        <div className="relative flex flex-col items-center gap-3 py-2">
          <div className="w-full rounded-3xl bg-white shadow-md p-4 -rotate-1 border border-[#E5F2DF]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🐻</span>
                <div>
                  <div className="text-xs font-extrabold text-[#2B8A1F]">{qualityLabel}</div>
                  <div className="text-[11px] text-[#5D7059] tabular-nums">
                    You · {user.sleepHours.toFixed(1)}h
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-[#2B8A1F] tabular-nums">
                {user.sleepQuality}% quality
              </span>
            </div>
            {/* Sleep stage bar */}
            <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
              {SLEEP_STAGES.map((st) => (
                <div
                  key={st.label}
                  style={{ width: `${st.pct}%`, backgroundColor: st.color }}
                  title={`${st.label} ${st.pct}%`}
                />
              ))}
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#667862] mt-2">
              {SLEEP_STAGES.map((st) => (
                <span key={st.label} className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: st.color }} />
                  {st.label}
                </span>
              ))}
            </div>
          </div>

          {friend && compare && (
            <div className="w-full rounded-3xl bg-white shadow-md p-4 rotate-1 border border-[#E0ECFA]">
              <div className="flex items-center justify-between gap-2">
                <div className="text-center flex-1">
                  <div className="text-3xl mb-1">🐻</div>
                  <div className="text-xs font-extrabold text-[#2B8A1F]">You</div>
                  <div className="font-display text-lg font-extrabold text-[#1A2B1C] tabular-nums">
                    {user.sleepHours.toFixed(1)}h
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#FFE68C] text-[#7D4B00] font-display font-extrabold text-xs flex items-center justify-center shadow-xs">
                  VS
                </div>
                <div className="text-center flex-1">
                  <div className="text-3xl mb-1">🐱</div>
                  <div className="text-xs font-extrabold text-[#4B6CB7]">{friend.name}</div>
                  <div className="font-display text-lg font-extrabold text-[#1A2B1C] tabular-nums">
                    {friend.sleepHours.toFixed(1)}h
                  </div>
                </div>
              </div>
              <div className="text-center text-xs font-semibold text-[#54687A] mt-2">
                {compare.winnerLabel}
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-sm font-medium text-[#3C503A]">
          It&apos;s so much fun to track sleep hours and status with friends!
        </p>

        {/* Permission toggle */}
        <div className="rounded-2xl bg-white border border-[#E4EFE0] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Moon className="w-5 h-5 text-[#4B6CB7]" />
            <div>
              <div className="text-sm font-bold text-[#1A2B1C]">Sleep data access</div>
              <div className="text-xs text-[#60735D]">Sync nightly rest with friends</div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={user.permissions.sleepDataAccess}
            onClick={onTogglePermission}
            className={`w-12 h-7 rounded-full p-1 transition-colors ${
              user.permissions.sleepDataAccess ? 'bg-[#45B321]' : 'bg-[#CED8CA]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                user.permissions.sleepDataAccess ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Bedtime & Sleep Goal rows (matches ref video 01:05–01:24) */}
        <div className="space-y-3">
          <div className="rounded-2xl bg-[#F5F7F4] p-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-[#1A2B1C]">When to sleep</div>
              <div className="text-xs text-[#5E705A]">Select the time you usually go to bed</div>
            </div>
            <input
              type="time"
              value={bedtime}
              onChange={(e) => setBedtime(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white border border-[#DCE5D8] font-mono text-sm font-bold text-[#1A2B1C]"
            />
          </div>

          <div className="rounded-2xl bg-[#F5F7F4] p-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-[#1A2B1C]">Sleep goal</div>
              <div className="text-xs text-[#5E705A]">How much time do you plan to sleep?</div>
            </div>
            <select
              value={goalHours}
              onChange={(e) => setGoalHours(Number(e.target.value))}
              className="px-3 py-2 rounded-xl bg-white border border-[#DCE5D8] font-mono text-sm font-bold text-[#1A2B1C]"
            >
              {[5, 6, 7, 8, 9, 10].map((h) => (
                <option key={h} value={h}>
                  {h}h
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl bg-[#F5F7F4] p-4 space-y-2">
            <div className="flex items-center justify-between text-sm font-bold text-[#1A2B1C]">
              <span>Last night&apos;s sleep</span>
              <span className="font-mono text-[#2B8A1F] tabular-nums">
                {user.sleepHours.toFixed(1)}h
              </span>
            </div>
            <input
              type="range"
              min="3"
              max="12"
              step="0.1"
              value={user.sleepHours}
              onChange={(e) => onUpdateSleep(Number(e.target.value), bedtime, goalHours)}
              aria-label="Last night sleep hours"
              className="w-full accent-[#45B321]"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onUpdateSleep(user.sleepHours, bedtime, goalHours);
            onClose();
          }}
          className="w-full py-3.5 rounded-full bg-[#45B321] hover:bg-[#3A9A1B] text-white font-display font-bold text-base shadow-[0_6px_0_#2F8214]"
        >
          Save Sleep Plan
        </button>
      </div>
    </div>
  );
};
