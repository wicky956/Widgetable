import React, { useState } from 'react';
import { Heart, MapPin, Plus, Moon, Lock, Smartphone } from 'lucide-react';
import type {
  AppStateSnapshot,
  NavTab,
  WallpaperTheme,
  WidgetPlacement,
} from '../types';
import { calculateHaversineDistance, formatDistance } from '../utils/widgetMath';
import { ASSET_PATHS } from '../data/seedData';

interface PhonePreviewProps {
  state: AppStateSnapshot;
  onSendMissYou: (friendId: string) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenCustomizer: (widget?: WidgetPlacement) => void;
}

export const WallpaperSurface: React.FC<{
  wallpaper: WallpaperTheme;
  className?: string;
}> = ({ wallpaper, className = '' }) => {
  if (wallpaper.imageUrl) {
    return (
      <img
        src={wallpaper.imageUrl}
        alt={wallpaper.title}
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const c0 = wallpaper.layerColors[0] || '#9CB4A4';
  const c1 = wallpaper.layerColors[1] || '#7B9986';
  const c2 = wallpaper.layerColors[2] || '#4E6B58';

  return (
    <div
      className={`w-full h-full relative overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(180deg, ${wallpaper.bgGradientFrom} 0%, ${wallpaper.bgGradientTo} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 360 640"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full absolute inset-0"
        aria-hidden="true"
      >
        {wallpaper.celestialMotif === 'moon' && (
          <path
            d="M210 110a38 38 0 1 0 32 58 30 30 0 1 1-32-58z"
            fill={wallpaper.accentColor}
            opacity="0.9"
          />
        )}
        {wallpaper.celestialMotif === 'sun' && (
          <circle cx="180" cy="155" r="46" fill={wallpaper.accentColor} opacity="0.35" />
        )}
        {wallpaper.celestialMotif === 'stars' && (
          <g fill={wallpaper.accentColor}>
            <circle cx="80" cy="110" r="2.5" />
            <circle cx="140" cy="80" r="2" />
            <circle cx="240" cy="95" r="3" />
            <circle cx="290" cy="145" r="2" />
            <circle cx="110" cy="170" r="1.8" />
            <path d="M215 110a28 28 0 1 0 24 44 22 22 0 1 1-24-44z" />
          </g>
        )}
        {wallpaper.celestialMotif === 'clouds' && (
          <g fill="#FFFFFF" opacity="0.55">
            <ellipse cx="95" cy="150" rx="58" ry="20" />
            <ellipse cx="260" cy="185" rx="64" ry="22" />
          </g>
        )}
        <path
          d="M0 360 Q90 300 180 350 T360 330 L360 640 L0 640 Z"
          fill={c0}
          opacity="0.92"
        />
        <path
          d="M0 440 Q110 380 220 435 T360 410 L360 640 L0 640 Z"
          fill={c1}
          opacity="0.96"
        />
        <path
          d="M0 520 Q120 465 250 515 T360 495 L360 640 L0 640 Z"
          fill={c2}
        />
      </svg>
    </div>
  );
};

export const PhonePreview: React.FC<PhonePreviewProps> = ({
  state,
  onSendMissYou,
  onNavigate,
  onOpenCustomizer,
}) => {
  const [screenMode, setScreenMode] = useState<'lock' | 'home'>('lock');
  const activeWallpaper =
    state.wallpapers.find((w) => w.id === state.user.activeThemeId) || state.wallpapers[0];
  const primaryFriend = state.friends[0];
  const activePet = state.pets.find((p) => p.id === state.activePetId) || state.pets[0];
  const latestPin = state.pins[0];

  const screenWidgets = state.widgets.filter((w) => w.targetScreen === screenMode);

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateStr = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

  const fontClass = (style: WidgetPlacement['fontStyle']) =>
    style === 'serif' ? 'font-serif' : style === 'mono' ? 'font-mono' : 'font-sans';

  const renderWidget = (w: WidgetPlacement) => {
    const friend = state.friends.find((f) => f.id === w.friendId) || primaryFriend;

    if (w.type === 'missYou' && friend) {
      return (
        <div
          key={w.id}
          className={`rounded-2xl p-3 border shadow-sm transition-transform active:scale-[0.98] ${fontClass(w.fontStyle)}`}
          style={{
            backgroundColor: w.bgColor,
            borderColor: w.borderColor,
            color: w.fontColor,
          }}
        >
          <div className="flex items-center justify-between text-[10px] opacity-75">
            <span className="truncate">{friend.name} Miss You</span>
            <Heart className="w-3 h-3 fill-[#DF6D82] text-[#DF6D82]" />
          </div>
          <div className="mt-1 flex items-end justify-between gap-2">
            <span className="font-display text-2xl font-bold leading-none tabular-nums">
              {friend.missYouCount}
            </span>
            <button
              type="button"
              onClick={() => onSendMissYou(friend.id)}
              className="px-2.5 py-1 rounded-full bg-[#DF6D82] text-white text-[10px] font-semibold hover:bg-[#CE586F] transition-colors whitespace-nowrap shrink-0"
              aria-label={`Send Miss You to ${friend.name}`}
            >
              Send +1
            </button>
          </div>
        </div>
      );
    }

    if (w.type === 'distance' && friend) {
      const dist = calculateHaversineDistance(
        state.user.myLat,
        state.user.myLon,
        friend.lat,
        friend.lon,
        w.unit
      );
      return (
        <button
          type="button"
          key={w.id}
          onClick={() => onOpenCustomizer(w)}
          className={`w-full text-left rounded-2xl p-3 border shadow-sm ${fontClass(w.fontStyle)}`}
          style={{
            backgroundColor: w.bgColor,
            borderColor: w.borderColor,
            color: w.fontColor,
          }}
        >
          <div className="flex items-center justify-between text-[10px] opacity-75">
            <span>Distance · {friend.name}</span>
            <MapPin className="w-3 h-3" />
          </div>
          <div className="mt-1.5 font-display text-lg font-bold tabular-nums leading-tight">
            {state.user.permissions.locationAccess ? formatDistance(dist, w.unit) : 'Paused'}
          </div>
          <div className="text-[10px] opacity-70 truncate mt-0.5">
            {state.user.myCity} ↔ {friend.cityLabel}
          </div>
        </button>
      );
    }

    if (w.type === 'pet' && activePet) {
      return (
        <button
          type="button"
          key={w.id}
          onClick={() => onNavigate('pets')}
          className={`w-full text-left rounded-2xl p-2.5 border shadow-sm flex items-center gap-2.5 ${fontClass(w.fontStyle)}`}
          style={{
            backgroundColor: w.bgColor,
            borderColor: w.borderColor,
            color: w.fontColor,
          }}
        >
          <img
            src={activePet.stage === 'egg' ? ASSET_PATHS.eggNest : ASSET_PATHS.shibaRoom}
            alt={activePet.name}
            referrerPolicy="no-referrer"
            className="w-11 h-11 rounded-xl object-cover shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold truncate">{activePet.name}</div>
            <div className="text-[10px] opacity-75 tabular-nums">
              Lv.{activePet.level} · Joy {activePet.joy}%
            </div>
          </div>
        </button>
      );
    }

    if (w.type === 'status' && friend) {
      return (
        <button
          type="button"
          key={w.id}
          onClick={() => onNavigate('social')}
          className={`w-full text-left rounded-2xl p-3 border shadow-sm ${fontClass(w.fontStyle)}`}
          style={{
            backgroundColor: w.bgColor,
            borderColor: w.borderColor,
            color: w.fontColor,
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            <div className="text-center">
              <div className="text-xl leading-none">{state.user.statusEmoji}</div>
              <div className="text-[10px] font-semibold mt-1 truncate">You</div>
              <div className="text-[9px] opacity-70 truncate">{state.user.statusLabel}</div>
            </div>
            <div className="text-center border-l border-black/10 pl-2">
              <div className="text-xl leading-none">{friend.statusEmoji}</div>
              <div className="text-[10px] font-semibold mt-1 truncate">{friend.name}</div>
              <div className="text-[9px] opacity-70 truncate">{friend.statusLabel}</div>
            </div>
          </div>
        </button>
      );
    }

    if (w.type === 'pinIt' && latestPin) {
      return (
        <button
          type="button"
          key={w.id}
          onClick={() => onNavigate('social')}
          className={`w-full text-left rounded-2xl p-3 border shadow-sm ${fontClass(w.fontStyle)}`}
          style={{
            backgroundColor: latestPin.bgColor || w.bgColor,
            borderColor: w.borderColor,
            color: w.fontColor,
          }}
        >
          <div className="flex items-center justify-between text-[10px] opacity-75">
            <span>From {latestPin.authorName}</span>
            <span>{latestPin.emoji}</span>
          </div>
          {latestPin.doodleDataUrl ? (
            <img
              src={latestPin.doodleDataUrl}
              alt="Pinned doodle"
              className="mt-1.5 h-16 w-full object-contain rounded-lg bg-white/80"
            />
          ) : (
            <p className="mt-1 text-xs leading-snug line-clamp-2">{latestPin.text}</p>
          )}
        </button>
      );
    }

    if (w.type === 'sleep' && friend) {
      return (
        <button
          type="button"
          key={w.id}
          onClick={() => onNavigate('wellbeing')}
          className={`w-full text-left rounded-2xl p-3 border shadow-sm ${fontClass(w.fontStyle)}`}
          style={{
            backgroundColor: w.bgColor,
            borderColor: w.borderColor,
            color: w.fontColor,
          }}
        >
          <div className="flex items-center justify-between text-[10px] opacity-75">
            <span>Sleep Compare</span>
            <Moon className="w-3 h-3" />
          </div>
          <div className="mt-1 flex items-center justify-between text-xs font-bold tabular-nums">
            <span>You {state.user.sleepHours}h</span>
            <span>{friend.name} {friend.sleepHours}h</span>
          </div>
        </button>
      );
    }

    return (
      <button
        type="button"
        key={w.id}
        onClick={() => onOpenCustomizer(w)}
        className="w-full text-left rounded-2xl p-3 border shadow-sm"
        style={{ backgroundColor: w.bgColor, borderColor: w.borderColor, color: w.fontColor }}
      >
        <div className="text-[11px] font-semibold truncate">{w.title}</div>
      </button>
    );
  };

  return (
    <aside className="flex flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <div className="text-xs font-semibold text-[#546256]">Live Screen Preview</div>
        <div className="flex items-center gap-1 p-0.5 bg-[#E9EDE4] rounded-lg">
          <button
            type="button"
            onClick={() => setScreenMode('lock')}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors flex items-center gap-1 ${
              screenMode === 'lock' ? 'bg-white text-[#1C241E] shadow-xs' : 'text-[#647366]'
            }`}
          >
            <Lock className="w-3 h-3" />
            Lock
          </button>
          <button
            type="button"
            onClick={() => setScreenMode('home')}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors flex items-center gap-1 ${
              screenMode === 'home' ? 'bg-white text-[#1C241E] shadow-xs' : 'text-[#647366]'
            }`}
          >
            <Smartphone className="w-3 h-3" />
            Home
          </button>
        </div>
      </div>

      {/* Phone frame */}
      <div className="relative mx-auto w-full max-w-[310px] aspect-[9/18] rounded-[42px] p-2.5 bg-[#1D241F] shadow-[0_24px_50px_-20px_rgba(20,28,22,0.35)]">
        <div className="relative w-full h-full rounded-[33px] overflow-hidden flex flex-col">
          {/* Active wallpaper background */}
          <div className="absolute inset-0">
            <WallpaperSurface wallpaper={activeWallpaper} />
            <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/25" />
          </div>

          {/* Dynamic island / notch */}
          <div className="relative z-10 flex justify-center pt-2.5">
            <div className="w-20 h-5 rounded-full bg-black/90" />
          </div>

          {/* Lock clock */}
          {screenMode === 'lock' ? (
            <div className="relative z-10 text-center text-white pt-4 pb-3 drop-shadow-sm">
              <div className="text-[11px] font-medium opacity-90">{dateStr}</div>
              <div className="font-display text-5xl font-bold tracking-tight tabular-nums leading-none mt-0.5">
                {timeStr}
              </div>
            </div>
          ) : (
            <div className="relative z-10 px-4 pt-3 pb-2 flex items-center justify-between text-white text-[11px] font-semibold drop-shadow-sm">
              <span className="tabular-nums">{timeStr}</span>
              <span className="truncate max-w-[140px]">{activeWallpaper.title}</span>
            </div>
          )}

          {/* Placed widgets stack */}
          <div className="relative z-10 flex-1 px-3.5 py-2 space-y-2.5 overflow-y-auto soft-scroll">
            {screenWidgets.length === 0 ? (
              <div className="rounded-2xl p-4 bg-white/85 backdrop-blur-sm text-center text-xs text-[#546256]">
                No widgets placed on {screenMode === 'lock' ? 'Lock' : 'Home'} Screen yet.
              </div>
            ) : (
              screenWidgets.map(renderWidget)
            )}

            <button
              type="button"
              onClick={() => onOpenCustomizer()}
              className="w-full py-2 px-3 rounded-xl bg-white/80 hover:bg-white text-[#1C241E] text-[11px] font-semibold backdrop-blur-sm transition-colors flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add widget
            </button>
          </div>

          {/* Bottom home indicator bar */}
          {screenMode === 'home' && (
            <div className="relative z-10 px-4 pb-2 pt-1">
              <div className="grid grid-cols-4 gap-2 p-2 rounded-2xl bg-white/25 backdrop-blur-md">
                {(['home', 'pets', 'garden', 'social'] as NavTab[]).map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => onNavigate(t)}
                    className="h-9 rounded-xl bg-white/85 text-[10px] font-semibold text-[#1C241E] capitalize hover:bg-white transition-colors"
                  >
                    {t === 'social' ? 'Chat' : t}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="relative z-10 flex justify-center pb-2 pt-1">
            <div className="w-24 h-1 rounded-full bg-white/75" />
          </div>
        </div>
      </div>

      <p className="text-[11px] text-center text-[#647366]">
        Theme: {activeWallpaper.title} · Tap widgets to interact
      </p>
    </aside>
  );
};
