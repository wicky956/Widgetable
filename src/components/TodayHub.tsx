import React, { useEffect, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Copy,
  Check,
  Heart,
  Moon,
  Plus,
  Send,
  Share2,
  Smile,
  Activity,
  X,
  MessageCircle,
} from 'lucide-react';
import type { AppStateSnapshot, FriendProfile } from '../types';
import { ASSET_PATHS, PRESET_STATUSES, RESERVE_PROMPTS } from '../data/seedData';
import { normalizeInviteCode } from '../utils/widgetMath';

interface TodayHubProps {
  state: AppStateSnapshot;
  onUpdateStatus: (emoji: string, label: string, caption: string) => void;
  onSendMissYou: (friendId: string) => void;
  onSendMessage: (friendId: string, text: string) => void;
  onReserveSpot: (nickname: string) => FriendProfile;
  onRemoveFriend: (friendId: string) => void;
  onNudgeFriend: (friendId: string) => void;
  onAddFriendByCode: (code: string, name: string) => { ok: boolean; error?: string };
  onOpenSleep: () => void;
  onOpenTracker: () => void;
  onOpenMoodJar: () => void;
  onOpenPinIt: () => void;
}

const ORBIT_STICKERS = [
  { emoji: '🐶', bg: '#FFF2DC', angle: 270, label: 'Cozy pup' },
  { emoji: '💤', bg: '#E6F1FF', angle: 325, label: 'Sleepy' },
  { emoji: '🏊', bg: '#FFE8F0', angle: 15, label: 'Active' },
  { emoji: '🧋', bg: '#E4F8FF', angle: 65, label: 'Boba run' },
  { emoji: '☁️', bg: '#F1F5F9', angle: 120, label: 'Daydream' },
  { emoji: '💜', bg: '#F2E7FF', angle: 165, label: 'Vibing' },
  { emoji: '🌿', bg: '#E5F8E6', angle: 215, label: 'Outdoors' },
];

export const TodayHub: React.FC<TodayHubProps> = ({
  state,
  onUpdateStatus,
  onSendMissYou,
  onSendMessage,
  onReserveSpot,
  onRemoveFriend,
  onNudgeFriend,
  onAddFriendByCode,
  onOpenSleep,
  onOpenTracker,
  onOpenMoodJar,
  onOpenPinIt,
}) => {
  const [selectedId, setSelectedId] = useState<string>('me');
  const [statusPickerOpen, setStatusPickerOpen] = useState(false);
  const [customCaption, setCustomCaption] = useState(state.user.statusCaption);
  const [showHistory, setShowHistory] = useState(false);

  // Reserve a spot modal state
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteMode, setInviteMode] = useState<'reserve' | 'code'>('reserve');
  const [reserveName, setReserveName] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [promptIndex, setPromptIndex] = useState(0);

  // Saved spot hangtag share sheet
  const [savedSpot, setSavedSpot] = useState<FriendProfile | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Confirm remove spot dialog
  const [confirmRemove, setConfirmRemove] = useState<FriendProfile | null>(null);

  // Inline friend message draft
  const [quickMsg, setQuickMsg] = useState('');

  useEffect(() => {
    if (!inviteOpen) return;
    const t = window.setInterval(() => {
      setPromptIndex((prev) => (prev + 1) % RESERVE_PROMPTS.length);
    }, 2600);
    return () => window.clearInterval(t);
  }, [inviteOpen]);

  const selectedFriend =
    selectedId === 'me' ? null : state.friends.find((f) => f.id === selectedId) || null;

  const waitingMinutes = selectedFriend?.invitedAtMs
    ? Math.max(1, Math.floor((Date.now() - selectedFriend.invitedAtMs) / 60000))
    : 91;
  const waitHours = Math.floor(waitingMinutes / 60);
  const waitMins = waitingMinutes % 60;

  const handleReserveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = reserveName.trim();
    if (!clean) return;
    const friend = onReserveSpot(clean);
    setInviteOpen(false);
    setReserveName('');
    setSelectedId(friend.id);
    setSavedSpot(friend);
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = normalizeInviteCode(codeInput);
    if (!check.valid) {
      setCodeError(check.error || 'Enter a valid 6-character code.');
      return;
    }
    const res = onAddFriendByCode(check.code, reserveName.trim());
    if (!res.ok) {
      setCodeError(res.error || 'Already linked.');
      return;
    }
    setInviteOpen(false);
    setCodeInput('');
    setReserveName('');
    setCodeError(null);
  };

  const handleCopySpotCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // clipboard fallback ignored in iframe
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleSendQuickMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFriend || !quickMsg.trim()) return;
    onSendMessage(selectedFriend.id, quickMsg.trim());
    setQuickMsg('');
  };

  return (
    <div className="space-y-5">
      {/* Lime-mint Today Header (matches ref video 00:01) */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#142316]">
          Today
        </h1>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenPinIt}
            aria-label="Send Pin It note"
            className="w-11 h-11 rounded-2xl bg-white shadow-xs flex items-center justify-center text-[#4CB82A] hover:bg-[#F1FCEB] transition-colors"
          >
            <Share2 className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            aria-label="View notifications and history"
            className="w-11 h-11 rounded-2xl bg-white shadow-xs flex items-center justify-center text-[#4CB82A] hover:bg-[#F1FCEB] transition-colors"
          >
            <Bell className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Horizontal Friend Avatar Bar (Me + Friends + Waiting + Invite) */}
      <div className="flex items-center gap-4 overflow-x-auto pb-1 soft-scroll">
        <button
          type="button"
          onClick={() => setSelectedId('me')}
          className="flex flex-col items-center gap-1.5 shrink-0 group"
        >
          <div
            className={`w-16 h-16 rounded-full p-1 transition-transform ${
              selectedId === 'me'
                ? 'ring-[3px] ring-[#4CB82A] bg-white scale-[1.03]'
                : 'bg-white/80 hover:scale-[1.02]'
            }`}
          >
            <div className="w-full h-full rounded-full bg-gradient-to-br from-[#F4FCEB] to-[#C8F0A8] flex items-center justify-center text-2xl shadow-inner">
              {state.user.statusEmoji}
            </div>
          </div>
          <span
            className={`text-xs font-bold ${
              selectedId === 'me' ? 'text-[#183812]' : 'text-[#4D634A]'
            }`}
          >
            Me
          </span>
        </button>

        {state.friends.map((friend) => {
          const isActive = selectedId === friend.id;
          return (
            <button
              key={friend.id}
              type="button"
              onClick={() => setSelectedId(friend.id)}
              className="flex flex-col items-center gap-1.5 shrink-0"
            >
              <div
                className={`relative w-16 h-16 rounded-full p-1 transition-transform ${
                  isActive
                    ? 'ring-[3px] ring-[#4CB82A] bg-white scale-[1.03]'
                    : 'bg-white/75 hover:scale-[1.02]'
                }`}
              >
                {friend.isWaitingInvite ? (
                  <img
                    src={ASSET_PATHS.eggplantHi}
                    alt={friend.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full rounded-full flex items-center justify-center text-2xl text-white font-bold shadow-inner"
                    style={{ backgroundColor: friend.avatarColor }}
                  >
                    {friend.statusEmoji}
                  </div>
                )}
              </div>
              <span
                className={`text-xs font-bold truncate max-w-[68px] ${
                  isActive ? 'text-[#183812]' : 'text-[#4D634A]'
                }`}
              >
                {friend.name}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            setInviteMode('reserve');
            setInviteOpen(true);
          }}
          className="flex flex-col items-center gap-1.5 shrink-0"
        >
          <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#4CB82A] bg-[#E8F9DC]/80 flex items-center justify-center text-[#3D9A20] hover:bg-white transition-colors">
            <Plus className="w-7 h-7 stroke-[2.5]" />
          </div>
          <span className="text-xs font-bold text-[#3D9A20]">Invite</span>
        </button>
      </div>

      {/* CENTRAL HERO CARD */}
      {selectedId === 'me' && (
        <div className="rounded-[34px] bg-white shadow-[0_14px_40px_rgba(68,145,42,0.12)] px-6 py-6 sm:px-8 text-center space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl leading-none" aria-hidden="true">
                {state.user.statusEmoji}
              </span>
              <h2 className="sticker-wordmark text-3xl sm:text-4xl">What&apos;s up?</h2>
            </div>
            <p className="text-sm text-[#4F614D] font-medium">
              Share how you feel and what&apos;s happening!
            </p>
          </div>

          {/* Orbiting status sticker ring around user avatar (matches ref 00:01–00:10) */}
          <div className="relative mx-auto w-[250px] h-[250px] sm:w-[264px] sm:h-[264px]">
            {/* Faint soft ring */}
            <div className="absolute inset-8 rounded-full border-2 border-dashed border-[#D8EED0]" />

            {ORBIT_STICKERS.map((st, idx) => {
              const rad = (st.angle * Math.PI) / 180;
              const radiusPct = 42;
              const left = 50 + Math.cos(rad) * radiusPct;
              const top = 50 + Math.sin(rad) * radiusPct;
              return (
                <button
                  key={st.label}
                  type="button"
                  onClick={() => onUpdateStatus(st.emoji, st.label, `Feeling ${st.label.toLowerCase()} right now`)}
                  title={`Set status: ${st.label}`}
                  className="absolute w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-2xl shadow-md border-2 border-white animate-orbit-bob hover:scale-110 transition-transform"
                  style={{
                    left: `${left}%`,
                    top: `${top}%`,
                    backgroundColor: st.bg,
                    animationDelay: `${idx * 0.35}s`,
                  }}
                >
                  {st.emoji}
                </button>
              );
            })}

            {/* Center Avatar */}
            <button
              type="button"
              onClick={() => setStatusPickerOpen(true)}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-[#F7FCF2] to-[#DFF5D2] shadow-[0_10px_28px_rgba(40,90,28,0.16)] border-4 border-white flex flex-col items-center justify-center gap-1 hover:scale-105 transition-transform"
            >
              <span className="text-4xl leading-none">{state.user.statusEmoji}</span>
              <span className="text-[11px] font-bold text-[#2A4C22] truncate max-w-[92px]">
                {state.user.statusLabel}
              </span>
            </button>
          </div>

          <p className="text-xs font-medium text-[#52694F] -mt-2">
            &ldquo;{state.user.statusCaption}&rdquo;
          </p>

          {/* Big bright green + Status button */}
          <button
            type="button"
            onClick={() => setStatusPickerOpen(true)}
            className="w-full max-w-[300px] mx-auto py-3.5 px-6 rounded-full bg-[#45B321] hover:bg-[#3A9A1B] text-white font-display font-bold text-lg shadow-[0_6px_0_#2F8214] active:translate-y-[3px] active:shadow-[0_3px_0_#2F8214] transition-all flex items-center justify-center gap-2 min-h-[54px]"
          >
            <Plus className="w-6 h-6 stroke-[3]" />
            Status
          </button>

          {/* 3 Quick-entry mini tiles (Sleep · Tracker · Mood Jar) */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 pt-2">
            <button
              type="button"
              onClick={onOpenSleep}
              className="rounded-2xl bg-[#F4F7FC] hover:bg-[#E7EEFA] py-3.5 px-2 flex flex-col items-center gap-1.5 transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#5A75C9]">
                <Moon className="w-5 h-5" />
              </span>
              <span className="text-xs font-bold text-[#1D2B1F]">Sleep</span>
            </button>
            <button
              type="button"
              onClick={onOpenTracker}
              className="rounded-2xl bg-[#FFF6EC] hover:bg-[#FDEBD6] py-3.5 px-2 flex flex-col items-center gap-1.5 transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#E8822A]">
                <Activity className="w-5 h-5" />
              </span>
              <span className="text-xs font-bold text-[#1D2B1F]">Tracker</span>
            </button>
            <button
              type="button"
              onClick={onOpenMoodJar}
              className="rounded-2xl bg-[#F2F9FF] hover:bg-[#E2F1FE] py-3.5 px-2 flex flex-col items-center gap-1.5 transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#3D9BE9]">
                <Smile className="w-5 h-5" />
              </span>
              <span className="text-xs font-bold text-[#1D2B1F]">Mood Jar</span>
            </button>
          </div>
        </div>
      )}

      {/* WAITING / RESERVED FRIEND CARD (matches ref video 00:11–00:18 "That long...?") */}
      {selectedFriend && selectedFriend.isWaitingInvite && (
        <div className="space-y-4">
          <div className="rounded-[34px] bg-gradient-to-b from-[#DCEEFB] via-[#EEF9F5] to-white shadow-[0_14px_40px_rgba(68,145,42,0.12)] px-6 py-8 text-center space-y-5">
            <h2 className="sticker-wordmark-blue text-3xl sm:text-4xl">
              {selectedFriend.nudgesCount ? 'Still empty...' : 'That long...?'}
            </h2>

            <div className="mx-auto w-56 h-56 rounded-3xl overflow-hidden shadow-md bg-[#D6F3EE]">
              <img
                src={ASSET_PATHS.broccoliWait}
                alt="Waiting mascot"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-float-gentle"
              />
            </div>

            <div className="text-sm font-semibold text-[#3C5649] tabular-nums">
              Waiting for <span className="font-bold text-[#1A2E20]">{selectedFriend.name}</span>{' '}
              {waitHours > 0 ? `${waitHours}h ` : ''}
              {waitMins}m
              {(selectedFriend.nudgesCount || 0) > 0 && (
                <span> · Nudged {selectedFriend.nudgesCount}×</span>
              )}
            </div>

            <div className="space-y-3 max-w-[300px] mx-auto">
              <button
                type="button"
                onClick={() => onNudgeFriend(selectedFriend.id)}
                className="w-full py-3.5 px-6 rounded-full bg-[#45B321] hover:bg-[#3A9A1B] text-white font-display font-bold text-lg shadow-[0_6px_0_#2F8214] active:translate-y-[3px] active:shadow-[0_3px_0_#2F8214] transition-all min-h-[54px]"
              >
                Nudge
              </button>
              <button
                type="button"
                onClick={() => setSavedSpot(selectedFriend)}
                className="w-full py-2.5 px-4 rounded-full bg-white text-[#2F8214] font-bold text-sm hover:bg-[#F1FCEB] transition-colors"
              >
                Show Invite Code ({selectedFriend.widgetableCode})
              </button>
              <button
                type="button"
                onClick={() => setConfirmRemove(selectedFriend)}
                className="block mx-auto text-xs font-semibold text-[#5E7060] hover:text-[#C53838] pt-1"
              >
                Remove this spot
              </button>
            </div>
          </div>

          <form
            onSubmit={handleSendQuickMsg}
            className="flex items-center gap-2 rounded-full bg-white shadow-sm px-4 py-2"
          >
            <input
              type="text"
              value={quickMsg}
              onChange={(e) => setQuickMsg(e.target.value)}
              placeholder={`Send A Message to ${selectedFriend.name}...`}
              className="flex-1 bg-transparent text-sm text-[#1A2B1C] outline-none py-1.5"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="w-10 h-10 rounded-full bg-[#45B321] text-white flex items-center justify-center hover:bg-[#3A9A1B] shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* ACTIVE LINKED FRIEND CARD */}
      {selectedFriend && !selectedFriend.isWaitingInvite && (
        <div className="space-y-4">
          <div className="rounded-[34px] bg-white shadow-[0_14px_40px_rgba(68,145,42,0.12)] px-6 py-8 text-center space-y-5">
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">{selectedFriend.statusEmoji}</span>
              <h2 className="sticker-wordmark text-3xl">{selectedFriend.name}&apos;s day</h2>
            </div>

            <div
              className="mx-auto w-28 h-28 rounded-full flex items-center justify-center text-5xl shadow-md border-4 border-white"
              style={{ backgroundColor: selectedFriend.avatarColor }}
            >
              {selectedFriend.statusEmoji}
            </div>

            <div>
              <div className="font-display text-xl font-bold text-[#1A2B1C]">
                {selectedFriend.statusLabel}
              </div>
              <p className="text-sm text-[#546A52] mt-0.5">&ldquo;{selectedFriend.statusCaption}&rdquo;</p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <button
                type="button"
                onClick={onOpenSleep}
                className="rounded-2xl bg-[#EEF3FC] p-3 text-center"
              >
                <div className="font-display text-lg font-extrabold text-[#2B4380] tabular-nums">
                  {selectedFriend.sleepHours}h
                </div>
                <div className="text-[#5A6E9E] font-medium">Sleep</div>
              </button>
              <button
                type="button"
                onClick={() => onSendMissYou(selectedFriend.id)}
                className="rounded-2xl bg-[#FFF0F5] p-3 text-center hover:bg-[#FDE2EB] transition-colors"
              >
                <div className="font-display text-lg font-extrabold text-[#D8416C] tabular-nums">
                  {selectedFriend.missYouCount}
                </div>
                <div className="text-[#A84A67] font-medium">Miss You</div>
              </button>
              <button
                type="button"
                onClick={onOpenMoodJar}
                className="rounded-2xl bg-[#F0F9EB] p-3 text-center"
              >
                <div className="font-display text-lg font-extrabold text-[#2E7A1D] tabular-nums">
                  {selectedFriend.sleepQuality}%
                </div>
                <div className="text-[#4B7542] font-medium">Rested</div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSendMissYou(selectedFriend.id)}
              className="w-full max-w-[300px] mx-auto py-3.5 px-6 rounded-full bg-[#F25582] hover:bg-[#DB406D] text-white font-display font-bold text-base shadow-[0_6px_0_#B92A54] active:translate-y-[3px] transition-all flex items-center justify-center gap-2 min-h-[52px]"
            >
              <Heart className="w-5 h-5 fill-white" />
              Send Miss You to {selectedFriend.name}
            </button>
          </div>

          <form
            onSubmit={handleSendQuickMsg}
            className="flex items-center gap-2 rounded-full bg-white shadow-sm px-4 py-2"
          >
            <MessageCircle className="w-4 h-4 text-[#4CB82A] shrink-0" />
            <input
              type="text"
              value={quickMsg}
              onChange={(e) => setQuickMsg(e.target.value)}
              placeholder={`Send A Message to ${selectedFriend.name}...`}
              className="flex-1 bg-transparent text-sm text-[#1A2B1C] outline-none py-1.5"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="w-10 h-10 rounded-full bg-[#45B321] text-white flex items-center justify-center hover:bg-[#3A9A1B] shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Expandable My History Drawer */}
      <div className="text-center">
        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4D6849] hover:text-[#1D3B18] py-2"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform ${showHistory ? 'rotate-180' : ''}`}
          />
          My History
        </button>

        {showHistory && (
          <div className="mt-2 rounded-3xl bg-white/90 p-5 text-left space-y-3 shadow-sm">
            <div className="text-sm font-bold text-[#1A2B1C]">Recent Activity</div>
            {state.moods.slice(0, 3).map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-[#EAF2E6]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-lg glossy-orb shrink-0"
                    style={{ backgroundColor: m.color }}
                  >
                    {m.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1A2B1C] truncate">
                      {m.authorName} felt {m.label}
                    </div>
                    <div className="text-[11px] text-[#5C7058] truncate">{m.note}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status Picker Sheet */}
      {statusPickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md rounded-t-[32px] sm:rounded-[32px] bg-white p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-extrabold text-[#1A2B1C]">Set your status</h3>
              <button
                type="button"
                onClick={() => setStatusPickerOpen(false)}
                aria-label="Close status picker"
                className="w-9 h-9 rounded-full bg-[#F1F5EE] flex items-center justify-center text-[#3D5239]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {PRESET_STATUSES.map((st) => (
                <button
                  key={st.label}
                  type="button"
                  onClick={() => {
                    onUpdateStatus(st.emoji, st.label, st.caption);
                    setCustomCaption(st.caption);
                    setStatusPickerOpen(false);
                  }}
                  className="rounded-2xl py-3 px-1 flex flex-col items-center gap-1 hover:scale-[1.04] transition-transform"
                  style={{ backgroundColor: st.accentHex }}
                >
                  <span className="text-2xl leading-none">{st.emoji}</span>
                  <span className="text-[10px] font-bold text-[#1D2D1F] truncate w-full text-center px-1">
                    {st.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customCaption}
                onChange={(e) => setCustomCaption(e.target.value)}
                maxLength={80}
                placeholder="Write what you're up to..."
                className="flex-1 px-4 py-2.5 rounded-2xl bg-[#F4F7F2] text-sm outline-none focus:ring-2 focus:ring-[#4CB82A]"
              />
              <button
                type="button"
                onClick={() => {
                  if (customCaption.trim()) {
                    onUpdateStatus(state.user.statusEmoji, state.user.statusLabel, customCaption.trim());
                    setStatusPickerOpen(false);
                  }
                }}
                className="px-5 py-2.5 rounded-2xl bg-[#45B321] text-white font-bold text-sm hover:bg-[#3A9A1B]"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESERVE A SPOT BOTTOM SHEET (matches ref video 00:25–00:40) */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md rounded-t-[32px] sm:rounded-[32px] bg-gradient-to-b from-[#E5F7D8] to-white p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="w-8" />
              <h3 className="font-display text-xl font-extrabold text-[#1A2B1C]">
                {inviteMode === 'reserve' ? 'Reserve a spot' : 'Enter friend code'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setInviteOpen(false);
                  setCodeError(null);
                }}
                aria-label="Close invite modal"
                className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#3D5239]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inviteMode === 'reserve' ? (
              <form onSubmit={handleReserveSubmit} className="text-center space-y-4">
                <p className="text-sm font-medium text-[#3C5638] min-h-[20px]">
                  {RESERVE_PROMPTS[promptIndex]}
                </p>

                <div className="mx-auto w-28 h-28 rounded-full p-1 ring-4 ring-[#4CB82A] bg-white shadow-md">
                  <img
                    src={ASSET_PATHS.eggplantHi}
                    alt="Eggplant avatar"
                    referrerPolicy="no-referrer"
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>

                <input
                  type="text"
                  value={reserveName}
                  onChange={(e) => setReserveName(e.target.value)}
                  maxLength={20}
                  placeholder="Please enter their name"
                  className="w-full px-4 py-3.5 rounded-2xl bg-[#F3F5F2] text-center font-semibold text-sm text-[#1A2B1C] outline-none focus:ring-2 focus:ring-[#4CB82A]"
                />

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#45B321] hover:bg-[#3A9A1B] text-white font-display font-bold text-base shadow-[0_5px_0_#2F8214] active:translate-y-[2px]"
                >
                  Save a spot
                </button>

                <button
                  type="button"
                  onClick={() => setInviteMode('code')}
                  className="text-xs font-bold text-[#328A1A] hover:underline pt-1"
                >
                  Got a code from a friend?
                </button>
              </form>
            ) : (
              <form onSubmit={handleCodeSubmit} className="space-y-4">
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => {
                      setCodeInput(e.target.value.toUpperCase());
                      setCodeError(null);
                    }}
                    maxLength={8}
                    placeholder="6-CHARACTER CODE"
                    className="w-full px-4 py-3.5 rounded-2xl bg-[#F3F5F2] text-center font-mono font-bold text-lg tracking-widest uppercase text-[#1A2B1C] outline-none focus:ring-2 focus:ring-[#4CB82A]"
                  />
                  <input
                    type="text"
                    value={reserveName}
                    onChange={(e) => setReserveName(e.target.value)}
                    maxLength={20}
                    placeholder="Friend nickname (optional)"
                    className="w-full px-4 py-3 rounded-2xl bg-[#F3F5F2] text-center text-sm text-[#1A2B1C] outline-none"
                  />
                  {codeError && <p className="text-xs text-[#C53838] text-center">{codeError}</p>}
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#45B321] hover:bg-[#3A9A1B] text-white font-display font-bold text-base shadow-[0_5px_0_#2F8214]"
                >
                  Link Friend
                </button>

                <button
                  type="button"
                  onClick={() => setInviteMode('reserve')}
                  className="block mx-auto text-xs font-bold text-[#328A1A] hover:underline"
                >
                  Back to reserve a spot
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* SAVED SPOT HANGTAG SHARE CARD (matches ref video 00:42–00:54) */}
      {savedSpot && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md space-y-4 p-4 sm:p-0">
            <div className="relative rounded-[32px] bg-gradient-to-b from-[#FFFFFF] via-[#F2FBE9] to-[#D9F4BF] p-7 text-center shadow-2xl space-y-4">
              <button
                type="button"
                onClick={() => setSavedSpot(null)}
                aria-label="Close share card"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-[#3D5239]"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-12 h-3 rounded-full bg-white shadow-inner mx-auto -mt-2" />
              <h3 className="font-display text-3xl font-extrabold text-[#1A2B1C]">
                Hey {savedSpot.name}
              </h3>
              <p className="text-sm text-[#40593B] font-medium">
                I saved you a spot on my home screen.
              </p>

              <div className="flex items-center justify-center gap-3 py-2">
                <div className="w-16 h-16 rounded-full bg-white shadow-md flex items-center justify-center text-3xl">
                  {state.user.statusEmoji}
                </div>
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#4CB82A] bg-[#EAFCE1] flex items-center justify-center text-[#4CB82A]">
                  <Plus className="w-7 h-7 stroke-[2.5]" />
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-xs font-mono text-sm font-bold text-[#1A2B1C]">
                <span>Invitation code: {savedSpot.widgetableCode}</span>
              </div>
            </div>

            <div className="rounded-[28px] bg-white p-5 space-y-4 shadow-xl">
              <div className="text-center text-sm font-bold text-[#1A2B1C]">
                Send this to {savedSpot.name}
              </div>
              <div className="grid grid-cols-4 gap-3 text-center">
                {[
                  { label: 'Copy', icon: copiedCode ? Check : Copy, bg: '#EEF4EA', fg: '#2E6A1E' },
                  { label: 'WhatsApp', icon: MessageCircle, bg: '#25D366', fg: '#FFFFFF' },
                  { label: 'Message', icon: Send, bg: '#45B321', fg: '#FFFFFF' },
                  { label: 'Done', icon: Check, bg: '#1D2C1F', fg: '#FFFFFF' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        if (item.label === 'Done') {
                          setSavedSpot(null);
                        } else {
                          void handleCopySpotCode(savedSpot.widgetableCode);
                        }
                      }}
                      className="flex flex-col items-center gap-1.5"
                    >
                      <span
                        className="w-12 h-12 rounded-full flex items-center justify-center shadow-xs"
                        style={{ backgroundColor: item.bg, color: item.fg }}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-semibold text-[#3C4E3A]">
                        {item.label === 'Copy' && copiedCode ? 'Copied!' : item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM REMOVE SPOT DIALOG (matches ref video 00:19) */}
      {confirmRemove && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-[28px] bg-white p-6 text-center space-y-4 shadow-2xl">
            <h3 className="font-display text-xl font-extrabold text-[#1A2B1C]">
              Remove {confirmRemove.name}&apos;s spot?
            </h3>
            <p className="text-sm text-[#586A55]">
              {confirmRemove.name} won&apos;t be able to use their invite code to join.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmRemove(null)}
                className="py-3 rounded-2xl bg-[#F2F5F0] text-[#2A3B28] font-bold text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onRemoveFriend(confirmRemove.id);
                  setConfirmRemove(null);
                  setSelectedId('me');
                }}
                className="py-3 rounded-2xl bg-[#F04E4E] text-white font-bold text-sm hover:bg-[#DC3A3A]"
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
