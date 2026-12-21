import {
  CalendarBlank,
  CheckCircle,
  PencilSimple,
  PersonSimpleRun,
  Plus,
  SlidersHorizontal,
  Trash,
  WarningCircle,
  XCircle,
} from '@phosphor-icons/react';
import {
  ASSETS,
  calculateAttendanceStats,
  type Subject,
  SUBJECT_COLORS,
} from '../types';
import { ProgressRing, SafeImage } from './UiPrimitives';

interface AttendViewProps {
  subjects: Subject[];
  defaultTarget: number;
  onAddSubject: () => void;
  onEditSubject: (subject: Subject) => void;
  onAdjustCounts: (subject: Subject) => void;
  onOpenCalendar: (subject: Subject) => void;
  onDeleteSubject: (subjectId: string) => void;
  onQuickLog: (subject: Subject, kind: 'present' | 'absent' | 'bunk') => void;
}

export function AttendView({
  subjects,
  defaultTarget,
  onAddSubject,
  onEditSubject,
  onAdjustCounts,
  onOpenCalendar,
  onDeleteSubject,
  onQuickLog,
}: AttendViewProps) {
  const totalAttended = subjects.reduce((acc, s) => acc + s.attended, 0);
  const totalMissed = subjects.reduce((acc, s) => acc + s.missed, 0);
  const overall = calculateAttendanceStats(totalAttended, totalMissed, defaultTarget);

  const ringColor =
    overall.status === 'danger'
      ? '#EF4444'
      : overall.status === 'close'
        ? '#F59E0B'
        : '#18A83B';

  const belowCount = subjects.filter(
    (s) => calculateAttendanceStats(s.attended, s.missed, s.targetPercent).status === 'danger'
  ).length;

  return (
    <div className="pb-6">
      {/* Realistic Sticky Elevated Top App Bar */}
      <header className="sticky top-0 z-30 px-4 pt-3 pb-3 bg-white/95 dark:bg-[#0F1724]/95 backdrop-blur-xl shadow-[0_1px_0_rgba(15,23,42,0.06)] dark:shadow-[0_1px_0_rgba(255,255,255,0.06)] flex items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white leading-tight">
            Attendance
          </h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
            Goal {defaultTarget}% · {subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'}
          </p>
        </div>
        <button
          type="button"
          onClick={onAddSubject}
          className="btn-3d min-h-[42px] px-4 rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-[0_4px_12px_rgba(24,168,59,0.2)]"
        >
          <Plus weight="bold" className="w-4 h-4" />
          Subject
        </button>
      </header>

      <div className="px-4 pt-4 space-y-4">

      {/* Overall Summary Card */}
      <section className="card-tactile p-4 bg-white dark:bg-[#161F2E]">
        <div className="flex items-center gap-4">
          <ProgressRing
            percent={overall.total === 0 ? 0 : overall.percent}
            size={82}
            strokeWidth={9}
            color={ringColor}
          >
            <span className="font-display text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {overall.total === 0 ? '—' : `${overall.percent}%`}
            </span>
          </ProgressRing>

          <div className="flex-1 min-w-0">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white leading-tight">
              {overall.status === 'danger'
                ? 'Needs a little boost'
                : overall.status === 'close'
                  ? 'Right on the edge'
                  : overall.total === 0
                    ? 'Ready to track'
                    : 'Looking great!'}
            </h2>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
              {totalAttended} attended · {totalMissed} missed
            </p>
            <p className="text-xs font-bold mt-1 flex items-center gap-1" style={{ color: ringColor }}>
              {overall.status === 'danger' ? (
                <WarningCircle weight="fill" className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle weight="fill" className="w-4 h-4 shrink-0" />
              )}
              <span>
                {belowCount > 0
                  ? `${belowCount} ${belowCount === 1 ? 'subject is' : 'subjects are'} below target`
                  : overall.summary}
              </span>
            </p>
          </div>
        </div>
      </section>

      {subjects.length === 0 ? (
        <div className="card-tactile p-6 text-center bg-[#F7F9FB] dark:bg-[#161F2E]">
          <SafeImage
            src={ASSETS.emptyFox}
            alt="No subjects added"
            className="w-24 h-24 mx-auto object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl mb-2"
            fallbackLabel="0"
          />
          <p className="font-display font-bold text-lg text-slate-900 dark:text-white">
            No subjects yet
          </p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 mb-4">
            Add your courses to track attendance and safe skips.
          </p>
          <button
            type="button"
            onClick={onAddSubject}
            className="btn-3d min-h-[46px] px-5 rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-sm cursor-pointer"
          >
            Add your first subject
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {subjects.map((sub) => {
            const theme = SUBJECT_COLORS[sub.colorKey];
            const stats = calculateAttendanceStats(sub.attended, sub.missed, sub.targetPercent);
            const statusColor =
              stats.status === 'danger'
                ? '#EF4444'
                : stats.status === 'close'
                  ? '#F59E0B'
                  : theme.ring;

            return (
              <article key={sub.id} className="card-tactile p-4 bg-white dark:bg-[#161F2E]">
                <div className="flex items-center gap-3.5">
                  <ProgressRing
                    percent={stats.total === 0 ? 0 : stats.percent}
                    size={62}
                    strokeWidth={7}
                    color={statusColor}
                  >
                    <span className="font-display text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {stats.total === 0 ? '—' : `${stats.percent}%`}
                    </span>
                  </ProgressRing>

                  <div className="flex-1 min-w-0">
                    <p className={`text-[11px] font-extrabold ${theme.text} tabular-nums capitalize`}>
                      {sub.subjectType || 'lecture'} · Goal {sub.targetPercent}%
                    </p>
                    <h3 className="font-display text-[17px] font-bold text-slate-900 dark:text-white leading-tight truncate">
                      {sub.name}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {sub.attended}/{stats.total} attended
                      {sub.cancelled > 0 ? ` · ${sub.cancelled} off` : ''}
                    </p>
                  </div>
                </div>

                {/* Smart Skip / Must Attend insight row */}
                {stats.total === 0 ? (
                  <button
                    type="button"
                    onClick={() => onAdjustCounts(sub)}
                    className="mt-3 w-full text-xs font-extrabold px-3 py-2 rounded-xl bg-[#EFF8FF] dark:bg-[#0E2B42] text-[#0A6DA3] dark:text-[#60C5FA] flex items-center justify-between gap-2 hover:bg-sky-100 dark:hover:bg-[#143754] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <SlidersHorizontal weight="duotone" className="w-4 h-4 shrink-0" />
                      Joined mid-sem? Set past classes
                    </span>
                    <span className="text-[11px] underline underline-offset-2 shrink-0">Set</span>
                  </button>
                ) : (
                  <p
                    className={`mt-3 text-xs font-extrabold px-3 py-2 rounded-xl flex items-center gap-1.5 ${
                      stats.status === 'danger'
                        ? 'bg-[#FFF1F2] dark:bg-[#3B1520] text-[#BE123C] dark:text-[#FDA4AF]'
                        : stats.status === 'close'
                          ? 'bg-[#FFFBEB] dark:bg-[#38270B] text-[#B45309] dark:text-[#FCD34D]'
                          : 'bg-[#ECFDF0] dark:bg-[#10301C] text-[#127D2C] dark:text-[#5BE07E]'
                    }`}
                  >
                    {stats.status === 'danger' ? (
                      <WarningCircle weight="fill" className="w-4 h-4 shrink-0" />
                    ) : (
                      <CheckCircle weight="fill" className="w-4 h-4 shrink-0" />
                    )}
                    <span>{stats.summary}</span>
                  </p>
                )}

                {/* Icon-only quick log actions (Present / Absent / Bunk) + manage icons */}
                <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      title="Log Present (+1)"
                      aria-label={`Log present for ${sub.name}`}
                      onClick={() => onQuickLog(sub, 'present')}
                      className="btn-3d w-11 h-10 rounded-xl bg-[#ECFDF0] dark:bg-[#10301C] border border-[#B6EBC3] dark:border-[#1E5631] border-b-[3px] text-[#127D2C] dark:text-[#5BE07E] flex items-center justify-center cursor-pointer"
                    >
                      <CheckCircle weight="fill" className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      title="Log Absent (+1)"
                      aria-label={`Log absent for ${sub.name}`}
                      onClick={() => onQuickLog(sub, 'absent')}
                      className="btn-3d w-11 h-10 rounded-xl bg-[#FFF1F2] dark:bg-[#3B1520] border border-[#FECDD3] dark:border-[#692235] border-b-[3px] text-[#BE123C] dark:text-[#FDA4AF] flex items-center justify-center cursor-pointer"
                    >
                      <XCircle weight="fill" className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      title="Bunk (marks absent)"
                      aria-label={`Mark bunk for ${sub.name}`}
                      onClick={() => onQuickLog(sub, 'bunk')}
                      className="btn-3d w-11 h-10 rounded-xl bg-[#FFFBEB] dark:bg-[#38270B] border border-[#FDE68A] dark:border-[#5D4110] border-b-[3px] text-[#B45309] dark:text-[#FCD34D] flex items-center justify-center cursor-pointer"
                    >
                      <PersonSimpleRun weight="fill" className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onOpenCalendar(sub)}
                      aria-label={`View ${sub.name} attendance calendar`}
                      title="Attendance calendar"
                      className="w-9 h-9 rounded-xl text-[#0E9CE6] hover:bg-[#EFF8FF] dark:hover:bg-[#0E2B42] flex items-center justify-center cursor-pointer"
                    >
                      <CalendarBlank weight="duotone" className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustCounts(sub)}
                      aria-label={`Set past and total counts for ${sub.name}`}
                      title="Set past / total classes"
                      className="w-9 h-9 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                    >
                      <SlidersHorizontal weight="duotone" className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditSubject(sub)}
                      aria-label={`Edit ${sub.name}`}
                      title="Edit subject"
                      className="w-9 h-9 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                    >
                      <PencilSimple weight="duotone" className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSubject(sub.id)}
                      aria-label={`Delete ${sub.name}`}
                      title="Delete subject"
                      className="w-9 h-9 rounded-xl text-[#BE123C] dark:text-[#FDA4AF] hover:bg-[#FFF1F2] dark:hover:bg-[#3B1520] flex items-center justify-center cursor-pointer"
                    >
                      <Trash weight="duotone" className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}
