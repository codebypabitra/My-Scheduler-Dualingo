import { useMemo, useState } from 'react';
import { Columns, Rows } from '@phosphor-icons/react';
import {
  type ClassSlot,
  DAY_NAMES_SHORT,
  formatTime12h,
  getOrderedDays,
  getSubjectInitials,
  getSubjectShortLabel,
  SUBJECT_COLORS,
} from '../types';

const HOUR_HEIGHT_SCROLL = 56;
const HOUR_HEIGHT_FIT = 46;

type MatrixMode = 'scroll' | 'fit';

interface WeeklyMatrixProps {
  classes: ClassSlot[];
  selectedDay: number;
  weekStartsOn: 1 | 0;
  onJumpToDay: (day: number) => void;
  onEditClass: (slot: ClassSlot) => void;
  onAddClassAt: (day: number, startTime: string) => void;
}

interface PositionedSlot {
  slot: ClassSlot;
  startMin: number;
  endMin: number;
  lane: number;
  totalLanes: number;
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h)) return 540;
  return h * 60 + (Number.isFinite(m) ? m : 0);
}

function formatHourAxis(hour: number, compact: boolean): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const suffix = hour >= 12 ? 'p' : 'a';
  if (compact) return `${h12}${suffix}`;
  return `${h12} ${hour >= 12 ? 'PM' : 'AM'}`;
}

function layoutDaySlots(slots: ClassSlot[]): PositionedSlot[] {
  const items = slots
    .map((slot) => {
      const startMin = parseMinutes(slot.startTime);
      const rawEnd = parseMinutes(slot.endTime);
      const endMin = rawEnd > startMin ? rawEnd : startMin + 45;
      return { slot, startMin, endMin };
    })
    .sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);

  if (items.length === 0) return [];

  const results: PositionedSlot[] = [];
  let cluster: typeof items = [];
  let clusterEnd = -1;

  const flushCluster = () => {
    if (cluster.length === 0) return;
    const laneEnds: number[] = [];
    const assigned: { item: (typeof items)[number]; lane: number }[] = [];

    for (const item of cluster) {
      let laneIdx = laneEnds.findIndex((end) => end <= item.startMin);
      if (laneIdx === -1) {
        laneIdx = laneEnds.length;
        laneEnds.push(item.endMin);
      } else {
        laneEnds[laneIdx] = item.endMin;
      }
      assigned.push({ item, lane: laneIdx });
    }

    const totalLanes = Math.max(1, laneEnds.length);
    for (const a of assigned) {
      results.push({
        slot: a.item.slot,
        startMin: a.item.startMin,
        endMin: a.item.endMin,
        lane: a.lane,
        totalLanes,
      });
    }
    cluster = [];
    clusterEnd = -1;
  };

  for (const item of items) {
    if (cluster.length === 0 || item.startMin < clusterEnd) {
      cluster.push(item);
      clusterEnd = Math.max(clusterEnd, item.endMin);
    } else {
      flushCluster();
      cluster.push(item);
      clusterEnd = item.endMin;
    }
  }
  flushCluster();

  return results;
}

export function WeeklyMatrix({
  classes,
  selectedDay,
  weekStartsOn,
  onJumpToDay,
  onEditClass,
  onAddClassAt,
}: WeeklyMatrixProps) {
  const [mode, setMode] = useState<MatrixMode>('scroll');
  const [highlightSubjectId, setHighlightSubjectId] = useState<string | null>(null);
  const orderedDays = getOrderedDays(weekStartsOn);

  const todayDow = new Date().getDay();
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const { startHour, endHour, totalHours } = useMemo(() => {
    let minH = 8;
    let maxH = 17;
    for (const c of classes) {
      const s = Math.floor(parseMinutes(c.startTime) / 60);
      const e = Math.ceil(parseMinutes(c.endTime) / 60);
      if (s < minH) minH = s;
      if (e > maxH) maxH = e;
    }
    minH = Math.max(0, minH);
    maxH = Math.min(24, Math.max(minH + 4, maxH));
    return { startHour: minH, endHour: maxH, totalHours: maxH - minH };
  }, [classes]);

  const hours = useMemo(
    () => Array.from({ length: totalHours }, (_, i) => startHour + i),
    [startHour, totalHours]
  );

  const positionedByDay = useMemo(() => {
    const map = new Map<number, PositionedSlot[]>();
    for (const dow of orderedDays) {
      const daySlots = classes.filter((c) => c.dayOfWeek === dow);
      map.set(dow, layoutDaySlots(daySlots));
    }
    return map;
  }, [classes, orderedDays]);

  const weeklyStats = useMemo(() => {
    let totalMinutes = 0;
    let busiestDay = 1;
    let busiestCount = 0;
    const countMap = new Map<number, number>();
    const subjectMap = new Map<string, { id: string; name: string; colorKey: ClassSlot['colorKey'] }>();

    for (const c of classes) {
      const s = parseMinutes(c.startTime);
      const e = parseMinutes(c.endTime);
      totalMinutes += e > s ? e - s : 60;
      const next = (countMap.get(c.dayOfWeek) ?? 0) + 1;
      countMap.set(c.dayOfWeek, next);
      if (next > busiestCount) {
        busiestCount = next;
        busiestDay = c.dayOfWeek;
      }
      if (!subjectMap.has(c.subjectId)) {
        subjectMap.set(c.subjectId, {
          id: c.subjectId,
          name: c.subjectName,
          colorKey: c.colorKey,
        });
      }
    }

    const totalHoursNum = Math.round((totalMinutes / 60) * 10) / 10;
    return {
      totalHoursNum,
      busiestLabel: busiestCount > 0 ? DAY_NAMES_SHORT[busiestDay] : '—',
      subjects: Array.from(subjectMap.values()),
    };
  }, [classes]);

  const isFit = mode === 'fit';
  const hourHeight = isFit ? HOUR_HEIGHT_FIT : HOUR_HEIGHT_SCROLL;
  const gridHeight = totalHours * hourHeight;
  const minGridStart = startHour * 60;
  const showNowLine = nowMinutes >= minGridStart && nowMinutes <= endHour * 60;
  const nowTop = ((nowMinutes - minGridStart) / 60) * hourHeight;

  return (
    <div className="space-y-3">
      {/* Compact stats + Fit/Scroll switch */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums truncate">
          {weeklyStats.totalHoursNum} hrs/wk
          <span aria-hidden="true"> · </span>
          Busiest {weeklyStats.busiestLabel}
        </p>

        <div className="inline-flex items-center gap-0.5 p-0.5 rounded-xl bg-[#EEF2F6] dark:bg-[#161F2E] shrink-0">
          <button
            type="button"
            onClick={() => setMode('scroll')}
            className={`min-h-[32px] px-2.5 rounded-lg font-display font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'scroll'
                ? 'bg-white dark:bg-[#223047] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Rows weight="duotone" className="w-3.5 h-3.5" />
            Scroll
          </button>
          <button
            type="button"
            onClick={() => setMode('fit')}
            className={`min-h-[32px] px-2.5 rounded-lg font-display font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'fit'
                ? 'bg-white dark:bg-[#223047] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Columns weight="duotone" className="w-3.5 h-3.5" />
            All 7
          </button>
        </div>
      </div>

      {/* Interactive Subject Spotlight Strip (by Subject Name, no codes) */}
      {weeklyStats.subjects.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setHighlightSubjectId(null)}
            className={`min-h-[30px] px-2.5 rounded-lg font-display font-bold text-[11px] shrink-0 cursor-pointer border transition-colors whitespace-nowrap ${
              highlightSubjectId === null
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                : 'bg-[#F7F9FB] dark:bg-[#161F2E] text-slate-600 dark:text-slate-300 border-[#E5E9F0] dark:border-[#243248]'
            }`}
          >
            All
          </button>
          {weeklyStats.subjects.map((sub) => {
            const theme = SUBJECT_COLORS[sub.colorKey];
            const active = highlightSubjectId === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setHighlightSubjectId(active ? null : sub.id)}
                className={`min-h-[30px] px-2.5 rounded-lg font-display font-bold text-[11px] shrink-0 cursor-pointer border transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  active
                    ? `${theme.bg} text-white border-transparent`
                    : `${theme.softBg} ${theme.text} ${theme.border}`
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${active ? 'bg-white' : theme.dot}`} />
                {getSubjectShortLabel(sub.name, 14)}
              </button>
            );
          })}
        </div>
      )}

      {/* Matrix Card Container */}
      <div className="card-tactile bg-white dark:bg-[#161F2E] overflow-hidden shadow-[0_4px_20px_rgba(15,23,42,0.05)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)]">
        <div className={isFit ? 'overflow-hidden' : 'overflow-x-auto no-scrollbar'}>
          <div className={isFit ? 'w-full' : 'min-w-[604px]'}>
            {/* Sticky Day Header Row */}
            <div className="flex border-b border-[#E5E9F2] dark:border-[#243248] bg-[#F4F6FA] dark:bg-[#111926]">
              <div
                className={`sticky left-0 z-20 bg-[#F4F6FA] dark:bg-[#111926] border-r border-[#E5E9F2] dark:border-[#243248] shrink-0 flex items-center justify-center text-[10px] font-extrabold text-slate-400 uppercase ${
                  isFit ? 'w-[30px]' : 'w-[46px]'
                }`}
              >
                Hr
              </div>

              <div className="grid grid-cols-7 flex-1">
                {orderedDays.map((dow) => {
                  const isToday = dow === todayDow;
                  const isSelected = dow === selectedDay;
                  const count = (positionedByDay.get(dow) ?? []).length;
                  return (
                    <button
                      key={dow}
                      type="button"
                      onClick={() => onJumpToDay(dow)}
                      className={`min-h-[48px] flex flex-col items-center justify-center border-r last:border-r-0 border-[#E5E9F2] dark:border-[#243248] cursor-pointer transition-colors ${
                        isToday
                          ? 'bg-[#EFF8FF] dark:bg-[#0E2B42] text-[#0A6DA3] dark:text-[#60C5FA]'
                          : isSelected
                            ? 'bg-slate-100 dark:bg-[#1D293B] text-slate-900 dark:text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-[#1B2638]'
                      }`}
                    >
                      <span
                        className={`font-display font-bold text-[11px] leading-none px-1.5 py-0.5 rounded-md ${
                          isToday ? 'bg-[#0E9CE6] text-white' : ''
                        }`}
                      >
                        {isFit ? DAY_NAMES_SHORT[dow].slice(0, 2) : DAY_NAMES_SHORT[dow]}
                      </span>
                      <span
                        className={`text-[9.5px] font-extrabold mt-0.5 tabular-nums leading-none ${
                          isToday ? 'text-[#0E9CE6]' : 'text-slate-400'
                        }`}
                      >
                        {count > 0 ? count : '–'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable / Compact Time Matrix Body */}
            <div className="flex relative" style={{ height: gridHeight }}>
              {/* Sticky Time Axis */}
              <div
                className={`sticky left-0 z-20 bg-white dark:bg-[#161F2E] border-r border-[#E5E9F0] dark:border-[#243248] shrink-0 select-none ${
                  isFit ? 'w-[30px]' : 'w-[46px]'
                }`}
              >
                {hours.map((h, idx) => (
                  <div
                    key={h}
                    className="relative border-b border-slate-100 dark:border-slate-800/70 last:border-b-0 flex items-start justify-center"
                    style={{ height: hourHeight }}
                  >
                    <span
                      className={`tabular-nums font-bold text-slate-400 leading-none ${
                        idx === 0 ? 'mt-1' : '-mt-1.5 bg-white dark:bg-[#161F2E] px-0.5'
                      } ${isFit ? 'text-[9px]' : 'text-[10px]'}`}
                    >
                      {formatHourAxis(h, isFit)}
                    </span>
                  </div>
                ))}
              </div>

              {/* 7 Day Columns */}
              <div className="grid grid-cols-7 flex-1 relative">
                {orderedDays.map((dow) => {
                  const isToday = dow === todayDow;
                  const positioned = positionedByDay.get(dow) ?? [];

                  return (
                    <div
                      key={dow}
                      className={`relative border-r last:border-r-0 border-[#E5E9F0] dark:border-[#243248] ${
                        isToday ? 'bg-[#F7FCFF] dark:bg-[#112233]' : 'bg-white dark:bg-[#161F2E]'
                      }`}
                    >
                      {hours.map((h) => {
                        const hhmm = `${String(h).padStart(2, '0')}:00`;
                        return (
                          <button
                            key={h}
                            type="button"
                            onClick={() => onAddClassAt(dow, hhmm)}
                            aria-label={`Add class on ${DAY_NAMES_SHORT[dow]} at ${formatTime12h(hhmm)}`}
                            className="w-full block border-b border-dashed border-slate-100 dark:border-slate-800/80 last:border-b-0 hover:bg-sky-50/70 dark:hover:bg-sky-900/20 active:bg-sky-100/70 transition-colors cursor-pointer"
                            style={{ height: hourHeight }}
                          />
                        );
                      })}

                      {isToday && showNowLine && (
                        <div
                          className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-[#F43F5E]"
                          style={{ top: nowTop }}
                        >
                          <span className="absolute -left-[4px] -top-[4px] w-2 h-2 rounded-full bg-[#F43F5E]" />
                        </div>
                      )}

                      {positioned.map(({ slot, startMin, endMin, lane, totalLanes }) => {
                        const theme = SUBJECT_COLORS[slot.colorKey];
                        const top = ((startMin - minGridStart) / 60) * hourHeight;
                        const durationHours = Math.max(0.5, (endMin - startMin) / 60);
                        const height = Math.max(26, durationHours * hourHeight - 3);
                        const widthPct = 100 / totalLanes;
                        const leftPct = lane * widthPct;
                        const dimmed =
                          highlightSubjectId !== null && highlightSubjectId !== slot.subjectId;

                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditClass(slot);
                            }}
                            title={`${slot.subjectName} (${formatTime12h(slot.startTime)}–${formatTime12h(slot.endTime)})`}
                            style={{
                              top: `${top + 1.5}px`,
                              height: `${height}px`,
                              left: `calc(${leftPct}% + 2px)`,
                              width: `calc(${widthPct}% - 4px)`,
                            }}
                            className={`absolute z-10 rounded-lg ${theme.bg} ${theme.lip} border-b-[3px] text-white text-left overflow-hidden flex flex-col justify-between cursor-pointer transition-opacity active:scale-[0.97] ${
                              isFit ? 'px-0.5 py-0.5' : 'px-1.5 py-1'
                            } ${dimmed ? 'opacity-25' : 'opacity-100'}`}
                          >
                            <div className="min-w-0">
                              <p
                                className={`font-display font-bold leading-tight truncate ${
                                  isFit ? 'text-[9px] text-center' : 'text-[10.5px]'
                                }`}
                              >
                                {isFit
                                  ? getSubjectInitials(slot.subjectName)
                                  : getSubjectShortLabel(slot.subjectName, 10)}
                              </p>
                              {!isFit && height >= 44 && (
                                <p className="text-[9.5px] font-bold text-white/90 leading-tight truncate">
                                  {slot.room || slot.sessionType}
                                </p>
                              )}
                            </div>
                            {!isFit && height >= 62 && (
                              <p className="text-[9px] font-extrabold text-white/85 truncate tabular-nums">
                                {formatTime12h(slot.startTime)}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 text-center">
        Tap a day to open details, a class to edit, or an empty slot to add.
      </p>
    </div>
  );
}
