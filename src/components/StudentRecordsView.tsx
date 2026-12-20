import {
  Buildings,
  CalendarBlank,
  CaretLeft,
  CaretRight,
  DownloadSimple,
  GraduationCap,
  PencilSimple,
} from '@phosphor-icons/react';
import {
  ASSETS,
  calculateAttendanceStats,
  type Subject,
  SUBJECT_COLORS,
  type TaskItem,
  type UserProfile,
} from '../types';
import { SafeImage } from './UiPrimitives';

interface StudentRecordsViewProps {
  profile: UserProfile;
  subjects: Subject[];
  tasks: TaskItem[];
  onBack: () => void;
  onEditProfile: () => void;
  onExportData: () => void;
  onOpenCalendar: (subject: Subject) => void;
}

export function StudentRecordsView({
  profile,
  subjects,
  tasks,
  onBack,
  onEditProfile,
  onExportData,
  onOpenCalendar,
}: StudentRecordsViewProps) {
  const lectureCount = subjects.filter((s) => (s.subjectType || 'lecture') === 'lecture').length;
  const labCount = subjects.filter((s) => s.subjectType === 'lab').length;
  const otherTypeCount = Math.max(0, subjects.length - lectureCount - labCount);
  const typeSummary = [
    lectureCount > 0 ? `${lectureCount} ${lectureCount === 1 ? 'lecture' : 'lectures'}` : '',
    labCount > 0 ? `${labCount} ${labCount === 1 ? 'lab' : 'labs'}` : '',
    otherTypeCount > 0 ? `${otherTypeCount} other` : '',
  ]
    .filter(Boolean)
    .join(' · ') || 'No subjects yet';
  const totalAttended = subjects.reduce((acc, s) => acc + s.attended, 0);
  const totalMissed = subjects.reduce((acc, s) => acc + s.missed, 0);
  const totalCancelled = subjects.reduce((acc, s) => acc + s.cancelled, 0);
  const overall = calculateAttendanceStats(totalAttended, totalMissed, profile.targetAttendance);
  const examsDone = tasks.filter((t) => t.kind === 'exam' && t.completed).length;
  const tasksDone = tasks.filter((t) => t.completed).length;

  return (
    <div className="px-4 pt-3 pb-8 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="w-10 h-10 -ml-1 rounded-2xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <CaretLeft weight="bold" className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white leading-tight truncate">
              Student Records
            </h1>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Official term summary & ledger
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEditProfile}
          aria-label="Edit student record"
          className="btn-3d w-10 h-10 rounded-2xl bg-white dark:bg-[#161F2E] border-2 border-[#E5E9F0] dark:border-[#243248] border-b-[3px] text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
        >
          <PencilSimple weight="duotone" className="w-5 h-5" />
        </button>
      </div>

      {/* Academic Record Summary Card */}
      <section className="card-tactile overflow-hidden bg-white dark:bg-[#161F2E]">
        <div className="p-4 bg-[#F7FCFF] dark:bg-[#132638] flex items-center gap-3.5">
          <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#1A334A] border-2 border-[#DCEBF7] dark:border-[#2A4C6B] p-1 shrink-0">
            <SafeImage
              src={ASSETS.mascotStudy}
              alt="Student record mascot"
              className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-xl"
              fallbackLabel={profile.displayName.slice(0, 2).toUpperCase()}
            />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white leading-tight truncate">
              {profile.displayName}
            </h2>
            <p className="text-xs font-bold text-[#0A6DA3] dark:text-[#60C5FA] flex items-center gap-1.5 mt-1 truncate">
              <Buildings weight="duotone" className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {profile.college?.trim() || 'Add your college / institute'}
              </span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800">
          <div className="px-4 py-3 min-w-0">
            <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-slate-400 flex items-center gap-1">
              <GraduationCap weight="duotone" className="w-3.5 h-3.5 text-[#0E9CE6]" />
              Course
            </p>
            <p className="font-display text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
              {profile.program || 'Not selected'}
            </p>
          </div>
          <div className="px-4 py-3 min-w-0">
            <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-slate-400 flex items-center gap-1">
              <CalendarBlank weight="duotone" className="w-3.5 h-3.5 text-[#18A83B]" />
              Semester
            </p>
            <p className="font-display text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
              {profile.semesterLabel || 'Not selected'}
            </p>
          </div>
        </div>
      </section>

      {/* Compact Numeric Ledger */}
      <section className="grid grid-cols-2 gap-2.5 tabular-nums">
        <div className="card-tactile p-3.5 bg-white dark:bg-[#161F2E]">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Overall attendance</p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            {overall.total === 0 ? '—' : `${overall.percent}%`}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Goal {profile.targetAttendance}%
          </p>
        </div>
        <div className="card-tactile p-3.5 bg-white dark:bg-[#161F2E]">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Subjects &amp; labs</p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            {subjects.length}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
            {typeSummary}
          </p>
        </div>
        <div className="card-tactile p-3.5 bg-white dark:bg-[#161F2E]">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Sessions logged</p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            {totalAttended + totalMissed}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {totalAttended} present · {totalCancelled} off
          </p>
        </div>
        <div className="card-tactile p-3.5 bg-white dark:bg-[#161F2E]">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Completed work</p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            {tasksDone}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {examsDone} {examsDone === 1 ? 'exam' : 'exams'} finished
          </p>
        </div>
      </section>

      {/* Subject-by-Subject Transcript Table */}
      <section className="card-tactile bg-white dark:bg-[#161F2E] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Subject ledger
          </h3>
          <span className="text-[11px] font-bold text-slate-400">Attended / Total</span>
        </div>

        {subjects.length === 0 ? (
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 p-5 text-center">
            No subjects recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {subjects.map((sub) => {
              const stats = calculateAttendanceStats(sub.attended, sub.missed, sub.targetPercent);
              const theme = SUBJECT_COLORS[sub.colorKey];
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onOpenCalendar(sub)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 active:bg-slate-100 dark:active:bg-slate-800/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${theme.dot}`} />
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">
                        {sub.name}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                        <CalendarBlank weight="duotone" className="w-3.5 h-3.5 text-[#0E9CE6] shrink-0" />
                        <span className="truncate capitalize">
                          {sub.subjectType || 'lecture'} · {sub.instructor || 'Tap for calendar'}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <div className="text-right">
                      <p
                        className={`font-display font-bold text-sm ${
                          stats.status === 'danger'
                            ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                            : stats.status === 'close'
                              ? 'text-[#B45309] dark:text-[#FCD34D]'
                              : 'text-[#127D2C] dark:text-[#5BE07E]'
                        }`}
                      >
                        {stats.total === 0 ? '—' : `${stats.percent}%`}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-400">
                        {sub.attended}/{stats.total}
                      </p>
                    </div>
                    <CaretRight weight="bold" className="w-4 h-4 text-slate-400" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <button
        type="button"
        onClick={onExportData}
        className="btn-3d btn-3d-lg w-full min-h-[48px] px-4 rounded-2xl bg-[#0E9CE6] border-b-[4px] border-[#0A7BB8] text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        <DownloadSimple weight="bold" className="w-4 h-4" />
        Export student record (JSON)
      </button>
    </div>
  );
}
