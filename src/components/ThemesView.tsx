import React, { useState } from 'react';
import { Check, Sparkles, Loader2, Users } from 'lucide-react';
import type {
  AppStateSnapshot,
  WallpaperStyle,
  WallpaperTheme,
} from '../types';
import { WallpaperSurface } from './PhonePreview';

interface ThemesViewProps {
  state: AppStateSnapshot;
  onApplyTheme: (themeId: string) => void;
  onAddAiWallpaper: (wallpaper: WallpaperTheme) => void;
  onMatchFriendTheme: (friendId: string, themeId: string) => void;
}

export const ThemesView: React.FC<ThemesViewProps> = ({
  state,
  onApplyTheme,
  onAddAiWallpaper,
  onMatchFriendTheme,
}) => {
  const [filter, setFilter] = useState<'all' | WallpaperStyle>('all');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiStyle, setAiStyle] = useState<'paper-cut' | '3d-art' | 'ai-design'>('paper-cut');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const visible =
    filter === 'all' ? state.wallpapers : state.wallpapers.filter((w) => w.style === filter);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) {
      setAiError('Describe the wallpaper scene or colors you want.');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/wallpaper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt.trim(), style: aiStyle }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not design AI wallpaper.');
      }
      if (data.wallpaper) {
        onAddAiWallpaper(data.wallpaper);
        setAiPrompt('');
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI wallpaper designer.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C241E]">
          Wallpapers &amp; Themes
        </h1>
        <p className="text-sm text-[#5B695E] mt-1">
          3D art, paper-cut, botanical, and AI-designed themes synced with friends.
        </p>
      </div>

      {/* AI Wallpaper Designer */}
      <form
        onSubmit={handleGenerate}
        className="rounded-3xl bg-white border border-[#E4E8DF] p-5 space-y-3"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-[#1C241E]">
          <Sparkles className="w-4 h-4 text-[#2E5A38]" />
          Create an AI Wallpaper Design
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => {
              setAiPrompt(e.target.value);
              setAiError(null);
            }}
            maxLength={140}
            placeholder="e.g. misty pine lake at sunrise with warm cream clouds"
            aria-label="AI wallpaper prompt"
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#DCE2D7] bg-[#FAFBF9] text-sm"
          />
          <select
            value={aiStyle}
            onChange={(e) => setAiStyle(e.target.value as 'paper-cut' | '3d-art' | 'ai-design')}
            aria-label="Wallpaper style"
            className="px-3 py-2.5 rounded-xl border border-[#DCE2D7] bg-[#FAFBF9] text-sm"
          >
            <option value="paper-cut">Paper-Cut</option>
            <option value="3d-art">3D Art</option>
            <option value="ai-design">AI Design</option>
          </select>
          <button
            type="submit"
            disabled={aiLoading}
            className="px-4 py-2.5 rounded-xl bg-[#2E5A38] text-white text-sm font-semibold hover:bg-[#23472B] disabled:opacity-60 flex items-center justify-center gap-1.5 whitespace-nowrap min-h-[44px]"
          >
            {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Generate
          </button>
        </div>
        {aiError && <p className="text-xs text-[#9C2F2F]">{aiError}</p>}
      </form>

      {/* Style filter bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { id: 'all', label: 'All Styles' },
            { id: 'paper-cut', label: 'Paper-Cut' },
            { id: '3d-art', label: '3D Art' },
            { id: 'ai-design', label: 'AI Designs' },
            { id: 'botanical', label: 'Botanical' },
          ] as const
        ).map((tab) => (
          <button
            type="button"
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              filter === tab.id
                ? 'bg-[#1C241E] text-white'
                : 'bg-white border border-[#E4E8DF] text-[#4E5C50]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Wallpaper gallery */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {visible.map((wp) => {
          const active = state.user.activeThemeId === wp.id;
          return (
            <button
              type="button"
              key={wp.id}
              onClick={() => onApplyTheme(wp.id)}
              className={`group text-left rounded-3xl overflow-hidden border-2 bg-white transition-all ${
                active ? 'border-[#2E5A38]' : 'border-[#E4E8DF] hover:border-[#BAC7B6]'
              }`}
            >
              <div className="relative aspect-[3/4] overflow-hidden">
                <WallpaperSurface wallpaper={wp} />
                {active && (
                  <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#2E5A38] text-white flex items-center justify-center shadow-sm">
                    <Check className="w-4 h-4" />
                  </span>
                )}
              </div>
              <div className="p-3">
                <div className="text-sm font-bold text-[#1C241E] truncate">{wp.title}</div>
                <div className="text-[11px] text-[#647366] mt-0.5">
                  {wp.style === '3d-art'
                    ? '3D Art'
                    : wp.style === 'paper-cut'
                    ? 'Paper-Cut'
                    : wp.style === 'ai-design'
                    ? 'AI Design'
                    : 'Botanical'}
                  {wp.isAiGenerated ? ' · AI' : ''}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Matching themes with friends */}
      <section className="rounded-3xl bg-white border border-[#E4E8DF] p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#1C241E]">
          <Users className="w-4 h-4 text-[#2E5A38]" />
          Match theme with a friend
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {state.friends.slice(0, 4).map((f) => {
            const matched = f.matchedThemeId === state.user.activeThemeId;
            return (
              <div
                key={f.id}
                className="rounded-2xl bg-[#FAFBF9] border border-[#E5E9E0] p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#1C241E] truncate">{f.name}</div>
                  <div className="text-[11px] text-[#647366]">
                    {matched ? 'Matching your current theme' : 'Different wallpaper active'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onMatchFriendTheme(f.id, state.user.activeThemeId)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap ${
                    matched
                      ? 'bg-[#EAF3E6] text-[#2E5A38]'
                      : 'bg-[#1C241E] text-white hover:bg-[#2E3930]'
                  }`}
                >
                  {matched ? 'Matched' : 'Sync'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
