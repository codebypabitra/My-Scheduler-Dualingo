import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  limit,
} from 'firebase/firestore';
import { buildStarterPack } from '../data/starterData';
import {
  addDays,
  type AttendanceLog,
  type AttendanceStatus,
  type ClassSlot,
  getTodayKey,
  type Subject,
  type TaskItem,
  type UserProfile,
} from '../types';
import {
  clampNumber,
  clampText,
  DATE_PATTERN,
  db,
  generateSafeId,
  handleFirestoreError,
  OperationType,
  TIME_PATTERN,
} from './firebase';

export function computeNextStreak(profile: UserProfile): { streakCount: number; lastActiveDate: string } {
  const today = getTodayKey();
  if (profile.lastActiveDate === today) {
    return { streakCount: Math.max(1, profile.streakCount), lastActiveDate: today };
  }
  const yesterday = addDays(today, -1);
  if (profile.lastActiveDate === yesterday) {
    return { streakCount: profile.streakCount + 1, lastActiveDate: today };
  }
  return { streakCount: 1, lastActiveDate: today };
}

export async function ensureUserProfile(
  uid: string,
  displayName: string,
  email: string
): Promise<UserProfile> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      return { ...data, uid };
    }
    const cleanName = clampText(displayName || 'Student', 60) || 'Student';
    const cleanEmail = clampText(email || '', 120);
    const today = getTodayKey();
    const fresh: UserProfile = {
      uid,
      displayName: cleanName,
      email: cleanEmail,
      studentId: '',
      program: 'Undergraduate',
      semesterLabel: 'Semester 1',
      targetAttendance: 75,
      xp: 0,
      streakCount: 1,
      lastActiveDate: today,
      seededSample: false,
    };
    await setDoc(ref, {
      ...fresh,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return fresh;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserProfile(
  uid: string,
  updates: Pick<UserProfile, 'displayName' | 'studentId' | 'program' | 'semesterLabel' | 'targetAttendance'>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampText(updates.displayName, 60) || 'Student',
      studentId: clampText(updates.studentId || '', 32),
      program: clampText(updates.program, 80),
      semesterLabel: clampText(updates.semesterLabel, 40),
      targetAttendance: clampNumber(updates.targetAttendance, 50, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveSubjectDoc(
  uid: string,
  subject: Omit<Subject, 'ownerId' | 'id'> & { id?: string }
): Promise<string> {
  const id = subject.id || generateSafeId('sub');
  const path = `users/${uid}/subjects/${id}`;
  const ref = doc(db, 'users', uid, 'subjects', id);
  const payload = {
    name: clampText(subject.name, 60) || 'Untitled Subject',
    instructor: clampText(subject.instructor, 60),
    room: clampText(subject.room, 40),
    colorKey: subject.colorKey,
    attended: clampNumber(subject.attended, 0, 1000),
    missed: clampNumber(subject.missed, 0, 1000),
    cancelled: clampNumber(subject.cancelled, 0, 1000),
    targetPercent: clampNumber(subject.targetPercent, 50, 100),
    credits: clampNumber(subject.credits, 0, 20),
    updatedAt: serverTimestamp(),
  };

  try {
    if (subject.id) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, subject.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function adjustSubjectCountersDoc(
  uid: string,
  subjectId: string,
  attended: number,
  missed: number,
  cancelled: number
): Promise<void> {
  const path = `users/${uid}/subjects/${subjectId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'subjects', subjectId), {
      attended: clampNumber(attended, 0, 1000),
      missed: clampNumber(missed, 0, 1000),
      cancelled: clampNumber(cancelled, 0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSubjectCascadeDoc(uid: string, subjectId: string): Promise<void> {
  const path = `users/${uid}/subjects/${subjectId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'users', uid, 'subjects', subjectId));

    const clsSnap = await getDocs(
      query(
        collection(db, 'users', uid, 'classes'),
        where('ownerId', '==', uid),
        where('subjectId', '==', subjectId),
        limit(100)
      )
    );
    clsSnap.forEach((d) => batch.delete(d.ref));

    const logSnap = await getDocs(
      query(
        collection(db, 'users', uid, 'attendanceLogs'),
        where('ownerId', '==', uid),
        where('subjectId', '==', subjectId),
        limit(200)
      )
    );
    logSnap.forEach((d) => batch.delete(d.ref));

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveClassSlotDoc(
  uid: string,
  slot: Omit<ClassSlot, 'ownerId' | 'id'> & { id?: string }
): Promise<string> {
  const id = slot.id || generateSafeId('cls');
  const path = `users/${uid}/classes/${id}`;
  const ref = doc(db, 'users', uid, 'classes', id);
  const startTime = TIME_PATTERN.test(slot.startTime) ? slot.startTime : '09:00';
  const endTime = TIME_PATTERN.test(slot.endTime) ? slot.endTime : '10:00';

  const payload = {
    subjectId: slot.subjectId,
    subjectName: clampText(slot.subjectName, 60) || 'Class',
    room: clampText(slot.room, 40),
    colorKey: slot.colorKey,
    dayOfWeek: clampNumber(slot.dayOfWeek, 0, 6),
    startTime,
    endTime,
    sessionType: slot.sessionType,
    updatedAt: serverTimestamp(),
  };

  try {
    if (slot.id) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, slot.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteClassSlotDoc(uid: string, classId: string): Promise<void> {
  const path = `users/${uid}/classes/${classId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'classes', classId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function markAttendanceAtomic(
  uid: string,
  profile: UserProfile,
  subject: Subject,
  classSlot: ClassSlot,
  date: string,
  newStatus: AttendanceStatus | null,
  existingLog?: AttendanceLog,
  note?: string
): Promise<number> {
  const safeDate = DATE_PATTERN.test(date) ? date : getTodayKey();
  const logId = `${safeDate}_${classSlot.id}`;
  const path = `users/${uid}/attendanceLogs/${logId}`;
  const logRef = doc(db, 'users', uid, 'attendanceLogs', logId);
  const subRef = doc(db, 'users', uid, 'subjects', subject.id);
  const userRef = doc(db, 'users', uid);

  let attended = subject.attended;
  let missed = subject.missed;
  let cancelled = subject.cancelled;

  const prevStatus = existingLog?.status ?? null;
  if (prevStatus === 'present') attended = Math.max(0, attended - 1);
  if (prevStatus === 'absent') missed = Math.max(0, missed - 1);
  if (prevStatus === 'cancelled') cancelled = Math.max(0, cancelled - 1);

  if (newStatus === 'present') attended += 1;
  if (newStatus === 'absent') missed += 1;
  if (newStatus === 'cancelled') cancelled += 1;

  let xpDelta = 0;
  if (newStatus === 'present' && prevStatus !== 'present') xpDelta = 15;
  else if (newStatus !== null && prevStatus === null) xpDelta = 5;

  const cleanNote = clampText(note ?? existingLog?.note ?? '', 240);

  const batch = writeBatch(db);
  if (newStatus === null) {
    if (existingLog) batch.delete(logRef);
  } else if (existingLog) {
    batch.update(logRef, {
      status: newStatus,
      note: cleanNote,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(logRef, {
      ownerId: uid,
      subjectId: subject.id,
      classId: classSlot.id,
      date: safeDate,
      status: newStatus,
      note: cleanNote,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(subRef, {
    attended: clampNumber(attended, 0, 1000),
    missed: clampNumber(missed, 0, 1000),
    cancelled: clampNumber(cancelled, 0, 1000),
    updatedAt: serverTimestamp(),
  });

  if (xpDelta > 0) {
    const streak = computeNextStreak(profile);
    batch.update(userRef, {
      xp: clampNumber(profile.xp + xpDelta, 0, 1000000),
      streakCount: clampNumber(streak.streakCount, 0, 10000),
      lastActiveDate: streak.lastActiveDate,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return xpDelta;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function markDayBulkAtomic(
  uid: string,
  profile: UserProfile,
  subjects: Subject[],
  daySlots: ClassSlot[],
  date: string,
  logs: AttendanceLog[],
  mode: 'cancelled' | 'present' | 'clear'
): Promise<number> {
  if (daySlots.length === 0) return 0;
  const safeDate = DATE_PATTERN.test(date) ? date : getTodayKey();
  const path = `users/${uid}/attendanceLogs`;
  const targetStatus: AttendanceStatus | null = mode === 'clear' ? null : mode;

  const subjectTotals = new Map<
    string,
    { attended: number; missed: number; cancelled: number; changed: boolean }
  >();
  for (const s of subjects) {
    subjectTotals.set(s.id, {
      attended: s.attended,
      missed: s.missed,
      cancelled: s.cancelled,
      changed: false,
    });
  }

  const logByClass = new Map(
    logs.filter((l) => l.date === safeDate).map((l) => [l.classId, l])
  );

  const batch = writeBatch(db);
  let xpDelta = 0;
  let mutatedCount = 0;

  for (const slot of daySlots) {
    const totals = subjectTotals.get(slot.subjectId);
    if (!totals) continue;

    const existing = logByClass.get(slot.id);
    const prevStatus = existing?.status ?? null;
    if (prevStatus === targetStatus) continue;

    if (prevStatus === 'present') totals.attended = Math.max(0, totals.attended - 1);
    if (prevStatus === 'absent') totals.missed = Math.max(0, totals.missed - 1);
    if (prevStatus === 'cancelled') totals.cancelled = Math.max(0, totals.cancelled - 1);

    if (targetStatus === 'present') totals.attended += 1;
    if (targetStatus === 'cancelled') totals.cancelled += 1;
    totals.changed = true;
    mutatedCount += 1;

    if (targetStatus === 'present' && prevStatus !== 'present') xpDelta += 15;
    else if (targetStatus !== null && prevStatus === null) xpDelta += 5;

    const logId = `${safeDate}_${slot.id}`;
    const logRef = doc(db, 'users', uid, 'attendanceLogs', logId);

    if (targetStatus === null) {
      if (existing) batch.delete(logRef);
    } else if (existing) {
      batch.update(logRef, {
        status: targetStatus,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(logRef, {
        ownerId: uid,
        subjectId: slot.subjectId,
        classId: slot.id,
        date: safeDate,
        status: targetStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  if (mutatedCount === 0) return 0;

  for (const [subId, totals] of subjectTotals.entries()) {
    if (!totals.changed) continue;
    batch.update(doc(db, 'users', uid, 'subjects', subId), {
      attended: clampNumber(totals.attended, 0, 1000),
      missed: clampNumber(totals.missed, 0, 1000),
      cancelled: clampNumber(totals.cancelled, 0, 1000),
      updatedAt: serverTimestamp(),
    });
  }

  if (xpDelta > 0) {
    const streak = computeNextStreak(profile);
    batch.update(doc(db, 'users', uid), {
      xp: clampNumber(profile.xp + xpDelta, 0, 1000000),
      streakCount: clampNumber(streak.streakCount, 0, 10000),
      lastActiveDate: streak.lastActiveDate,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return xpDelta;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveTaskDoc(
  uid: string,
  task: Omit<TaskItem, 'ownerId' | 'id' | 'completed' | 'completedAt'> & { id?: string }
): Promise<string> {
  const id = task.id || generateSafeId('tsk');
  const path = `users/${uid}/tasks/${id}`;
  const ref = doc(db, 'users', uid, 'tasks', id);
  const dueDate = DATE_PATTERN.test(task.dueDate) ? task.dueDate : getTodayKey();

  const payload = {
    title: clampText(task.title, 100) || 'New Task',
    subjectId: task.subjectId,
    subjectName: clampText(task.subjectName, 60),
    kind: task.kind,
    dueDate,
    priority: task.priority,
    xpReward: clampNumber(task.xpReward, 5, 100),
    notes: clampText(task.notes, 400),
    updatedAt: serverTimestamp(),
  };

  try {
    if (task.id) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        ...payload,
        completed: false,
        completedAt: '',
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, task.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleTaskCompleteAtomic(
  uid: string,
  profile: UserProfile,
  task: TaskItem
): Promise<number> {
  const nextCompleted = !task.completed;
  const path = `users/${uid}/tasks/${task.id}`;
  const batch = writeBatch(db);

  batch.update(doc(db, 'users', uid, 'tasks', task.id), {
    completed: nextCompleted,
    completedAt: nextCompleted ? new Date().toISOString().slice(0, 32) : '',
    updatedAt: serverTimestamp(),
  });

  let xpDelta = 0;
  if (nextCompleted) {
    xpDelta = clampNumber(task.xpReward, 5, 100);
    const streak = computeNextStreak(profile);
    batch.update(doc(db, 'users', uid), {
      xp: clampNumber(profile.xp + xpDelta, 0, 1000000),
      streakCount: clampNumber(streak.streakCount, 0, 10000),
      lastActiveDate: streak.lastActiveDate,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return xpDelta;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTaskDoc(uid: string, taskId: string): Promise<void> {
  const path = `users/${uid}/tasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'tasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterPackFirestore(uid: string, profile: UserProfile): Promise<void> {
  const pack = buildStarterPack();
  const path = `users/${uid}`;
  const batch = writeBatch(db);

  for (const s of pack.subjects) {
    batch.set(doc(db, 'users', uid, 'subjects', s.id), {
      ownerId: uid,
      name: s.name,
      instructor: s.instructor,
      room: s.room,
      colorKey: s.colorKey,
      attended: s.attended,
      missed: s.missed,
      cancelled: s.cancelled,
      targetPercent: profile.targetAttendance || s.targetPercent,
      credits: s.credits,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const c of pack.classes) {
    batch.set(doc(db, 'users', uid, 'classes', c.id), {
      ownerId: uid,
      subjectId: c.subjectId,
      subjectName: c.subjectName,
      room: c.room,
      colorKey: c.colorKey,
      dayOfWeek: c.dayOfWeek,
      startTime: c.startTime,
      endTime: c.endTime,
      sessionType: c.sessionType,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const t of pack.tasks) {
    batch.set(doc(db, 'users', uid, 'tasks', t.id), {
      ownerId: uid,
      title: t.title,
      subjectId: t.subjectId,
      subjectName: t.subjectName,
      kind: t.kind,
      dueDate: t.dueDate,
      priority: t.priority,
      completed: t.completed,
      completedAt: t.completedAt,
      xpReward: t.xpReward,
      notes: t.notes,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(doc(db, 'users', uid), {
    seededSample: true,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
