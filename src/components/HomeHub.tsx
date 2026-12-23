import React, { useEffect, useState } from 'react';
import {
  Gift,
  Heart,
  MapPin,
  Moon,
  PawPrint,
  Sprout,
  Palette,
  PenTool,
  CalendarHeart,
  Smile,
  Activity,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import type { AppStateSnapshot, NavTab, WidgetKind } from '../types';
import {
  calculateHaversineDistance,
  daysSince,
  formatDistance,
} from '../utils/widgetMath';
import { ASSET_PATHS } from '../data/seedData';

interface HomeHubProps {
  state: AppStateSnapshot;
  onNavigate: (tab: NavTab) => void;
  onSendMissYou: (friendId: string) => void;
  onOpenCustomizer: (type: WidgetKind) => void;
  onOpenPinIt: () => void;
  onOpenSleep: () => void;
  onOpenTracker: () => void;
  onOpenMoodJar: () => void;
  onClaimDailyGift: () => void;
}

interface PromoSlide {
  id: string;
  eyebrow: string;
  title: string;
  cta: string;
  gradient: string;
  accent: string;
  image?: string;
  emoji: string;
  action: () => void;
}

export const HomeHub: React.FC<HomeHubProps> = ({
  state,
  onNavigate,
  onSendMissYou,
  onOpenCustomizer,
  onOpenPinIt,
  onOpenSleep,
  onOpenTracker,
  onOpenMoodJar,
  onClaimDailyGift,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);

  const activeFriends = state.friends.filter((f) => !f.isWaitingInvite);
  const primaryFriend = activeFriends[0] || state.friends[0];
  const activePet = state.pets.find((p) => p.id === state.activePetId) || state.pets[0];
  const distanceKm = primaryFriend
    ? calculateHaversineDistance(
        state.user.myLat,
        state.user.myLon,
        primaryFriend.lat,
        primaryFriend.lon,
        'km'
      )
    : 0;
  const togetherDays = daysSince(state.user.relationshipStartDate, Date.now());
  const todayStr = new Date().toISOString().slice(0, 10);
  const giftClaimed = state.user.lastDailyGiftClaimDate === todayStr;

  const slides: PromoSlide[] = [
    {
      id: 'status-face',
      eyebrow: 'NEW FEATURE',
      title: 'Put your vibe right on their Home Screen!',
      cta: 'Try Status',
      gradient: 'from-[#6FD34E] via-[#45B321] to-[#2F9718]',
      accent: '#FFF6A3',
      image: ASSET_PATHS.shibaRoom,
      emoji: '✨',
      action: () => onNavigate('today'),
    },
    {
      id: 'match-themes',
      eyebrow: 'COZY WALLPAPERS',
      title: 'Match paper-cut & 3D themes with friends',
      cta: 'Browse Themes',
      gradient: 'from-[#6F9EFF] via-[#5A7EF6] to-[#7F6BFF]',
      accent: '#FFE5F1',
      image: ASSET_PATHS.wallpaperPapercut,
      emoji: '🎨',
      action: () => onNavigate('themes'),
    },
    {
      id: 'mood-jar',
      eyebrow: 'DAILY WELLBEING',
      title: 'Drop glossy mood marbles into your shared jar',
      cta: 'Open Jar',
      gradient: 'from-[#FF96B8] via-[#F26E9A] to-[#D45CE0]',
      accent: '#FFF3CC',
      image: ASSET_PATHS.gardenWindow,
      emoji: '🫙',
      action: onOpenMoodJar,
    },
  ];

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % 3);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  const slide = slides[slideIdx];

  return (
    <div className="space-y-5">
      {/* Header row with title & daily gift */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C3318] tracking-tight">
            Explore Widgets
          </h1>
          <p className="text-xs sm:text-sm text-[#4A6842] mt-0.5 tabular-nums">
            {activeFriends.length} friends linked · {state.user.dayStreak}-day streak ·{' '}
            <span className="font-bold text-[#2F8B15]">{state.user.coins} coins</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onClaimDailyGift}
          disabled={giftClaimed}
          className={`px-3.5 py-2.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 min-h-[44px] ${
            giftClaimed
              ? 'bg-white/80 text-[#607958] border border-[#CFE4C3] cursor-default'
              : 'bg-[#45B321] text-white shadow-[0_4px_0_#2F8B15] active:translate-y-0.5 active:shadow-none hover:bg-[#3EA31D]'
          }`}
        >
          <Gift className="w-4 h-4" />
          {giftClaimed ? 'Claimed' : 'Daily Gift'}
        </button>
      </div>

      {/* Promo Carousel Banner (matching ref video Explore top banner) */}
      <div
        className={`relative rounded-[30px] p-5 sm:p-6 bg-gradient-to-r ${slide.gradient} text-white overflow-hidden shadow-[0_10px_24px_rgba(45,102,28,0.18)]`}
      >
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="space-y-2 max-w-[68%]">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/25 backdrop-blur-xs text-[10px] font-extrabold tracking-wider">
              <Sparkles className="w-3 h-3" />
              {slide.eyebrow}
            </span>
            <h2 className="font-display text-lg sm:text-xl font-extrabold leading-tight text-balance">
              {slide.title}
            </h2>
            <button
              type="button"
              onClick={slide.action}
              className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#1E3B16] text-xs font-extrabold shadow-[0_3px_0_rgba(0,0,0,0.14)] active:translate-y-0.5 active:shadow-none hover:bg-[#F5FFF0] transition-all min-h-[38px]"
            >
              {slide.cta}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative shrink-0">
            {slide.image ? (
              <img
                src={slide.image}
                alt={slide.title}
                referrerPolicy="no-referrer"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-4 border-white/80 shadow-md rotate-3"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-white/25 flex items-center justify-center text-4xl">
                {slide.emoji}
              </div>
            )}
          </div>
        </div>

        {/* Carousel dots & prev/next */}
        <div className="relative z-10 flex items-center justify-between mt-4">
          <div className="flex items-center gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setSlideIdx(i)}
                className={`h-2 rounded-full transition-all ${
                  i === slideIdx ? 'w-6 bg-white' : 'w-2 bg-white/45 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
              className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/35 flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
              className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/35 flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 5 Rounded Icon Shortcuts (Shop / Pets / Themes / Garden / Pin It!) */}
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {[
          { label: 'Shop', icon: ShoppingBag, bg: '#FFF0D8', fg: '#D47B1E', border: '#F6D9AC', action: () => onNavigate('pets') },
          { label: 'Pets', icon: PawPrint, bg: '#FFE8EE', fg: '#D44D73', border: '#F9C7D4', action: () => onNavigate('pets') },
          { label: 'Themes', icon: Palette, bg: '#EBEAFF', fg: '#5D54D8', border: '#D1CEF9', action: () => onNavigate('themes') },
          { label: 'Garden', icon: Sprout, bg: '#E3F8DD', fg: '#399C1D', border: '#BEE9B2', action: () => onNavigate('garden') },
          { label: 'Pin It!', icon: PenTool, bg: '#E3F4FF', fg: '#257EC2', border: '#BCE0FA', action: onOpenPinIt },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className="flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-[22px] bg-white border-2 border-[#E3EFDC] hover:border-[#4CB82A]/50 shadow-[0_3px_0_#E3EFDC] active:translate-y-0.5 active:shadow-none transition-all min-h-[76px] justify-center"
            >
              <span
                className="w-11 h-11 rounded-2xl flex items-center justify-center border"
                style={{ backgroundColor: item.bg, color: item.fg, borderColor: item.border }}
              >
                <Icon className="w-5 h-5" />
              </span>
              <span className="text-[11px] font-extrabold text-[#263C21] whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* 2-Column Vibrant Pastel Widget Grid matching Reference Video order */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* 1. Pets (HOT) */}
        <button
          type="button"
          onClick={() => onNavigate('pets')}
          className="relative text-left rounded-[30px] p-5 bg-gradient-to-br from-[#FFF8E8] to-[#FFEFD0] border-2 border-[#F4DFB4] shadow-[0_5px_0_#EDD3A0] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3 min-h-[172px]"
        >
          <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full bg-[#FF6B35] text-white text-[10px] font-extrabold tracking-wider shadow-xs">
            HOT
          </span>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#473114]">Pets</h2>
              <p className="text-xs text-[#795A2E] mt-0.5">
                Co-parent {activePet?.name || 'Mochi'} with {activePet?.coParentName || 'Maya'}
              </p>
            </div>
            <img
              src={activePet?.stage === 'egg' ? ASSET_PATHS.eggMeadow : ASSET_PATHS.shibaRoom}
              alt={activePet?.name || 'Virtual pet'}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover shrink-0 border-3 border-white shadow-sm"
            />
          </div>
          {activePet && (
            <div className="grid grid-cols-3 gap-2 text-[10px] text-[#664B24] tabular-nums">
              {[
                { label: 'Hunger', val: activePet.hunger, color: '#F08C2E' },
                { label: 'Bath', val: activePet.hygiene, color: '#45A3D4' },
                { label: 'Joy', val: activePet.joy, color: '#EA5E84' },
              ].map((s) => (
                <div key={s.label} className="space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>{s.label}</span>
                    <span>{s.val}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/80 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${s.val}%`, backgroundColor: s.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between text-xs text-[#6B4F27] tabular-nums">
            <span className="font-semibold">
              Lv.{activePet?.level || 1} · {activePet?.stage === 'egg' ? 'Hatching egg' : `XP ${activePet?.xp || 0}/100`}
            </span>
            <span className="font-extrabold text-[#C46A16]">Open →</span>
          </div>
        </button>

        {/* 2. Tracker */}
        <button
          type="button"
          onClick={onOpenTracker}
          className="text-left rounded-[30px] p-5 bg-gradient-to-br from-[#FFF2EA] to-[#FFE2D3] border-2 border-[#F5CCBA] shadow-[0_5px_0_#EAC0AD] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3 min-h-[172px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#4B2718]">Tracker</h2>
              <p className="text-xs text-[#824E37] mt-0.5">
                Color-shifting daily counters
              </p>
            </div>
            <span className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#EA6D3B] shadow-xs shrink-0">
              <Activity className="w-6 h-6" />
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {state.trackers.slice(0, 3).map((tr) => (
              <div
                key={tr.id}
                className="rounded-2xl bg-white/90 px-2.5 py-2 border border-white shadow-2xs"
              >
                <div className="text-base leading-none">{tr.emoji}</div>
                <div className="font-display text-lg font-extrabold text-[#331B10] mt-1 tabular-nums">
                  {tr.count}
                </div>
                <div className="text-[10px] font-semibold text-[#7A513F] truncate">{tr.label}</div>
              </div>
            ))}
          </div>
        </button>

        {/* 3. Sleep */}
        <button
          type="button"
          onClick={onOpenSleep}
          className="text-left rounded-[30px] p-5 bg-gradient-to-br from-[#E9FBF7] to-[#D4F5EE] border-2 border-[#B3E5DA] shadow-[0_5px_0_#9ED6CA] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4 min-h-[158px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#153C35]">Sleep</h2>
              <p className="text-xs text-[#3C7066] mt-0.5">
                Compare rest with {primaryFriend?.name || 'Maya'}
              </p>
            </div>
            <span className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#249A83] shadow-xs shrink-0">
              <Moon className="w-6 h-6" />
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 bg-white/75 rounded-2xl px-4 py-2.5 tabular-nums">
            <div>
              <div className="text-[10px] font-bold text-[#467A70] uppercase">You</div>
              <div className="font-display text-xl font-extrabold text-[#153C35]">
                {state.user.sleepHours}h
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#249A83] text-white text-[10px] font-extrabold">
              VS
            </span>
            <div className="text-right">
              <div className="text-[10px] font-bold text-[#467A70] uppercase">
                {primaryFriend?.name || 'Friend'}
              </div>
              <div className="font-display text-xl font-extrabold text-[#1E6B5C]">
                {primaryFriend?.sleepHours ?? 7.5}h
              </div>
            </div>
          </div>
        </button>

        {/* 4. Our days (NEW) */}
        <button
          type="button"
          onClick={() => onNavigate('social')}
          className="relative text-left rounded-[30px] p-5 bg-gradient-to-br from-[#FFF5E7] to-[#FFE7D4] border-2 border-[#F4D2BA] shadow-[0_5px_0_#E8C0A4] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4 min-h-[158px]"
        >
          <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full bg-[#45B321] text-white text-[10px] font-extrabold tracking-wider shadow-xs">
            NEW
          </span>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#492A18]">Our days</h2>
              <p className="text-xs text-[#7E543C] mt-0.5">
                Memories &amp; daily moments
              </p>
            </div>
            <span className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#DE713C] shadow-xs shrink-0">
              <CalendarHeart className="w-6 h-6" />
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-display text-2xl font-extrabold text-[#492A18] tabular-nums">
              {togetherDays.toLocaleString()} days
            </span>
            <span className="text-xs font-extrabold text-[#D05F29]">
              {state.moments.length} moments →
            </span>
          </div>
        </button>

        {/* 5. Miss You */}
        {primaryFriend && (
          <div className="rounded-[30px] p-5 bg-gradient-to-br from-[#FFF0F5] to-[#FFE0EB] border-2 border-[#F4C2D3] shadow-[0_5px_0_#E7B0C3] flex flex-col justify-between gap-4 min-h-[158px]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#4B1B2B]">Miss You</h2>
                <p className="text-xs text-[#84475B] mt-0.5">
                  Tap hearts for {primaryFriend.name}
                </p>
              </div>
              <span className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#E84D79] shadow-xs shrink-0">
                <Heart className="w-6 h-6 fill-[#E84D79]" />
              </span>
            </div>
            <div className="flex items-end justify-between gap-3">
              <span className="font-display text-3xl font-extrabold text-[#4B1B2B] tabular-nums">
                {primaryFriend.missYouCount}
              </span>
              <button
                type="button"
                onClick={() => onSendMissYou(primaryFriend.id)}
                className="px-4 py-2 rounded-full bg-[#E84D79] text-white text-xs font-extrabold shadow-[0_3px_0_#B9345A] active:translate-y-0.5 active:shadow-none hover:bg-[#D93D69] transition-all whitespace-nowrap min-h-[42px]"
              >
                Send Miss You
              </button>
            </div>
          </div>
        )}

        {/* 6. Status (Group of 4 mini-avatars) */}
        <button
          type="button"
          onClick={() => onNavigate('social')}
          className="text-left rounded-[30px] p-5 bg-gradient-to-br from-[#F2EDFF] to-[#E5DBFF] border-2 border-[#CFC0F5] shadow-[0_5px_0_#BFB0E6] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4 min-h-[158px]"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#2D1E52]">Status</h2>
              <p className="text-xs text-[#5E4A8C] mt-0.5">
                Group view of friends
              </p>
            </div>
            <span className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl shadow-xs">
              {state.user.statusEmoji}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {state.friends.slice(0, 4).map((f) => (
              <div key={f.id} className="rounded-2xl bg-white/85 py-2 px-1 text-center shadow-2xs">
                <div className="text-lg leading-none">{f.statusEmoji}</div>
                <div className="text-[10px] font-bold text-[#2D1E52] mt-1 truncate">
                  {f.name}
                </div>
              </div>
            ))}
          </div>
        </button>

        {/* 7. Mood Jar */}
        <button
          type="button"
          onClick={onOpenMoodJar}
          className="text-left rounded-[30px] p-5 bg-gradient-to-br from-[#F8EFFF] to-[#EEDDFF] border-2 border-[#DAC0F2] shadow-[0_5px_0_#C9ACE3] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4 min-h-[152px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#381E52]">Mood Jar</h2>
              <p className="text-xs text-[#6B4E8A] mt-0.5">
                Glossy marbles inside glass
              </p>
            </div>
            <span className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#8B4FD1] shadow-xs shrink-0">
              <Smile className="w-6 h-6" />
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {state.moods.slice(0, 6).map((m) => (
              <span
                key={m.id}
                className="w-9 h-9 rounded-full flex items-center justify-center text-base border-2 border-white shadow-sm glossy-orb"
                style={{ backgroundColor: m.color }}
                title={`${m.authorName}: ${m.label}`}
              >
                {m.emoji}
              </span>
            ))}
          </div>
        </button>

        {/* 8. Mood Bubble */}
        <button
          type="button"
          onClick={onOpenMoodJar}
          className="text-left rounded-[30px] p-5 bg-gradient-to-br from-[#ECF2FF] to-[#DBE6FF] border-2 border-[#BED0FA] shadow-[0_5px_0_#ABBFEA] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4 min-h-[152px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#1E2E54]">Mood Bubble</h2>
              <p className="text-xs text-[#4C6191] mt-0.5">
                Latest feeling check-in
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white text-[#4160A8] text-[10px] font-extrabold shadow-xs">
              {state.moods.length} logged
            </span>
          </div>
          {state.moods[0] ? (
            <div className="flex items-center gap-2.5 bg-white/85 rounded-2xl px-3.5 py-2.5">
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center text-lg glossy-orb shrink-0"
                style={{ backgroundColor: state.moods[0].color }}
              >
                {state.moods[0].emoji}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#1E2E54] truncate">
                  {state.moods[0].label}
                </div>
                <div className="text-[11px] text-[#556B9E] truncate">
                  {state.moods[0].note || state.moods[0].authorName}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs font-semibold text-[#4C6191]">Tap to drop your first bubble</div>
          )}
        </button>

        {/* 9. Pin It! */}
        <button
          type="button"
          onClick={onOpenPinIt}
          className="text-left rounded-[30px] p-5 bg-gradient-to-br from-[#FFF0F6] to-[#FFE2EE] border-2 border-[#F5C1D6] shadow-[0_5px_0_#E6AFC6] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4 min-h-[150px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#4E1A31]">Pin It!</h2>
              <p className="text-xs text-[#874362] mt-0.5">
                Doodles, snaps &amp; sticky notes
              </p>
            </div>
            <span className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#DC4686] shadow-xs shrink-0">
              <PenTool className="w-6 h-6" />
            </span>
          </div>
          <div className="flex items-center justify-between text-xs font-extrabold text-[#B7336B]">
            <span>{state.pins.length} pins sent</span>
            <span>Draw now →</span>
          </div>
        </button>

        {/* 10. Location */}
        <button
          type="button"
          onClick={() => onOpenCustomizer('distance')}
          className="text-left rounded-[30px] p-5 bg-gradient-to-br from-[#E9F6FF] to-[#D4ECFF] border-2 border-[#B3DAFA] shadow-[0_5px_0_#9FC9EB] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4 min-h-[150px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#16364D]">Location</h2>
              <p className="text-xs text-[#3E6A8A] mt-0.5">
                {state.user.myCity} ↔ {primaryFriend?.cityLabel || 'Friend'}
              </p>
            </div>
            <span className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#2481C4] shadow-xs shrink-0">
              <MapPin className="w-6 h-6" />
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-display text-2xl font-extrabold text-[#16364D] tabular-nums">
              {state.user.permissions.locationAccess
                ? formatDistance(distanceKm, 'km')
                : 'Location off'}
            </span>
            <span className="text-xs font-extrabold text-[#1D6BA3]">Customize →</span>
          </div>
        </button>
      </div>
    </div>
  );
};
