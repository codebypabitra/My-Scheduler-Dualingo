import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, query, where } from 'firebase/firestore';
import {
  CalendarBlank,
  ChartBar,
  CheckCircle,
  ClipboardText,
  House,
} from '@phosphor-icons/react';
import { AnalysisView } from './components/AnalysisView';
import { AttendanceMarkSheet } from './components/AttendanceMarkSheet';
import { AttendView } from './components/AttendView';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  AdjustAttendanceSheet,
  BulkDaySheet,
  ClassSheet,
  ProfileSheet,
  SubjectSheet,
  TaskSheet,
} from './components/Modals';
import { ProfileView } from './components/ProfileView';
import { IOSInstallSheet, OfflineBanner } from './components/PWAWidgets';
import { ScheduleView } from './components/ScheduleView';
import { SettingsView } from './components/SettingsView';
import { StudentRecordsView } from './components/StudentRecordsView';
import { SubjectCalendarSheet } from './components/SubjectCalendarSheet';
import { TasksView } from './components/TasksView';
import { TodayView } from './components/TodayView';
import { CelebrationOverlay, SafeImage } from './components/UiPrimitives';
import { type OnboardingDraft, WelcomeView } from './components/WelcomeView';
import { buildStarterPack } from './data/starterData';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWA';
import { useSmartReminders } from './hooks/useSmartReminders';
import {
  adjustSubjectCountersDoc,
  computeNextStreak,
  deleteClassSlotDoc,
  deleteSubjectCascadeDoc,
  deleteTaskDoc,
  ensureUserProfile,
  markAttendanceAtomic,
  markDayBulkAtomic,
  saveClassSlotDoc,
  saveSubjectDoc,
  saveTaskDoc,
  saveUserProfile,
  seedStarterPackFirestore,
  toggleTaskCompleteAtomic,
} from './lib/dataService';
import {
  auth,
  db,
  generateSafeId,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './lib/firebase';
import {
  type AppPreferences,
  type AppTab,
  ASSETS,
  type AttendanceLog,
  type AttendanceStatus,
  type ClassSlot,
  DEFAULT_PREFERENCES,
  getTodayKey,
  parseDateKey,
  type Subject,
  type TaskItem,
  type UserProfile,
} from './types';

const GUEST_STORAGE_KEY = 'myscheduler_guest_v2';
const PREFS_STORAGE_KEY = 'myscheduler_prefs_v1';

interface GuestState {
  profile: UserProfile;
  subjects: Subject[];
  classes: ClassSlot[];
  attendanceLogs: AttendanceLog[];
  tasks: TaskItem[];
}

function createInitialGuestState(draft?: OnboardingDraft): GuestState {
  return {
    profile: {
      uid: 'guest',
      displayName: draft?.displayName || 'Alex',
      studentId: draft?.studentId || '',
      program: draft?.program || 'Computer Science',
      semesterLabel: draft?.semesterLabel || 'Semester 4',
      targetAttendance: draft?.targetAttendance ?? 75,
      xp: 0,
      streakCount: 1,
      lastActiveDate: getTodayKey(),
      seededSample: false,
    },
    subjects: [],
    classes: [],
    attendanceLogs: [],
    tasks: [],
  };
}

function loadGuestState(): GuestState {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createInitialGuestState();
    const parsed = JSON.parse(raw) as GuestState;
    if (!parsed?.profile || !Array.isArray(parsed.subjects)) {
      return createInitialGuestState();
    }
    return parsed;
  } catch {
    return createInitialGuestState();
  }
}

function loadPreferences(): AppPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    return { ...DEFAULT_PREFERENCES, ...(JSON.parse(raw) as Partial<AppPreferences>) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function MySchedulerApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [prefs, setPrefs] = useState<AppPreferences>(() => loadPreferences());
  const [tab, setTab] = useState<AppTab>('today');
  const [lastMainTab, setLastMainTab] = useState<AppTab>('today');
  const [selectedDate, setSelectedDate] = useState(getTodayKey());
  const [selectedDay, setSelectedDay] = useState(new Date().getDay());

  // Cloud state
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<ClassSlot[]>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);

  // Guest local state
  const [guestState, setGuestState] = useState<GuestState>(() => loadGuestState());

  // Bottom sheet state
  const [subjectSheetOpen, setSubjectSheetOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [adjustSubject, setAdjustSubject] = useState<Subject | null>(null);
  const [classSheetOpen, setClassSheetOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassSlot | null>(null);
  const [draftClassStart, setDraftClassStart] = useState<string | undefined>(undefined);
  const [taskSheetOpen, setTaskSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [profileSheetOpen, setProfileSheetOpen] = useState(false);
  const [bulkDayOpen, setBulkDayOpen] = useState(false);
  const [periodSheetTarget, setPeriodSheetTarget] = useState<{
    slot: ClassSlot;
    subject: Subject;
  } | null>(null);
  const [calendarSubject, setCalendarSubject] = useState<Subject | null>(null);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [xpToast, setXpToast] = useState<{ id: number; label: string } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const isOnline = useOnlineStatus();
  const pwa = usePWAInstall();

  // Apply Dark / Light mode class to <html> and persist preferences
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', prefs.theme === 'dark' ? '#0F1724' : '#FFFFFF');
    }
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
  }, [prefs]);

  const navigateTo = useCallback((next: AppTab) => {
    if (
      next === 'today' ||
      next === 'schedule' ||
      next === 'attend' ||
      next === 'analysis' ||
      next === 'tasks'
    ) {
      setLastMainTab(next);
    }
    setTab(next);
  }, []);

  const showToast = useCallback((label: string) => {
    const id = Date.now();
    setXpToast({ id, label });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setXpToast(null), 1350);
  }, []);

  const triggerXp = useCallback(
    (label: string) => {
      if (!prefs.celebrationEffects) return;
      showToast(label);
    },
    [prefs.celebrationEffects, showToast]
  );

  // Persist guest state
  useEffect(() => {
    if (!isGuest) return;
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(guestState));
    } catch {
      // ignore storage quota errors
    }
  }, [isGuest, guestState]);

  // Startup connection check & Auth listener
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        setIsGuest(false);
        try {
          const ensured = await ensureUserProfile(
            fbUser.uid,
            fbUser.displayName || 'Student',
            fbUser.email || ''
          );
          setProfile(ensured);
        } catch (err) {
          console.error(err);
          setAuthError('Could not load your profile. Please refresh.');
        }
      } else {
        setProfile(null);
        setSubjects([]);
        setClasses([]);
        setAttendanceLogs([]);
        setTasks([]);
      }
      setAuthReady(true);
    });
    return () => {
      unsub();
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  // Live Firestore subscriptions
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          setProfile({ ...(snap.data() as UserProfile), uid });
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, `users/${uid}`)
    );

    const subQ = query(
      collection(db, 'users', uid, 'subjects'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const unsubSubjects = onSnapshot(
      subQ,
      (snap) => {
        setSubjects(
          snap.docs.map((d) => ({ ...(d.data() as Omit<Subject, 'id'>), id: d.id }))
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, `users/${uid}/subjects`)
    );

    const clsQ = query(
      collection(db, 'users', uid, 'classes'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const unsubClasses = onSnapshot(
      clsQ,
      (snap) => {
        setClasses(
          snap.docs.map((d) => ({ ...(d.data() as Omit<ClassSlot, 'id'>), id: d.id }))
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, `users/${uid}/classes`)
    );

    const logQ = query(
      collection(db, 'users', uid, 'attendanceLogs'),
      where('ownerId', '==', uid),
      limit(200)
    );
    const unsubLogs = onSnapshot(
      logQ,
      (snap) => {
        setAttendanceLogs(
          snap.docs.map((d) => ({ ...(d.data() as Omit<AttendanceLog, 'id'>), id: d.id }))
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, `users/${uid}/attendanceLogs`)
    );

    const tskQ = query(
      collection(db, 'users', uid, 'tasks'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const unsubTasks = onSnapshot(
      tskQ,
      (snap) => {
        setTasks(
          snap.docs.map((d) => ({ ...(d.data() as Omit<TaskItem, 'id'>), id: d.id }))
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, `users/${uid}/tasks`)
    );

    return () => {
      unsubProfile();
      unsubSubjects();
      unsubClasses();
      unsubLogs();
      unsubTasks();
    };
  }, [authReady, uid]);

  const activeProfile = isGuest ? guestState.profile : profile;
  const activeSubjects = isGuest ? guestState.subjects : subjects;
  const activeClasses = isGuest ? guestState.classes : classes;
  const activeLogs = isGuest ? guestState.attendanceLogs : attendanceLogs;
  const activeTasks = isGuest ? guestState.tasks : tasks;

  const reminders = useSmartReminders({
    enabled: Boolean(activeProfile),
    prefs,
    subjects: activeSubjects,
    classes: activeClasses,
    attendanceLogs: activeLogs,
  });

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Sign-in was cancelled or blocked. You can retry or try locally.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGuestStart = (draft: OnboardingDraft) => {
    setGuestState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        displayName: draft.displayName,
        studentId: draft.studentId,
        program: draft.program,
        semesterLabel: draft.semesterLabel,
        targetAttendance: draft.targetAttendance,
      },
    }));
    setIsGuest(true);
  };

  const handleSignOut = async () => {
    if (isGuest) {
      setIsGuest(false);
      navigateTo('today');
      return;
    }
    await signOutUser();
    navigateTo('today');
  };

  const handleExportData = () => {
    if (!activeProfile) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: activeProfile,
      subjects: activeSubjects,
      classes: activeClasses,
      attendanceLogs: activeLogs,
      tasks: activeTasks,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `myscheduler-backup-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    triggerXp('Backup exported');
  };

  const handleResetGuestData = () => {
    const fresh = createInitialGuestState();
    setGuestState(fresh);
    try {
      localStorage.removeItem(GUEST_STORAGE_KEY);
    } catch {
      // ignore
    }
    triggerXp('Local data cleared');
  };

  // --- Mutations ---
  const handleLoadStarter = async () => {
    if (!activeProfile) return;
    setSeeding(true);
    try {
      if (isGuest) {
        const pack = buildStarterPack();
        setGuestState((prev) => ({
          ...prev,
          profile: { ...prev.profile, seededSample: true },
          subjects: pack.subjects.map((s) => ({ ...s, ownerId: 'guest' })),
          classes: pack.classes.map((c) => ({ ...c, ownerId: 'guest' })),
          tasks: pack.tasks.map((t) => ({ ...t, ownerId: 'guest' })),
        }));
      } else if (uid) {
        await seedStarterPackFirestore(uid, activeProfile);
      }
      triggerXp('Semester ready!');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveSubject = async (data: Omit<Subject, 'ownerId' | 'id'> & { id?: string }) => {
    if (isGuest) {
      const id = data.id || generateSafeId('sub');
      setGuestState((prev) => {
        const exists = prev.subjects.some((s) => s.id === id);
        const nextSubject: Subject = { ...data, id, ownerId: 'guest' };
        return {
          ...prev,
          subjects: exists
            ? prev.subjects.map((s) => (s.id === id ? nextSubject : s))
            : [...prev.subjects, nextSubject],
        };
      });
      return;
    }
    if (uid) await saveSubjectDoc(uid, data);
  };

  const handleAdjustCounts = async (
    subjectId: string,
    attended: number,
    missed: number,
    cancelled: number
  ) => {
    if (isGuest) {
      setGuestState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) =>
          s.id === subjectId ? { ...s, attended, missed, cancelled } : s
        ),
      }));
      return;
    }
    if (uid) await adjustSubjectCountersDoc(uid, subjectId, attended, missed, cancelled);
  };

  const handleDeleteSubject = async (subjectId: string) => {
    if (isGuest) {
      setGuestState((prev) => ({
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== subjectId),
        classes: prev.classes.filter((c) => c.subjectId !== subjectId),
        attendanceLogs: prev.attendanceLogs.filter((l) => l.subjectId !== subjectId),
      }));
      return;
    }
    if (uid) await deleteSubjectCascadeDoc(uid, subjectId);
  };

  const handleSaveClass = async (data: Omit<ClassSlot, 'ownerId' | 'id'> & { id?: string }) => {
    if (isGuest) {
      const id = data.id || generateSafeId('cls');
      setGuestState((prev) => {
        const exists = prev.classes.some((c) => c.id === id);
        const nextSlot: ClassSlot = { ...data, id, ownerId: 'guest' };
        return {
          ...prev,
          classes: exists
            ? prev.classes.map((c) => (c.id === id ? nextSlot : c))
            : [...prev.classes, nextSlot],
        };
      });
      return;
    }
    if (uid) await saveClassSlotDoc(uid, data);
  };

  const handleDeleteClass = async (classId: string) => {
    if (isGuest) {
      setGuestState((prev) => ({
        ...prev,
        classes: prev.classes.filter((c) => c.id !== classId),
      }));
      return;
    }
    if (uid) await deleteClassSlotDoc(uid, classId);
  };

  const handleMarkAttendance = async (
    slot: ClassSlot,
    subject: Subject,
    newStatus: AttendanceStatus | null,
    note?: string
  ) => {
    if (!activeProfile) return;
    const existingLog = activeLogs.find(
      (l) => l.date === selectedDate && l.classId === slot.id
    );
    const cleanNote = (note ?? existingLog?.note ?? '').trim().slice(0, 240);

    if (isGuest) {
      const logId = `${selectedDate}_${slot.id}`;
      const prevStatus = existingLog?.status ?? null;
      let attended = subject.attended;
      let missed = subject.missed;
      let cancelled = subject.cancelled;
      if (prevStatus === 'present') attended = Math.max(0, attended - 1);
      if (prevStatus === 'absent') missed = Math.max(0, missed - 1);
      if (prevStatus === 'cancelled') cancelled = Math.max(0, cancelled - 1);
      if (newStatus === 'present') attended += 1;
      if (newStatus === 'absent') missed += 1;
      if (newStatus === 'cancelled') cancelled += 1;

      const xpDelta =
        newStatus === 'present' && prevStatus !== 'present'
          ? 15
          : newStatus !== null && prevStatus === null
            ? 5
            : 0;

      setGuestState((prev) => {
        const nextLogs = prev.attendanceLogs.filter((l) => l.id !== logId);
        if (newStatus) {
          nextLogs.push({
            id: logId,
            ownerId: 'guest',
            subjectId: subject.id,
            classId: slot.id,
            date: selectedDate,
            status: newStatus,
            note: cleanNote,
          });
        }
        const streak = xpDelta > 0 ? computeNextStreak(prev.profile) : null;
        return {
          ...prev,
          attendanceLogs: nextLogs,
          subjects: prev.subjects.map((s) =>
            s.id === subject.id ? { ...s, attended, missed, cancelled } : s
          ),
          profile: streak
            ? {
                ...prev.profile,
                xp: prev.profile.xp + xpDelta,
                streakCount: streak.streakCount,
                lastActiveDate: streak.lastActiveDate,
              }
            : prev.profile,
        };
      });
      if (xpDelta > 0) triggerXp(`+${xpDelta} XP`);
      else if (newStatus === null) showToast('Mark cleared');
      else showToast('Period updated');
      return;
    }

    if (uid) {
      const xpDelta = await markAttendanceAtomic(
        uid,
        activeProfile,
        subject,
        slot,
        selectedDate,
        newStatus,
        existingLog,
        cleanNote
      );
      if (xpDelta > 0) triggerXp(`+${xpDelta} XP`);
      else if (newStatus === null) showToast('Mark cleared');
      else showToast('Period updated');
    }
  };

  const handleQuickLogSubject = async (subject: Subject, kind: 'present' | 'absent' | 'bunk') => {
    const nextAtt = kind === 'present' ? subject.attended + 1 : subject.attended;
    const nextMis = kind === 'absent' || kind === 'bunk' ? subject.missed + 1 : subject.missed;
    await handleAdjustCounts(subject.id, nextAtt, nextMis, subject.cancelled);
    if (kind === 'present') triggerXp('Logged Present');
    else if (kind === 'bunk') showToast('Marked bunk (absent)');
    else showToast('Logged Absent');
  };

  const selectedDayClasses = activeClasses.filter(
    (c) => c.dayOfWeek === parseDateKey(selectedDate).getDay()
  );

  const handleBulkDayMark = async (mode: 'cancelled' | 'present' | 'clear') => {
    if (!activeProfile || selectedDayClasses.length === 0) return;

    const label =
      mode === 'cancelled'
        ? 'Day marked as Holiday'
        : mode === 'present'
          ? 'All classes marked Present'
          : 'Day marks cleared';

    if (isGuest) {
      const targetStatus: AttendanceStatus | null = mode === 'clear' ? null : mode;
      setGuestState((prev) => {
        const subjectMap = new Map(prev.subjects.map((s) => [s.id, { ...s }]));
        const logMap = new Map(
          prev.attendanceLogs.filter((l) => l.date === selectedDate).map((l) => [l.classId, l])
        );
        const removedIds = new Set<string>();
        const addedLogs: AttendanceLog[] = [];
        let xpDelta = 0;

        for (const slot of selectedDayClasses) {
          const sub = subjectMap.get(slot.subjectId);
          if (!sub) continue;
          const existing = logMap.get(slot.id);
          const prevStatus = existing?.status ?? null;
          if (prevStatus === targetStatus) continue;

          if (prevStatus === 'present') sub.attended = Math.max(0, sub.attended - 1);
          if (prevStatus === 'absent') sub.missed = Math.max(0, sub.missed - 1);
          if (prevStatus === 'cancelled') sub.cancelled = Math.max(0, sub.cancelled - 1);

          if (targetStatus === 'present') sub.attended += 1;
          if (targetStatus === 'cancelled') sub.cancelled += 1;

          if (targetStatus === 'present' && prevStatus !== 'present') xpDelta += 15;
          else if (targetStatus !== null && prevStatus === null) xpDelta += 5;

          const logId = `${selectedDate}_${slot.id}`;
          removedIds.add(logId);
          if (targetStatus) {
            addedLogs.push({
              id: logId,
              ownerId: 'guest',
              subjectId: slot.subjectId,
              classId: slot.id,
              date: selectedDate,
              status: targetStatus,
            });
          }
        }

        const nextLogs = prev.attendanceLogs
          .filter((l) => !removedIds.has(l.id))
          .concat(addedLogs);
        const streak = xpDelta > 0 ? computeNextStreak(prev.profile) : null;

        return {
          ...prev,
          subjects: Array.from(subjectMap.values()),
          attendanceLogs: nextLogs,
          profile: streak
            ? {
                ...prev.profile,
                xp: prev.profile.xp + xpDelta,
                streakCount: streak.streakCount,
                lastActiveDate: streak.lastActiveDate,
              }
            : prev.profile,
        };
      });
      showToast(label);
      return;
    }

    if (uid) {
      await markDayBulkAtomic(
        uid,
        activeProfile,
        activeSubjects,
        selectedDayClasses,
        selectedDate,
        activeLogs,
        mode
      );
      showToast(label);
    }
  };

  const handleSaveTask = async (
    data: Omit<TaskItem, 'ownerId' | 'id' | 'completed' | 'completedAt'> & { id?: string }
  ) => {
    if (isGuest) {
      const id = data.id || generateSafeId('tsk');
      setGuestState((prev) => {
        const existing = prev.tasks.find((t) => t.id === id);
        const nextTask: TaskItem = {
          ...data,
          id,
          ownerId: 'guest',
          completed: existing?.completed ?? false,
          completedAt: existing?.completedAt ?? '',
        };
        return {
          ...prev,
          tasks: existing
            ? prev.tasks.map((t) => (t.id === id ? nextTask : t))
            : [...prev.tasks, nextTask],
        };
      });
      return;
    }
    if (uid) await saveTaskDoc(uid, data);
  };

  const handleToggleTask = async (task: TaskItem) => {
    if (!activeProfile) return;
    if (isGuest) {
      const nextCompleted = !task.completed;
      const xpDelta = nextCompleted ? task.xpReward : 0;
      setGuestState((prev) => {
        const streak = xpDelta > 0 ? computeNextStreak(prev.profile) : null;
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === task.id
              ? {
                  ...t,
                  completed: nextCompleted,
                  completedAt: nextCompleted ? new Date().toISOString() : '',
                }
              : t
          ),
          profile: streak
            ? {
                ...prev.profile,
                xp: prev.profile.xp + xpDelta,
                streakCount: streak.streakCount,
                lastActiveDate: streak.lastActiveDate,
              }
            : prev.profile,
        };
      });
      if (xpDelta > 0) triggerXp(`+${xpDelta} XP · Done!`);
      return;
    }

    if (uid) {
      const xpDelta = await toggleTaskCompleteAtomic(uid, activeProfile, task);
      if (xpDelta > 0) triggerXp(`+${xpDelta} XP · Done!`);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (isGuest) {
      setGuestState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
      return;
    }
    if (uid) await deleteTaskDoc(uid, taskId);
  };

  const handleSaveProfile = async (
    updates: Pick<
      UserProfile,
      'displayName' | 'studentId' | 'program' | 'semesterLabel' | 'targetAttendance'
    >
  ) => {
    if (isGuest) {
      setGuestState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...updates },
      }));
      return;
    }
    if (uid) await saveUserProfile(uid, updates);
  };

  // Loading state while auth initializes
  if (!authReady) {
    return (
      <div className="min-h-[100dvh] bg-[#EEF2F6] dark:bg-[#090E17] flex justify-center">
        <div className="w-full max-w-[440px] min-h-[100dvh] bg-white dark:bg-[#0F1724] flex flex-col items-center justify-center gap-3 p-6">
          <SafeImage
            src={ASSETS.mascotStudy}
            alt="Loading MyScheduler"
            className="w-24 h-24 object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl"
            fallbackLabel="MS"
          />
          <p className="font-display font-bold text-lg text-slate-800 dark:text-white">
            Loading MyScheduler...
          </p>
        </div>
      </div>
    );
  }

  // Onboarding + Welcome screen
  if (!user && !isGuest) {
    return (
      <WelcomeView
        busy={authBusy}
        errorMsg={authError}
        onGoogleSignIn={handleGoogleSignIn}
        onGuestStart={handleGuestStart}
      />
    );
  }

  if (!activeProfile) {
    return (
      <div className="min-h-[100dvh] bg-[#EEF2F6] dark:bg-[#090E17] flex justify-center">
        <div className="w-full max-w-[440px] min-h-[100dvh] bg-white dark:bg-[#0F1724] flex flex-col items-center justify-center gap-3 p-6">
          <SafeImage
            src={ASSETS.mascotStudy}
            alt="Preparing workspace"
            className="w-24 h-24 object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl"
            fallbackLabel="MS"
          />
          <p className="font-display font-bold text-lg text-slate-800 dark:text-white">
            Setting up your planner...
          </p>
        </div>
      </div>
    );
  }

  const navItems: {
    key: AppTab;
    label: string;
    icon: typeof House;
  }[] = [
    { key: 'today', label: 'Today', icon: House },
    { key: 'schedule', label: 'Schedule', icon: CalendarBlank },
    { key: 'attend', label: 'Attend', icon: CheckCircle },
    { key: 'analysis', label: 'Analysis', icon: ChartBar },
    { key: 'tasks', label: 'Tasks', icon: ClipboardText },
  ];

  const showBottomNav =
    tab === 'today' ||
    tab === 'schedule' ||
    tab === 'attend' ||
    tab === 'analysis' ||
    tab === 'tasks';

  return (
    <div className="min-h-[100dvh] bg-[#EEF2F6] dark:bg-[#090E17] flex justify-center transition-colors">
      <div className="w-full max-w-[440px] min-h-[100dvh] bg-white dark:bg-[#0F1724] sm:shadow-[0_24px_80px_rgba(15,23,42,0.14)] flex flex-col relative transition-colors">
        <OfflineBanner isOnline={isOnline} />
        <CelebrationOverlay xpToast={xpToast} />

        <main className={`flex-1 overflow-y-auto ${showBottomNav ? 'pb-[86px]' : 'pb-6'}`}>
          <div key={tab} className="animate-view-in">
          {tab === 'today' && (
            <TodayView
              profile={activeProfile}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              subjects={activeSubjects}
              classes={activeClasses}
              attendanceLogs={activeLogs}
              tasks={activeTasks}
              onOpenPeriodSheet={(slot, subject) => setPeriodSheetTarget({ slot, subject })}
              onToggleTask={handleToggleTask}
              onOpenAddClass={() => {
                setEditingClass(null);
                setDraftClassStart(undefined);
                setClassSheetOpen(true);
              }}
              onOpenAddTask={() => {
                setEditingTask(null);
                setTaskSheetOpen(true);
              }}
              onLoadStarter={handleLoadStarter}
              onJumpToTab={(t) => navigateTo(t)}
              onOpenBulkDay={() => setBulkDayOpen(true)}
              seeding={seeding}
              activeNudge={reminders.activeNudge}
              onDismissNudge={reminders.dismissNudge}
              installPrompt={{
                isInstallable: pwa.isInstallable,
                isIOS: pwa.isIOS,
                dismissed: pwa.dismissed,
                onInstall: () => {
                  void pwa.install();
                },
                onOpenIOSGuide: () => setIosGuideOpen(true),
                onDismiss: pwa.dismissPrompt,
              }}
            />
          )}

          {tab === 'schedule' && (
            <ScheduleView
              selectedDay={selectedDay}
              weekStartsOn={prefs.weekStartsOn}
              onSelectDay={setSelectedDay}
              classes={activeClasses}
              onAddClass={() => {
                setEditingClass(null);
                setDraftClassStart(undefined);
                setClassSheetOpen(true);
              }}
              onAddClassAt={(day, startTime) => {
                setSelectedDay(day);
                setEditingClass(null);
                setDraftClassStart(startTime);
                setClassSheetOpen(true);
              }}
              onEditClass={(slot) => {
                setEditingClass(slot);
                setDraftClassStart(undefined);
                setClassSheetOpen(true);
              }}
              onDeleteClass={handleDeleteClass}
            />
          )}

          {tab === 'attend' && (
            <AttendView
              subjects={activeSubjects}
              defaultTarget={activeProfile.targetAttendance}
              onAddSubject={() => {
                setEditingSubject(null);
                setSubjectSheetOpen(true);
              }}
              onEditSubject={(sub) => {
                setEditingSubject(sub);
                setSubjectSheetOpen(true);
              }}
              onAdjustCounts={(sub) => setAdjustSubject(sub)}
              onOpenCalendar={(sub) => setCalendarSubject(sub)}
              onDeleteSubject={handleDeleteSubject}
              onQuickLog={handleQuickLogSubject}
            />
          )}

          {tab === 'analysis' && (
            <AnalysisView
              profile={activeProfile}
              subjects={activeSubjects}
              classes={activeClasses}
              attendanceLogs={activeLogs}
              tasks={activeTasks}
              onOpenRecords={() => navigateTo('records')}
              onOpenAttend={() => navigateTo('attend')}
            />
          )}

          {tab === 'tasks' && (
            <TasksView
              tasks={activeTasks}
              onAddTask={() => {
                setEditingTask(null);
                setTaskSheetOpen(true);
              }}
              onEditTask={(t) => {
                setEditingTask(t);
                setTaskSheetOpen(true);
              }}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {tab === 'profile' && (
            <ProfileView
              profile={activeProfile}
              isGuest={isGuest}
              subjects={activeSubjects}
              tasks={activeTasks}
              seeding={seeding}
              onBack={() => navigateTo(lastMainTab)}
              onEditProfile={() => setProfileSheetOpen(true)}
              onOpenSettings={() => navigateTo('settings')}
              onOpenRecords={() => navigateTo('records')}
              onLoadStarter={handleLoadStarter}
              onSwitchToGoogle={handleGoogleSignIn}
              onSignOut={handleSignOut}
            />
          )}

          {tab === 'records' && (
            <StudentRecordsView
              profile={activeProfile}
              subjects={activeSubjects}
              tasks={activeTasks}
              onBack={() => navigateTo(lastMainTab)}
              onEditProfile={() => setProfileSheetOpen(true)}
              onExportData={handleExportData}
              onOpenCalendar={(sub) => setCalendarSubject(sub)}
            />
          )}

          {tab === 'settings' && (
            <SettingsView
              profile={activeProfile}
              prefs={prefs}
              isGuest={isGuest}
              notificationPermission={reminders.permission}
              pwa={{
                isInstallable: pwa.isInstallable,
                isInstalled: pwa.isInstalled,
                isIOS: pwa.isIOS,
                onInstall: () => {
                  void pwa.install();
                },
                onOpenIOSGuide: () => setIosGuideOpen(true),
              }}
              onRequestNotificationPermission={() => {
                void reminders.requestPermission().then((res) => {
                  if (res === 'granted') showToast('Browser alerts enabled');
                  else if (res === 'denied') showToast('Alerts blocked in browser');
                });
              }}
              onSendTestNotification={() => {
                void reminders.sendTestNotification().then((res) => {
                  if (res === 'sent') showToast('Test alert sent!');
                  else if (res === 'blocked') showToast('Allow alerts in site settings');
                  else showToast('Alerts not supported here');
                });
              }}
              onBack={() => navigateTo(lastMainTab)}
              onUpdatePrefs={(patch) => setPrefs((prev) => ({ ...prev, ...patch }))}
              onUpdateTarget={(targetAttendance) =>
                handleSaveProfile({
                  displayName: activeProfile.displayName,
                  studentId: activeProfile.studentId || '',
                  program: activeProfile.program,
                  semesterLabel: activeProfile.semesterLabel,
                  targetAttendance,
                })
              }
              onOpenRecords={() => navigateTo('records')}
              onExportData={handleExportData}
              onResetGuestData={handleResetGuestData}
              onSignOut={handleSignOut}
            />
          )}
          </div>
        </main>

        {/* Borderless Elevated Mobile Bottom Navigation Bar */}
        {showBottomNav && (
          <nav
            aria-label="Primary navigation"
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-40 bg-white/95 dark:bg-[#111926]/95 backdrop-blur-xl shadow-[0_-10px_30px_rgba(15,23,42,0.07)] dark:shadow-[0_-12px_32px_rgba(0,0,0,0.45)] pb-safe"
          >
            <div className="grid grid-cols-5 h-[68px] items-center px-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => navigateTo(item.key)}
                    aria-current={active ? 'page' : undefined}
                    className="group min-h-[52px] flex flex-col items-center justify-center gap-1 cursor-pointer select-none active:scale-95 transition-transform duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E9CE6] rounded-2xl"
                  >
                    <span className="relative w-14 h-8 flex items-center justify-center">
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-1/2 -translate-x-1/2 rounded-full bg-[#E6F4FE] dark:bg-[#12324D] transition-all duration-200 ease-out ${
                          active ? 'w-14 opacity-100 scale-100' : 'w-8 opacity-0 scale-90'
                        }`}
                      />
                      <Icon
                        weight={active ? 'fill' : 'duotone'}
                        className={`relative z-10 w-[23px] h-[23px] transition-colors duration-150 ${
                          active
                            ? 'text-[#0E9CE6] dark:text-[#38BDF8]'
                            : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300'
                        }`}
                      />
                    </span>
                    <span
                      className={`font-display text-[10.5px] leading-none whitespace-nowrap transition-colors duration-150 ${
                        active
                          ? 'font-bold text-[#0A6DA3] dark:text-[#60C5FA]'
                          : 'font-semibold text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        {/* Bottom Sheets */}
        <SubjectSheet
          open={subjectSheetOpen}
          initial={editingSubject}
          defaultTarget={activeProfile.targetAttendance}
          onClose={() => setSubjectSheetOpen(false)}
          onSave={handleSaveSubject}
        />

        <AdjustAttendanceSheet
          open={Boolean(adjustSubject)}
          subject={adjustSubject}
          onClose={() => setAdjustSubject(null)}
          onSave={handleAdjustCounts}
        />

        <ClassSheet
          open={classSheetOpen}
          initial={editingClass}
          defaultDay={tab === 'schedule' ? selectedDay : new Date(selectedDate + 'T12:00:00').getDay()}
          defaultStartTime={draftClassStart}
          subjects={activeSubjects}
          onClose={() => {
            setClassSheetOpen(false);
            setDraftClassStart(undefined);
          }}
          onSave={handleSaveClass}
          onNeedSubject={() => {
            setEditingSubject(null);
            setSubjectSheetOpen(true);
          }}
        />

        <TaskSheet
          open={taskSheetOpen}
          initial={editingTask}
          subjects={activeSubjects}
          onClose={() => setTaskSheetOpen(false)}
          onSave={handleSaveTask}
        />

        <ProfileSheet
          open={profileSheetOpen}
          profile={activeProfile}
          onClose={() => setProfileSheetOpen(false)}
          onSave={handleSaveProfile}
        />

        <BulkDaySheet
          open={bulkDayOpen}
          dateKey={selectedDate}
          classCount={selectedDayClasses.length}
          onClose={() => setBulkDayOpen(false)}
          onApply={handleBulkDayMark}
        />

        <SubjectCalendarSheet
          open={Boolean(calendarSubject)}
          subject={calendarSubject}
          attendanceLogs={activeLogs}
          classes={activeClasses}
          weekStartsOn={prefs.weekStartsOn}
          onClose={() => setCalendarSubject(null)}
        />

        <AttendanceMarkSheet
          open={Boolean(periodSheetTarget)}
          slot={periodSheetTarget?.slot ?? null}
          subject={
            periodSheetTarget
              ? activeSubjects.find((s) => s.id === periodSheetTarget.subject.id) ??
                periodSheetTarget.subject
              : null
          }
          dateKey={selectedDate}
          existingLog={
            periodSheetTarget
              ? activeLogs.find(
                  (l) => l.date === selectedDate && l.classId === periodSheetTarget.slot.id
                )
              : undefined
          }
          onClose={() => setPeriodSheetTarget(null)}
          onSave={handleMarkAttendance}
        />

        <IOSInstallSheet open={iosGuideOpen} onClose={() => setIosGuideOpen(false)} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MySchedulerApp />
    </ErrorBoundary>
  );
}
