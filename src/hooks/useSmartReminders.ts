import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  type AppPreferences,
  type AttendanceLog,
  calculateAttendanceStats,
  type ClassSlot,
  formatTime12h,
  getTodayKey,
  type Subject,
} from '../types';

const NOTIFIED_STORAGE_KEY = 'myscheduler_notified_v1';
const DISMISSED_NUDGES_KEY = 'myscheduler_dismissed_nudges_v1';

export type NotificationPermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

export interface ActiveNudge {
  id: string;
  kind: 'upcoming' | 'daily' | 'warning';
  title: string;
  body: string;
  actionLabel: string;
  actionTab?: 'today' | 'attend';
}

function getPermissionState(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

function loadJsonSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr) : new Set();
  } catch {
    return new Set();
  }
}

function saveJsonSet(key: string, set: Set<string>) {
  try {
    const trimmed = Array.from(set).slice(-60);
    localStorage.setItem(key, JSON.stringify(trimmed));
  } catch {
    // ignore storage quota errors
  }
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return -1;
  return h * 60 + m;
}

function fireBrowserNotification(title: string, body: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready
        .then((reg) =>
          reg.showNotification(title, {
            body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag: title,
          })
        )
        .catch(() => {
          new Notification(title, { body, icon: '/pwa-192x192.png' });
        });
    } else {
      new Notification(title, { body, icon: '/pwa-192x192.png' });
    }
    return true;
  } catch {
    return false;
  }
}

interface UseSmartRemindersParams {
  enabled: boolean;
  prefs: AppPreferences;
  subjects: Subject[];
  classes: ClassSlot[];
  attendanceLogs: AttendanceLog[];
}

export function useSmartReminders({
  enabled,
  prefs,
  subjects,
  classes,
  attendanceLogs,
}: UseSmartRemindersParams) {
  const [permission, setPermission] = useState<NotificationPermissionState>(() =>
    getPermissionState()
  );
  const [tick, setTick] = useState<number>(() => Date.now());
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() =>
    loadJsonSet(DISMISSED_NUDGES_KEY)
  );

  // Poll every 30 seconds to keep live reminders accurate
  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => setTick(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, [enabled]);

  // Compute the highest-priority active nudge for right now
  const activeNudge = useMemo<ActiveNudge | null>(() => {
    if (!enabled) return null;

    const now = new Date(tick);
    const todayKey = getTodayKey();
    const dow = now.getDay();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const todaySlots = classes
      .filter((c) => c.dayOfWeek === dow)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const loggedClassIds = new Set(
      attendanceLogs.filter((l) => l.date === todayKey).map((l) => l.classId)
    );

    if (prefs.smartReminders) {
      // 1. Upcoming class starting within reminderLeadMinutes
      for (const slot of todaySlots) {
        if (loggedClassIds.has(slot.id)) continue;
        const startMin = parseMinutes(slot.startTime);
        if (startMin < 0) continue;
        const diff = startMin - nowMinutes;
        if (diff >= -5 && diff <= prefs.reminderLeadMinutes) {
          const id = `upcoming_${todayKey}_${slot.id}`;
          if (!dismissedIds.has(id)) {
            const whenLabel = diff <= 0 ? 'starting now' : `in ${diff} min`;
            return {
              id,
              kind: 'upcoming',
              title: `${slot.subjectName} is ${whenLabel}`,
              body: `${formatTime12h(slot.startTime)}${slot.room ? ` · ${slot.room}` : ''} — ready to check in?`,
              actionLabel: 'Check in',
              actionTab: 'today',
            };
          }
        }
      }

      // 2. Daily check-in reminder after prefs.reminderTime if unmarked classes remain
      const unmarkedCount = todaySlots.filter((c) => !loggedClassIds.has(c.id)).length;
      const reminderMin = parseMinutes(prefs.reminderTime);
      if (unmarkedCount > 0 && reminderMin >= 0 && nowMinutes >= reminderMin) {
        const id = `daily_${todayKey}`;
        if (!dismissedIds.has(id)) {
          return {
            id,
            kind: 'daily',
            title: `${unmarkedCount} ${unmarkedCount === 1 ? 'class' : 'classes'} left today`,
            body: prefs.streakReminders
              ? 'Log your attendance to keep your study streak alive.'
              : 'Tap below to finish today’s check-in.',
            actionLabel: 'Log now',
            actionTab: 'today',
          };
        }
      }
    }

    // 3. Low attendance warning nudge
    if (prefs.lowAttendanceAlerts) {
      const below = subjects.find(
        (s) => calculateAttendanceStats(s.attended, s.missed, s.targetPercent).status === 'danger'
      );
      if (below) {
        const stats = calculateAttendanceStats(below.attended, below.missed, below.targetPercent);
        const id = `low_${todayKey}_${below.id}`;
        if (!dismissedIds.has(id)) {
          return {
            id,
            kind: 'warning',
            title: `${below.name} is at ${stats.percent}%`,
            body: stats.summary,
            actionLabel: 'View subject',
            actionTab: 'attend',
          };
        }
      }
    }

    return null;
  }, [
    enabled,
    tick,
    classes,
    attendanceLogs,
    subjects,
    prefs.smartReminders,
    prefs.reminderLeadMinutes,
    prefs.reminderTime,
    prefs.streakReminders,
    prefs.lowAttendanceAlerts,
    dismissedIds,
  ]);

  // Fire browser Notification once per nudge id when permission is granted
  useEffect(() => {
    if (!activeNudge || !prefs.smartReminders || permission !== 'granted') return;
    const notified = loadJsonSet(NOTIFIED_STORAGE_KEY);
    if (notified.has(activeNudge.id)) return;
    const sent = fireBrowserNotification(activeNudge.title, activeNudge.body);
    if (sent) {
      notified.add(activeNudge.id);
      saveJsonSet(NOTIFIED_STORAGE_KEY, notified);
    }
  }, [activeNudge, prefs.smartReminders, permission]);

  const requestPermission = useCallback(async (): Promise<NotificationPermissionState> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch {
      return getPermissionState();
    }
  }, []);

  const sendTestNotification = useCallback(async (): Promise<'sent' | 'blocked' | 'unsupported'> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    let current = Notification.permission;
    if (current === 'default') {
      current = await Notification.requestPermission();
      setPermission(current);
    }
    if (current !== 'granted') {
      return 'blocked';
    }
    const ok = fireBrowserNotification(
      'MyScheduler reminder test',
      'Smart class alerts are active on this device!'
    );
    return ok ? 'sent' : 'blocked';
  }, []);

  const dismissNudge = useCallback((id: string) => {
    setDismissedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      saveJsonSet(DISMISSED_NUDGES_KEY, next);
      return next;
    });
  }, []);

  return {
    permission,
    activeNudge,
    requestPermission,
    sendTestNotification,
    dismissNudge,
  };
}
