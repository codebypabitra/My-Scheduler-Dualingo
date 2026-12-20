import React, { useEffect, useState } from 'react';
import {
  ArrowCounterClockwise,
  BookOpen,
  Buildings,
  CalendarBlank,
  CalendarX,
  CaretDown,
  Check,
  CheckCircle,
  Clock,
  GraduationCap,
  MapPin,
  NotePencil,
  User,
} from '@phosphor-icons/react';
import {
  addDays,
  calculateAttendanceStats,
  type ClassSlot,
  type ColorKey,
  COURSE_OPTIONS,
  DAY_NAMES_SHORT,
  formatReadableDate,
  formatTime12h,
  getTodayKey,
  SEMESTER_OPTIONS,
  type SessionType,
  type Subject,
  SUBJECT_COLORS,
  type TaskItem,
  type TaskKind,
  type TaskPriority,
  type UserProfile,
} from '../types';
import {
  AppChipSelect,
  AppPickerField,
  AppSelectField,
  AppStepperField,
  AppTextArea,
  AppTextField,
} from './FormControls';
import { BottomSheet, GoalPicker } from './UiPrimitives';

const COLOR_KEYS: ColorKey[] = ['emerald', 'sky', 'amber', 'violet', 'rose', 'teal'];

const SESSION_OPTIONS: { value: SessionType; label: string }[] = [
  { value: 'lecture', label: 'Lecture' },
  { value: 'lab', label: 'Lab' },
  { value: 'tutorial', label: 'Tutorial' },
  { value: 'seminar', label: 'Seminar' },
];

const TASK_KIND_OPTIONS: { value: TaskKind; label: string }[] = [
  { value: 'assignment', label: 'Assignment' },
  { value: 'exam', label: 'Exam' },
  { value: 'lab', label: 'Lab' },
  { value: 'reading', label: 'Reading' },
  { value: 'task', label: 'Task' },
];

const PRIORITY_OPTIONS: { value: TaskPriority; label: string; activeClass: string }[] = [
  {
    value: 'low',
    label: 'Low',
    activeClass: 'bg-[#18A83B] border-b-[3px] border-[#138A30] text-white',
  },
  {
    value: 'medium',
    label: 'Medium',
    activeClass: 'bg-[#F59E0B] border-b-[3px] border-[#C97A05] text-white',
  },
  {
    value: 'high',
    label: 'High',
    activeClass: 'bg-[#EF4444] border-b-[3px] border-[#C81E1E] text-white',
  },
];

function addMinutesToTime(hhmm: string, delta: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const base = (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 0);
  const next = Math.min(23 * 60 + 55, Math.max(0, base + delta));
  return `${String(Math.floor(next / 60)).padStart(2, '0')}:${String(next % 60).padStart(2, '0')}`;
}

interface SubjectSheetProps {
  open: boolean;
  initial: Subject | null;
  defaultTarget: number;
  onClose: () => void;
  onSave: (data: Omit<Subject, 'ownerId' | 'id'> & { id?: string }) => Promise<void>;
}

export function SubjectSheet({ open, initial, defaultTarget, onClose, onSave }: SubjectSheetProps) {
  const [name, setName] = useState('');
  const [instructor, setInstructor] = useState('');
  const [colorKey, setColorKey] = useState<ColorKey>('emerald');
  const [targetPercent, setTargetPercent] = useState(defaultTarget);
  const [subjectType, setSubjectType] = useState<SessionType>('lecture');
  const [trackPast, setTrackPast] = useState(false);
  const [pastHeld, setPastHeld] = useState(0);
  const [pastAttended, setPastAttended] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name || '');
    setInstructor(initial?.instructor || '');
    setColorKey(initial?.colorKey || 'emerald');
    setTargetPercent(initial?.targetPercent ?? defaultTarget);
    setSubjectType(initial?.subjectType || 'lecture');
    setTrackPast(false);
    setPastHeld(0);
    setPastAttended(0);
  }, [open, initial, defaultTarget]);

  const safeHeld = Math.max(0, pastHeld);
  const safePastAttended = Math.min(safeHeld, Math.max(0, pastAttended));
  const computedPastMissed = Math.max(0, safeHeld - safePastAttended);
  const pastPreview = calculateAttendanceStats(
    safePastAttended,
    computedPastMissed,
    Number(targetPercent) || defaultTarget
  );

  const handlePastHeldChange = (next: number) => {
    const clamped = Math.max(0, next);
    setPastHeld(clamped);
    if (pastAttended > clamped) setPastAttended(clamped);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const attended = initial ? initial.attended : trackPast ? safePastAttended : 0;
      const missed = initial ? initial.missed : trackPast ? computedPastMissed : 0;
      await onSave({
        id: initial?.id,
        name: name.trim(),
        instructor: instructor.trim(),
        room: initial?.room || '',
        colorKey,
        attended,
        missed,
        cancelled: initial?.cancelled ?? 0,
        targetPercent: Number(targetPercent) || defaultTarget,
        subjectType,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet open={open} title={initial ? 'Edit subject' : 'Add subject'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <AppTextField
          id="sub-name"
          label="Subject / Lab name"
          icon={BookOpen}
          required
          maxLength={60}
          value={name}
          onChange={setName}
          placeholder="Data Structures"
        />

        <AppTextField
          id="sub-inst"
          label="Instructor"
          icon={User}
          maxLength={60}
          value={instructor}
          onChange={setInstructor}
          placeholder="Prof. Mehta"
        />

        <AppChipSelect
          label="Subject type"
          options={SESSION_OPTIONS}
          value={subjectType}
          onChange={setSubjectType}
          columns={4}
        />

        <AppStepperField
          id="sub-target"
          label="Attendance goal"
          value={targetPercent}
          min={50}
          max={95}
          step={5}
          suffix="%"
          accent="emerald"
          onChange={setTargetPercent}
        />

        {/* Optional Mid-Semester Starting Counts */}
        {!initial && (
          <div className="rounded-2xl border-2 border-[#E5E9F2] dark:border-[#243248] bg-[#F7F9FC] dark:bg-[#0E1624] overflow-hidden">
            <button
              type="button"
              onClick={() => setTrackPast((prev) => !prev)}
              aria-expanded={trackPast}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">
                  Classes or labs already held?
                </p>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                  Optional · Add past totals for accurate % from day one
                </p>
              </div>
              <CaretDown
                weight="bold"
                className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                  trackPast ? 'rotate-180 text-[#0E9CE6]' : ''
                }`}
              />
            </button>

            {trackPast && (
              <div className="px-3.5 pb-3.5 pt-2 border-t border-[#E5E9F2] dark:border-[#243248] space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <AppStepperField
                    id="sub-past-held"
                    label="Done / Held"
                    value={safeHeld}
                    min={0}
                    max={500}
                    accent="sky"
                    onChange={handlePastHeldChange}
                  />
                  <AppStepperField
                    id="sub-past-att"
                    label="Attended"
                    value={safePastAttended}
                    min={0}
                    max={safeHeld}
                    accent="emerald"
                    onChange={(v) => setPastAttended(Math.min(safeHeld, Math.max(0, v)))}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-[#161F2E] text-xs tabular-nums">
                  <span className="font-bold text-slate-500 dark:text-slate-400">
                    {safePastAttended} attended · {computedPastMissed} missed
                  </span>
                  <span
                    className={`font-display font-bold ${
                      pastPreview.total === 0
                        ? 'text-slate-400'
                        : pastPreview.status === 'danger'
                          ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                          : pastPreview.status === 'close'
                            ? 'text-[#D97706] dark:text-[#FCD34D]'
                            : 'text-[#127D2C] dark:text-[#5BE07E]'
                    }`}
                  >
                    {pastPreview.total === 0 ? '—' : `${pastPreview.percent}%`}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-1.5">
          <span className="block text-[11.5px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-0.5">
            Color tag
          </span>
          <div className="grid grid-cols-6 gap-2">
            {COLOR_KEYS.map((key) => {
              const selected = colorKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={SUBJECT_COLORS[key].label}
                  aria-pressed={selected}
                  onClick={() => setColorKey(key)}
                  className={`h-11 rounded-2xl ${SUBJECT_COLORS[key].bg} ${SUBJECT_COLORS[key].lip} border-b-[3px] flex items-center justify-center text-white cursor-pointer transition-transform ${
                    selected ? 'scale-105 ring-4 ring-slate-900/15 dark:ring-white/25' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {selected && <Check weight="bold" className="w-5 h-5" />}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn-3d btn-3d-lg w-full min-h-[52px] rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-base cursor-pointer disabled:opacity-60"
        >
          {saving ? 'Saving...' : initial ? 'Save changes' : 'Add subject'}
        </button>
      </form>
    </BottomSheet>
  );
}

interface AdjustAttendanceSheetProps {
  open: boolean;
  subject: Subject | null;
  onClose: () => void;
  onSave: (subjectId: string, attended: number, missed: number, cancelled: number) => Promise<void>;
}

export function AdjustAttendanceSheet({
  open,
  subject,
  onClose,
  onSave,
}: AdjustAttendanceSheetProps) {
  const [mode, setMode] = useState<'total' | 'exact'>('total');
  const [totalHeld, setTotalHeld] = useState(0);
  const [attended, setAttended] = useState(0);
  const [missed, setMissed] = useState(0);
  const [cancelled, setCancelled] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !subject) return;
    setMode('total');
    setAttended(subject.attended);
    setMissed(subject.missed);
    setTotalHeld(subject.attended + subject.missed);
    setCancelled(subject.cancelled);
  }, [open, subject]);

  if (!subject) return null;

  const handleModeSwitch = (nextMode: 'total' | 'exact') => {
    if (nextMode === mode) return;
    if (nextMode === 'exact') {
      const safeHeld = Math.max(attended, totalHeld);
      setMissed(Math.max(0, safeHeld - attended));
    } else {
      setTotalHeld(attended + missed);
    }
    setMode(nextMode);
  };

  const handleTotalHeldChange = (next: number) => {
    const clamped = Math.max(0, next);
    setTotalHeld(clamped);
    if (attended > clamped) {
      setAttended(clamped);
      setMissed(0);
    } else {
      setMissed(clamped - attended);
    }
  };

  const handleTotalAttendedChange = (next: number) => {
    const clamped = Math.min(totalHeld, Math.max(0, next));
    setAttended(clamped);
    setMissed(Math.max(0, totalHeld - clamped));
  };

  const finalMissed = mode === 'total' ? Math.max(0, totalHeld - attended) : missed;
  const preview = calculateAttendanceStats(attended, finalMissed, subject.targetPercent);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(subject.id, attended, finalMissed, cancelled);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet open={open} title="Past & total classes" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 rounded-2xl bg-[#F4F6FA] dark:bg-[#0E1624] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">
              {subject.name}
            </p>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              {attended} attended · {finalMissed} missed{cancelled > 0 ? ` · ${cancelled} off` : ''}
            </p>
            <p className="text-[11px] font-bold text-[#0A6DA3] dark:text-[#60C5FA] mt-0.5">
              {preview.summary}
            </p>
          </div>
          <span
            className={`font-display text-2xl font-bold tabular-nums shrink-0 ${
              preview.total === 0
                ? 'text-slate-400'
                : preview.status === 'danger'
                  ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                  : preview.status === 'close'
                    ? 'text-[#D97706] dark:text-[#FCD34D]'
                    : 'text-[#127D2C] dark:text-[#5BE07E]'
            }`}
          >
            {preview.total === 0 ? '—' : `${preview.percent}%`}
          </span>
        </div>

        {/* Segmented Mode Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[#EEF2F7] dark:bg-[#0E1624]">
          <button
            type="button"
            onClick={() => handleModeSwitch('total')}
            className={`min-h-[38px] rounded-xl font-display font-bold text-xs transition-all cursor-pointer ${
              mode === 'total'
                ? 'bg-white dark:bg-[#1E2B42] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Done &amp; Attended
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('exact')}
            className={`min-h-[38px] rounded-xl font-display font-bold text-xs transition-all cursor-pointer ${
              mode === 'exact'
                ? 'bg-white dark:bg-[#1E2B42] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Exact counts
          </button>
        </div>

        {mode === 'total' ? (
          <div className="space-y-3">
            <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400 px-0.5 leading-snug">
              Joined mid-semester? Enter total classes or labs already done and how many you attended — missed classes update automatically.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <AppStepperField
                id="adj-held"
                label="Total done / held"
                value={totalHeld}
                min={0}
                max={1000}
                accent="sky"
                onChange={handleTotalHeldChange}
              />
              <AppStepperField
                id="adj-att-total"
                label="Attended"
                value={attended}
                min={0}
                max={totalHeld}
                accent="emerald"
                onChange={handleTotalAttendedChange}
              />
            </div>
            <AppStepperField
              id="adj-can-total"
              label="Off / Holiday (optional)"
              value={cancelled}
              min={0}
              max={1000}
              accent="slate"
              onChange={setCancelled}
            />
          </div>
        ) : (
          <div className="space-y-2.5">
            <AppStepperField
              id="adj-att"
              label="Attended"
              value={attended}
              accent="emerald"
              onChange={setAttended}
            />
            <AppStepperField
              id="adj-mis"
              label="Missed"
              value={missed}
              accent="rose"
              onChange={setMissed}
            />
            <AppStepperField
              id="adj-can"
              label="Off / Holiday"
              value={cancelled}
              accent="slate"
              onChange={setCancelled}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="btn-3d btn-3d-lg w-full min-h-[52px] rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-base cursor-pointer disabled:opacity-60"
        >
          {saving ? 'Updating...' : 'Save accurate counts'}
        </button>
      </form>
    </BottomSheet>
  );
}

interface ClassSheetProps {
  open: boolean;
  initial: ClassSlot | null;
  defaultDay: number;
  defaultStartTime?: string;
  subjects: Subject[];
  onClose: () => void;
  onSave: (data: Omit<ClassSlot, 'ownerId' | 'id'> & { id?: string }) => Promise<void>;
  onNeedSubject: () => void;
}

export function ClassSheet({
  open,
  initial,
  defaultDay,
  defaultStartTime,
  subjects,
  onClose,
  onSave,
  onNeedSubject,
}: ClassSheetProps) {
  const [subjectId, setSubjectId] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState(defaultDay);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [room, setRoom] = useState('');
  const [sessionType, setSessionType] = useState<SessionType>('lecture');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const firstId = initial?.subjectId || subjects[0]?.id || '';
    const start = initial?.startTime || defaultStartTime || '09:00';
    setSubjectId(firstId);
    setDayOfWeek(initial?.dayOfWeek ?? defaultDay);
    setStartTime(start);
    setEndTime(initial?.endTime || addMinutesToTime(start, 60));
    setRoom(initial?.room || '');
    setSessionType(
      initial?.sessionType || subjects.find((s) => s.id === firstId)?.subjectType || 'lecture'
    );
  }, [open, initial, defaultDay, defaultStartTime, subjects]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = subjects.find((s) => s.id === subjectId);
    if (!chosen) return;
    setSaving(true);
    try {
      await onSave({
        id: initial?.id,
        subjectId: chosen.id,
        subjectName: chosen.name,
        room: room.trim(),
        colorKey: chosen.colorKey,
        dayOfWeek,
        startTime,
        endTime,
        sessionType,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet open={open} title={initial ? 'Edit class' : 'Add class'} onClose={onClose}>
      {subjects.length === 0 ? (
        <div className="text-center py-4 space-y-3">
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
            Create a subject first so we can link your class attendance.
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onNeedSubject();
            }}
            className="btn-3d btn-3d-lg w-full min-h-[50px] rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-sm cursor-pointer"
          >
            Create a subject
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Visual Subject Chip Picker */}
          <div className="space-y-1.5">
            <span className="block text-[11.5px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-0.5">
              Subject
            </span>
            <div className="flex flex-wrap gap-2">
              {subjects.map((sub) => {
                const theme = SUBJECT_COLORS[sub.colorKey];
                const active = subjectId === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSubjectId(sub.id);
                      if (!initial && sub.subjectType) {
                        setSessionType(sub.subjectType);
                      }
                    }}
                    className={`btn-3d min-h-[42px] px-3 rounded-xl font-display font-bold text-xs flex items-center gap-2 cursor-pointer transition-all ${
                      active
                        ? `${theme.bg} ${theme.lip} border-b-[3px] text-white`
                        : 'bg-[#F4F6FA] dark:bg-[#0E1624] border-2 border-[#E5E9F2] dark:border-[#243248] border-b-[3px] text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        active ? 'bg-white' : theme.dot
                      }`}
                    />
                    <span className="truncate max-w-[140px]">{sub.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Day Selector */}
          <div className="space-y-1.5">
            <span className="block text-[11.5px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-0.5">
              Day
            </span>
            <div className="grid grid-cols-7 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={dayOfWeek === d}
                  onClick={() => setDayOfWeek(d)}
                  className={`btn-3d min-h-[44px] rounded-xl font-display text-[11px] font-bold cursor-pointer ${
                    dayOfWeek === d
                      ? 'bg-[#0E9CE6] text-white border-b-[3px] border-[#0A7BB8]'
                      : 'bg-[#F4F6FA] dark:bg-[#0E1624] text-slate-600 dark:text-slate-300 border-2 border-[#E5E9F2] dark:border-[#243248] border-b-[3px]'
                  }`}
                >
                  {DAY_NAMES_SHORT[d]}
                </button>
              ))}
            </div>
          </div>

          {/* Time Pickers + Quick Duration Chips */}
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2.5">
              <AppPickerField
                id="cls-start"
                label="Starts"
                type="time"
                icon={Clock}
                required
                value={startTime}
                onChange={setStartTime}
                displayValue={formatTime12h(startTime).split(' ')[1]}
              />
              <AppPickerField
                id="cls-end"
                label="Ends"
                type="time"
                icon={Clock}
                required
                value={endTime}
                onChange={setEndTime}
                displayValue={formatTime12h(endTime).split(' ')[1]}
              />
            </div>

            <div className="flex items-center gap-1.5 tabular-nums">
              <span className="text-[10.5px] font-extrabold text-slate-400 uppercase pr-1">
                Length:
              </span>
              {[
                { label: '45m', mins: 45 },
                { label: '1h', mins: 60 },
                { label: '1.5h', mins: 90 },
                { label: '2h', mins: 120 },
              ].map((d) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => setEndTime(addMinutesToTime(startTime, d.mins))}
                  className="min-h-[30px] px-2.5 rounded-lg bg-[#EFF8FF] dark:bg-[#0E2B42] text-[#0A6DA3] dark:text-[#60C5FA] font-display font-bold text-[11px] hover:bg-sky-100 dark:hover:bg-sky-900/50 cursor-pointer"
                >
                  +{d.label}
                </button>
              ))}
            </div>
          </div>

          <AppTextField
            id="cls-room"
            label="Room / Lab"
            icon={MapPin}
            maxLength={40}
            value={room}
            onChange={setRoom}
            placeholder="Room 204 or Science Lab"
          />

          <AppChipSelect
            label="Session type"
            options={SESSION_OPTIONS}
            value={sessionType}
            onChange={setSessionType}
            columns={4}
          />

          <button
            type="submit"
            disabled={saving}
            className="btn-3d btn-3d-lg w-full min-h-[52px] rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-base cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : initial ? 'Save class' : 'Add to timetable'}
          </button>
        </form>
      )}
    </BottomSheet>
  );
}

interface TaskSheetProps {
  open: boolean;
  initial: TaskItem | null;
  subjects: Subject[];
  onClose: () => void;
  onSave: (data: Omit<TaskItem, 'ownerId' | 'id' | 'completed' | 'completedAt'> & { id?: string }) => Promise<void>;
}

export function TaskSheet({ open, initial, subjects, onClose, onSave }: TaskSheetProps) {
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [kind, setKind] = useState<TaskKind>('assignment');
  const [dueDate, setDueDate] = useState(getTodayKey());
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title || '');
    setSubjectId(initial?.subjectId || '');
    setKind(initial?.kind || 'assignment');
    setDueDate(initial?.dueDate || getTodayKey());
    setPriority(initial?.priority || 'medium');
    setNotes(initial?.notes || '');
  }, [open, initial]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const sub = subjects.find((s) => s.id === subjectId);
    const xpReward = kind === 'exam' ? 40 : kind === 'lab' ? 30 : priority === 'high' ? 25 : 15;
    setSaving(true);
    try {
      await onSave({
        id: initial?.id,
        title: title.trim(),
        subjectId: sub?.id || '',
        subjectName: sub?.name || '',
        kind,
        dueDate,
        priority,
        xpReward,
        notes: notes.trim(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const today = getTodayKey();

  return (
    <BottomSheet open={open} title={initial ? 'Edit task' : 'New task'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <AppTextField
          id="tsk-title"
          label="Task title"
          icon={NotePencil}
          required
          maxLength={100}
          value={title}
          onChange={setTitle}
          placeholder="Finish calculus problem set"
        />

        <AppChipSelect
          label="Category"
          options={TASK_KIND_OPTIONS}
          value={kind}
          onChange={setKind}
        />

        <div className="space-y-2">
          <AppPickerField
            id="tsk-due"
            label="Due date"
            type="date"
            icon={CalendarBlank}
            required
            value={dueDate}
            onChange={setDueDate}
          />
          <div className="flex items-center gap-1.5">
            {[
              { label: 'Today', dk: today },
              { label: 'Tomorrow', dk: addDays(today, 1) },
              { label: 'Next week', dk: addDays(today, 7) },
            ].map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => setDueDate(q.dk)}
                className={`min-h-[30px] px-2.5 rounded-lg font-display font-bold text-[11px] cursor-pointer ${
                  dueDate === q.dk
                    ? 'bg-[#0E9CE6] text-white'
                    : 'bg-[#EFF8FF] dark:bg-[#0E2B42] text-[#0A6DA3] dark:text-[#60C5FA]'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <AppChipSelect
          label="Priority"
          options={PRIORITY_OPTIONS}
          value={priority}
          onChange={setPriority}
          columns={3}
        />

        {subjects.length > 0 && (
          <div className="space-y-1.5">
            <span className="block text-[11.5px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-0.5">
              Subject (optional)
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={subjectId === ''}
                onClick={() => setSubjectId('')}
                className={`min-h-[36px] px-3 rounded-xl font-display font-bold text-xs cursor-pointer ${
                  subjectId === ''
                    ? 'bg-slate-800 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-[#F4F6FA] dark:bg-[#0E1624] text-slate-600 dark:text-slate-300 border border-[#E5E9F2] dark:border-[#243248]'
                }`}
              >
                General
              </button>
              {subjects.map((sub) => {
                const theme = SUBJECT_COLORS[sub.colorKey];
                const active = subjectId === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSubjectId(sub.id)}
                    className={`min-h-[36px] px-3 rounded-xl font-display font-bold text-xs flex items-center gap-1.5 cursor-pointer ${
                      active
                        ? `${theme.bg} text-white`
                        : 'bg-[#F4F6FA] dark:bg-[#0E1624] text-slate-600 dark:text-slate-300 border border-[#E5E9F2] dark:border-[#243248]'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${active ? 'bg-white' : theme.dot}`} />
                    <span className="truncate max-w-[120px]">{sub.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <AppTextArea
          id="tsk-notes"
          label="Notes"
          icon={NotePencil}
          rows={2}
          maxLength={400}
          value={notes}
          onChange={setNotes}
          placeholder="Chapters, links, or study checklist..."
        />

        <button
          type="submit"
          disabled={saving}
          className="btn-3d btn-3d-lg w-full min-h-[52px] rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-base cursor-pointer disabled:opacity-60"
        >
          {saving ? 'Saving...' : initial ? 'Save task' : 'Create task'}
        </button>
      </form>
    </BottomSheet>
  );
}

interface ProfileSheetProps {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (
    updates: Pick<UserProfile, 'displayName' | 'college' | 'program' | 'semesterLabel' | 'targetAttendance'>
  ) => Promise<void>;
}

const KNOWN_COURSES = new Set<string>(COURSE_OPTIONS.filter((c) => c !== 'Other'));

export function ProfileSheet({ open, profile, onClose, onSave }: ProfileSheetProps) {
  const resolveCourseSelection = (raw: string) =>
    KNOWN_COURSES.has(raw) ? raw : raw ? 'Other' : 'B.Tech / B.E.';

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [college, setCollege] = useState(profile.college || '');
  const [courseChoice, setCourseChoice] = useState(() => resolveCourseSelection(profile.program));
  const [customCourse, setCustomCourse] = useState(() =>
    KNOWN_COURSES.has(profile.program) ? '' : profile.program || ''
  );
  const [semesterLabel, setSemesterLabel] = useState(profile.semesterLabel || 'Semester 1');
  const [targetAttendance, setTargetAttendance] = useState(profile.targetAttendance);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDisplayName(profile.displayName);
    setCollege(profile.college || '');
    const choice = resolveCourseSelection(profile.program);
    setCourseChoice(choice);
    setCustomCourse(choice === 'Other' ? profile.program || '' : '');
    setSemesterLabel(profile.semesterLabel || 'Semester 1');
    setTargetAttendance(profile.targetAttendance);
  }, [open, profile]);

  const semesterOptions = SEMESTER_OPTIONS.includes(
    semesterLabel as (typeof SEMESTER_OPTIONS)[number]
  )
    ? SEMESTER_OPTIONS
    : ([semesterLabel, ...SEMESTER_OPTIONS] as const);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    const finalCourse =
      courseChoice === 'Other' ? customCourse.trim() || 'Other' : courseChoice;
    setSaving(true);
    try {
      await onSave({
        displayName: displayName.trim(),
        college: college.trim(),
        program: finalCourse,
        semesterLabel: semesterLabel.trim() || 'Semester 1',
        targetAttendance,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet open={open} title="Edit student record" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <AppTextField
          id="prof-name"
          label="Full name"
          icon={User}
          required
          maxLength={60}
          value={displayName}
          onChange={setDisplayName}
          placeholder="Your name"
        />

        <AppTextField
          id="prof-college"
          label="College / Institute"
          icon={Buildings}
          maxLength={100}
          value={college}
          onChange={setCollege}
          placeholder="e.g. National Institute of Technology"
        />

        <div className="grid grid-cols-1 gap-3.5">
          <AppSelectField
            id="prof-course"
            label="Course"
            icon={GraduationCap}
            value={courseChoice}
            onChange={setCourseChoice}
            options={COURSE_OPTIONS}
            placeholder="Select your course"
          />

          {courseChoice === 'Other' && (
            <AppTextField
              id="prof-course-custom"
              label="Enter course name"
              icon={GraduationCap}
              maxLength={80}
              value={customCourse}
              onChange={setCustomCourse}
              placeholder="e.g. Integrated M.Sc Data Science"
            />
          )}

          <AppSelectField
            id="prof-sem"
            label="Current semester"
            icon={CalendarBlank}
            value={semesterLabel}
            onChange={setSemesterLabel}
            options={semesterOptions}
            placeholder="Select current semester"
          />
        </div>

        <div className="space-y-2 pt-1">
          <span className="block text-[11.5px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-0.5">
            Default attendance goal
          </span>
          <GoalPicker
            id="prof-goal"
            value={targetAttendance}
            onChange={setTargetAttendance}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn-3d btn-3d-lg w-full min-h-[52px] rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-base cursor-pointer disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save record'}
        </button>
      </form>
    </BottomSheet>
  );
}

interface BulkDaySheetProps {
  open: boolean;
  dateKey: string;
  classCount: number;
  onClose: () => void;
  onApply: (mode: 'cancelled' | 'present' | 'clear') => Promise<void>;
}

export function BulkDaySheet({ open, dateKey, classCount, onClose, onApply }: BulkDaySheetProps) {
  const [busyMode, setBusyMode] = useState<'cancelled' | 'present' | 'clear' | null>(null);

  const handleAction = async (mode: 'cancelled' | 'present' | 'clear') => {
    setBusyMode(mode);
    try {
      await onApply(mode);
      onClose();
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <BottomSheet open={open} title={`Day actions · ${formatReadableDate(dateKey)}`} onClose={onClose}>
      <div className="space-y-3">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Update all <strong className="text-slate-800 dark:text-white">{classCount}</strong>{' '}
          scheduled {classCount === 1 ? 'class' : 'classes'} on this day in one tap.
        </p>

        <button
          type="button"
          disabled={busyMode !== null || classCount === 0}
          onClick={() => handleAction('cancelled')}
          className="btn-3d w-full min-h-[56px] px-4 rounded-2xl bg-slate-700 border-b-[4px] border-slate-900 text-white font-display font-bold text-sm flex items-center gap-3 text-left cursor-pointer disabled:opacity-50"
        >
          <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <CalendarX weight="duotone" className="w-5 h-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block leading-tight">
              {busyMode === 'cancelled' ? 'Updating...' : 'Mark day as Holiday (Off)'}
            </span>
            <span className="block text-[11px] font-semibold text-slate-300">
              Won&apos;t hurt your attendance percentage
            </span>
          </span>
        </button>

        <button
          type="button"
          disabled={busyMode !== null || classCount === 0}
          onClick={() => handleAction('present')}
          className="btn-3d w-full min-h-[56px] px-4 rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-sm flex items-center gap-3 text-left cursor-pointer disabled:opacity-50"
        >
          <span className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <CheckCircle weight="fill" className="w-5 h-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block leading-tight">
              {busyMode === 'present' ? 'Updating...' : 'Mark all Present'}
            </span>
            <span className="block text-[11px] font-semibold text-emerald-100">
              Check in every class for this date
            </span>
          </span>
        </button>

        <button
          type="button"
          disabled={busyMode !== null || classCount === 0}
          onClick={() => handleAction('clear')}
          className="btn-3d w-full min-h-[52px] px-4 rounded-2xl bg-[#F4F6FA] dark:bg-[#0E1624] border-2 border-[#E5E9F2] dark:border-[#243248] border-b-[3px] text-slate-700 dark:text-slate-200 font-display font-bold text-sm flex items-center gap-3 text-left cursor-pointer disabled:opacity-50"
        >
          <span className="w-9 h-9 rounded-xl bg-slate-200/70 dark:bg-slate-800 flex items-center justify-center shrink-0">
            <ArrowCounterClockwise weight="bold" className="w-4 h-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block leading-tight">
              {busyMode === 'clear' ? 'Clearing...' : 'Clear marks for day'}
            </span>
            <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Reset all classes on this day to unmarked
            </span>
          </span>
        </button>
      </div>
    </BottomSheet>
  );
}
