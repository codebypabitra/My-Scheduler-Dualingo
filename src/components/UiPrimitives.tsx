import React, { useState } from 'react';
import { Minus, Plus, X } from '@phosphor-icons/react';

export function GoogleLogo({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

interface GoalPickerProps {
  value: number;
  onChange: (next: number) => void;
  id?: string;
}

const GOAL_PRESETS = [65, 70, 75, 80, 85, 90];

export function GoalPicker({ value, onChange, id = 'goal-picker' }: GoalPickerProps) {
  const min = 50;
  const max = 95;
  const clamped = Math.min(max, Math.max(min, value));
  const fillPct = ((clamped - min) / (max - min)) * 100;

  const tone =
    clamped >= 85
      ? {
          text: 'text-[#0A6DA3] dark:text-[#60C5FA]',
          track: '#0E9CE6',
          pillActive: 'bg-[#0E9CE6] border-[#0A7BB8] text-white',
          hint: 'Strict target — stay sharp every week',
        }
      : clamped >= 75
        ? {
            text: 'text-[#127D2C] dark:text-[#5BE07E]',
            track: '#18A83B',
            pillActive: 'bg-[#18A83B] border-[#138A30] text-white',
            hint: 'Recommended campus attendance standard',
          }
        : {
            text: 'text-[#B45309] dark:text-[#FCD34D]',
            track: '#F59E0B',
            pillActive: 'bg-[#F59E0B] border-[#C97A05] text-white',
            hint: 'Relaxed goal with extra buffer days',
          };

  const stepBy = (delta: number) => {
    const next = Math.min(max, Math.max(min, clamped + delta));
    if (next !== clamped) onChange(next);
  };

  return (
    <div className="space-y-3">
      {/* Big Value + Tactile Steppers */}
      <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#F7F9FB] dark:bg-[#0E1624] border-2 border-[#E5E9F0] dark:border-[#243248]">
        <button
          type="button"
          onClick={() => stepBy(-5)}
          disabled={clamped <= min}
          aria-label="Decrease attendance goal"
          className="btn-3d w-11 h-11 rounded-xl bg-white dark:bg-[#161F2E] border-2 border-[#E5E9F0] dark:border-[#2A3A54] border-b-[3px] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-40"
        >
          <Minus weight="bold" className="w-4 h-4" />
        </button>

        <div className="text-center tabular-nums flex-1">
          <div className={`font-display text-3xl font-bold leading-none ${tone.text}`}>
            {clamped}%
          </div>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
            {tone.hint}
          </p>
        </div>

        <button
          type="button"
          onClick={() => stepBy(5)}
          disabled={clamped >= max}
          aria-label="Increase attendance goal"
          className="btn-3d w-11 h-11 rounded-xl bg-white dark:bg-[#161F2E] border-2 border-[#E5E9F0] dark:border-[#2A3A54] border-b-[3px] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-40"
        >
          <Plus weight="bold" className="w-4 h-4" />
        </button>
      </div>

      {/* Custom Thick Tactile Range Slider */}
      <div className="px-1">
        <div className="relative h-7 flex items-center">
          <div className="w-full h-3 rounded-full bg-[#E5E9F0] dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{ width: `${fillPct}%`, backgroundColor: tone.track }}
            />
          </div>
          <div
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white border-[3px] shadow-md transition-all duration-150"
            style={{ left: `${fillPct}%`, borderColor: tone.track }}
          />
          <input
            id={id}
            type="range"
            min={min}
            max={max}
            step={5}
            aria-label="Default attendance goal"
            value={clamped}
            onChange={(e) => onChange(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
        <div className="flex justify-between text-[10px] font-extrabold text-slate-400 tabular-nums mt-0.5 px-0.5">
          <span>50%</span>
          <span>75%</span>
          <span>95%</span>
        </div>
      </div>

      {/* Quick Preset Buttons */}
      <div className="grid grid-cols-6 gap-1.5 tabular-nums">
        {GOAL_PRESETS.map((preset) => {
          const active = clamped === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              className={`btn-3d min-h-[36px] rounded-xl font-display font-bold text-xs cursor-pointer transition-colors ${
                active
                  ? `${tone.pillActive} border-b-[3px]`
                  : 'bg-[#F7F9FB] dark:bg-[#0E1624] border border-[#E5E9F0] dark:border-[#243248] border-b-[2px] text-slate-600 dark:text-slate-300'
              }`}
            >
              {preset}%
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  color: string;
  trackColor?: string;
  children?: React.ReactNode;
}

export function ProgressRing({
  percent,
  size = 64,
  strokeWidth = 7,
  color,
  trackColor = 'rgba(148,163,184,0.22)',
  children,
}: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, percent));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-300"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#ECFDF0] dark:bg-[#10301C] text-[#127D2C] dark:text-[#5BE07E] font-display font-bold text-sm rounded-2xl ${className}`}
        role="img"
        aria-label={alt}
      >
        {fallbackLabel || 'MS'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function BottomSheet({ open, title, onClose, children }: BottomSheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="animate-sheet-up relative w-full max-w-[440px] max-h-[88dvh] bg-white dark:bg-[#161F2E] rounded-t-3xl flex flex-col shadow-2xl">
        <div className="pt-2.5 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>
        <div className="flex items-center justify-between px-5 pt-1 pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 -mr-2 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-transform cursor-pointer"
          >
            <X weight="bold" className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4 pb-8">{children}</div>
      </div>
    </div>
  );
}

export function CelebrationOverlay({ xpToast }: { xpToast: { id: number; label: string } | null }) {
  if (!xpToast) return null;

  const particles = [
    { tx: '-56px', ty: '-44px', rot: '-25deg', bg: '#18A83B' },
    { tx: '-28px', ty: '-64px', rot: '40deg', bg: '#F59E0B' },
    { tx: '22px', ty: '-68px', rot: '-35deg', bg: '#0E9CE6' },
    { tx: '58px', ty: '-40px', rot: '25deg', bg: '#F43F5E' },
    { tx: '-42px', ty: '-14px', rot: '50deg', bg: '#8B5CF6' },
    { tx: '44px', ty: '-12px', rot: '-50deg', bg: '#FACC15' },
  ];

  return (
    <div
      key={xpToast.id}
      className="pointer-events-none fixed inset-x-0 top-20 z-[60] flex justify-center"
      aria-live="polite"
    >
      <div className="relative">
        {particles.map((p, idx) => (
          <span
            key={idx}
            className="animate-confetti absolute left-1/2 top-1/2 w-2.5 h-2.5 rounded-sm"
            style={
              {
                backgroundColor: p.bg,
                '--tx': p.tx,
                '--ty': p.ty,
                '--rot': p.rot,
              } as React.CSSProperties
            }
          />
        ))}
        <div className="animate-xp-toast relative left-1/2 px-4 py-2 rounded-2xl bg-[#18A83B] border-b-[3px] border-[#138A30] text-white font-display font-bold text-sm shadow-lg whitespace-nowrap">
          {xpToast.label}
        </div>
      </div>
    </div>
  );
}
