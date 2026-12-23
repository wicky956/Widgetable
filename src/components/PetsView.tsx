import React, { useEffect, useState } from 'react';
import {
  Utensils,
  Bath,
  Gamepad2,
  Moon,
  Sparkles,
  Home,
  Shirt,
  ShoppingBag,
  Users,
  LayoutGrid,
  Egg,
  Copy,
  Check,
  Gift,
} from 'lucide-react';
import type {
  PetCareAction,
  PetFurniture,
  PetOutfit,
  PetState,
} from '../types';
import { ASSET_PATHS } from '../data/seedData';
import { computeHatchProgress } from '../utils/widgetMath';

interface PetsViewProps {
  pets: PetState[];
  activePetId: string;
  coins: number;
  widgetableCode: string;
  onSelectPet: (id: string) => void;
  onCare: (petId: string, action: PetCareAction) => void;
  onHatchNow: (petId: string, skipWithCoins: boolean) => void;
  onSpeedUpEgg: (petId: string, hours: number) => void;
  onSetOutfit: (petId: string, outfit: PetOutfit) => void;
  onToggleFurniture: (petId: string, item: PetFurniture) => void;
  onAdoptEgg: (coParentName: string) => void;
  onOpenWidgetCustomizer: () => void;
  onClaimCoins: (amount: number, label: string) => void;
}

const OUTFITS: { id: PetOutfit; label: string; emoji: string }[] = [
  { id: 'none', label: 'Natural', emoji: '🐾' },
  { id: 'scarf', label: 'Sage Scarf', emoji: '🧣' },
  { id: 'bucket-hat', label: 'Sun Hat', emoji: '👒' },
  { id: 'round-glasses', label: 'Glasses', emoji: '👓' },
  { id: 'bow', label: 'Ribbon Bow', emoji: '🎀' },
];

const FURNITURE: { id: PetFurniture; label: string; emoji: string }[] = [
  { id: 'rug', label: 'Striped Rug', emoji: '🧶' },
  { id: 'plant', label: 'Window Plant', emoji: '🪴' },
  { id: 'fox-plush', label: 'Fox Plush', emoji: '🦊' },
  { id: 'lamp', label: 'Warm Lamp', emoji: '🪔' },
];

const SHOP_ITEMS = [
  { id: 'food-pack', name: 'Cozy Food Basket', emoji: '🍱', price: 20, desc: 'Snacks for your pet' },
  { id: 'bubble-soap', name: 'Bubble Bath Soap', emoji: '🧼', price: 15, desc: 'Sparkly clean fur' },
  { id: 'rainbow-cloud', name: 'Rainbow Cloud Toy', emoji: '🌈', price: 30, desc: '+Joy boost' },
  { id: 'wish-potion', name: 'Egg Wish Potion', emoji: '🧪', price: 45, desc: 'Speeds up hatching' },
];

export const PetsView: React.FC<PetsViewProps> = ({
  pets,
  activePetId,
  coins,
  widgetableCode,
  onSelectPet,
  onCare,
  onHatchNow,
  onSpeedUpEgg,
  onSetOutfit,
  onToggleFurniture,
  onAdoptEgg,
  onOpenWidgetCustomizer,
  onClaimCoins,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [topTab, setTopTab] = useState<'room' | 'shop' | 'coparent'>('room');
  const [roomTab, setRoomTab] = useState<'care' | 'dress' | 'furnish'>('care');
  const [reaction, setReaction] = useState<{ emoji: string; key: number } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const pet = pets.find((p) => p.id === activePetId) || pets[0];
  if (!pet) return null;

  const hatch = computeHatchProgress(pet.hatchAtMs, nowMs);

  const triggerReaction = (emoji: string) => {
    setReaction({ emoji, key: Date.now() });
    window.setTimeout(() => setReaction(null), 1200);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(widgetableCode);
    } catch {
      // clipboard fallback
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Warm Wooden Cottage Header (matches ref video 06:48 "All Pets") */}
      <div className="rounded-[32px] overflow-hidden bg-[#FFF6EA] border-2 border-[#E9CFAF] shadow-sm">
        <div
          className="px-5 pt-4 pb-3 text-center"
          style={{
            background:
              'repeating-linear-gradient(90deg, #C78452 0px, #C78452 36px, #B47141 36px, #B47141 72px)',
          }}
        >
          <div className="inline-block px-5 py-1.5 rounded-full bg-[#FFF7EC] border-2 border-[#9B5E31] font-display text-lg font-extrabold text-[#5E3619] shadow-xs">
            All Pets
          </div>
          <div className="text-[11px] font-bold text-[#FFF6EA] mt-1 tabular-nums">
            🪙 {coins} coins available
          </div>
        </div>

        {/* 4 Cottage Shortcut Icons: Widgets · New eggs · Shop · Co-parenting */}
        <div className="grid grid-cols-4 gap-2 p-3.5 bg-[#FFF6EA]">
          {[
            { label: 'Widgets', icon: LayoutGrid, bg: '#FCEEDC', fg: '#9A5B22', onClick: onOpenWidgetCustomizer },
            { label: 'New eggs', icon: Egg, bg: '#EAF8E6', fg: '#328B1E', onClick: () => { onAdoptEgg('Chloe'); setTopTab('room'); } },
            { label: 'Shop', icon: ShoppingBag, bg: '#FFF0E6', fg: '#C86026', onClick: () => setTopTab(topTab === 'shop' ? 'room' : 'shop') },
            { label: 'Co-parent', icon: Users, bg: '#F2ECFC', fg: '#6844A6', onClick: () => setTopTab(topTab === 'coparent' ? 'room' : 'coparent') },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-white border border-[#EBD6BB] hover:border-[#C78452] transition-colors"
              >
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: item.bg, color: item.fg }}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <span className="text-[11px] font-extrabold text-[#5E3619] whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SHOP SUB-VIEW (striped warm-orange awning, matches ref video 06:55–07:08) */}
      {topTab === 'shop' && (
        <div className="rounded-[32px] overflow-hidden bg-[#FFF9EF] border-2 border-[#EED3AC] shadow-sm">
          <div
            className="h-14 flex items-center justify-between px-5"
            style={{
              background:
                'repeating-linear-gradient(90deg, #FF9D42 0px, #FF9D42 28px, #FFE8CC 28px, #FFE8CC 56px)',
            }}
          >
            <span className="px-4 py-1 rounded-full bg-white font-display font-extrabold text-sm text-[#B85912] shadow-xs">
              Pet Shop
            </span>
            <button
              type="button"
              onClick={() => setTopTab('room')}
              className="px-3.5 py-1 rounded-full bg-white text-xs font-extrabold text-[#5E3619] shadow-xs"
            >
              Back
            </button>
          </div>

          <div className="p-5 space-y-4">
            {/* Daily Spin bonus banner */}
            <div className="rounded-2xl bg-gradient-to-r from-[#FFF0C7] to-[#FFD88A] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center text-[#D47A1E]">
                  <Gift className="w-6 h-6" />
                </span>
                <div>
                  <div className="font-display text-sm font-extrabold text-[#6E3D0C]">
                    Free Daily Coin Spin
                  </div>
                  <div className="text-xs text-[#855119]">Earn +40 coins for snacks &amp; eggs</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onClaimCoins(40, 'Daily Shop Spin · +40 coins')}
                className="px-4 py-2 rounded-full bg-[#E57F1F] text-white text-xs font-extrabold shadow-xs hover:bg-[#CE6E14]"
              >
                Spin
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {SHOP_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#F0DEC2] p-4 text-center space-y-2"
                >
                  <div className="text-4xl">{item.emoji}</div>
                  <div className="text-xs font-extrabold text-[#4E3019]">{item.name}</div>
                  <div className="text-[11px] text-[#8A6D53]">{item.desc}</div>
                  <button
                    type="button"
                    onClick={() => {
                      if (item.id === 'wish-potion' && pet.stage === 'egg') {
                        onSpeedUpEgg(pet.id, 6);
                      } else {
                        onCare(pet.id, item.id === 'bubble-soap' ? 'bathe' : 'feed');
                      }
                    }}
                    className="w-full py-2 rounded-full bg-[#FFC64B] hover:bg-[#F3B52E] text-[#5C3608] text-xs font-extrabold"
                  >
                    Get · {item.price} coins
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CO-PARENTING INVITE PANEL (matches ref video 08:15) */}
      {topTab === 'coparent' && (
        <div className="rounded-[32px] bg-[#FFF8EE] border-2 border-[#E9CFAF] p-6 text-center space-y-4">
          <div className="text-sm font-extrabold text-[#8A4E1F]">
            You can speed up hatching by 3 hours after co-parenting!
          </div>
          <div className="mx-auto flex items-center justify-center gap-4">
            <div className="flex flex-col items-center gap-1">
              <div className="w-16 h-16 rounded-full bg-[#DFF5D2] border-4 border-white shadow-sm flex items-center justify-center text-2xl">
                🐾
              </div>
              <span className="text-xs font-bold text-[#5E3619]">You</span>
            </div>
            <span className="text-2xl">🤝</span>
            <div className="flex flex-col items-center gap-1">
              <div className="w-16 h-16 rounded-full bg-[#FCE8D5] border-2 border-dashed border-[#C78452] flex items-center justify-center text-2xl">
                {pet.coParentName.slice(0, 1)}
              </div>
              <span className="text-xs font-bold text-[#5E3619]">{pet.coParentName}</span>
            </div>
          </div>

          <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white border border-[#EBD6BB] font-mono text-base font-bold text-[#5E3619]">
            <span>{widgetableCode}</span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="px-3 py-1 rounded-full bg-[#FFC64B] text-[#5C3608] text-xs font-sans font-extrabold flex items-center gap-1"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCode ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setTopTab('room')}
              className="text-xs font-bold text-[#8A5A32] hover:underline"
            >
              Back to pet room
            </button>
          </div>
        </div>
      )}

      {/* Pet / Egg Selector Strip */}
      <div className="flex items-center gap-3 overflow-x-auto pb-1">
        {pets.map((p) => (
          <button
            type="button"
            key={p.id}
            onClick={() => {
              onSelectPet(p.id);
              setTopTab('room');
            }}
            className={`shrink-0 flex items-center gap-3 p-2 pr-4 rounded-2xl border-2 transition-colors ${
              p.id === pet.id
                ? 'bg-[#FFF5E4] border-[#D39E56]'
                : 'bg-white border-[#EAE4D9] hover:border-[#D3B68A]'
            }`}
          >
            <img
              src={p.stage === 'egg' ? ASSET_PATHS.eggMeadow : ASSET_PATHS.shibaRoom}
              alt={p.name}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-xl object-cover"
            />
            <div className="text-left">
              <div className="text-sm font-extrabold text-[#3E2715]">{p.name}</div>
              <div className="text-[11px] font-medium text-[#7A5E42] tabular-nums">
                {p.stage === 'egg' ? 'Hatching egg' : `Lv.${p.level} · with ${p.coParentName}`}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* MAIN SCENE: MEADOW EGG HATCHERY (matches ref video 07:56) OR PET ROOM */}
      {topTab === 'room' && pet.stage === 'egg' && (
        <div className="rounded-[34px] overflow-hidden border-2 border-[#BCE5F7] bg-white shadow-sm">
          <div className="relative aspect-[4/3] sm:aspect-[16/10] bg-[#B8E6FA]">
            <img
              src={ASSET_PATHS.eggMeadow}
              alt={`${pet.name} in sunny meadow`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />

            {/* Floating Co-parenting Cloud */}
            <button
              type="button"
              onClick={() => setTopTab('coparent')}
              className="absolute top-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white/95 shadow-md flex items-center gap-2 text-xs font-extrabold text-[#5E3619]"
            >
              <span>Co-parenting:</span>
              <span className="px-2 py-0.5 rounded-full bg-[#FFEED9] text-[#A25E24]">
                {pet.coParentName}
              </span>
              <span className="text-[#45B321]">+ Invite</span>
            </button>

            {/* Wish Potion Badge */}
            <button
              type="button"
              onClick={() => onSpeedUpEgg(pet.id, 6)}
              className="absolute bottom-3 right-3 px-3 py-1.5 rounded-2xl bg-[#FFF6D6]/95 border border-[#EBC66C] shadow-sm text-xs font-extrabold text-[#7B4F0E] flex items-center gap-1"
            >
              🧪 Wish Boost
            </button>
          </div>

          <div className="p-5 space-y-4 bg-gradient-to-b from-[#F5FCEB] to-white">
            <div className="text-center space-y-2">
              <div className="font-display text-xl font-extrabold text-[#2A3F20]">{pet.name}</div>
              <div className="h-3 rounded-full bg-[#E3ECD8] overflow-hidden max-w-sm mx-auto">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#72CF4B] to-[#3EA61C] transition-all"
                  style={{ width: `${hatch.percent}%` }}
                />
              </div>
              <div className="text-xs font-bold text-[#4C6B42] font-mono tabular-nums">
                Time left {hatch.remainingText} · {hatch.percent}%
              </div>
            </div>

            {/* 3 Speed-Up Buttons (matches ref video 07:56: -6h Free, -24h Coins, -1h Boost) */}
            {hatch.isReady ? (
              <button
                type="button"
                onClick={() => onHatchNow(pet.id, false)}
                className="w-full py-3.5 rounded-full bg-[#45B321] hover:bg-[#3A9A1B] text-white font-display font-bold text-base shadow-[0_6px_0_#2F8214] flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                Hatch Egg Now!
              </button>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => onSpeedUpEgg(pet.id, 6)}
                  className="py-3 px-2 rounded-2xl bg-[#FFE082] hover:bg-[#FFD54F] text-[#5C3A06] font-display font-extrabold text-sm shadow-[0_4px_0_#D8AC37] active:translate-y-[2px]"
                >
                  <div>- 6 h</div>
                  <div className="text-[10px] font-sans font-bold opacity-85">Free</div>
                </button>
                <button
                  type="button"
                  onClick={() => onHatchNow(pet.id, true)}
                  className="py-3 px-2 rounded-2xl bg-[#FFB347] hover:bg-[#FFA020] text-[#5C2E04] font-display font-extrabold text-sm shadow-[0_4px_0_#CC7B14] active:translate-y-[2px]"
                >
                  <div>- 24 h</div>
                  <div className="text-[10px] font-sans font-bold opacity-85">60 coins</div>
                </button>
                <button
                  type="button"
                  onClick={() => onSpeedUpEgg(pet.id, 1)}
                  className="py-3 px-2 rounded-2xl bg-[#AEE888] hover:bg-[#97DF68] text-[#225113] font-display font-extrabold text-sm shadow-[0_4px_0_#6FB344] active:translate-y-[2px]"
                >
                  <div>- 1 h</div>
                  <div className="text-[10px] font-sans font-bold opacity-85">Co-parent</div>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {topTab === 'room' && pet.stage !== 'egg' && (
        <div className="bg-white rounded-[34px] border-2 border-[#EDE2D0] overflow-hidden shadow-sm">
          <div className="grid md:grid-cols-2 items-stretch">
            <div className="relative bg-[#F5F0E3] min-h-[270px] aspect-square md:aspect-auto overflow-hidden">
              <img
                src={ASSET_PATHS.shibaRoom}
                alt={pet.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {/* Floating reaction emoji */}
              {reaction && (
                <div
                  key={reaction.key}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl animate-pop-heart pointer-events-none"
                >
                  {reaction.emoji}
                </div>
              )}
              <div className="absolute bottom-3 left-3 right-3 bg-white/92 backdrop-blur-xs rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-[#3E2715] truncate">
                  {pet.name} · Lv.{pet.level}
                </span>
                <span className="font-semibold text-[#7A5E42] whitespace-nowrap">
                  Co-parent: {pet.coParentName}
                </span>
              </div>
            </div>

            <div className="p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-[#3E2715]">
                      {pet.name}
                    </h2>
                    <p className="text-xs text-[#7A5E42] mt-0.5">{pet.lastCareNote}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#EAF8E6] text-[#2F8214] text-xs font-extrabold tabular-nums">
                    XP {pet.xp}/100
                  </span>
                </div>

                {/* Stat bars */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {[
                    { label: 'Hunger', val: pet.hunger, color: '#F09A36' },
                    { label: 'Hygiene', val: pet.hygiene, color: '#4AA8D8' },
                    { label: 'Joy', val: pet.joy, color: '#F06486' },
                    { label: 'Energy', val: pet.energy, color: '#4CB82A' },
                  ].map((s) => (
                    <div key={s.label} className="space-y-1">
                      <div className="flex justify-between font-bold text-[#4C3824] tabular-nums">
                        <span>{s.label}</span>
                        <span>{s.val}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#F1ECE2] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${s.val}%`, backgroundColor: s.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Room sub-tabs */}
                <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#F5EFE6]">
                  {(
                    [
                      { id: 'care', label: 'Care', icon: Utensils },
                      { id: 'dress', label: 'Dress Up', icon: Shirt },
                      { id: 'furnish', label: 'Furnish', icon: Home },
                    ] as const
                  ).map((t) => {
                    const Icon = t.icon;
                    return (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() => setRoomTab(t.id)}
                        className={`py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors ${
                          roomTab === t.id ? 'bg-white text-[#3E2715] shadow-xs' : 'text-[#876D52]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                {roomTab === 'care' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: 'feed', label: 'Feed', emoji: '🍱', icon: Utensils, bg: '#FFF1D9', fg: '#925B14' },
                        { id: 'bathe', label: 'Bathe', emoji: '🫧', icon: Bath, bg: '#E3F5FD', fg: '#1F6D93' },
                        { id: 'play', label: 'Play', emoji: '🎾', icon: Gamepad2, bg: '#FFE6EE', fg: '#AD3152' },
                        { id: 'sleep', label: 'Rest', emoji: '💤', icon: Moon, bg: '#F0E9FC', fg: '#5B3FA0' },
                      ] as const
                    ).map((btn) => {
                      const Icon = btn.icon;
                      return (
                        <button
                          type="button"
                          key={btn.id}
                          onClick={() => {
                            onCare(pet.id, btn.id);
                            triggerReaction(btn.emoji);
                          }}
                          className="py-3 px-4 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-transform active:scale-[0.95] min-h-[48px] shadow-xs"
                          style={{ backgroundColor: btn.bg, color: btn.fg }}
                        >
                          <Icon className="w-4 h-4" />
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {roomTab === 'dress' && (
                  <div className="grid grid-cols-2 gap-2">
                    {OUTFITS.map((o) => (
                      <button
                        type="button"
                        key={o.id}
                        onClick={() => {
                          onSetOutfit(pet.id, o.id);
                          triggerReaction(o.emoji);
                        }}
                        className={`py-2.5 px-3 rounded-2xl border-2 text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5 ${
                          pet.outfit === o.id
                            ? 'bg-[#45B321] border-[#45B321] text-white'
                            : 'bg-[#FAF8F5] border-[#EDE5D8] text-[#4C3824]'
                        }`}
                      >
                        <span>{o.emoji}</span>
                        <span>{o.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                {roomTab === 'furnish' && (
                  <div className="grid grid-cols-2 gap-2">
                    {FURNITURE.map((item) => {
                      const placed = pet.furniture.includes(item.id);
                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => {
                            onToggleFurniture(pet.id, item.id);
                            triggerReaction(item.emoji);
                          }}
                          className={`py-2.5 px-3 rounded-2xl border-2 text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5 ${
                            placed
                              ? 'bg-[#FFF5E2] border-[#D39E56] text-[#5E3814]'
                              : 'bg-[#FAF8F5] border-[#EDE5D8] text-[#7A634C]'
                          }`}
                        >
                          <span>{item.emoji}</span>
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
