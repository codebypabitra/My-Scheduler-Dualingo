import { useEffect, useState } from 'react';
import {
  CheckCircle,
  Clock,
  MapPin,
  NotePencil,
  PersonSimpleRun,
  Prohibit,
  Trash,
  XCircle,
} from '@phosphor-icons/react';
import {
  type AttendanceLog,
  type AttendanceStatus,
  calculateAttendanceStats,
  type ClassSlot,
  formatReadableDate,
  formatTime12h,
  getSubjectInitials,
  isBunkLog,
  type Subject,
  SUBJECT_COLORS,
} from '../types';
import { AppTextArea } from './FormControls';
import { BottomSheet } from './UiPrimitives';

interface AttendanceMarkSheetProps {
  open: boolean;
  slot: ClassSlot | null;
  subject: Subject | null;
  dateKey: string;
  existingLog?: AttendanceLog;
  onClose: () => void;
  onSave: (
    slot: ClassSlot,
    subject: Subject,
    status: AttendanceStatus | null,
    note: string
  ) => Promise<void>;
}

type ActionChoice = 'present' | 'absent' | 'bunk' | 'cancelled';

export function AttendanceMarkSheet({
  open,
  slot,
  subject,
  dateKey,
  existingLog,
  onClose,
  onSave,
}: AttendanceMarkSheetProps) {
  const [selected, setSelected] = useState<ActionChoice | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !slot) return;
    if (!existingLog) {
      setSelected(null);
      setNote('');
      return;
    }
    if (isBunkLog(existingLog)) {
      setSelected('bunk');
    } else {
      setSelected(existingLog.status);
    }
    setNote(existingLog.note || '');
  }, [open, slot, existingLog]);

  if (!slot || !subject) return null;

  const theme = SUBJECT_COLORS[slot.colorKey];
  const stats = calculateAttendanceStats(subject.attended, subject.missed, subject.targetPercent);

  const handleChoose = (choice: ActionChoice) => {
    setSelected(choice);
    if (choice === 'bunk' && !note.trim()) {
      setNote('Bunked class');
    } else if (choice !== 'bunk' && note.trim().toLowerCase() === 'bunked class') {
      setNote('');
    }
  };

  const handleSubmit = async (statusOverride?: AttendanceStatus | null) => {
    setSaving(true);
    try {
      if (statusOverride === null) {
        await onSave(slot, subject, null, '');
      } else {
        const finalStatus: AttendanceStatus =
          selected === 'bunk' ? 'absent' : (selected ?? existingLog?.status ?? 'present');
        const finalNote =
          selected === 'bunk' && !note.trim() ? 'Bunked class' : note.trim();
        await onSave(slot, subject, finalStatus, finalNote);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const actions: {
    key: ActionChoice;
    label: string;
    icon: typeof CheckCircle;
    activeCls: string;
    idleCls: string;
  }[] = [
    {
      key: 'present',
      label: 'Mark Present',
      icon: CheckCircle,
      activeCls: 'bg-[#18A83B] border-[#138A30] text-white scale-[1.03]',
      idleCls:
        'bg-[#ECFDF0] dark:bg-[#10301C] border-[#B6EBC3] dark:border-[#1E5631] text-[#127D2C] dark:text-[#5BE07E]',
    },
    {
      key: 'absent',
      label: 'Mark Absent',
      icon: XCircle,
      activeCls: 'bg-[#EF4444] border-[#C81E1E] text-white scale-[1.03]',
      idleCls:
        'bg-[#FFF1F2] dark:bg-[#3B1520] border-[#FECDD3] dark:border-[#692235] text-[#BE123C] dark:text-[#FDA4AF]',
    },
    {
      key: 'bunk',
      label: 'Bunk (marks Absent)',
      icon: PersonSimpleRun,
      activeCls: 'bg-[#F59E0B] border-[#C97A05] text-white scale-[1.03]',
      idleCls:
        'bg-[#FFFBEB] dark:bg-[#38270B] border-[#FDE68A] dark:border-[#5D4110] text-[#B45309] dark:text-[#FCD34D]',
    },
    {
      key: 'cancelled',
      label: 'Mark Off / Cancelled',
      icon: Prohibit,
      activeCls: 'bg-slate-600 border-slate-800 text-white scale-[1.03]',
      idleCls:
        'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300',
    },
  ];

  const statusText =
    selected === 'present'
      ? 'Present'
      : selected === 'absent'
        ? 'Absent'
        : selected === 'bunk'
          ? 'Bunked (counted as absent)'
          : selected === 'cancelled'
            ? 'Off / Cancelled'
            : 'Choose an action';

  return (
    <BottomSheet open={open} title={`${formatReadableDate(dateKey)} · Period`} onClose={onClose}>
      <div className="space-y-4">
        {/* Period Header Summary */}
        <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F7F9FB] dark:bg-[#0E1624] border border-[#E5E9F0] dark:border-[#243248]">
          <div
            className={`w-12 h-12 rounded-2xl ${theme.bg} ${theme.lip} border-b-[3px] text-white font-display font-bold text-sm flex items-center justify-center shrink-0`}
          >
            {getSubjectInitials(slot.subjectName)}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-tight truncate">
              {slot.subjectName}
            </h3>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5 flex-wrap tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Clock weight="duotone" className="w-3.5 h-3.5" />
                {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin weight="duotone" className="w-3.5 h-3.5" />
                {slot.room || 'Room TBD'}
              </span>
            </p>
          </div>
          <div className="text-right shrink-0 tabular-nums">
            <p
              className={`font-display text-lg font-bold leading-none ${
                stats.status === 'danger'
                  ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                  : stats.status === 'close'
                    ? 'text-[#D97706] dark:text-[#FCD34D]'
                    : 'text-[#127D2C] dark:text-[#5BE07E]'
              }`}
            >
              {stats.total === 0 ? '—' : `${stats.percent}%`}
            </p>
            <p className="text-[10px] font-bold text-slate-400 mt-0.5">Goal {subject.targetPercent}%</p>
          </div>
        </div>

        {/* Icon-Only Tactile 3D Attendance Action Buttons */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
              Mark attendance
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {statusText}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {actions.map((action) => {
              const Icon = action.icon;
              const active = selected === action.key;
              return (
                <button
                  key={action.key}
                  type="button"
                  title={action.label}
                  aria-label={action.label}
                  aria-pressed={active}
                  onClick={() => handleChoose(action.key)}
                  className={`btn-3d h-16 rounded-2xl border-2 border-b-[4px] flex items-center justify-center cursor-pointer transition-all ${
                    active ? action.activeCls : action.idleCls
                  }`}
                >
                  <Icon
                    weight={active ? 'fill' : 'duotone'}
                    className="w-8 h-8"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <AppTextArea
          id="period-note"
          label="Class note / remark"
          icon={NotePencil}
          rows={2}
          maxLength={240}
          value={note}
          onChange={setNote}
          placeholder="Topic covered, quiz alert, or bunk reason..."
        />

        {/* Save & Clear Footer */}
        <div className="flex items-center gap-2.5 pt-1">
          {existingLog && (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit(null)}
              aria-label="Clear attendance mark"
              title="Clear attendance mark"
              className="btn-3d w-14 h-12 rounded-2xl bg-[#FFF1F2] dark:bg-[#3B1520] border-2 border-[#FECDD3] dark:border-[#692235] border-b-[4px] text-[#BE123C] dark:text-[#FDA4AF] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Trash weight="duotone" className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            disabled={saving || !selected}
            onClick={() => handleSubmit()}
            className="btn-3d btn-3d-lg flex-1 min-h-[48px] rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-base cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : existingLog ? 'Update mark' : 'Save mark'}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
