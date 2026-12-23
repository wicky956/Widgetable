import React, { useState } from 'react';
import { Droplets, Sun, Sparkles, Sprout, ShieldAlert, LayoutGrid, Flower2 } from 'lucide-react';
import type { GardenPlant, PlantCareItem, PlantSpecies } from '../types';
import { ASSET_PATHS } from '../data/seedData';

interface GardenViewProps {
  plants: GardenPlant[];
  onCarePlant: (plantId: string, item: PlantCareItem) => void;
  onPlantSeed: (name: string, species: PlantSpecies) => void;
}

const SEED_PACKETS: { species: PlantSpecies; label: string; emoji: string; defaultName: string; bg: string }[] = [
  { species: 'daisy', label: 'Flower', emoji: '🌸', defaultName: 'Lily Blossom', bg: '#FFEAF0' },
  { species: 'mint', label: 'Houseplant', emoji: '🪴', defaultName: 'Sage Mint', bg: '#E6F8E8' },
  { species: 'tulip', label: 'Fruit', emoji: '🍓', defaultName: 'Sweet Berry', bg: '#FFF1D9' },
  { species: 'ivy', label: 'Moon Ivy', emoji: '🍃', defaultName: 'Silver Ivy', bg: '#E8F3FA' },
];

export const GardenView: React.FC<GardenViewProps> = ({
  plants,
  onCarePlant,
  onPlantSeed,
}) => {
  const [selectedId, setSelectedId] = useState<string>(plants[0]?.id || '');
  const [careTab, setCareTab] = useState<'care' | 'speed'>('care');
  const [showSeeds, setShowSeeds] = useState(false);
  const [activeAnim, setActiveAnim] = useState<{ kind: PlantCareItem; key: number } | null>(null);

  const activePlant = plants.find((p) => p.id === selectedId) || plants[0];

  const handleCareWithAnim = (item: PlantCareItem) => {
    if (!activePlant) return;
    onCarePlant(activePlant.id, item);
    setActiveAnim({ kind: item, key: Date.now() });
    window.setTimeout(() => setActiveAnim(null), 1400);
  };

  return (
    <div className="space-y-5">
      {/* Warm Wood "All Plants" Header (matches ref video 08:41) */}
      <div className="rounded-[32px] overflow-hidden bg-[#FFF9EE] border-2 border-[#E6D4AC] shadow-sm">
        <div
          className="px-5 pt-4 pb-3 text-center"
          style={{
            background:
              'repeating-linear-gradient(90deg, #98BF56 0px, #98BF56 36px, #87AD47 36px, #87AD47 72px)',
          }}
        >
          <div className="inline-block px-5 py-1.5 rounded-full bg-[#FFFDF5] border-2 border-[#5D7E29] font-display text-lg font-extrabold text-[#3E5815]">
            All Plants
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 p-3.5 bg-[#FFF9EE]">
          <button
            type="button"
            onClick={() => setShowSeeds(false)}
            className={`flex flex-col items-center gap-1 p-2.5 rounded-2xl border transition-colors ${
              !showSeeds ? 'bg-white border-[#7FB13D]' : 'bg-white/75 border-[#EADBB8]'
            }`}
          >
            <span className="w-9 h-9 rounded-xl bg-[#EAF8E6] text-[#358A1E] flex items-center justify-center">
              <LayoutGrid className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-extrabold text-[#3E5815]">Greenhouse</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSeeds(true)}
            className={`flex flex-col items-center gap-1 p-2.5 rounded-2xl border transition-colors ${
              showSeeds ? 'bg-white border-[#7FB13D]' : 'bg-white/75 border-[#EADBB8]'
            }`}
          >
            <span className="w-9 h-9 rounded-xl bg-[#FFF0D9] text-[#A86A1E] flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-extrabold text-[#3E5815]">Seeds</span>
          </button>

          <button
            type="button"
            onClick={() => handleCareWithAnim('fertilizer')}
            className="flex flex-col items-center gap-1 p-2.5 rounded-2xl bg-white/75 border border-[#EADBB8] hover:border-[#7FB13D]"
          >
            <span className="w-9 h-9 rounded-xl bg-[#FCEEF4] text-[#B83E6A] flex items-center justify-center">
              <Flower2 className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-extrabold text-[#3E5815]">Boost</span>
          </button>
        </div>
      </div>

      {/* Seed Packets Shelf (matches ref video 10:07) */}
      {showSeeds && (
        <div className="rounded-[32px] bg-[#FFF8EA] border-2 border-[#E6D4AC] p-5 space-y-4">
          <div className="text-center font-display text-base font-extrabold text-[#4E3818]">
            Pick a seed species to plant now!
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SEED_PACKETS.map((s) => (
              <button
                key={s.species}
                type="button"
                onClick={() => {
                  onPlantSeed(s.defaultName, s.species);
                  setShowSeeds(false);
                }}
                className="rounded-3xl p-4 flex flex-col items-center gap-2 border-2 border-white shadow-xs hover:scale-[1.03] transition-transform"
                style={{ backgroundColor: s.bg }}
              >
                <span className="text-4xl">{s.emoji}</span>
                <span className="text-xs font-extrabold text-[#2B361F]">{s.label}</span>
                <span className="w-full py-1.5 rounded-full bg-[#45B321] text-white text-[11px] font-extrabold">
                  Grow
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active Sunny Window Potted Plant Stage (matches ref video 08:44–09:15) */}
      {activePlant && (
        <div className="rounded-[34px] overflow-hidden border-2 border-[#CBE6F2] bg-white shadow-sm grid grid-cols-1 md:grid-cols-[1.1fr_1fr]">
          <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[340px] bg-[#D9F2FB] overflow-hidden">
            <img
              src={ASSET_PATHS.gardenWindow}
              alt={activePlant.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />

            {/* Top-left mini status bars overlay (matches ref video 08:44) */}
            <div className="absolute top-3 left-3 rounded-2xl bg-white/90 backdrop-blur-xs px-3 py-2 space-y-1.5 shadow-sm text-[10px] font-bold text-[#2F4429] min-w-[104px]">
              <div className="flex items-center gap-1.5">
                <span>💧</span>
                <div className="flex-1 h-1.5 rounded-full bg-[#E3ECF0] overflow-hidden">
                  <div className="h-full bg-[#3DA5EB]" style={{ width: `${activePlant.hydration}%` }} />
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span>☀️</span>
                <div className="flex-1 h-1.5 rounded-full bg-[#F2ECE0] overflow-hidden">
                  <div className="h-full bg-[#F5B02B]" style={{ width: `${activePlant.sunlight}%` }} />
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span>🌿</span>
                <div className="flex-1 h-1.5 rounded-full bg-[#E4EFE0] overflow-hidden">
                  <div className="h-full bg-[#4CB82A]" style={{ width: `${activePlant.nutrient}%` }} />
                </div>
              </div>
            </div>

            {/* Pest indicator if pests invaded */}
            {activePlant.hasPest && (
              <button
                type="button"
                onClick={() => handleCareWithAnim('pest')}
                className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-[#FFE6E6] border border-[#E68A8A] text-[#A82C2C] text-xs font-extrabold shadow-sm animate-float-gentle"
              >
                🐛 Tap to clear pest!
              </button>
            )}

            {/* Animated Floating Care Tool Overlay */}
            {activeAnim && (
              <div
                key={activeAnim.key}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div className="text-7xl animate-tool-tilt drop-shadow-lg">
                  {activeAnim.kind === 'water'
                    ? '🚿'
                    : activeAnim.kind === 'sunlight'
                    ? '☀️'
                    : activeAnim.kind === 'pest'
                    ? '🧴'
                    : '✨'}
                </div>
              </div>
            )}

            {/* Bottom growth stage pill */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-[#B47743] text-white text-xs font-extrabold shadow-sm capitalize">
              {activePlant.stage === 'bloom' ? '🌸 Mature Bloom!' : `${activePlant.name} · ${activePlant.stage}`}
            </div>
          </div>

          <div className="p-5 space-y-4 bg-gradient-to-b from-[#F9FBEF] to-white">
            {/* Growth Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#3A5129] tabular-nums">
                <span>{activePlant.stage === 'bloom' ? 'Ready for your garden!' : 'Growth progress'}</span>
                <span>{activePlant.growthPct}%</span>
              </div>
              <div className="h-3 rounded-full bg-[#E6EFDB] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8BE25B] to-[#42AC20] transition-all duration-300"
                  style={{ width: `${activePlant.growthPct}%` }}
                />
              </div>
            </div>

            {/* Mature Reveal Banner when 100% */}
            {activePlant.stage === 'bloom' && (
              <div className="rounded-2xl bg-[#FFF6DD] border border-[#EBC978] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">💐</span>
                  <div>
                    <div className="font-display font-extrabold text-sm text-[#5C3F09]">
                      Got a mature {activePlant.name}!
                    </div>
                    <div className="text-xs text-[#806024]">Plant another seed to decorate your garden.</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onPlantSeed(`New ${activePlant.species}`, activePlant.species)}
                  className="px-4 py-2 rounded-full bg-[#45B321] text-white text-xs font-extrabold whitespace-nowrap"
                >
                  Plant another
                </button>
              </div>
            )}

            {/* Tabs: Plant care | Speed up (matches ref video 08:44 & 09:05) */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#F0F5EA]">
              <button
                type="button"
                onClick={() => setCareTab('care')}
                className={`py-2 rounded-xl text-xs font-extrabold transition-colors ${
                  careTab === 'care' ? 'bg-white text-[#2E5E1A] shadow-xs' : 'text-[#677E5B]'
                }`}
              >
                Plant care
              </button>
              <button
                type="button"
                onClick={() => setCareTab('speed')}
                className={`py-2 rounded-xl text-xs font-extrabold transition-colors ${
                  careTab === 'speed' ? 'bg-white text-[#2E5E1A] shadow-xs' : 'text-[#677E5B]'
                }`}
              >
                Speed up
              </button>
            </div>

            {careTab === 'care' ? (
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCareWithAnim('water')}
                  className="rounded-2xl bg-[#E8F6FE] hover:bg-[#D5EEFC] p-3 flex flex-col items-center gap-1.5 text-[#1E6BA3] font-extrabold text-xs transition-transform active:scale-95"
                >
                  <Droplets className="w-6 h-6" />
                  <span>Water</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCareWithAnim('sunlight')}
                  className="rounded-2xl bg-[#FFF6DC] hover:bg-[#FCECC0] p-3 flex flex-col items-center gap-1.5 text-[#9E6A10] font-extrabold text-xs transition-transform active:scale-95"
                >
                  <Sun className="w-6 h-6" />
                  <span>Sunlight</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCareWithAnim('pest')}
                  className="rounded-2xl bg-[#E8F8EA] hover:bg-[#D5F0D9] p-3 flex flex-col items-center gap-1.5 text-[#2C7B32] font-extrabold text-xs transition-transform active:scale-95"
                >
                  <ShieldAlert className="w-6 h-6" />
                  <span>Pest Care</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { label: 'Green Boost', time: '-12h', bg: '#E4FBE0', fg: '#2C7B1E' },
                  { label: 'Fertilizer', time: '-8h', bg: '#E7F3FE', fg: '#1D649C' },
                  { label: 'Supreme', time: '-24h', bg: '#F3EAFE', fg: '#683BA3' },
                ].map((f) => (
                  <button
                    key={f.label}
                    type="button"
                    onClick={() => handleCareWithAnim('fertilizer')}
                    className="rounded-2xl p-3 flex flex-col items-center gap-1 font-extrabold text-xs transition-transform active:scale-95"
                    style={{ backgroundColor: f.bg, color: f.fg }}
                  >
                    <Sparkles className="w-5 h-5" />
                    <span>{f.label}</span>
                    <span className="text-[10px] opacity-80">{f.time}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Horizontal Mini Plant Shelf */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {plants.map((pl) => {
          const active = pl.id === activePlant?.id;
          return (
            <button
              key={pl.id}
              type="button"
              onClick={() => setSelectedId(pl.id)}
              className={`rounded-2xl p-3.5 text-left border-2 transition-colors bg-white ${
                active ? 'border-[#45B321]' : 'border-[#E6EDDF] hover:border-[#BED6B3]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-extrabold text-[#1C2E1E] truncate">
                  {pl.name}
                </span>
                <span className="text-xs font-extrabold text-[#3D9A20] tabular-nums">
                  {pl.growthPct}%
                </span>
              </div>
              <div className="text-[11px] text-[#64785E] capitalize mt-0.5">
                {pl.species} · {pl.stage}
                {pl.hasPest ? ' · Needs care' : ''}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
