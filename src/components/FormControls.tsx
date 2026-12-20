import React from 'react';
import { CaretDown, Minus, Plus, X } from '@phosphor-icons/react';

interface AppTextFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon?: React.ComponentType<{ weight?: 'duotone' | 'bold' | 'fill'; className?: string }>;
  helperText?: string;
  clearable?: boolean;
}

export function AppTextField({
  id,
  label,
  value,
  onChange,
  icon: Icon,
  helperText,
  clearable = true,
  className = '',
  ...rest
}: AppTextFieldProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-[11.5px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-0.5"
      >
        {label}
      </label>
      <div className="group relative flex items-center rounded-2xl bg-[#F4F6FA] dark:bg-[#0E1624] border-2 border-[#E5E9F2] dark:border-[#243248] focus-within:border-[#0E9CE6] focus-within:bg-white dark:focus-within:bg-[#131F32] focus-within:shadow-[0_0_0_4px_rgba(14,156,230,0.12)] transition-all">
        {Icon && (
          <span className="pl-3.5 pr-1 text-slate-400 group-focus-within:text-[#0E9CE6] transition-colors shrink-0">
            <Icon weight="duotone" className="w-5 h-5" />
          </span>
        )}
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full min-h-[50px] bg-transparent ${Icon ? 'pl-1.5' : 'pl-3.5'} ${
            clearable && value ? 'pr-10' : 'pr-3.5'
          } text-[14.5px] font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none ${className}`}
          {...rest}
        />
        {clearable && value && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={`Clear ${label}`}
            onClick={() => onChange('')}
            className="absolute right-2 w-7 h-7 rounded-full flex items-center justify-center bg-slate-200/80 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600 active:scale-90 transition-transform cursor-pointer"
          >
            <X weight="bold" className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {helperText && (
        <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 px-0.5">
          {helperText}
        </p>
      )}
    </div>
  );
}

interface AppTextAreaProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  icon?: React.ComponentType<{ weight?: 'duotone' | 'bold' | 'fill'; className?: string }>;
}

export function AppTextArea({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  maxLength = 400,
  icon: Icon,
}: AppTextAreaProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between px-0.5">
        <label
          htmlFor={id}
          className="text-[11.5px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1.5"
        >
          {Icon && <Icon weight="duotone" className="w-4 h-4 text-[#0E9CE6]" />}
          {label}
        </label>
        <span className="text-[10.5px] font-bold text-slate-400 tabular-nums">
          {value.length}/{maxLength}
        </span>
      </div>
      <div className="rounded-2xl bg-[#F4F6FA] dark:bg-[#0E1624] border-2 border-[#E5E9F2] dark:border-[#243248] focus-within:border-[#0E9CE6] focus-within:bg-white dark:focus-within:bg-[#131F32] focus-within:shadow-[0_0_0_4px_rgba(14,156,230,0.12)] transition-all overflow-hidden">
        <textarea
          id={id}
          rows={rows}
          maxLength={maxLength}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full p-3.5 bg-transparent text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none resize-none leading-relaxed"
        />
      </div>
    </div>
  );
}

interface AppPickerFieldProps {
  id: string;
  label: string;
  type: 'time' | 'date';
  value: string;
  onChange: (value: string) => void;
  icon: React.ComponentType<{ weight?: 'duotone' | 'bold' | 'fill'; className?: string }>;
  required?: boolean;
  displayValue?: string;
}

export function AppPickerField({
  id,
  label,
  type,
  value,
  onChange,
  icon: Icon,
  required,
  displayValue,
}: AppPickerFieldProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-[11.5px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-0.5"
      >
        {label}
      </label>
      <div className="group relative flex items-center rounded-2xl bg-[#F4F6FA] dark:bg-[#0E1624] border-2 border-[#E5E9F2] dark:border-[#243248] focus-within:border-[#0E9CE6] focus-within:bg-white dark:focus-within:bg-[#131F32] focus-within:shadow-[0_0_0_4px_rgba(14,156,230,0.12)] transition-all min-h-[50px] px-3 gap-2">
        <Icon weight="duotone" className="w-5 h-5 text-[#0E9CE6] shrink-0" />
        <div className="flex-1 min-w-0 relative flex items-center">
          <input
            id={id}
            type={type}
            required={required}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full min-h-[46px] bg-transparent text-[14px] font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none cursor-pointer"
          />
        </div>
        {displayValue && (
          <span className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500 tabular-nums shrink-0 pointer-events-none hidden sm:inline">
            {displayValue}
          </span>
        )}
      </div>
    </div>
  );
}

interface AppStepperFieldProps {
  id: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  accent?: 'emerald' | 'rose' | 'slate' | 'sky';
  onChange: (next: number) => void;
}

export function AppStepperField({
  id,
  label,
  value,
  min = 0,
  max = 1000,
  step = 1,
  suffix = '',
  accent = 'sky',
  onChange,
}: AppStepperFieldProps) {
  const accentText =
    accent === 'emerald'
      ? 'text-[#127D2C] dark:text-[#5BE07E]'
      : accent === 'rose'
        ? 'text-[#BE123C] dark:text-[#FDA4AF]'
        : accent === 'slate'
          ? 'text-slate-600 dark:text-slate-300'
          : 'text-[#0A6DA3] dark:text-[#60C5FA]';

  const setSafe = (next: number) => {
    const clamped = Math.min(max, Math.max(min, Number.isNaN(next) ? min : next));
    onChange(clamped);
  };

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-[11.5px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-0.5 truncate"
      >
        {label}
      </label>
      <div className="flex items-center justify-between gap-1.5 p-1.5 rounded-2xl bg-[#F4F6FA] dark:bg-[#0E1624] border-2 border-[#E5E9F2] dark:border-[#243248]">
        <button
          type="button"
          onClick={() => setSafe(value - step)}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="btn-3d w-9 h-9 rounded-xl bg-white dark:bg-[#161F2E] border border-[#E5E9F2] dark:border-[#2A3A54] border-b-[2px] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-35 shrink-0"
        >
          <Minus weight="bold" className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-baseline justify-center flex-1 min-w-0">
          <input
            id={id}
            type="number"
            min={min}
            max={max}
            value={value}
            onChange={(e) => setSafe(Number(e.target.value))}
            className={`w-full text-center bg-transparent font-display text-lg font-bold tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${accentText}`}
          />
          {suffix && (
            <span className={`text-xs font-extrabold -ml-1 pr-1 ${accentText}`}>{suffix}</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSafe(value + step)}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="btn-3d w-9 h-9 rounded-xl bg-white dark:bg-[#161F2E] border border-[#E5E9F2] dark:border-[#2A3A54] border-b-[2px] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-35 shrink-0"
        >
          <Plus weight="bold" className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

interface ChipOption<T extends string> {
  value: T;
  label: string;
  dotColor?: string;
  activeClass?: string;
}

interface AppChipSelectProps<T extends string> {
  label: string;
  options: ChipOption<T>[];
  value: T;
  onChange: (next: T) => void;
  columns?: 2 | 3 | 4 | 5;
}

export function AppChipSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  columns,
}: AppChipSelectProps<T>) {
  const gridCls =
    columns === 2
      ? 'grid grid-cols-2 gap-2'
      : columns === 3
        ? 'grid grid-cols-3 gap-2'
        : columns === 4
          ? 'grid grid-cols-4 gap-1.5'
          : columns === 5
            ? 'flex flex-wrap gap-1.5'
            : 'flex flex-wrap gap-1.5';

  return (
    <div className="space-y-1.5">
      <span className="block text-[11.5px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-0.5">
        {label}
      </span>
      <div className={gridCls}>
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className={`btn-3d min-h-[42px] px-3 rounded-xl font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                active
                  ? opt.activeClass ||
                    'bg-[#0E9CE6] border-b-[3px] border-[#0A7BB8] text-white shadow-sm'
                  : 'bg-[#F4F6FA] dark:bg-[#0E1624] border-2 border-[#E5E9F2] dark:border-[#243248] border-b-[3px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#172336]'
              }`}
            >
              {opt.dotColor && (
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${active ? 'bg-white' : opt.dotColor}`} />
              )}
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface SelectOption {
  value: string;
  label: string;
}

interface AppSelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly (string | SelectOption)[];
  icon?: React.ComponentType<{ weight?: 'duotone' | 'bold' | 'fill'; className?: string }>;
  placeholder?: string;
  required?: boolean;
}

export function AppSelectField({
  id,
  label,
  value,
  onChange,
  options,
  icon: Icon,
  placeholder = 'Select an option',
  required,
}: AppSelectFieldProps) {
  const normalized: SelectOption[] = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-[11.5px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-0.5"
      >
        {label}
      </label>
      <div className="group relative flex items-center rounded-2xl bg-[#F4F6FA] dark:bg-[#0E1624] border-2 border-[#E5E9F2] dark:border-[#243248] focus-within:border-[#0E9CE6] focus-within:bg-white dark:focus-within:bg-[#131F32] focus-within:shadow-[0_0_0_4px_rgba(14,156,230,0.12)] transition-all">
        {Icon && (
          <span className="pl-3.5 pr-1 text-slate-400 group-focus-within:text-[#0E9CE6] transition-colors shrink-0 pointer-events-none">
            <Icon weight="duotone" className="w-5 h-5" />
          </span>
        )}
        <select
          id={id}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full min-h-[50px] appearance-none bg-transparent ${Icon ? 'pl-1.5' : 'pl-3.5'} pr-10 text-[14.5px] font-bold ${
            value ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
          } focus:outline-none cursor-pointer`}
        >
          {placeholder && (
            <option value="" disabled className="text-slate-400 bg-white dark:bg-[#161F2E]">
              {placeholder}
            </option>
          )}
          {normalized.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              className="text-slate-900 dark:text-white bg-white dark:bg-[#161F2E] font-semibold"
            >
              {opt.label}
            </option>
          ))}
        </select>
        <span className="absolute right-3 text-slate-400 group-focus-within:text-[#0E9CE6] pointer-events-none transition-colors">
          <CaretDown weight="bold" className="w-4 h-4" />
        </span>
      </div>
    </div>
  );
}
