import React, { useEffect, useRef, useState } from 'react';
import { X, Eraser, Trash2, Send } from 'lucide-react';
import type { FriendProfile, PinItem, PinKind } from '../types';
import { validatePinPayload } from '../utils/widgetMath';

interface PinItModalProps {
  friends: FriendProfile[];
  onPin: (pin: Omit<PinItem, 'id' | 'createdAt' | 'authorName'>) => void;
  onClose: () => void;
}

const DOODLE_COLORS = ['#1C241E', '#DF6D82', '#2E5A38', '#4F7FA3', '#D99346', '#8669A8'];
const STICKERS = ['🍓', '🤗', '☕', '🌻', '💌', '✨', '🍰', '🐾'];
const NOTE_BGS = ['#FFF5E8', '#EEF5EC', '#FFF0F2', '#EEF4F9', '#F6F0FA'];

export const PinItModal: React.FC<PinItModalProps> = ({ friends, onPin, onClose }) => {
  const [kind, setKind] = useState<PinKind>('note');
  const [recipientId, setRecipientId] = useState<string>(friends[0]?.id || 'maya');
  const [text, setText] = useState('');
  const [emoji, setEmoji] = useState('💌');
  const [bgColor, setBgColor] = useState(NOTE_BGS[0]);
  const [brushColor, setBrushColor] = useState(DOODLE_COLORS[0]);
  const [isErasing, setIsErasing] = useState(false);
  const [hasDoodle, setHasDoodle] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    if (kind === 'doodle' && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx && !hasDoodle) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  }, [kind, hasDoodle]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = isErasing ? 18 : 5;
    ctx.strokeStyle = isErasing ? '#FFFFFF' : brushColor;
    ctx.lineTo(x, y);
    ctx.stroke();
    if (!hasDoodle) setHasDoodle(true);
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setHasDoodle(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validatePinPayload(kind, text, hasDoodle);
    if (!check.valid) {
      setError(check.error || 'Please check your pin before sending.');
      return;
    }

    const recipient = friends.find((f) => f.id === recipientId) || friends[0];
    const doodleDataUrl =
      kind === 'doodle' && canvasRef.current ? canvasRef.current.toDataURL('image/png') : undefined;

    onPin({
      recipientId: recipient?.id || 'maya',
      recipientName: recipient?.name || 'Friend',
      kind,
      text: kind === 'emoji' ? text.trim() || `Sent a ${emoji} pin` : text.trim(),
      emoji,
      doodleDataUrl,
      bgColor,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pinit-title"
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 max-h-[92vh] overflow-y-auto soft-scroll space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 id="pinit-title" className="font-display text-xl font-bold text-[#1C241E]">
              Pin It! to a friend’s screen
            </h2>
            <p className="text-xs text-[#647366] mt-0.5">
              Send notes, emojis, snaps, or hand-drawn doodles directly to their widget.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Pin It composer"
            className="w-10 h-10 rounded-full hover:bg-[#F1F4EE] flex items-center justify-center text-[#546256]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode tabs */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#F0F3EC]">
          {(
            [
              { id: 'note', label: 'Note' },
              { id: 'doodle', label: 'Doodle' },
              { id: 'emoji', label: 'Emoji' },
              { id: 'snap', label: 'Snap' },
            ] as const
          ).map((t) => (
            <button
              type="button"
              key={t.id}
              onClick={() => {
                setKind(t.id);
                setError(null);
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                kind === t.id ? 'bg-white text-[#1C241E] shadow-xs' : 'text-[#647366]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="pin-recipient" className="text-xs font-semibold text-[#3C4A3F]">
              Send to
            </label>
            <select
              id="pin-recipient"
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#DCE2D7] bg-[#FAFBF9] text-sm text-[#1C241E]"
            >
              {friends.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} · {f.cityLabel}
                </option>
              ))}
            </select>
          </div>

          {kind === 'doodle' ? (
            <div className="space-y-2.5">
              <div className="rounded-2xl border border-[#DCE2D7] overflow-hidden bg-white">
                <canvas
                  ref={canvasRef}
                  data-testid="doodle-canvas"
                  width={440}
                  height={220}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="w-full h-[200px] touch-none cursor-crosshair block"
                />
              </div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  {DOODLE_COLORS.map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => {
                        setBrushColor(c);
                        setIsErasing(false);
                      }}
                      aria-label={`Brush color ${c}`}
                      className={`w-7 h-7 rounded-full border-2 ${
                        !isErasing && brushColor === c
                          ? 'scale-110 border-[#1C241E]'
                          : 'border-white shadow-xs'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsErasing(!isErasing)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${
                      isErasing ? 'bg-[#1C241E] text-white' : 'bg-[#F0F3EC] text-[#3C4A3F]'
                    }`}
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    Eraser
                  </button>
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F0F3EC] text-[#3C4A3F] text-xs font-medium flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#3C4A3F]">Sticker stamp</label>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {STICKERS.map((st) => (
                    <button
                      type="button"
                      key={st}
                      onClick={() => setEmoji(st)}
                      className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border transition-transform active:scale-95 ${
                        emoji === st
                          ? 'bg-[#EEF5EC] border-[#2E5A38]'
                          : 'bg-[#FAFBF9] border-[#E3E7DD]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pin-note-text" className="text-xs font-semibold text-[#3C4A3F]">
                  {kind === 'snap' ? 'Snap caption' : 'Pinned note'}
                </label>
                <textarea
                  id="pin-note-text"
                  rows={3}
                  maxLength={140}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setError(null);
                  }}
                  placeholder={
                    kind === 'snap'
                      ? 'Walking past the bakery, want a croissant?'
                      : 'Thinking about you today!'
                  }
                  className="w-full rounded-2xl p-3.5 text-sm border border-[#DCE2D7] resize-none text-[#1C241E]"
                  style={{ backgroundColor: bgColor }}
                />
              </div>

              <div className="flex items-center gap-2">
                {NOTE_BGS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setBgColor(c)}
                    aria-label={`Paper color ${c}`}
                    className={`w-7 h-7 rounded-full border-2 ${
                      bgColor === c ? 'border-[#2E5A38] scale-110' : 'border-[#DCE2D7]'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs text-[#9C2F2F] bg-[#FDF2F2] px-3 py-2 rounded-xl">{error}</p>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#2E5A38] text-white text-sm font-semibold hover:bg-[#23472B] transition-colors flex items-center justify-center gap-2 min-h-[48px]"
          >
            <Send className="w-4 h-4" />
            Pin to Screen
          </button>
        </form>
      </div>
    </div>
  );
};
