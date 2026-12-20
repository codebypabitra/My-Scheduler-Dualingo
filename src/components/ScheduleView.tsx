import { useMemo, useState } from 'react';
import {
  CalendarBlank,
  Clock,
  ListBullets,
  MapPin,
  PencilSimple,
  Plus,
  Trash,
} from '@phosphor-icons/react';
import {
  ASSETS,
  type ClassSlot,
  DAY_NAMES_FULL,
  DAY_NAMES_SHORT,
  formatTime12h,
  getOrderedDays,
  SUBJECT_COLORS,
} from '../types';
import { SafeImage } from './UiPrimitives';
import { WeeklyMatrix } from './WeeklyMatrix';

interface ScheduleViewProps {
  selectedDay: number;
  weekStartsOn: 1 | 0;
  onSelectDay: (day: number) => void;
  classes: ClassSlot[];
  onAddClass: () => void;
  onAddClassAt: (day: number, startTime: string) => void;
  onEditClass: (slot: ClassSlot) => void;
  onDeleteClass: (classId: string) => void;
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h)) return 0;
  return h * 60 + (Number.isFinite(m) ? m : 0);
}

function formatDuration(startTime: string, endTime: string): string {
  const diff = parseMinutes(endTime) - parseMinutes(startTime);
  if (diff <= 0) return '1h';
  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function ScheduleView({
  selectedDay,
  weekStartsOn,
  onSelectDay,
  classes,
  onAddClass,
  onAddClassAt,
  onEditClass,
  onDeleteClass,
}: ScheduleViewProps) {
  const [viewMode, setViewMode] = useState<'week' | 'day'>('day');
  const orderedDays = useMemo(() => getOrderedDays(weekStartsOn), [weekStartsOn]);
  const todayDow = new Date().getDay();

  const daySlots = useMemo(
    () =>
      classes
        .filter((c) => c.dayOfWeek === selectedDay)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [classes, selectedDay]
  );

  const weeklyHours = useMemo(() => {
    const mins = classes.reduce((acc, c) => {
      const diff = parseMinutes(c.endTime) - parseMinutes(c.startTime);
      return acc + (diff > 0 ? diff : 60);
    }, 0);
    return Math.round((mins / 60) * 10) / 10;
  }, [classes]);

  const daySummary = useMemo(() => {
    if (daySlots.length === 0) return null;
    const first = daySlots[0];
    const last = daySlots[daySlots.length - 1];
    const mins = daySlots.reduce((acc, c) => {
      const diff = parseMinutes(c.endTime) - parseMinutes(c.startTime);
      return acc + (diff > 0 ? diff : 60);
    }, 0);
    const hrs = Math.round((mins / 60) * 10) / 10;
    return {
      range: `${formatTime12h(first.startTime)} – ${formatTime12h(last.endTime)}`,
      hrs,
    };
  }, [daySlots]);

  return (
    <div className="pb-20">
      {/* Android-Style Sticky Elevated Top App Bar */}
      <header className="sticky top-0 z-30 px-4 pt-3 pb-3 bg-white/95 dark:bg-[#0F1724]/95 backdrop-blur-xl shadow-[0_1px_0_rgba(15,23,42,0.06)] dark:shadow-[0_1px_0_rgba(255,255,255,0.06)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white leading-tight">
              Timetable
            </h1>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
              {classes.length} {classes.length === 1 ? 'class' : 'classes'} · {weeklyHours} hrs/wk
            </p>
          </div>

          {/* Compact Segmented View Toggle Pill */}
          <div className="inline-flex items-center gap-0.5 p-1 rounded-2xl bg-[#EEF2F7] dark:bg-[#161F2E] shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('day')}
              className={`min-h-[36px] px-3 rounded-xl font-display font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'day'
                  ? 'bg-white dark:bg-[#223047] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <ListBullets weight="bold" className="w-4 h-4" />
              Day
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`min-h-[36px] px-3 rounded-xl font-display font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'week'
                  ? 'bg-white dark:bg-[#223047] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <CalendarBlank weight="duotone" className="w-4 h-4" />
              Week
            </button>
          </div>
        </div>

        {/* Integrated 7-Day Selector Strip in Day Mode */}
        {viewMode === 'day' && (
          <div className="grid grid-cols-7 gap-1.5">
            {orderedDays.map((dow) => {
              const active = dow === selectedDay;
              const isToday = dow === todayDow;
              const count = classes.filter((c) => c.dayOfWeek === dow).length;
              return (
                <button
                  key={dow}
                  type="button"
                  onClick={() => onSelectDay(dow)}
                  className={`btn-3d min-h-[54px] rounded-2xl flex flex-col items-center justify-center gap-1 cursor-pointer tabular-nums transition-all ${
                    active
                      ? 'bg-[#0E9CE6] border-b-[4px] border-[#0A7BB8] text-white shadow-sm'
                      : isToday
                        ? 'bg-[#EFF8FF] dark:bg-[#0E2B42] border-2 border-[#B8E1FA] dark:border-[#1B4B72] border-b-[3px] text-[#0A6DA3] dark:text-[#60C5FA]'
                        : 'bg-[#F4F6FA] dark:bg-[#161F2E] border-2 border-[#E5E9F2] dark:border-[#243248] border-b-[3px] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <span className="text-[11px] font-extrabold leading-none">
                    {DAY_NAMES_SHORT[dow].slice(0, 3)}
                  </span>
                  <div className="flex items-center justify-center gap-0.5 h-2">
                    {count === 0 ? (
                      <span
                        className={`text-[9px] font-bold leading-none ${
                          active ? 'text-sky-100' : 'text-slate-400'
                        }`}
                      >
                        –
                      </span>
                    ) : (
                      Array.from({ length: Math.min(3, count) }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`w-1.5 h-1.5 rounded-full ${
                            active ? 'bg-white' : 'bg-[#18A83B]'
                          }`}
                        />
                      ))
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </header>

      <div className="px-4 pt-4 space-y-4">
        {viewMode === 'week' ? (
          <WeeklyMatrix
            classes={classes}
            selectedDay={selectedDay}
            weekStartsOn={weekStartsOn}
            onJumpToDay={(dow) => {
              onSelectDay(dow);
              setViewMode('day');
            }}
            onEditClass={onEditClass}
            onAddClassAt={onAddClassAt}
          />
        ) : (
          <>
            {/* Day Header + Compact Schedule Span Summary */}
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-tight flex items-center gap-2">
                  {DAY_NAMES_FULL[selectedDay]}
                  {selectedDay === todayDow && (
                    <span className="text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-lg bg-[#ECFDF0] dark:bg-[#10301C] text-[#127D2C] dark:text-[#5BE07E]">
                      Today
                    </span>
                  )}
                </h2>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {daySummary
                    ? `${daySlots.length} ${daySlots.length === 1 ? 'period' : 'periods'} · ${daySummary.range} · ${daySummary.hrs} hrs`
                    : 'No classes scheduled'}
                </p>
              </div>
            </div>

            {daySlots.length === 0 ? (
              <div className="card-tactile p-6 text-center bg-[#F7F9FB] dark:bg-[#161F2E]">
                <SafeImage
                  src={ASSETS.emptyFox}
                  alt="Empty day schedule"
                  className="w-24 h-24 mx-auto object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl mb-2"
                  fallbackLabel="Free"
                />
                <p className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  Open {DAY_NAMES_FULL[selectedDay]}
                </p>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 mb-4">
                  Tap the button below to add a lecture, lab, or study block.
                </p>
                <button
                  type="button"
                  onClick={onAddClass}
                  className="btn-3d btn-3d-lg min-h-[46px] px-5 rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus weight="bold" className="w-4 h-4" />
                  Add class to {DAY_NAMES_SHORT[selectedDay]}
                </button>
              </div>
            ) : (
              <div className="relative">
                {daySlots.map((slot, idx) => {
                  const theme = SUBJECT_COLORS[slot.colorKey];
                  const isFirst = idx === 0;
                  const isLast = idx === daySlots.length - 1;
                  const durationLabel = formatDuration(slot.startTime, slot.endTime);

                  return (
                    <div key={slot.id} className="flex gap-3 items-stretch">
                      {/* Continuous Connected Vertical Timeline Bar */}
                      <div className="w-5 shrink-0 flex flex-col items-center">
                        <div
                          aria-hidden="true"
                          className={`w-[3px] h-[36px] shrink-0 ${
                            isFirst ? 'bg-transparent' : 'bg-[#CBD5E1] dark:bg-[#2E3F5B]'
                          }`}
                        />
                        <div
                          className="w-4 h-4 rounded-full border-[3px] bg-white dark:bg-[#0F1724] shrink-0 z-10"
                          style={{ borderColor: theme.ring }}
                        />
                        <div
                          aria-hidden="true"
                          className={`w-[3px] flex-1 ${
                            isLast ? 'bg-transparent' : 'bg-[#CBD5E1] dark:bg-[#2E3F5B]'
                          }`}
                        />
                      </div>

                      {/* Right Native-Style Schedule Card */}
                      <div className={`flex-1 min-w-0 ${isLast ? 'pb-0' : 'pb-3'}`}>
                      <article
                        onClick={() => onEditClass(slot)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onEditClass(slot);
                          }
                        }}
                        className="card-tactile w-full min-w-0 p-3.5 bg-white dark:bg-[#161F2E] border-l-[5px] hover:bg-[#F8FAFC] dark:hover:bg-[#1B2638] active:scale-[0.985] transition-all cursor-pointer"
                        style={{ borderLeftColor: theme.ring }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-lg ${theme.softBg} ${theme.text}`}
                              >
                                {slot.sessionType}
                              </span>
                              <span className="text-[10.5px] font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                                {durationLabel}
                              </span>
                            </div>

                            <h3 className="font-display text-[16.5px] font-bold text-slate-900 dark:text-white leading-tight truncate mt-1.5">
                              {slot.subjectName}
                            </h3>

                            <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1.5 flex-wrap tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <Clock weight="duotone" className="w-3.5 h-3.5 text-slate-400" />
                                {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                              </span>
                              <span className="inline-flex items-center gap-1 truncate">
                                <MapPin weight="duotone" className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                {slot.room || 'Room TBD'}
                              </span>
                            </div>
                          </div>

                          {/* Compact Action Icons */}
                          <div className="flex flex-col gap-1 shrink-0 -mr-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditClass(slot);
                              }}
                              aria-label={`Edit ${slot.subjectName}`}
                              title="Edit class"
                              className="w-8 h-8 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
                            >
                              <PencilSimple weight="duotone" className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteClass(slot.id);
                              }}
                              aria-label={`Delete ${slot.subjectName}`}
                              title="Remove class"
                              className="w-8 h-8 rounded-xl text-slate-400 hover:bg-[#FFF1F2] dark:hover:bg-[#3B1520] hover:text-[#BE123C] dark:hover:text-[#FDA4AF] flex items-center justify-center cursor-pointer"
                            >
                              <Trash weight="duotone" className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </article>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Android Material-Style Floating Action Button (FAB) */}
      <button
        type="button"
        onClick={onAddClass}
        aria-label="Add class"
        title="Add class"
        className="btn-3d fixed bottom-[84px] right-[max(16px,calc(50%-204px))] z-30 w-14 h-14 rounded-2xl bg-[#18A83B] hover:bg-[#159935] border-b-[4px] border-[#138A30] text-white shadow-[0_10px_24px_rgba(24,168,59,0.38)] flex items-center justify-center cursor-pointer"
      >
        <Plus weight="bold" className="w-6 h-6" />
      </button>
    </div>
  );
}
