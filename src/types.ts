export type ColorKey = 'emerald' | 'sky' | 'amber' | 'violet' | 'rose' | 'teal';
export type SessionType = 'lecture' | 'lab' | 'tutorial' | 'seminar';
export type AttendanceStatus = 'present' | 'absent' | 'cancelled';
export type TaskKind = 'assignment' | 'exam' | 'lab' | 'reading' | 'task';
export type TaskPriority = 'low' | 'medium' | 'high';
export type AppTab = 'today' | 'schedule' | 'attend' | 'analysis' | 'tasks' | 'profile' | 'settings' | 'records';

export interface AppPreferences {
  theme: 'light' | 'dark';
  smartReminders: boolean;
  reminderTime: string; // HH:MM
  reminderLeadMinutes: 10 | 15 | 30;
  lowAttendanceAlerts: boolean;
  streakReminders: boolean;
  celebrationEffects: boolean;
  weekStartsOn: 1 | 0; // 1 = Monday, 0 = Sunday
}

export const DEFAULT_PREFERENCES: AppPreferences = {
  theme: 'light',
  smartReminders: true,
  reminderTime: '08:00',
  reminderLeadMinutes: 15,
  lowAttendanceAlerts: true,
  streakReminders: true,
  celebrationEffects: true,
  weekStartsOn: 1,
};

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  college?: string;
  studentId?: string;
  program: string;
  semesterLabel: string;
  targetAttendance: number;
  xp: number;
  streakCount: number;
  lastActiveDate: string;
  seededSample: boolean;
}

export const COURSE_OPTIONS = [
  'B.Tech / B.E.',
  'B.Sc',
  'BCA',
  'B.Com',
  'BBA',
  'B.A',
  'M.Tech / M.E.',
  'M.Sc',
  'MCA',
  'MBA',
  'Diploma',
  'High School',
  'Other',
] as const;

export const SEMESTER_OPTIONS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
  'Year 1',
  'Year 2',
  'Year 3',
  'Year 4',
] as const;

export interface Subject {
  id: string;
  ownerId: string;
  name: string;
  instructor: string;
  room: string;
  colorKey: ColorKey;
  attended: number;
  missed: number;
  cancelled: number;
  targetPercent: number;
  subjectType?: SessionType;
  credits?: number;
}

export interface ClassSlot {
  id: string;
  ownerId: string;
  subjectId: string;
  subjectName: string;
  room: string;
  colorKey: ColorKey;
  dayOfWeek: number; // 0 = Sun, 1 = Mon, ... 6 = Sat
  startTime: string; // HH:MM
  endTime: string;   // HH:MM
  sessionType: SessionType;
}

export interface AttendanceLog {
  id: string;
  ownerId: string;
  subjectId: string;
  classId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  note?: string;
}

export interface TaskItem {
  id: string;
  ownerId: string;
  title: string;
  subjectId: string;
  subjectName: string;
  kind: TaskKind;
  dueDate: string; // YYYY-MM-DD
  priority: TaskPriority;
  completed: boolean;
  completedAt: string;
  xpReward: number;
  notes: string;
}

export interface ColorTheme {
  label: string;
  bg: string;
  softBg: string;
  text: string;
  border: string;
  lip: string;
  ring: string;
  dot: string;
}

export const SUBJECT_COLORS: Record<ColorKey, ColorTheme> = {
  emerald: {
    label: 'Emerald',
    bg: 'bg-[#18A83B]',
    softBg: 'bg-[#ECFDF0] dark:bg-[#10301C]',
    text: 'text-[#127D2C] dark:text-[#5BE07E]',
    border: 'border-[#B6EBC3] dark:border-[#1E5631]',
    lip: 'border-b-[#138A30]',
    ring: '#18A83B',
    dot: 'bg-[#18A83B]',
  },
  sky: {
    label: 'Sky',
    bg: 'bg-[#0E9CE6]',
    softBg: 'bg-[#EFF8FF] dark:bg-[#0E2B42]',
    text: 'text-[#0A6DA3] dark:text-[#60C5FA]',
    border: 'border-[#B8E1FA] dark:border-[#1B4B72]',
    lip: 'border-b-[#0A7BB8]',
    ring: '#0E9CE6',
    dot: 'bg-[#0E9CE6]',
  },
  amber: {
    label: 'Amber',
    bg: 'bg-[#F59E0B]',
    softBg: 'bg-[#FFFBEB] dark:bg-[#38270B]',
    text: 'text-[#B45309] dark:text-[#FBBF24]',
    border: 'border-[#FDE68A] dark:border-[#5D4110]',
    lip: 'border-b-[#C97A05]',
    ring: '#F59E0B',
    dot: 'bg-[#F59E0B]',
  },
  violet: {
    label: 'Violet',
    bg: 'bg-[#8B5CF6]',
    softBg: 'bg-[#F5F3FF] dark:bg-[#271B44]',
    text: 'text-[#6D28D9] dark:text-[#C4B5FD]',
    border: 'border-[#DDD6FE] dark:border-[#432E75]',
    lip: 'border-b-[#6D28D9]',
    ring: '#8B5CF6',
    dot: 'bg-[#8B5CF6]',
  },
  rose: {
    label: 'Coral',
    bg: 'bg-[#F43F5E]',
    softBg: 'bg-[#FFF1F2] dark:bg-[#3B1520]',
    text: 'text-[#BE123C] dark:text-[#FDA4AF]',
    border: 'border-[#FECDD3] dark:border-[#692235]',
    lip: 'border-b-[#C81E3E]',
    ring: '#F43F5E',
    dot: 'bg-[#F43F5E]',
  },
  teal: {
    label: 'Teal',
    bg: 'bg-[#14B8A6]',
    softBg: 'bg-[#F0FDFA] dark:bg-[#0D302D]',
    text: 'text-[#0F766E] dark:text-[#5EEAD4]',
    border: 'border-[#99F6E4] dark:border-[#16544F]',
    lip: 'border-b-[#0D9488]',
    ring: '#14B8A6',
    dot: 'bg-[#14B8A6]',
  },
};

export const DAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAY_NAMES_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const ASSETS = {
  mascotStudy: '/src/assets/images/mascot_fox_study_1797764379986.jpg',
  mascotCelebrate: '/src/assets/images/mascot_fox_celebrate_1797764378758.jpg',
  streakFlame: '/src/assets/images/badge_streak_flame_1797764379104.jpg',
  heroBanner: '/src/assets/images/hero_study_banner_1797764380376.jpg',
  emptyFox: '/src/assets/images/empty_chill_fox_1797764380695.jpg',
} as const;

export function getSubjectInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'SB';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function getSubjectShortLabel(name: string, maxLen = 9): string {
  const trimmed = name.trim();
  if (trimmed.length <= maxLen) return trimmed;
  const firstWord = trimmed.split(/\s+/)[0] || trimmed;
  if (firstWord.length <= maxLen) return firstWord;
  return firstWord.slice(0, maxLen);
}

export function getOrderedDays(weekStartsOn: 1 | 0): number[] {
  return weekStartsOn === 0 ? [0, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 0];
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(dateKey: string, delta: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
}

export function formatReadableDate(dateKey: string): string {
  const today = getTodayKey();
  if (dateKey === today) return 'Today';
  if (dateKey === addDays(today, 1)) return 'Tomorrow';
  if (dateKey === addDays(today, -1)) return 'Yesterday';
  const d = parseDateKey(dateKey);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr || '00'} ${period}`;
}

export interface AttendanceStats {
  total: number;
  percent: number;
  status: 'safe' | 'close' | 'danger' | 'empty';
  canSkip: number;
  mustAttend: number;
  summary: string;
}

export function calculateAttendanceStats(
  attended: number,
  missed: number,
  targetPercent: number
): AttendanceStats {
  const total = attended + missed;
  const target = Math.min(100, Math.max(50, targetPercent)) / 100;

  if (total === 0) {
    return {
      total: 0,
      percent: 100,
      status: 'empty',
      canSkip: 0,
      mustAttend: 0,
      summary: 'No classes logged yet',
    };
  }

  const percent = Math.round((attended / total) * 100);
  const ratio = attended / total;

  if (ratio >= target) {
    const rawSkip = Math.floor(attended / target - total);
    const canSkip = Math.max(0, rawSkip);
    const isClose = ratio - target < 0.05 || canSkip === 0;
    return {
      total,
      percent,
      status: isClose ? 'close' : 'safe',
      canSkip,
      mustAttend: 0,
      summary:
        canSkip > 0
          ? `Safe to skip ${canSkip} ${canSkip === 1 ? 'class' : 'classes'}`
          : 'On target — attend next class',
    };
  }

  const denom = 1 - target;
  const mustAttend =
    denom <= 0 ? 999 : Math.max(1, Math.ceil((target * total - attended) / denom));

  return {
    total,
    percent,
    status: 'danger',
    canSkip: 0,
    mustAttend,
    summary:
      mustAttend >= 999
        ? 'Need 100% attendance moving forward'
        : `Attend next ${mustAttend} ${mustAttend === 1 ? 'class' : 'classes'} for ${targetPercent}%`,
  };
}

export function isBunkLog(log?: AttendanceLog | null): boolean {
  if (!log || log.status !== 'absent') return false;
  return /\bbunk/i.test(log.note || '');
}

