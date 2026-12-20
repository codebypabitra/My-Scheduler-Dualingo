import { useEffect, useMemo, useState } from 'react';
import {
  CaretLeft,
  CaretRight,
  CheckCircle,
  NotePencil,
  PersonSimpleRun,
  Prohibit,
  XCircle,
} from '@phosphor-icons/react';
import {
  type AttendanceLog,
  type AttendanceStatus,
  calculateAttendanceStats,
  type ClassSlot,
  DAY_NAMES_SHORT,
  formatTime12h,
  getOrderedDays,
  getTodayKey,
  isBunkLog,
  parseDateKey,
  type Subject,
  SUBJECT_COLORS,
  toDateKey,
} from '../types';
import { BottomSheet } from './UiPrimitives';

interface SubjectCalendarSheetProps {
  open: boolean;
  subject: Subject | null;
  attendanceLogs: AttendanceLog[];
  classes: ClassSlot[];
  weekStartsOn: 1 | 0;
  onClose: () => void;
}

const STATUS_PRIORITY: Record<AttendanceStatus, number> = {
  absent: 3,
  present: 2,
  cancelled: 1,
};

export function SubjectCalendarSheet({
  open,
  subject,
  attendanceLogs,
  classes,
  weekStartsOn,
  onClose,
}: SubjectCalendarSheetProps) {
  const [cursor, setCursor] = useState<{ year: number; month: number }>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDayKey, setSelectedDayKey] = useState<string>(getTodayKey());

  useEffect(() => {
    if (!open) return;
    const now = new Date();
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
    setSelectedDayKey(getTodayKey());
  }, [open, subject?.id]);

  const orderedDays = useMemo(() => getOrderedDays(weekStartsOn), [weekStartsOn]);
  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  const subjectLogs = useMemo(() => {
    if (!subject) return [];
    return attendanceLogs.filter((l) => l.subjectId === subject.id);
  }, [attendanceLogs, subject]);

  const logsByDate = useMemo(() => {
    const map = new Map<string, AttendanceLog[]>();
    for (const log of subjectLogs) {
      const list = map.get(log.date) || [];
      list.push(log);
      map.set(log.date, list);
    }
    return map;
  }, [subjectLogs]);

  const monthPrefix = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`;
  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const monthStats = useMemo(() => {
    let present = 0;
    let absent = 0;
    let cancelled = 0;
    for (const log of subjectLogs) {
      if (!log.date.startsWith(monthPrefix)) continue;
      if (log.status === 'present') present += 1;
      else if (log.status === 'absent') absent += 1;
      else if (log.status === 'cancelled') cancelled += 1;
    }
    const calc = calculateAttendanceStats(present, absent, subject?.targetPercent ?? 75);
    return { present, absent, cancelled, percent: calc.percent, total: calc.total };
  }, [subjectLogs, monthPrefix, subject?.targetPercent]);

  const calendarCells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1);
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const startOffset = (first.getDay() - weekStartsOn + 7) % 7;

    const cells: ({ dateKey: string; day: number } | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        dateKey: toDateKey(new Date(cursor.year, cursor.month, d)),
        day: d,
      });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [cursor.year, cursor.month, weekStartsOn]);

  if (!subject) return null;

  const theme = SUBJECT_COLORS[subject.colorKey];
  const todayKey = getTodayKey();
  const selectedLogs = logsByDate.get(selectedDayKey) || [];
  const overallStats = calculateAttendanceStats(
    subject.attended,
    subject.missed,
    subject.targetPercent
  );

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  return (
    <BottomSheet open={open} title={`${subject.name} history`} onClose={onClose}>
      <div className="space-y-4">
        {/* Overall & Month Summary */}
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F7F9FB] dark:bg-[#0E1624] border border-[#E5E9F0] dark:border-[#243248]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className={`w-3 h-3 rounded-full shrink-0 ${theme.dot}`} />
            <div className="min-w-0">
              <p className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">
                {subject.name}
              </p>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                Overall: {overallStats.total === 0 ? '—' : `${overallStats.percent}%`} · Goal {subject.targetPercent}%
              </p>
            </div>
          </div>
          <div className="text-right shrink-0 tabular-nums">
            <p className="font-display font-bold text-sm text-slate-900 dark:text-white">
              {monthStats.total === 0 ? 'No logs' : `${monthStats.percent}%`}
            </p>
            <p className="text-[10.5px] font-bold text-slate-400">This month</p>
          </div>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="w-10 h-10 rounded-xl bg-[#F7F9FB] dark:bg-[#0E1624] border border-[#E5E9F0] dark:border-[#243248] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer active:scale-95 transition-transform"
          >
            <CaretLeft weight="bold" className="w-4 h-4" />
          </button>
          <span className="font-display font-bold text-base text-slate-900 dark:text-white">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="w-10 h-10 rounded-xl bg-[#F7F9FB] dark:bg-[#0E1624] border border-[#E5E9F0] dark:border-[#243248] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer active:scale-95 transition-transform"
          >
            <CaretRight weight="bold" className="w-4 h-4" />
          </button>
        </div>

        {/* Monthly Breakdown Chips */}
        <div className="grid grid-cols-3 gap-2 tabular-nums text-center">
          <div className="py-2 rounded-xl bg-[#ECFDF0] dark:bg-[#10301C] text-[#127D2C] dark:text-[#5BE07E]">
            <p className="font-display font-bold text-base leading-none">{monthStats.present}</p>
            <p className="text-[10px] font-extrabold mt-0.5">Present</p>
          </div>
          <div className="py-2 rounded-xl bg-[#FFF1F2] dark:bg-[#3B1520] text-[#BE123C] dark:text-[#FDA4AF]">
            <p className="font-display font-bold text-base leading-none">{monthStats.absent}</p>
            <p className="text-[10px] font-extrabold mt-0.5">Absent</p>
          </div>
          <div className="py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <p className="font-display font-bold text-base leading-none">{monthStats.cancelled}</p>
            <p className="text-[10px] font-extrabold mt-0.5">Off</p>
          </div>
        </div>

        {/* 7-Column Calendar Grid */}
        <div>
          <div className="grid grid-cols-7 gap-1 mb-1.5">
            {orderedDays.map((d) => (
              <div
                key={d}
                className="text-center text-[10px] font-extrabold text-slate-400 uppercase"
              >
                {DAY_NAMES_SHORT[d].slice(0, 2)}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} className="aspect-square" />;

              const dayLogs = logsByDate.get(cell.dateKey) || [];
              let dominantLog: AttendanceLog | null = null;
              for (const l of dayLogs) {
                if (
                  !dominantLog ||
                  STATUS_PRIORITY[l.status] > STATUS_PRIORITY[dominantLog.status]
                ) {
                  dominantLog = l;
                }
              }
              const dominant = dominantLog?.status ?? null;
              const isBunk = isBunkLog(dominantLog);

              const isSelected = cell.dateKey === selectedDayKey;
              const isToday = cell.dateKey === todayKey;

              const statusCls =
                dominant === 'present'
                  ? 'bg-[#ECFDF0] dark:bg-[#10301C] text-[#127D2C] dark:text-[#5BE07E] border-[#B6EBC3] dark:border-[#1E5631]'
                  : isBunk
                    ? 'bg-[#FFFBEB] dark:bg-[#38270B] text-[#B45309] dark:text-[#FCD34D] border-[#FDE68A] dark:border-[#5D4110]'
                    : dominant === 'absent'
                      ? 'bg-[#FFF1F2] dark:bg-[#3B1520] text-[#BE123C] dark:text-[#FDA4AF] border-[#FECDD3] dark:border-[#692235]'
                      : dominant === 'cancelled'
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                        : 'bg-[#F7F9FB] dark:bg-[#0E1624] text-slate-600 dark:text-slate-300 border-transparent';

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDayKey(cell.dateKey)}
                  aria-label={`${cell.dateKey}${isBunk ? ' bunked' : dominant ? ` ${dominant}` : ''}`}
                  className={`aspect-square rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-transform active:scale-95 tabular-nums ${statusCls} ${
                    isSelected
                      ? 'ring-2 ring-[#0E9CE6] ring-offset-1 dark:ring-offset-[#161F2E]'
                      : isToday
                        ? 'border-[#0E9CE6]'
                        : ''
                  }`}
                >
                  <span className="font-display font-bold text-xs leading-none">{cell.day}</span>
                  {dominant === 'present' && <CheckCircle weight="fill" className="w-3.5 h-3.5" />}
                  {isBunk && <PersonSimpleRun weight="fill" className="w-3.5 h-3.5" />}
                  {dominant === 'absent' && !isBunk && <XCircle weight="fill" className="w-3.5 h-3.5" />}
                  {dominant === 'cancelled' && <Prohibit weight="fill" className="w-3.5 h-3.5" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Detail */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <p className="font-display font-bold text-sm text-slate-900 dark:text-white mb-2">
            {parseDateKey(selectedDayKey).toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            })}
          </p>
          {selectedLogs.length === 0 ? (
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              No attendance logged for this date.
            </p>
          ) : (
            <div className="space-y-2">
              {selectedLogs.map((log) => {
                const slot = classMap.get(log.classId);
                const bunked = isBunkLog(log);
                return (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-xl bg-[#F7F9FB] dark:bg-[#0E1624] border border-[#E5E9F0] dark:border-[#243248] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-display font-bold text-xs text-slate-900 dark:text-white truncate">
                          {slot ? `${formatTime12h(slot.startTime)} · ${slot.sessionType}` : 'Logged session'}
                        </p>
                        {slot?.room && (
                          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                            {slot.room}
                          </p>
                        )}
                      </div>
                      <span
                        title={
                          bunked
                            ? 'Bunked (absent)'
                            : log.status === 'cancelled'
                              ? 'Off'
                              : log.status
                        }
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          log.status === 'present'
                            ? 'bg-[#ECFDF0] dark:bg-[#10301C] text-[#127D2C] dark:text-[#5BE07E]'
                            : bunked
                              ? 'bg-[#FFFBEB] dark:bg-[#38270B] text-[#B45309] dark:text-[#FCD34D]'
                              : log.status === 'absent'
                                ? 'bg-[#FFF1F2] dark:bg-[#3B1520] text-[#BE123C] dark:text-[#FDA4AF]'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {log.status === 'present' && <CheckCircle weight="fill" className="w-5 h-5" />}
                        {bunked && <PersonSimpleRun weight="fill" className="w-5 h-5" />}
                        {log.status === 'absent' && !bunked && <XCircle weight="fill" className="w-5 h-5" />}
                        {log.status === 'cancelled' && <Prohibit weight="fill" className="w-5 h-5" />}
                      </span>
                    </div>
                    {log.note && (
                      <p className="text-[11px] font-semibold text-[#0A6DA3] dark:text-[#60C5FA] flex items-center gap-1">
                        <NotePencil weight="fill" className="w-3.5 h-3.5 shrink-0" />
                        <span>{log.note}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}
