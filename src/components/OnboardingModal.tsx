import React, { useState } from 'react';
import { ShieldCheck, Sparkles, ArrowRight, Check } from 'lucide-react';
import { ASSET_PATHS } from '../data/seedData';

interface OnboardingModalProps {
  onGoogleSignIn: (trackingConsent: boolean) => Promise<void>;
  onContinueGuest: (trackingConsent: boolean) => void;
  authError: string | null;
  isSigningIn: boolean;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  onGoogleSignIn,
  onContinueGuest,
  authError,
  isSigningIn,
}) => {
  const [step, setStep] = useState<'tracking' | 'signin'>('tracking');
  const [trackingConsent, setTrackingConsent] = useState(true);

  return (
    <div className="min-h-screen bg-[#F6F7F4] flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-4xl w-full bg-white rounded-[32px] border border-[#E3E7DD] overflow-hidden grid md:grid-cols-2 items-stretch shadow-[0_24px_60px_-24px_rgba(28,36,30,0.12)]">
        {/* Left visual showcase */}
        <div className="relative min-h-[260px] md:min-h-[540px] bg-[#E8EFE5] overflow-hidden">
          <img
            src={ASSET_PATHS.wallpaperPapercut}
            alt="Layered sage hills paper-cut wallpaper preview"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C2820]/80 via-[#1C2820]/20 to-transparent flex flex-col justify-end p-7 text-white">
            <p className="font-display text-2xl sm:text-3xl font-bold leading-tight text-balance">
              Stay close on every Home &amp; Lock Screen.
            </p>
            <p className="text-sm text-white/85 mt-2 leading-relaxed">
              Share live statuses, Miss You taps, doodles, distance, sleep stats, and co-parent virtual pets with friends and partners.
            </p>
          </div>
        </div>

        {/* Right step flow */}
        <div className="p-7 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="font-display text-xl font-bold tracking-tight text-[#1C241E]">
                Widgetable
              </span>
              <span className="text-xs text-[#647366] tabular-nums">
                Step {step === 'tracking' ? '1' : '2'} of 2
              </span>
            </div>

            {step === 'tracking' ? (
              <div className="space-y-5">
                <div className="w-12 h-12 rounded-2xl bg-[#EAF2E7] text-[#2E5A38] flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C241E] text-balance">
                    Tracking &amp; widget permissions
                  </h1>
                  <p className="text-sm text-[#546256] leading-relaxed">
                    Before we connect your friends and widgets, choose whether to allow personalized activity tracking. You can adjust Location and Sleep permissions anytime inside Profile.
                  </p>
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setTrackingConsent(true)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-colors flex items-center justify-between gap-3 ${
                      trackingConsent
                        ? 'bg-[#F0F6ED] border-[#2E5A38] text-[#1C241E]'
                        : 'bg-[#FAFBF9] border-[#E3E7DD] text-[#546256]'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">Allow personalized widgets</div>
                      <div className="text-xs text-[#647366] mt-0.5">
                        Tailors daily reminders, friend theme suggestions, and widget streaks.
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                        trackingConsent ? 'bg-[#2E5A38] text-white' : 'border border-[#C2CBBF]'
                      }`}
                    >
                      {trackingConsent && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTrackingConsent(false)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-colors flex items-center justify-between gap-3 ${
                      !trackingConsent
                        ? 'bg-[#F0F6ED] border-[#2E5A38] text-[#1C241E]'
                        : 'bg-[#FAFBF9] border-[#E3E7DD] text-[#546256]'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">Ask app not to track</div>
                      <div className="text-xs text-[#647366] mt-0.5">
                        All core social widgets, pets, and gardens still work normally.
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                        !trackingConsent ? 'bg-[#2E5A38] text-white' : 'border border-[#C2CBBF]'
                      }`}
                    >
                      {!trackingConsent && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('signin')}
                  className="w-full py-3.5 px-5 rounded-2xl bg-[#2E5A38] text-white text-sm font-semibold hover:bg-[#23472B] transition-colors flex items-center justify-center gap-2 min-h-[48px]"
                >
                  Continue to Sign In
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="w-12 h-12 rounded-2xl bg-[#EAF2E7] text-[#2E5A38] flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C241E] text-balance">
                    Sign in to link friends
                  </h1>
                  <p className="text-sm text-[#546256] leading-relaxed">
                    Use Google sign-in to sync your Widgetable Code, shared pets, moments, and pins across devices. Or open Preview Mode to try every widget instantly.
                  </p>
                </div>

                {authError && (
                  <div className="p-3 rounded-xl bg-[#FDF2F2] border border-[#F2CCCC] text-xs text-[#8E2A2A]">
                    {authError}
                  </div>
                )}

                <div className="space-y-3 pt-1">
                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={() => onGoogleSignIn(trackingConsent)}
                    className="w-full py-3.5 px-5 rounded-2xl bg-[#1C241E] text-white text-sm font-semibold hover:bg-[#2B372E] disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5 min-h-[48px]"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                      <path
                        fill="#EA4335"
                        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.5 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12z"
                      />
                    </svg>
                    {isSigningIn ? 'Signing in...' : 'Sign in with Google'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onContinueGuest(trackingConsent)}
                    className="w-full py-3 px-5 rounded-2xl bg-[#F0F3EC] text-[#28362B] text-sm font-semibold hover:bg-[#E4EAE0] transition-colors min-h-[48px]"
                  >
                    Explore in Preview Mode
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('tracking')}
                  className="text-xs font-medium text-[#647366] hover:text-[#1C241E] transition-colors"
                >
                  Back to permissions
                </button>
              </div>
            )}
          </div>

          <p className="text-xs text-[#738075]">
            Location &amp; Sleep data are optional and only requested when using those widgets.
          </p>
        </div>
      </div>
    </div>
  );
};
