import {
  BookOpen,
  CaretRight,
  CheckCircle,
  FileText,
  Fire,
  Target,
  WarningCircle,
} from '@phosphor-icons/react';
import {
  addDays,
  type AttendanceLog,
  calculateAttendanceStats,
  type ClassSlot,
  DAY_NAMES_SHORT,
  getTodayKey,
  parseDateKey,
  type Subject,
  SUBJECT_COLORS,
  type TaskItem,
  type TaskKind,
  type UserProfile,
} from '../types';
import { ProgressRing } from './UiPrimitives';

interface AnalysisViewProps {
  profile: UserProfile;
  subjects: Subject[];
  classes: ClassSlot[];
  attendanceLogs: AttendanceLog[];
  tasks: TaskItem[];
  onOpenRecords: () => void;
  onOpenAttend: () => void;
}

const KIND_META: Record<TaskKind, { label: string; color: string }> = {
  assignment: { label: 'Assignments', color: 'bg-[#0E9CE6]' },
  exam: { label: 'Exams', color: 'bg-[#F43F5E]' },
  lab: { label: 'Labs', color: 'bg-[#8B5CF6]' },
  reading: { label: 'Reading', color: 'bg-[#14B8A6]' },
  task: { label: 'Tasks', color: 'bg-[#F59E0B]' },
};

export function AnalysisView({
  profile,
  subjects,
  classes,
  attendanceLogs,
  tasks,
  onOpenRecords,
  onOpenAttend,
}: AnalysisViewProps) {
  const today = getTodayKey();
  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const totalMissed = subjects.reduce((sum, s) => sum + s.missed, 0);
  const overall = calculateAttendanceStats(totalAttended, totalMissed, profile.targetAttendance);

  const ringColor =
    overall.status === 'danger'
      ? '#EF4444'
      : overall.status === 'close'
        ? '#F59E0B'
        : '#18A83B';

  const rankedSubjects = [...subjects]
    .map((s) => ({
      subject: s,
      stats: calculateAttendanceStats(s.attended, s.missed, s.targetPercent),
    }))
    .sort((a, b) => a.stats.percent - b.stats.percent);

  const atRiskCount = rankedSubjects.filter((r) => r.stats.status === 'danger').length;
  const safeCount = rankedSubjects.filter(
    (r) => r.stats.status === 'safe' || r.stats.status === 'empty'
  ).length;

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const dk = addDays(today, i - 6);
    const d = parseDateKey(dk);
    const logsForDay = attendanceLogs.filter((l) => l.date === dk);
    const present = logsForDay.filter((l) => l.status === 'present').length;
    const absent = logsForDay.filter((l) => l.status === 'absent').length;
    const scheduled = classes.filter((c) => c.dayOfWeek === d.getDay()).length;
    return {
      dk,
      label: DAY_NAMES_SHORT[d.getDay()].slice(0, 2),
      present,
      absent,
      scheduled,
      isToday: dk === today,
    };
  });

  const maxDayBar = Math.max(3, ...last7.map((d) => Math.max(d.present + d.absent, d.scheduled)));

  const completedTasks = tasks.filter((t) => t.completed).length;
  const taskPercent = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const overdueTasks = tasks.filter((t) => !t.completed && t.dueDate < today).length;

  const kindCounts = (Object.keys(KIND_META) as TaskKind[]).map((kind) => {
    const all = tasks.filter((t) => t.kind === kind);
    const done = all.filter((t) => t.completed).length;
    return { kind, total: all.length, done };
  });

  const weeklyHours = Math.round(
    (classes.reduce((acc, c) => {
      const [sh, sm] = c.startTime.split(':').map(Number);
      const [eh, em] = c.endTime.split(':').map(Number);
      const diff = (eh * 60 + (em || 0)) - (sh * 60 + (sm || 0));
      return acc + (diff > 0 ? diff : 60);
    }, 0) /
      60) *
      10
  ) / 10;

  return (
    <div className="pb-6">
      {/* Realistic Sticky Elevated Top App Bar */}
      <header className="sticky top-0 z-30 px-4 pt-3 pb-3 bg-white/95 dark:bg-[#0F1724]/95 backdrop-blur-xl shadow-[0_1px_0_rgba(15,23,42,0.06)] dark:shadow-[0_1px_0_rgba(255,255,255,0.06)] flex items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white leading-tight">
            Analysis
          </h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
            {subjects.length} subjects · {weeklyHours} hrs/wk
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenRecords}
          className="btn-3d min-h-[42px] px-3.5 rounded-2xl bg-[#EFF8FF] dark:bg-[#0E2B42] border-b-[3px] border-[#B8E1FA] dark:border-[#1B4B72] text-[#0A6DA3] dark:text-[#60C5FA] font-display font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <FileText weight="duotone" className="w-4 h-4" />
          Records
        </button>
      </header>

      <div className="px-4 pt-4 space-y-4">

      {/* Hero Overall Attendance & Readiness Card */}
      <section className="card-tactile p-4 bg-white dark:bg-[#161F2E]">
        <div className="flex items-center gap-4">
          <ProgressRing
            percent={overall.total === 0 ? 0 : overall.percent}
            size={84}
            strokeWidth={9}
            color={ringColor}
            trackColor="rgba(148,163,184,0.22)"
          >
            <span className="font-display text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {overall.total === 0 ? '—' : `${overall.percent}%`}
            </span>
          </ProgressRing>

          <div className="flex-1 min-w-0">
            <p className="text-xs font-extrabold text-slate-500 dark:text-slate-400 tabular-nums">
              Target {profile.targetAttendance}% · {totalAttended}/{overall.total} classes
            </p>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-tight mt-0.5">
              {atRiskCount > 0
                ? `${atRiskCount} ${atRiskCount === 1 ? 'subject needs' : 'subjects need'} focus`
                : overall.total === 0
                  ? 'Start logging to unlock insights'
                  : 'All subjects on track'}
            </h2>
            <p className="text-xs font-bold mt-1 flex items-center gap-1" style={{ color: ringColor }}>
              {atRiskCount > 0 ? (
                <WarningCircle weight="fill" className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle weight="fill" className="w-4 h-4 shrink-0" />
              )}
              <span>{safeCount} safe · {atRiskCount} below goal</span>
            </p>
          </div>
        </div>
      </section>

      {/* Quick KPI Trio (no levels) */}
      <section className="grid grid-cols-3 gap-2.5 tabular-nums">
        <div className="card-tactile p-3 bg-white dark:bg-[#161F2E] text-center">
          <Fire weight="duotone" className="w-6 h-6 mx-auto text-[#F97316] mb-1" />
          <p className="font-display text-xl font-bold text-slate-900 dark:text-white leading-none">
            {profile.streakCount}
          </p>
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">Streak</p>
        </div>

        <div className="card-tactile p-3 bg-white dark:bg-[#161F2E] text-center">
          <BookOpen weight="duotone" className="w-6 h-6 mx-auto text-[#0E9CE6] mb-1" />
          <p className="font-display text-xl font-bold text-slate-900 dark:text-white leading-none">
            {subjects.length}
          </p>
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">Subjects</p>
        </div>

        <div className="card-tactile p-3 bg-white dark:bg-[#161F2E] text-center">
          <Target weight="duotone" className="w-6 h-6 mx-auto text-[#18A83B] mb-1" />
          <p className="font-display text-xl font-bold text-slate-900 dark:text-white leading-none">
            {taskPercent}%
          </p>
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">Tasks done</p>
        </div>
      </section>

      {/* 7-Day Attendance Activity Chart */}
      <section className="card-tactile p-4 bg-white dark:bg-[#161F2E]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Last 7 days
          </h2>
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Green present · Red missed
          </p>
        </div>

        <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
          {last7.map((d) => {
            const pHeight = d.present > 0 ? Math.max(12, Math.round((d.present / maxDayBar) * 84)) : 0;
            const aHeight = d.absent > 0 ? Math.max(12, Math.round((d.absent / maxDayBar) * 84)) : 0;
            const emptyHeight = d.present === 0 && d.absent === 0 ? 10 : 0;

            return (
              <div key={d.dk} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="w-full max-w-[26px] flex flex-col justify-end gap-0.5 flex-1">
                  {aHeight > 0 && (
                    <div
                      className="w-full rounded-md bg-[#EF4444]"
                      style={{ height: `${aHeight}px` }}
                    />
                  )}
                  {pHeight > 0 && (
                    <div
                      className="w-full rounded-md bg-[#18A83B]"
                      style={{ height: `${pHeight}px` }}
                    />
                  )}
                  {emptyHeight > 0 && (
                    <div
                      className="w-full rounded-md bg-slate-200 dark:bg-slate-700/70"
                      style={{ height: `${emptyHeight}px` }}
                    />
                  )}
                </div>
                <span
                  className={`text-[10px] font-extrabold tabular-nums ${
                    d.isToday
                      ? 'text-[#0E9CE6]'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Subject Attendance Breakdown Bars */}
      <section className="card-tactile p-4 bg-white dark:bg-[#161F2E]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Subject health
          </h2>
          <button
            type="button"
            onClick={onOpenAttend}
            className="text-xs font-extrabold text-[#0E9CE6] flex items-center gap-0.5 cursor-pointer"
          >
            Manage
            <CaretRight weight="bold" className="w-3.5 h-3.5" />
          </button>
        </div>

        {rankedSubjects.length === 0 ? (
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 py-3 text-center">
            Add subjects in Attendance to see health rankings here.
          </p>
        ) : (
          <div className="space-y-3.5">
            {rankedSubjects.map(({ subject, stats }) => {
              const theme = SUBJECT_COLORS[subject.colorKey];
              const barColor =
                stats.status === 'danger'
                  ? 'bg-[#EF4444]'
                  : stats.status === 'close'
                    ? 'bg-[#F59E0B]'
                    : theme.bg;
              return (
                <div key={subject.id}>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-display font-bold text-sm text-slate-800 dark:text-slate-100 truncate">
                      {subject.name}
                    </span>
                    <span
                      className={`font-display font-bold text-xs tabular-nums shrink-0 ${
                        stats.status === 'danger'
                          ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                          : stats.status === 'close'
                            ? 'text-[#B45309] dark:text-[#FCD34D]'
                            : 'text-[#127D2C] dark:text-[#5BE07E]'
                      }`}
                    >
                      {stats.total === 0 ? '—' : `${stats.percent}%`}
                    </span>
                  </div>
                  <div className="relative w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor} transition-all duration-300`}
                      style={{ width: `${stats.total === 0 ? 0 : stats.percent}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-900/40 dark:bg-white/50"
                      style={{ left: `${subject.targetPercent}%` }}
                      title={`Goal ${subject.targetPercent}%`}
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {stats.summary} · Goal {subject.targetPercent}%
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Task Category Breakdown */}
      <section className="card-tactile p-4 bg-white dark:bg-[#161F2E]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Study workload
          </h2>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
            {overdueTasks > 0 ? `${overdueTasks} overdue` : `${completedTasks}/${tasks.length} done`}
          </span>
        </div>

        <div className="space-y-2.5">
          {kindCounts.map(({ kind, total, done }) => {
            const meta = KIND_META[kind];
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            return (
              <div key={kind} className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 w-24 shrink-0">
                  {meta.label}
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${meta.color} transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400 w-10 text-right tabular-nums">
                  {done}/{total}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Student Records CTA */}
      <button
        type="button"
        onClick={onOpenRecords}
        className="card-tactile w-full p-4 bg-[#F7FCFF] dark:bg-[#132638] border-[#CFE8FA] dark:border-[#1E3B56] flex items-center justify-between gap-3 text-left cursor-pointer active:scale-[0.99] transition-transform"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[#0E9CE6] border-b-[3px] border-[#0A7BB8] text-white flex items-center justify-center shrink-0">
            <FileText weight="duotone" className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-[15px] text-slate-900 dark:text-white leading-tight">
              Student Records
            </h3>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
              Lectures, labs, semester summary &amp; attendance ledger
            </p>
          </div>
        </div>
        <CaretRight weight="bold" className="w-5 h-5 text-slate-400 shrink-0" />
      </button>
      </div>
    </div>
  );
}
