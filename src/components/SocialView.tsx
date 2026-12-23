import React, { useState } from 'react';
import {
  Copy,
  Check,
  UserPlus,
  Heart,
  Send,
  Sparkles,
  MessageCircle,
  Loader2,
  Trash2,
  Bell,
  Home,
} from 'lucide-react';
import type { AppStateSnapshot, FriendProfile } from '../types';
import { ASSET_PATHS, PRESET_STATUSES } from '../data/seedData';
import { normalizeInviteCode } from '../utils/widgetMath';

interface SocialViewProps {
  state: AppStateSnapshot;
  onUpdateStatus: (emoji: string, label: string, caption: string) => void;
  onAddFriendByCode: (code: string, name: string) => { ok: boolean; error?: string };
  onNudgeFriend: (friendId: string) => void;
  onRemoveFriend: (friendId: string) => void;
  onSendMissYou: (friendId: string) => void;
  onPostMoment: (caption: string, emoji: string) => void;
  onLikeMoment: (momentId: string) => void;
  onCommentMoment: (momentId: string, text: string) => void;
  onSendMessage: (friendId: string, text: string, kind?: 'text' | 'co-parent-invite') => void;
  onOpenPinIt: () => void;
}

interface AiStatusSuggestion {
  emoji: string;
  label: string;
  caption: string;
  accentHex: string;
}

const CARD_THEMES = [
  'from-[#FFF7E8] to-[#FFEDD1] border-[#F3D8A8] shadow-[0_5px_0_#E6C58E]',
  'from-[#EAF9EE] to-[#D6F3DF] border-[#B6E2C3] shadow-[0_5px_0_#A1D3B0]',
  'from-[#EEF3FF] to-[#DFEAFF] border-[#C1D4F7] shadow-[0_5px_0_#ACC1E8]',
  'from-[#FFF0F6] to-[#FFE0ED] border-[#F4C2D7] shadow-[0_5px_0_#E4AEC6]',
];

export const SocialView: React.FC<SocialViewProps> = ({
  state,
  onUpdateStatus,
  onAddFriendByCode,
  onNudgeFriend,
  onRemoveFriend,
  onSendMissYou,
  onPostMoment,
  onLikeMoment,
  onCommentMoment,
  onSendMessage,
  onOpenPinIt,
}) => {
  const [showInvitePanel, setShowInvitePanel] = useState(false);
  const [copied, setCopied] = useState(false);
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [friendNameInput, setFriendNameInput] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  // Status + Gemini AI Status Generator
  const [customStatus, setCustomStatus] = useState(state.user.statusCaption);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<AiStatusSuggestion[]>([]);

  // Daily moments
  const [momentText, setMomentText] = useState('');
  const [momentEmoji, setMomentEmoji] = useState('🌤️');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  // Chat
  const activeFriends = state.friends.filter((f) => !f.isWaitingInvite);
  const [activeFriendId, setActiveFriendId] = useState<string>(
    activeFriends[0]?.id || state.friends[0]?.id || 'maya'
  );
  const [chatText, setChatText] = useState('');

  const activeFriend: FriendProfile | undefined = state.friends.find(
    (f) => f.id === activeFriendId
  );
  const friendMessages = state.messages.filter((m) => m.friendId === activeFriendId);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(state.user.widgetableCode);
    } catch {
      // ignore sandbox clipboard block
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleLinkFriend = (e: React.FormEvent) => {
    e.preventDefault();
    const check = normalizeInviteCode(friendCodeInput);
    if (!check.valid) {
      setCodeError(check.error || 'Invalid invite code.');
      return;
    }
    const result = onAddFriendByCode(check.code, friendNameInput.trim());
    if (!result.ok) {
      setCodeError(result.error || 'Could not link friend.');
      return;
    }
    setCodeError(null);
    setFriendCodeInput('');
    setFriendNameInput('');
    setShowInvitePanel(false);
  };

  const handleGenerateAiStatus = async () => {
    if (!aiPrompt.trim()) {
      setAiError('Describe your vibe or activity first.');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt.trim(), vibe: 'warm & playful' }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate AI statuses.');
      }
      setAiSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI status creator.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleMomentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!momentText.trim()) return;
    onPostMoment(momentText.trim(), momentEmoji);
    setMomentText('');
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim() || !activeFriend) return;
    onSendMessage(activeFriend.id, chatText.trim(), 'text');
    setChatText('');
  };

  return (
    <div className="space-y-5">
      {/* Header matching ref video Friends tab */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C3318] tracking-tight">
            Friends
          </h1>
          <p className="text-xs sm:text-sm text-[#4A6842] mt-0.5">
            {activeFriends.length} linked · {state.friends.length - activeFriends.length} waiting
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowInvitePanel((v) => !v)}
            className="px-3.5 py-2.5 rounded-full bg-white border-2 border-[#CDE3C0] text-[#286319] text-xs font-extrabold hover:bg-[#F3FCEB] flex items-center gap-1.5 min-h-[44px] shadow-[0_3px_0_#CDE3C0] active:translate-y-0.5 active:shadow-none transition-all whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            Add Friend
          </button>
          <button
            type="button"
            onClick={onOpenPinIt}
            className="px-4 py-2.5 rounded-full bg-[#45B321] text-white text-xs font-extrabold hover:bg-[#3EA31D] min-h-[44px] shadow-[0_4px_0_#2F8B15] active:translate-y-0.5 active:shadow-none transition-all whitespace-nowrap"
          >
            Pin It!
          </button>
        </div>
      </div>

      {/* Expandable Invite & Link Card */}
      {showInvitePanel && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-[28px] bg-gradient-to-br from-[#56C631] to-[#3B9E1B] text-white p-5 flex flex-col justify-between gap-4 shadow-[0_5px_0_#2C7D12]">
            <div>
              <div className="text-xs text-white/85 font-semibold">My Widgetable Code</div>
              <div className="font-mono text-3xl font-extrabold tracking-widest mt-1 tabular-nums">
                {state.user.widgetableCode}
              </div>
              <p className="text-xs text-white/85 mt-1.5">
                Share this 6-character code so a friend or partner can join your widgets.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="self-start px-4 py-2 rounded-full bg-white text-[#245915] text-xs font-extrabold hover:bg-[#F2FCEB] flex items-center gap-1.5 min-h-[40px] shadow-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy code'}
            </button>
          </div>

          <form
            onSubmit={handleLinkFriend}
            className="rounded-[28px] bg-white border-2 border-[#DCECD2] p-5 space-y-3 shadow-[0_5px_0_#DCECD2]"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#1C3318]">
              <UserPlus className="w-4 h-4 text-[#45B321]" />
              Enter a friend&apos;s code
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={friendCodeInput}
                onChange={(e) => {
                  setFriendCodeInput(e.target.value.toUpperCase());
                  setCodeError(null);
                }}
                maxLength={8}
                placeholder="6-char code"
                aria-label="Friend invite code"
                className="px-3.5 py-2.5 rounded-2xl border-2 border-[#DCECD2] bg-[#F8FCF6] text-sm font-mono uppercase text-[#1C3318]"
              />
              <input
                type="text"
                value={friendNameInput}
                onChange={(e) => setFriendNameInput(e.target.value)}
                maxLength={24}
                placeholder="Nickname (opt.)"
                aria-label="Friend nickname"
                className="px-3.5 py-2.5 rounded-2xl border-2 border-[#DCECD2] bg-[#F8FCF6] text-sm text-[#1C3318]"
              />
            </div>
            {codeError && <p className="text-xs font-semibold text-[#C03A2B]">{codeError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-[#45B321] text-white text-xs font-extrabold hover:bg-[#3EA31D] shadow-[0_3px_0_#2F8B15] min-h-[44px]"
            >
              Link Friend
            </button>
          </form>
        </div>
      )}

      {/* Stacked Rounded Pastel Friend Cards (matching ref video 06:26–06:33) */}
      <div className="space-y-3.5">
        {state.friends.map((friend, idx) => {
          const themeClass = CARD_THEMES[idx % CARD_THEMES.length];

          if (friend.isWaitingInvite) {
            return (
              <div
                key={friend.id}
                className="rounded-[30px] p-5 bg-gradient-to-br from-[#F7F2FF] to-[#EFE6FF] border-2 border-[#DACBFA] shadow-[0_5px_0_#C8B6EE] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={ASSET_PATHS.eggplantHi}
                    alt={friend.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-sm shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-extrabold text-[#2E1E4A] truncate">
                        {friend.name}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white text-[#7953C7] text-[10px] font-extrabold">
                        Waiting
                      </span>
                    </div>
                    <p className="text-xs text-[#644B8F] mt-0.5">
                      Nothing here yet. Give {friend.name} a nudge!
                    </p>
                    <div className="text-[11px] font-mono text-[#7D63A8] mt-1">
                      Code: {friend.widgetableCode} · {friend.nudgesCount || 0} nudges
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onNudgeFriend(friend.id)}
                    className="px-4 py-2.5 rounded-full bg-[#45B321] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-[0_3px_0_#2F8B15] active:translate-y-0.5 active:shadow-none min-h-[42px]"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    Nudge
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRemoveId(friend.id)}
                    aria-label={`Remove ${friend.name}`}
                    className="w-10 h-10 rounded-full bg-white/85 border border-[#D4C3F5] text-[#7D63A8] hover:text-[#C03A2B] flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              key={friend.id}
              className={`rounded-[30px] p-4 sm:p-5 bg-gradient-to-br border-2 ${themeClass} space-y-3`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center text-2xl border-4 border-white shadow-sm"
                      style={{ backgroundColor: friend.avatarColor }}
                    >
                      {friend.statusEmoji}
                    </div>
                    {friend.isOnline && (
                      <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-[#45B321] border-2 border-white" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-extrabold text-[#1E331A] truncate">
                        {friend.name}
                      </span>
                      <span className="text-[11px] font-bold text-[#4D6846] capitalize">
                        {friend.relationship}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#3C5636] truncate">
                      {friend.statusLabel} · {friend.statusCaption}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSendMissYou(friend.id)}
                    aria-label={`Send Miss You to ${friend.name}`}
                    className="px-3 py-2 rounded-full bg-white text-[#E24A77] text-xs font-extrabold flex items-center gap-1 shadow-xs hover:bg-[#FFF2F6] min-h-[40px] tabular-nums"
                  >
                    <Heart className="w-3.5 h-3.5 fill-[#E24A77]" />
                    {friend.missYouCount}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFriendId(friend.id);
                      document.getElementById('friend-chat-panel')?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                      });
                    }}
                    aria-label={`Chat with ${friend.name}`}
                    className="w-11 h-11 rounded-full bg-[#45B321] text-white flex items-center justify-center shadow-[0_3px_0_#2F8B15] active:translate-y-0.5 active:shadow-none hover:bg-[#3CA31D]"
                  >
                    <MessageCircle className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* "Our home" cozy room strip inside friend card (mirrors ref video!) */}
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/75 px-3 py-2 border border-white">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={
                      [
                        ASSET_PATHS.shibaRoom,
                        ASSET_PATHS.gardenWindow,
                        ASSET_PATHS.eggMeadow,
                        ASSET_PATHS.wallpaperPapercut,
                      ][idx % 4]
                    }
                    alt={`Our home with ${friend.name}`}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-xl object-cover shrink-0 border border-[#E8EFE3]"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold text-[#2A4223] flex items-center gap-1">
                      <Home className="w-3 h-3 text-[#45B321]" />
                      Our home
                    </div>
                    <div className="text-[11px] text-[#5B7254] truncate tabular-nums">
                      Slept {friend.sleepHours}h · {friend.cityLabel}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-[#3D7D25] bg-[#E8F8E1] px-2.5 py-1 rounded-full whitespace-nowrap">
                  {friend.statusEmoji} {friend.statusLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Group Status (4 Friends) & AI Status Creator */}
      <section className="rounded-[30px] bg-white border-2 border-[#DCECD2] p-5 space-y-4 shadow-[0_4px_0_#DCECD2]">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold text-[#1C3318]">
            Group Status (4 Friends)
          </h2>
          <span className="text-xs font-bold text-[#3E7E26] bg-[#EAF8E4] px-2.5 py-1 rounded-full">
            You: {state.user.statusEmoji} {state.user.statusLabel}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {state.friends.slice(0, 4).map((f) => (
            <div
              key={f.id}
              className="rounded-2xl bg-[#F8FCF6] border border-[#E1EED9] p-3 text-center space-y-1"
            >
              <div
                className="w-12 h-12 rounded-full mx-auto flex items-center justify-center text-2xl border-2 border-white shadow-xs"
                style={{ backgroundColor: f.avatarColor }}
              >
                {f.statusEmoji}
              </div>
              <div className="text-sm font-extrabold text-[#1C3318] truncate">{f.name}</div>
              <div className="text-[11px] font-bold text-[#3D8B20]">{f.statusLabel}</div>
            </div>
          ))}
        </div>

        {/* Preset statuses */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {PRESET_STATUSES.map((s) => (
            <button
              type="button"
              key={s.label}
              onClick={() => {
                onUpdateStatus(s.emoji, s.label, s.caption);
                setCustomStatus(s.caption);
              }}
              className="shrink-0 px-3 py-2 rounded-full border border-[#DCECD2] hover:border-[#45B321] text-xs font-bold text-[#1C3318] flex items-center gap-1.5 transition-colors min-h-[38px]"
              style={{ backgroundColor: s.accentHex }}
            >
              <span>{s.emoji}</span>
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        {/* Custom & AI Status Creator */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="flex gap-2">
            <input
              type="text"
              value={customStatus}
              onChange={(e) => setCustomStatus(e.target.value)}
              maxLength={80}
              placeholder="Write a custom status..."
              aria-label="Custom status message"
              className="flex-1 px-3.5 py-2.5 rounded-2xl border-2 border-[#DCECD2] bg-[#F8FCF6] text-xs text-[#1C3318]"
            />
            <button
              type="button"
              onClick={() => {
                if (customStatus.trim()) {
                  onUpdateStatus(state.user.statusEmoji, 'Custom', customStatus.trim());
                }
              }}
              className="px-4 py-2.5 rounded-full bg-[#45B321] text-white text-xs font-extrabold hover:bg-[#3CA31D] whitespace-nowrap"
            >
              Set
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              maxLength={140}
              placeholder="AI status idea (e.g. rainy Friday tea)"
              aria-label="AI status prompt"
              className="flex-1 px-3.5 py-2.5 rounded-2xl border-2 border-[#DCECD2] bg-[#F8FCF6] text-xs text-[#1C3318]"
            />
            <button
              type="button"
              disabled={aiLoading}
              onClick={handleGenerateAiStatus}
              className="px-4 py-2.5 rounded-full bg-[#1F3A18] text-white text-xs font-extrabold hover:bg-[#2E5424] disabled:opacity-60 flex items-center gap-1.5 whitespace-nowrap"
            >
              {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              AI Status
            </button>
          </div>
        </div>
        {aiError && <p className="text-xs font-semibold text-[#C03A2B]">{aiError}</p>}
        {aiSuggestions.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            {aiSuggestions.map((sg, idx) => (
              <button
                type="button"
                key={`${sg.label}-${idx}`}
                onClick={() => {
                  onUpdateStatus(sg.emoji, sg.label, sg.caption);
                  setCustomStatus(sg.caption);
                }}
                className="text-left p-3 rounded-2xl border-2 border-[#DCECD2] hover:border-[#45B321] transition-colors"
                style={{ backgroundColor: sg.accentHex || '#F1F9EC' }}
              >
                <div className="text-sm font-extrabold text-[#1C3318]">
                  {sg.emoji} {sg.label}
                </div>
                <div className="text-[11px] text-[#3C5636] mt-0.5">{sg.caption}</div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Daily Moments & Friend Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-[30px] bg-white border-2 border-[#DCECD2] p-5 space-y-4 shadow-[0_4px_0_#DCECD2]">
          <h2 className="font-display text-lg font-extrabold text-[#1C3318]">Daily Moments</h2>

          <form onSubmit={handleMomentSubmit} className="flex gap-2">
            <select
              value={momentEmoji}
              onChange={(e) => setMomentEmoji(e.target.value)}
              aria-label="Moment emoji"
              className="px-2.5 py-2 rounded-2xl border-2 border-[#DCECD2] bg-[#F8FCF6] text-base"
            >
              {['🌤️', '☕', '🌿', '🍰', '🐾', '🎶', '✨'].map((em) => (
                <option key={em} value={em}>
                  {em}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={momentText}
              onChange={(e) => setMomentText(e.target.value)}
              maxLength={200}
              placeholder="Share a quick moment..."
              aria-label="Share daily moment"
              className="flex-1 px-3 py-2 rounded-2xl border-2 border-[#DCECD2] bg-[#F8FCF6] text-xs text-[#1C3318]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-[#45B321] text-white text-xs font-extrabold hover:bg-[#3EA31D]"
            >
              Post
            </button>
          </form>

          <div className="space-y-3">
            {state.moments.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-[#F8FCF6] border border-[#E1EED9] p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold text-white shrink-0"
                      style={{ backgroundColor: m.authorColor }}
                    >
                      {m.authorInitials}
                    </span>
                    <div>
                      <div className="text-xs font-extrabold text-[#1C3318]">{m.authorName}</div>
                      <div className="text-[11px] text-[#5B7254]">{m.emoji} Daily moment</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLikeMoment(m.id)}
                    className={`px-2.5 py-1 rounded-full text-xs font-extrabold flex items-center gap-1 transition-colors tabular-nums ${
                      m.likedByMe
                        ? 'bg-[#FFE6EE] text-[#DA3D6B]'
                        : 'bg-white border border-[#DCECD2] text-[#5B7254]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${m.likedByMe ? 'fill-[#DA3D6B]' : ''}`} />
                    {m.likes}
                  </button>
                </div>
                <p className="text-xs text-[#2C4227] leading-relaxed">{m.caption}</p>

                {m.comments.length > 0 && (
                  <div className="space-y-1 pt-1 border-t border-[#E6F1DF]">
                    {m.comments.map((c) => (
                      <div key={c.id} className="text-[11px] text-[#4C6447]">
                        <span className="font-extrabold text-[#1C3318]">{c.authorName}:</span>{' '}
                        {c.text}
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const draft = (commentDrafts[m.id] || '').trim();
                    if (!draft) return;
                    onCommentMoment(m.id, draft);
                    setCommentDrafts((prev) => ({ ...prev, [m.id]: '' }));
                  }}
                  className="flex gap-1.5"
                >
                  <input
                    type="text"
                    value={commentDrafts[m.id] || ''}
                    onChange={(e) =>
                      setCommentDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))
                    }
                    placeholder="Reply..."
                    aria-label={`Reply to ${m.authorName}'s moment`}
                    className="flex-1 px-3 py-1.5 rounded-full border border-[#DCECD2] bg-white text-[11px]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-full bg-[#E6F6DF] text-[#2C7B16] text-[11px] font-extrabold"
                  >
                    Send
                  </button>
                </form>
              </div>
            ))}
          </div>
        </section>

        {/* Direct Chat */}
        <section
          id="friend-chat-panel"
          className="rounded-[30px] bg-white border-2 border-[#DCECD2] p-5 flex flex-col gap-3 shadow-[0_4px_0_#DCECD2]"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold text-[#1C3318] flex items-center gap-1.5">
              <MessageCircle className="w-5 h-5 text-[#45B321]" />
              Friend Chat
            </h2>
            <select
              value={activeFriendId}
              onChange={(e) => setActiveFriendId(e.target.value)}
              aria-label="Select chat friend"
              className="px-3 py-1.5 rounded-full border-2 border-[#DCECD2] bg-[#F8FCF6] text-xs font-bold"
            >
              {state.friends.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-h-[200px] max-h-[280px] overflow-y-auto soft-scroll space-y-2 p-3 rounded-2xl bg-[#F4FAF0]">
            {friendMessages.length === 0 ? (
              <p className="text-xs text-[#5B7254] text-center py-8">
                Say hi to {activeFriend?.name || 'your friend'} or invite them to co-parent a pet!
              </p>
            ) : (
              friendMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs font-medium ${
                      msg.kind === 'co-parent-invite'
                        ? 'bg-[#FFF5DC] border border-[#EED296] text-[#5C4115] font-bold'
                        : msg.sender === 'me'
                        ? 'bg-[#45B321] text-white'
                        : 'bg-white border border-[#DCECD2] text-[#1C3318]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (!activeFriend) return;
                onSendMessage(
                  activeFriend.id,
                  `Co-parenting invite: Let's raise our next egg together!`,
                  'co-parent-invite'
                );
              }}
              className="px-3 py-2 rounded-full bg-[#FFF4D6] border border-[#EBD094] text-[#7A5413] text-[11px] font-extrabold whitespace-nowrap"
            >
              Invite Pet
            </button>
            <form onSubmit={handleChatSubmit} className="flex-1 flex gap-1.5">
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder={`Message ${activeFriend?.name || 'friend'}...`}
                aria-label="Chat message"
                className="flex-1 px-3.5 py-2 rounded-full border-2 border-[#DCECD2] bg-[#F8FCF6] text-xs"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="w-10 h-10 rounded-full bg-[#45B321] text-white hover:bg-[#3CA31D] flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Remove waiting spot confirm dialog */}
      {confirmRemoveId && (
        <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-[30px] bg-white p-6 text-center space-y-4 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-[#1C3318]">
              Remove this spot?
            </h3>
            <p className="text-xs text-[#5B7254]">
              You can always invite them again with a new code later.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmRemoveId(null)}
                className="flex-1 py-2.5 rounded-full bg-[#EEF5EA] text-[#2E4C25] text-xs font-extrabold min-h-[42px]"
              >
                Keep
              </button>
              <button
                type="button"
                onClick={() => {
                  onRemoveFriend(confirmRemoveId);
                  setConfirmRemoveId(null);
                }}
                className="flex-1 py-2.5 rounded-full bg-[#E64D4D] text-white text-xs font-extrabold min-h-[42px]"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
