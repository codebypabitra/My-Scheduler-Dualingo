import { useEffect, useRef, useState } from 'react';
import {
  BellRinging,
  CalendarBlank,
  CalendarX,
  CaretRight,
  Check,
  CheckCircle,
  Clock,
  CloudSun,
  GearSix,
  MoonStars,
  NotePencil,
  PersonSimpleRun,
  Plus,
  Prohibit,
  Sun,
  SunHorizon,
  WarningCircle,
  X,
  XCircle,
} from '@phosphor-icons/react';
import type { ActiveNudge } from '../hooks/useSmartReminders';
import {
  addDays,
  ASSETS,
  type AttendanceLog,
  calculateAttendanceStats,
  type ClassSlot,
  DAY_NAMES_SHORT,
  formatReadableDate,
  formatTime12h,
  getTodayKey,
  isBunkLog,
  parseDateKey,
  type Subject,
  SUBJECT_COLORS,
  type TaskItem,
  type UserProfile,
} from '../types';
import { TodayInstallPrompt } from './PWAWidgets';
import { SafeImage } from './UiPrimitives';

interface TodayViewProps {
  profile: UserProfile;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  subjects: Subject[];
  classes: ClassSlot[];
  attendanceLogs: AttendanceLog[];
  tasks: TaskItem[];
  onOpenPeriodSheet: (slot: ClassSlot, subject: Subject) => void;
  onToggleTask: (task: TaskItem) => void;
  onOpenAddClass: () => void;
  onOpenAddTask: () => void;
  onLoadStarter: () => void;
  onJumpToTab: (tab: 'schedule' | 'attend' | 'tasks' | 'profile' | 'settings') => void;
  onOpenBulkDay: () => void;
  seeding: boolean;
  activeNudge: ActiveNudge | null;
  onDismissNudge: (id: string) => void;
  installPrompt: {
    isInstallable: boolean;
    isIOS: boolean;
    dismissed: boolean;
    onInstall: () => void;
    onOpenIOSGuide: () => void;
    onDismiss: () => void;
  };
}

export function TodayView({
  profile,
  selectedDate,
  onSelectDate,
  subjects,
  classes,
  attendanceLogs,
  tasks,
  onOpenPeriodSheet,
  onToggleTask,
  onOpenAddClass,
  onOpenAddTask,
  onLoadStarter,
  onJumpToTab,
  onOpenBulkDay,
  seeding,
  activeNudge,
  onDismissNudge,
  installPrompt,
}: TodayViewProps) {
  const todayKey = getTodayKey();
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(todayKey, i - 3));
  const selectedDow = parseDateKey(selectedDate).getDay();

  const dayClasses = classes
    .filter((c) => c.dayOfWeek === selectedDow)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const logMap = new Map(
    attendanceLogs
      .filter((l) => l.date === selectedDate)
      .map((l) => [l.classId, l])
  );

  const [currentHour, setCurrentHour] = useState(() => new Date().getHours());
  const [completingIds, setCompletingIds] = useState<Set<string>>(() => new Set());
  const [collapsingIds, setCollapsingIds] = useState<Set<string>>(() => new Set());
  const taskTimers = useRef<Map<string, number[]>>(new Map());

  useEffect(() => {
    const syncHour = () => setCurrentHour(new Date().getHours());
    const timer = window.setInterval(syncHour, 60_000);
    window.addEventListener('focus', syncHour);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncHour);
    };
  }, []);

  useEffect(() => {
    const timersMap = taskTimers.current;
    return () => {
      timersMap.forEach((ids) => ids.forEach((id) => window.clearTimeout(id)));
      timersMap.clear();
    };
  }, []);

  const handleAnimatedToggle = (task: TaskItem) => {
    const existing = taskTimers.current.get(task.id);
    if (existing) {
      existing.forEach((id) => window.clearTimeout(id));
      taskTimers.current.delete(task.id);
      setCompletingIds((prev) => {
        const next = new Set(prev);
        next.delete(task.id);
        return next;
      });
      setCollapsingIds((prev) => {
        const next = new Set(prev);
        next.delete(task.id);
        return next;
      });
      return;
    }

    setCompletingIds((prev) => new Set(prev).add(task.id));
    const tCollapse = window.setTimeout(() => {
      setCollapsingIds((prev) => new Set(prev).add(task.id));
    }, 320);
    const tCommit = window.setTimeout(() => {
      taskTimers.current.delete(task.id);
      onToggleTask(task);
      setCompletingIds((prev) => {
        const next = new Set(prev);
        next.delete(task.id);
        return next;
      });
      setCollapsingIds((prev) => {
        const next = new Set(prev);
        next.delete(task.id);
        return next;
      });
    }, 600);
    taskTimers.current.set(task.id, [tCollapse, tCommit]);
  };

  const upcomingTasks = tasks
    .filter((t) => !t.completed)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);

  const firstName = profile.displayName.trim().split(/\s+/)[0] || 'Friend';
  const avatarInitials = profile.displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'S';

  const greeting =
    currentHour >= 5 && currentHour < 12
      ? {
          wish: 'Good morning',
          subtitle: 'Start fresh and take today one class at a time.',
          Icon: SunHorizon,
          iconWrap:
            'bg-gradient-to-br from-[#FEF3C7] to-[#FDE68A] dark:from-[#3D2E0E] dark:to-[#5C3F0E] text-[#D97706] dark:text-[#FCD34D] shadow-[0_8px_20px_rgba(245,158,11,0.18)]',
          wishColor: 'text-[#B45309] dark:text-[#FCD34D]',
        }
      : currentHour >= 12 && currentHour < 17
        ? {
            wish: 'Good afternoon',
            subtitle: 'Hope your day is going smoothly.',
            Icon: Sun,
            iconWrap:
              'bg-gradient-to-br from-[#FFF7ED] to-[#FED7AA] dark:from-[#43240C] dark:to-[#633310] text-[#EA580C] dark:text-[#FDBA74] shadow-[0_8px_20px_rgba(234,88,12,0.18)]',
            wishColor: 'text-[#C2410C] dark:text-[#FDBA74]',
          }
        : currentHour >= 17 && currentHour < 21
          ? {
              wish: 'Good evening',
              subtitle: 'Wrap up your day and take a breather.',
              Icon: CloudSun,
              iconWrap:
                'bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] dark:from-[#172C4C] dark:to-[#1E3A63] text-[#0E9CE6] dark:text-[#7DD3FC] shadow-[0_8px_20px_rgba(14,156,230,0.18)]',
              wishColor: 'text-[#0A6DA3] dark:text-[#7DD3FC]',
            }
          : {
              wish: 'Good night',
              subtitle: 'Rest well and recharge for tomorrow.',
              Icon: MoonStars,
              iconWrap:
                'bg-gradient-to-br from-[#EEF2FF] to-[#E0E7FF] dark:from-[#1E224A] dark:to-[#2B2F68] text-[#4F46E5] dark:text-[#A5B4FC] shadow-[0_8px_20px_rgba(79,70,229,0.20)]',
              wishColor: 'text-[#4338CA] dark:text-[#A5B4FC]',
            };

  const todayDisplayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
  const GreetingIcon = greeting.Icon;

  return (
    <div className="pb-6">
      {/* Realistic Sticky Elevated Mobile App Bar */}
      <div className="sticky top-0 z-30 px-4 pt-3 pb-2.5 bg-white/95 dark:bg-[#0F1724]/95 backdrop-blur-xl shadow-[0_1px_0_rgba(15,23,42,0.06)] dark:shadow-[0_1px_0_rgba(255,255,255,0.06)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#22C55E] to-[#15803D] border-b-[3px] border-[#116E32] shadow-[0_4px_10px_rgba(24,168,59,0.22)] flex items-center justify-center text-white font-display font-bold text-[15px] shrink-0">
            M
          </div>
          <span className="font-display text-[19px] font-bold tracking-tight text-slate-900 dark:text-white truncate">
            MyScheduler
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
          <div
            aria-label={`${profile.streakCount} day streak`}
            className="h-9 px-2.5 rounded-full bg-[#FFF7ED] dark:bg-[#3A220D] flex items-center gap-1 font-display font-bold text-[13px] text-[#C2410C] dark:text-[#FDBA74]"
          >
            <SafeImage
              src={ASSETS.streakFlame}
              alt="Streak"
              className="w-4 h-4 object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-full"
              fallbackLabel="F"
            />
            <span>{profile.streakCount}</span>
          </div>
          <button
            type="button"
            onClick={() => onJumpToTab('settings')}
            aria-label="Open settings"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all cursor-pointer"
          >
            <GearSix weight="duotone" className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => onJumpToTab('profile')}
            aria-label="Open profile and records"
            className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0E9CE6] to-[#0284C7] text-white font-display font-bold text-xs shadow-sm flex items-center justify-center active:scale-95 transition-transform cursor-pointer ring-2 ring-[#E0F2FE] dark:ring-[#12324D]"
          >
            {avatarInitials}
          </button>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-5">

      {/* Clean Time-of-Day Greeting Header */}
      <header className="flex items-center justify-between gap-4 pt-1 pb-0.5">
        <div className="min-w-0 flex-1">
          <p className={`text-xs font-extrabold tracking-wide uppercase ${greeting.wishColor}`}>
            {todayDisplayLabel}
          </p>
          <h1 className="font-display text-[24px] font-bold text-slate-900 dark:text-white leading-[1.2] tracking-tight mt-0.5">
            {greeting.wish},{' '}
            <span className="text-slate-900 dark:text-white">{firstName}</span>
          </h1>
          <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 mt-1 leading-snug">
            {greeting.subtitle}
          </p>
        </div>

        <div
          aria-hidden="true"
          className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${greeting.iconWrap}`}
        >
          <GreetingIcon weight="duotone" className="w-8 h-8" />
        </div>
      </header>

      {/* Active In-App Smart Reminder Nudge */}
      {activeNudge && (
        <section
          aria-live="polite"
          className={`card-tactile p-3.5 flex items-start gap-3 animate-pop-in ${
            activeNudge.kind === 'warning'
              ? 'bg-[#FFF1F2] dark:bg-[#3B1520] border-[#FECDD3] dark:border-[#692235]'
              : 'bg-[#EFF8FF] dark:bg-[#0E2B42] border-[#B8E1FA] dark:border-[#1B4B72]'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
              activeNudge.kind === 'warning'
                ? 'bg-[#EF4444] text-white'
                : 'bg-[#0E9CE6] text-white'
            }`}
          >
            {activeNudge.kind === 'warning' ? (
              <WarningCircle weight="fill" className="w-5 h-5" />
            ) : (
              <BellRinging weight="fill" className="w-5 h-5" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-sm text-slate-900 dark:text-white leading-tight">
              {activeNudge.title}
            </p>
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
              {activeNudge.body}
            </p>
            {activeNudge.actionTab === 'attend' && (
              <button
                type="button"
                onClick={() => onJumpToTab('attend')}
                className="mt-1.5 text-[11px] font-extrabold text-[#BE123C] dark:text-[#FDA4AF] underline underline-offset-2 cursor-pointer"
              >
                {activeNudge.actionLabel}
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismissNudge(activeNudge.id)}
            aria-label="Dismiss reminder"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 shrink-0 cursor-pointer"
          >
            <X weight="bold" className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* Dismissible Home Screen Install Banner */}
      <TodayInstallPrompt
        isInstallable={installPrompt.isInstallable}
        isIOS={installPrompt.isIOS}
        dismissed={installPrompt.dismissed}
        onInstall={installPrompt.onInstall}
        onOpenIOSGuide={installPrompt.onOpenIOSGuide}
        onDismiss={installPrompt.onDismiss}
      />

      {/* Onboarding Empty State */}
      {subjects.length === 0 && (
        <section className="card-tactile p-5 text-center bg-white dark:bg-[#161F2E]">
          <SafeImage
            src={ASSETS.emptyFox}
            alt="Fox resting on textbooks"
            className="w-28 h-28 mx-auto object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl mb-2"
            fallbackLabel="MS"
          />
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-1.5">
            Set up your first week
          </h2>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4">
            Add your own classes or load a ready-made sample semester to explore instantly.
          </p>
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={seeding}
              onClick={onLoadStarter}
              className="btn-3d btn-3d-lg w-full min-h-[48px] px-4 rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-[15px] cursor-pointer disabled:opacity-60"
            >
              {seeding ? 'Loading semester...' : 'Load sample semester'}
            </button>
            <button
              type="button"
              onClick={() => onJumpToTab('attend')}
              className="btn-3d w-full min-h-[44px] px-4 rounded-2xl bg-[#EFF8FF] dark:bg-[#0E2B42] text-[#0A6DA3] dark:text-[#60C5FA] font-display font-bold text-sm cursor-pointer"
            >
              Add my subjects manually
            </button>
          </div>
        </section>
      )}

      {/* Horizontal 7-Day Scroller */}
      <section aria-label="Select day">
        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((dk) => {
            const d = parseDateKey(dk);
            const active = dk === selectedDate;
            const isToday = dk === todayKey;
            return (
              <button
                key={dk}
                type="button"
                onClick={() => onSelectDate(dk)}
                className={`btn-3d min-h-[60px] rounded-2xl flex flex-col items-center justify-center gap-0.5 cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#0E9CE6] border-b-[4px] border-[#0A7BB8] text-white'
                    : 'bg-[#F7F9FB] dark:bg-[#161F2E] border-2 border-[#E5E9F0] dark:border-[#243248] border-b-[3px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E2A3D]'
                }`}
              >
                <span className={`text-[10px] font-extrabold ${active ? 'text-sky-100' : 'text-slate-400'}`}>
                  {DAY_NAMES_SHORT[d.getDay()]}
                </span>
                <span className="font-display text-base font-bold leading-none">
                  {d.getDate()}
                </span>
                {isToday && (
                  <span
                    className={`text-[9px] font-extrabold leading-none ${active ? 'text-white' : 'text-[#18A83B]'}`}
                  >
                    Today
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Vertical Timeline + Clean Period Cards (Tap Card -> Bottom Sheet) */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-tight">
              {formatReadableDate(selectedDate)}&apos;s Classes
            </h2>
            {dayClasses.length > 0 && (
              <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                Tap any period card to mark or add a note
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {dayClasses.length > 0 && (
              <button
                type="button"
                onClick={onOpenBulkDay}
                aria-label="Day actions and holiday mark"
                title="Holiday / Bulk mark"
                className="w-9 h-9 rounded-xl bg-[#F7F9FB] dark:bg-[#161F2E] border border-[#E5E9F0] dark:border-[#243248] text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <CalendarX weight="duotone" className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAddClass}
              aria-label="Add class"
              title="Add class"
              className="w-9 h-9 rounded-xl bg-[#EFF8FF] dark:bg-[#0E2B42] text-[#0E9CE6] flex items-center justify-center hover:bg-sky-100 dark:hover:bg-sky-900/50 cursor-pointer"
            >
              <Plus weight="bold" className="w-5 h-5" />
            </button>
          </div>
        </div>

        {dayClasses.length === 0 ? (
          <div className="card-tactile p-5 text-center bg-[#F7F9FB] dark:bg-[#161F2E]">
            <SafeImage
              src={ASSETS.emptyFox}
              alt="No classes scheduled"
              className="w-20 h-20 mx-auto object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-xl mb-1.5"
              fallbackLabel="Free"
            />
            <p className="font-display font-bold text-slate-800 dark:text-white text-base">
              No classes scheduled
            </p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
              Tap another day above or add a class to {DAY_NAMES_SHORT[selectedDow]}.
            </p>
          </div>
        ) : (
          <div className="relative">
            {dayClasses.map((slot, idx) => {
              const subject = subjectMap.get(slot.subjectId);
              if (!subject) return null;
              const theme = SUBJECT_COLORS[slot.colorKey];
              const log = logMap.get(slot.id);
              const bunked = isBunkLog(log);
              const stats = calculateAttendanceStats(
                subject.attended,
                subject.missed,
                subject.targetPercent
              );
              const isFirst = idx === 0;
              const isLast = idx === dayClasses.length - 1;

              const nodeColor =
                log?.status === 'present'
                  ? 'bg-[#18A83B] border-[#B6EBC3] dark:border-[#1E5631] shadow-[0_0_0_3px_rgba(24,168,59,0.14)]'
                  : bunked
                    ? 'bg-[#F59E0B] border-[#FDE68A] dark:border-[#5D4110] shadow-[0_0_0_3px_rgba(245,158,11,0.16)]'
                    : log?.status === 'absent'
                      ? 'bg-[#EF4444] border-[#FECDD3] dark:border-[#692235] shadow-[0_0_0_3px_rgba(239,68,68,0.14)]'
                      : log?.status === 'cancelled'
                        ? 'bg-slate-500 border-slate-300 dark:border-slate-700'
                        : 'bg-white dark:bg-[#0F1724] border-[#0E9CE6] dark:border-[#38BDF8] shadow-[0_0_0_3px_rgba(14,156,230,0.14)]';

              const statusIcon =
                log?.status === 'present' ? (
                  <span
                    className="w-9 h-9 rounded-xl bg-[#ECFDF0] dark:bg-[#10301C] text-[#18A83B] flex items-center justify-center shrink-0"
                    title="Present"
                  >
                    <CheckCircle weight="fill" className="w-5 h-5" />
                  </span>
                ) : bunked ? (
                  <span
                    className="w-9 h-9 rounded-xl bg-[#FFFBEB] dark:bg-[#38270B] text-[#F59E0B] flex items-center justify-center shrink-0"
                    title="Bunked (marked absent)"
                  >
                    <PersonSimpleRun weight="fill" className="w-5 h-5" />
                  </span>
                ) : log?.status === 'absent' ? (
                  <span
                    className="w-9 h-9 rounded-xl bg-[#FFF1F2] dark:bg-[#3B1520] text-[#EF4444] flex items-center justify-center shrink-0"
                    title="Absent"
                  >
                    <XCircle weight="fill" className="w-5 h-5" />
                  </span>
                ) : log?.status === 'cancelled' ? (
                  <span
                    className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 flex items-center justify-center shrink-0"
                    title="Off / Cancelled"
                  >
                    <Prohibit weight="fill" className="w-5 h-5" />
                  </span>
                ) : (
                  <span
                    className="w-9 h-9 rounded-xl bg-[#F7F9FB] dark:bg-[#0E1624] text-slate-400 flex items-center justify-center shrink-0"
                    title="Tap to mark"
                  >
                    <Clock weight="duotone" className="w-5 h-5" />
                  </span>
                );

              return (
                <div key={slot.id} className="flex gap-3 items-stretch">
                  {/* Continuous Connected Vertical Timeline Bar */}
                  <div className="w-5 shrink-0 flex flex-col items-center">
                    <div
                      aria-hidden="true"
                      className={`w-[3px] h-[34px] shrink-0 ${
                        isFirst ? 'bg-transparent' : 'bg-[#CBD5E1] dark:bg-[#2E3F5B]'
                      }`}
                    />
                    <div
                      className={`w-4 h-4 rounded-full border-[3px] shrink-0 z-10 ${nodeColor}`}
                    />
                    <div
                      aria-hidden="true"
                      className={`w-[3px] flex-1 ${
                        isLast ? 'bg-transparent' : 'bg-[#CBD5E1] dark:bg-[#2E3F5B]'
                      }`}
                    />
                  </div>

                  {/* Right Period Card — Zero direct action buttons; tap opens bottom sheet */}
                  <div className={`flex-1 min-w-0 ${isLast ? 'pb-0' : 'pb-3'}`}>
                  <button
                    type="button"
                    onClick={() => onOpenPeriodSheet(slot, subject)}
                    className="card-tactile w-full min-w-0 text-left p-3.5 bg-white dark:bg-[#161F2E] border-l-[5px] hover:bg-[#F8FAFC] dark:hover:bg-[#1B2638] active:translate-y-[2px] active:border-b-[2px] transition-all cursor-pointer"
                    style={{ borderLeftColor: theme.ring }}
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold text-slate-400 dark:text-slate-500 tabular-nums">
                          <span>Period {idx + 1}</span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{slot.sessionType}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              stats.status === 'danger'
                                ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                                : stats.status === 'close'
                                  ? 'text-[#D97706] dark:text-[#FCD34D]'
                                  : 'text-[#127D2C] dark:text-[#5BE07E]'
                            }
                          >
                            {stats.total === 0 ? '—' : `${stats.percent}%`}
                          </span>
                        </div>

                        <h3 className="font-display font-bold text-[16px] text-slate-900 dark:text-white leading-tight truncate mt-0.5">
                          {slot.subjectName}
                        </h3>

                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1 tabular-nums truncate">
                          <CalendarBlank weight="duotone" className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                          </span>
                          {slot.room && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{slot.room}</span>
                            </>
                          )}
                        </p>

                        {log?.note && (
                          <p className="mt-2 inline-flex items-center gap-1.5 max-w-full px-2.5 py-1 rounded-lg bg-[#EFF8FF] dark:bg-[#0E2B42] text-[11px] font-bold text-[#0A6DA3] dark:text-[#60C5FA]">
                            <NotePencil weight="fill" className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{log.note}</span>
                          </p>
                        )}
                      </div>

                      {statusIcon}
                    </div>
                  </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Due Tasks */}
      <section>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Coming Up
          </h2>
          <button
            type="button"
            onClick={() => onJumpToTab('tasks')}
            className="text-xs font-extrabold text-[#0E9CE6] flex items-center gap-0.5 min-h-[36px] px-2 rounded-xl hover:bg-sky-50 dark:hover:bg-sky-950/40 cursor-pointer whitespace-nowrap"
          >
            All tasks
            <CaretRight weight="bold" className="w-3.5 h-3.5" />
          </button>
        </div>

        {upcomingTasks.length === 0 ? (
          <div className="card-tactile p-4 bg-white dark:bg-[#161F2E] flex items-center justify-between gap-3">
            <div>
              <p className="font-display font-bold text-sm text-slate-900 dark:text-white">
                All caught up!
              </p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Add an exam, lab, or study goal.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAddTask}
              className="btn-3d min-h-[40px] px-3.5 rounded-xl bg-[#0E9CE6] border-b-[3px] border-[#0A7BB8] text-white font-display font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              Add task
            </button>
          </div>
        ) : (
          <div>
            {upcomingTasks.map((task) => {
              const isCompleting = completingIds.has(task.id);
              const isCollapsing = collapsingIds.has(task.id);
              return (
                <div
                  key={task.id}
                  className={`grid transition-all duration-300 ease-out ${
                    isCollapsing
                      ? 'grid-rows-[0fr] opacity-0 mb-0'
                      : 'grid-rows-[1fr] opacity-100 mb-2.5'
                  }`}
                >
                  <div className="overflow-hidden">
                    <button
                      type="button"
                      onClick={() => handleAnimatedToggle(task)}
                      className={`card-tactile w-full p-3.5 flex items-center gap-3 text-left transition-all duration-300 cursor-pointer ${
                        isCompleting
                          ? 'bg-[#ECFDF0] dark:bg-[#10301C] border-[#B6EBC3] dark:border-[#1E5631]'
                          : 'bg-white dark:bg-[#161F2E] active:scale-[0.99]'
                      } ${isCollapsing ? 'translate-x-5 scale-[0.97]' : 'translate-x-0 scale-100'}`}
                    >
                      <span className="relative w-7 h-7 shrink-0 flex items-center justify-center">
                        {isCompleting && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 rounded-lg bg-[#18A83B]/40 animate-check-ring"
                          />
                        )}
                        <span
                          className={`relative w-7 h-7 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                            isCompleting
                              ? 'bg-[#18A83B] text-white border-2 border-[#18A83B] animate-check-pop'
                              : 'border-2 border-[#CBD5E1] dark:border-slate-600 bg-[#F8FAFC] dark:bg-[#0E1624] text-transparent hover:border-[#18A83B]'
                          }`}
                        >
                          <Check weight="bold" className="w-4 h-4" />
                        </span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`font-display font-bold text-[15px] truncate leading-tight transition-colors duration-200 ${
                            isCompleting
                              ? 'line-through text-[#127D2C] dark:text-[#5BE07E]'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums truncate">
                          {isCompleting
                            ? 'Done! Great job'
                            : `${formatReadableDate(task.dueDate)}${task.subjectName ? ` · ${task.subjectName}` : ''}`}
                        </p>
                      </div>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      </div>
    </div>
  );
}
