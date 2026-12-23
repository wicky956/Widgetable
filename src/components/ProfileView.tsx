import React, { useState } from 'react';
import {
  Gift,
  LogOut,
  LogIn,
  Copy,
  Check,
  Eye,
  EyeOff,
  ShoppingBag,
  PawPrint,
  Sprout,
  LayoutGrid,
  Activity,
  Palette,
  ChevronRight,
  Bell,
  Ruler,
  MapPin,
  Moon,
  Shield,
  Volume2,
  Vibrate,
  Sparkles,
} from 'lucide-react';
import type { AppStateSnapshot, DistanceUnit, NavTab } from '../types';

interface ProfileViewProps {
  state: AppStateSnapshot;
  distanceUnit: DistanceUnit;
  onChangeDistanceUnit: (unit: DistanceUnit) => void;
  onUpdateDisplayName: (name: string) => void;
  onTogglePermission: (
    key:
      | 'trackingConsent'
      | 'locationAccess'
      | 'sleepDataAccess'
      | 'notificationsEnabled'
      | 'soundEnabled'
      | 'vibrationEnabled'
  ) => void;
  onClaimDailyGift: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenTracker: () => void;
  onOpenWidgetCustomizer: () => void;
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

const UNITS_ORDER: DistanceUnit[] = ['km', 'mile', 'yard'];

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  distanceUnit,
  onChangeDistanceUnit,
  onUpdateDisplayName,
  onTogglePermission,
  onClaimDailyGift,
  onNavigate,
  onOpenTracker,
  onOpenWidgetCustomizer,
  onGoogleSignIn,
  onSignOut,
}) => {
  const [nameInput, setNameInput] = useState(state.user.displayName);
  const [editingName, setEditingName] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);
  const giftClaimed = state.user.lastDailyGiftClaimDate === todayStr;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim()) {
      onUpdateDisplayName(nameInput.trim());
      setEditingName(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(state.user.widgetableCode);
    } catch {
      // clipboard fallback ignored in sandbox
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const cycleUnit = () => {
    const idx = UNITS_ORDER.indexOf(distanceUnit);
    onChangeDistanceUnit(UNITS_ORDER[(idx + 1) % UNITS_ORDER.length]);
  };

  const initials = (state.user.displayName || 'ME').slice(0, 2).toUpperCase();

  return (
    <div className="space-y-5">
      {/* Avatar, name & eye-toggle Widgetable Code header (mirrors ref video 08:28) */}
      <section className="rounded-[32px] bg-white border-2 border-[#DCECD2] p-5 sm:p-6 shadow-[0_5px_0_#DCECD2] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#89E568] to-[#45B321] border-4 border-[#E8F8E0] shadow-sm flex items-center justify-center text-white font-display text-xl font-extrabold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#1C3318] truncate">
                  {state.user.displayName}
                </h1>
                <button
                  type="button"
                  onClick={() => setEditingName((v) => !v)}
                  className="text-[11px] font-bold text-[#3D8B20] bg-[#EAF8E4] px-2.5 py-0.5 rounded-full whitespace-nowrap"
                >
                  {editingName ? 'Cancel' : 'Edit'}
                </button>
              </div>
              <p className="text-xs text-[#5B7254] mt-0.5 truncate">
                {state.user.uid
                  ? state.user.email || 'Signed in with Google'
                  : 'Preview account · Sync with Google anytime'}
              </p>
            </div>
          </div>

          {state.user.uid ? (
            <button
              type="button"
              onClick={onSignOut}
              className="self-start sm:self-auto px-3.5 py-2 rounded-full border-2 border-[#DCECD2] text-xs font-extrabold text-[#385431] hover:bg-[#F3FAF0] flex items-center gap-1.5 shrink-0 min-h-[40px]"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoogleSignIn}
              className="self-start sm:self-auto px-4 py-2 rounded-full bg-[#1C3318] text-white text-xs font-extrabold hover:bg-[#2C4E25] flex items-center gap-1.5 shrink-0 min-h-[40px]"
            >
              <LogIn className="w-3.5 h-3.5" />
              Google Sign-in
            </button>
          )}
        </div>

        {editingName && (
          <form onSubmit={handleSaveName} className="flex gap-2 pt-1">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={40}
              aria-label="Your nickname"
              className="flex-1 px-3.5 py-2.5 rounded-2xl border-2 border-[#DCECD2] bg-[#F8FCF6] text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-[#45B321] text-white text-xs font-extrabold shadow-[0_3px_0_#2F8B15]"
            >
              Save
            </button>
          </form>
        )}

        {/* Eye-toggle Widgetable Code row */}
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F4FAF0] border border-[#DCECD2] px-4 py-3">
          <div>
            <div className="text-[11px] font-bold text-[#5A7452]">My Widgetable Code</div>
            <div className="font-mono text-lg font-extrabold text-[#1C3318] tracking-widest tabular-nums">
              {showCode ? state.user.widgetableCode : '••••••'}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCode((v) => !v)}
              aria-label={showCode ? 'Hide Widgetable code' : 'Show Widgetable code'}
              className="w-10 h-10 rounded-full bg-white border border-[#D4E6CA] text-[#356F20] flex items-center justify-center hover:bg-[#EAF8E4]"
            >
              {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-2 rounded-full bg-[#45B321] text-white text-xs font-extrabold flex items-center gap-1.5 min-h-[40px] shadow-[0_3px_0_#2F8B15] active:translate-y-0.5 active:shadow-none"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </section>

      {/* Bright Lime-Green Widgetable Plus perk card (non-predatory theme studio CTA) */}
      <button
        type="button"
        onClick={() => onNavigate('themes')}
        className="w-full text-left rounded-[30px] p-5 bg-gradient-to-r from-[#57CE31] via-[#4CC12B] to-[#39A91D] text-white shadow-[0_6px_0_#2F8B15] hover:-translate-y-0.5 transition-all flex items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 font-display text-lg font-extrabold">
            <Sparkles className="w-5 h-5 text-[#FFF27A]" />
            Widgetable Plus Studio
          </div>
          <p className="text-xs text-white/90">
            Unlock matching friend themes, custom AI wallpapers &amp; cozy stickers.
          </p>
        </div>
        <span className="px-4 py-2 rounded-full bg-white text-[#297416] text-xs font-extrabold whitespace-nowrap shrink-0 shadow-xs">
          Explore
        </span>
      </button>

      {/* Features 2-row colorful icon grid (mirrors ref video 08:30!) */}
      <section className="rounded-[30px] bg-white border-2 border-[#DCECD2] p-5 space-y-4 shadow-[0_4px_0_#DCECD2]">
        <h2 className="font-display text-base font-extrabold text-[#1C3318]">Features</h2>
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: 'Shop', icon: ShoppingBag, bg: '#FFF1D8', fg: '#D47B1E', action: () => onNavigate('pets') },
            { label: 'Pets', icon: PawPrint, bg: '#FFE8EE', fg: '#D44D73', action: () => onNavigate('pets') },
            { label: 'Garden', icon: Sprout, bg: '#E3F8DD', fg: '#399C1D', action: () => onNavigate('garden') },
            { label: 'Widget', icon: LayoutGrid, bg: '#E5F4FF', fg: '#257EC2', action: onOpenWidgetCustomizer },
            { label: 'Tracker', icon: Activity, bg: '#FFEFE7', fg: '#DC6535', action: onOpenTracker },
            { label: 'Wallpaper', icon: Palette, bg: '#EEEAFF', fg: '#6252D6', action: () => onNavigate('themes') },
            { label: 'Today', icon: Sparkles, bg: '#E7F8F0', fg: '#1D8B62', action: () => onNavigate('today') },
            {
              label: giftClaimed ? 'Claimed' : 'Daily Gift',
              icon: Gift,
              bg: '#FFF6DC',
              fg: '#C78A19',
              action: onClaimDailyGift,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-2xl hover:bg-[#F5FAF2] transition-colors min-h-[76px] justify-center"
              >
                <span
                  className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-2xs"
                  style={{ backgroundColor: item.bg, color: item.fg }}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <span className="text-[11px] font-bold text-[#2D4527] whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Setting list rows with chevrons & tactile green switches */}
      <section className="rounded-[30px] bg-white border-2 border-[#DCECD2] p-5 space-y-1 shadow-[0_4px_0_#DCECD2]">
        <h2 className="font-display text-base font-extrabold text-[#1C3318] mb-2">Setting</h2>

        {/* Distance Unit cycle row */}
        <button
          type="button"
          onClick={cycleUnit}
          className="w-full flex items-center justify-between gap-3 py-3 border-b border-[#EEF4EA] text-left hover:bg-[#F9FCF7] rounded-xl px-2 -mx-2"
        >
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#EAF4FF] text-[#2878BF] flex items-center justify-center">
              <Ruler className="w-4 h-4" />
            </span>
            <div>
              <div className="text-sm font-bold text-[#1C3318]">Units</div>
              <div className="text-[11px] text-[#5B7254]">Tap to switch distance unit</div>
            </div>
          </div>
          <span className="flex items-center gap-1 text-xs font-extrabold text-[#38821D]">
            {distanceUnit}
            <ChevronRight className="w-4 h-4 text-[#89A082]" />
          </span>
        </button>

        {(
          [
            {
              key: 'notificationsEnabled',
              title: 'Notification',
              desc: 'Alerts for Miss You taps & Pin It! notes',
              icon: Bell,
              bg: '#FFF2E6',
              fg: '#D67122',
            },
            {
              key: 'locationAccess',
              title: 'Location Access',
              desc: 'Powers the real-time Distance Widget',
              icon: MapPin,
              bg: '#E8F7FF',
              fg: '#247EC4',
            },
            {
              key: 'sleepDataAccess',
              title: 'Sleep Data Access',
              desc: 'Compares sleep duration with friends',
              icon: Moon,
              bg: '#EFEAFF',
              fg: '#6351D4',
            },
            {
              key: 'trackingConsent',
              title: 'Personalized Tracking',
              desc: 'Daily streak reminders & widget picks',
              icon: Shield,
              bg: '#E8F8E2',
              fg: '#3B971D',
            },
            {
              key: 'soundEnabled',
              title: 'Sound Effects',
              desc: 'Soft glass clink inside Mood Jar',
              icon: Volume2,
              bg: '#FCEEF5',
              fg: '#C7427F',
            },
            {
              key: 'vibrationEnabled',
              title: 'Vibration',
              desc: 'Gentle tap feedback on counters & orbs',
              icon: Vibrate,
              bg: '#EEF2F8',
              fg: '#475E82',
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const enabled = Boolean(state.user.permissions[item.key]);
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 py-3 border-b last:border-b-0 border-[#EEF4EA] px-2 -mx-2"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: item.bg, color: item.fg }}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#1C3318]">{item.title}</div>
                  <div className="text-[11px] text-[#5B7254] truncate">{item.desc}</div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={item.title}
                onClick={() => onTogglePermission(item.key)}
                className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 ${
                  enabled ? 'bg-[#45B321]' : 'bg-[#D2DEC9]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
};
