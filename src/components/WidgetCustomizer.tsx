import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import type {
  DistanceUnit,
  FriendProfile,
  WidgetKind,
  WidgetPlacement,
} from '../types';

interface WidgetCustomizerProps {
  friends: FriendProfile[];
  initialWidget?: WidgetPlacement | null;
  initialType?: WidgetKind;
  onSave: (widget: Omit<WidgetPlacement, 'id' | 'createdAt'> & { id?: string }) => void;
  onClose: () => void;
}

const BG_SWATCHES = [
  { label: 'Cream', color: '#FBF6EB', border: '#E4D8BC', text: '#382E1E' },
  { label: 'Sage', color: '#EEF5EC', border: '#C9DFC4', text: '#1E3121' },
  { label: 'Blush', color: '#FFF0F2', border: '#EBC4CA', text: '#3B2327' },
  { label: 'Sky', color: '#EDF4F8', border: '#C3D7E2', text: '#1E323D' },
  { label: 'Obsidian', color: '#1F2622', border: '#333F38', text: '#F4F7F4' },
];

const BORDER_SWATCHES = ['#C9DFC4', '#EBC4CA', '#C3D7E2', '#E4D8BC', '#2E5A38', '#DF6D82'];

const WIDGET_TYPES: { type: WidgetKind; label: string }[] = [
  { type: 'distance', label: 'Distance' },
  { type: 'missYou', label: 'Miss You' },
  { type: 'status', label: 'Status' },
  { type: 'pet', label: 'Virtual Pet' },
  { type: 'pinIt', label: 'Pin It! Note' },
  { type: 'sleep', label: 'Sleep Compare' },
];

export const WidgetCustomizer: React.FC<WidgetCustomizerProps> = ({
  friends,
  initialWidget,
  initialType,
  onSave,
  onClose,
}) => {
  const [type, setType] = useState<WidgetKind>(initialWidget?.type || initialType || 'distance');
  const [targetScreen, setTargetScreen] = useState<'home' | 'lock'>(
    initialWidget?.targetScreen || 'lock'
  );
  const [friendId, setFriendId] = useState<string>(initialWidget?.friendId || friends[0]?.id || '');
  const [unit, setUnit] = useState<DistanceUnit>(initialWidget?.unit || 'km');
  const [bgColor, setBgColor] = useState<string>(initialWidget?.bgColor || BG_SWATCHES[0].color);
  const [borderColor, setBorderColor] = useState<string>(
    initialWidget?.borderColor || BORDER_SWATCHES[0]
  );
  const [fontStyle, setFontStyle] = useState<WidgetPlacement['fontStyle']>(
    initialWidget?.fontStyle || 'rounded'
  );
  const [fontColor, setFontColor] = useState<string>(
    initialWidget?.fontColor || BG_SWATCHES[0].text
  );

  const selectedFriend = friends.find((f) => f.id === friendId) || friends[0];
  const labelForType = WIDGET_TYPES.find((t) => t.type === type)?.label || 'Widget';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: initialWidget?.id,
      type,
      targetScreen,
      friendId: selectedFriend?.id || '',
      title: labelForType,
      unit,
      bgColor,
      borderColor,
      fontStyle,
      fontColor,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="customizer-title"
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 max-h-[90vh] overflow-y-auto soft-scroll space-y-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 id="customizer-title" className="font-display text-xl font-bold text-[#1C241E]">
              {initialWidget ? 'Edit Widget' : 'Add to Screen'}
            </h2>
            <p className="text-xs text-[#647366] mt-0.5">
              Customize appearance before placing on your Home or Lock Screen.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customizer"
            className="w-10 h-10 rounded-full hover:bg-[#F1F4EE] flex items-center justify-center text-[#546256]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live preview tile */}
        <div className="rounded-2xl bg-[#EEF2EA] p-5 flex justify-center">
          <div
            className={`w-full max-w-[240px] rounded-2xl p-4 border-2 transition-all ${
              fontStyle === 'serif'
                ? 'font-serif'
                : fontStyle === 'mono'
                ? 'font-mono'
                : 'font-sans'
            }`}
            style={{ backgroundColor: bgColor, borderColor, color: fontColor }}
          >
            <div className="text-[11px] opacity-75">
              {labelForType} · {selectedFriend?.name || 'Friend'}
            </div>
            <div className="text-2xl font-bold mt-1 tabular-nums">
              {type === 'distance'
                ? unit === 'km'
                  ? '13.4 km'
                  : unit === 'mile'
                  ? '8.3 mi'
                  : '14,650 yd'
                : type === 'missYou'
                ? `${selectedFriend?.missYouCount || 0}`
                : type === 'sleep'
                ? '7.4h vs 7.8h'
                : selectedFriend?.statusLabel || 'Active'}
            </div>
            <div className="text-[10px] opacity-70 mt-1">
              Target: {targetScreen === 'lock' ? 'Lock Screen' : 'Home Screen'}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Widget type */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3C4A3F]">Widget type</label>
            <div className="grid grid-cols-3 gap-2">
              {WIDGET_TYPES.map((item) => (
                <button
                  type="button"
                  key={item.type}
                  onClick={() => setType(item.type)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                    type === item.type
                      ? 'bg-[#2E5A38] border-[#2E5A38] text-white'
                      : 'bg-[#FAFBF9] border-[#E3E7DD] text-[#3C4A3F] hover:bg-[#F0F4EC]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Friend & target screen */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="customizer-friend" className="text-xs font-semibold text-[#3C4A3F]">
                Select friend
              </label>
              <select
                id="customizer-friend"
                value={friendId}
                onChange={(e) => setFriendId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#DCE2D7] bg-[#FAFBF9] text-sm text-[#1C241E]"
              >
                {friends.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.widgetableCode})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3C4A3F]">Screen</label>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F0F3EC]">
                {(['lock', 'home'] as const).map((scr) => (
                  <button
                    type="button"
                    key={scr}
                    onClick={() => setTargetScreen(scr)}
                    className={`py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                      targetScreen === scr ? 'bg-white text-[#1C241E] shadow-xs' : 'text-[#647366]'
                    }`}
                  >
                    {scr}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Distance unit (matches Video 2) */}
          {type === 'distance' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3C4A3F]">Distance unit</label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { value: 'km', label: 'Kilometer' },
                    { value: 'mile', label: 'Mile' },
                    { value: 'yard', label: 'Yard' },
                  ] as const
                ).map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => setUnit(opt.value)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      unit === opt.value
                        ? 'bg-[#2E5A38] border-[#2E5A38] text-white'
                        : 'bg-[#FAFBF9] border-[#E3E7DD] text-[#3C4A3F]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Background */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3C4A3F]">Background</label>
            <div className="flex items-center gap-2.5 flex-wrap">
              {BG_SWATCHES.map((sw) => (
                <button
                  type="button"
                  key={sw.label}
                  onClick={() => {
                    setBgColor(sw.color);
                    setBorderColor(sw.border);
                    setFontColor(sw.text);
                  }}
                  aria-label={`${sw.label} background`}
                  className="px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-transform active:scale-95"
                  style={{
                    backgroundColor: sw.color,
                    borderColor: bgColor === sw.color ? '#2E5A38' : sw.border,
                    color: sw.text,
                  }}
                >
                  {bgColor === sw.color && <Check className="w-3 h-3" />}
                  {sw.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font & Border */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3C4A3F]">Font</label>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F0F3EC]">
                {(['rounded', 'serif', 'mono'] as const).map((f) => (
                  <button
                    type="button"
                    key={f}
                    onClick={() => setFontStyle(f)}
                    className={`py-1.5 rounded-lg text-[11px] font-semibold capitalize ${
                      fontStyle === f ? 'bg-white text-[#1C241E] shadow-xs' : 'text-[#647366]'
                    }`}
                  >
                    {f === 'rounded' ? 'Sans' : f}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3C4A3F]">Border</label>
              <div className="flex items-center gap-1.5 pt-1">
                {BORDER_SWATCHES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setBorderColor(c)}
                    aria-label={`Border color ${c}`}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      borderColor === c ? 'scale-110 border-[#1C241E]' : 'border-white shadow-xs'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#2E5A38] text-white text-sm font-semibold hover:bg-[#23472B] transition-colors min-h-[48px]"
          >
            Save &amp; Place on {targetScreen === 'lock' ? 'Lock' : 'Home'} Screen
          </button>
        </form>
      </div>
    </div>
  );
};
