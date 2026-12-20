import {
  ArrowCounterClockwise,
  Bell,
  BellRinging,
  CalendarBlank,
  CaretLeft,
  CaretRight,
  Clock,
  Confetti,
  DownloadSimple,
  FileText,
  Fire,
  Moon,
  ShieldWarning,
  SignOut,
  Sun,
  Target,
} from '@phosphor-icons/react';
import type { NotificationPermissionState } from '../hooks/useSmartReminders';
import {
  type AppPreferences,
  formatTime12h,
  type UserProfile,
} from '../types';
import { AppPickerField } from './FormControls';
import { PWAInstallCard } from './PWAWidgets';
import { GoalPicker } from './UiPrimitives';

interface SettingsViewProps {
  profile: UserProfile;
  prefs: AppPreferences;
  isGuest: boolean;
  notificationPermission: NotificationPermissionState;
  pwa: {
    isInstallable: boolean;
    isInstalled: boolean;
    isIOS: boolean;
    onInstall: () => void;
    onOpenIOSGuide: () => void;
  };
  onRequestNotificationPermission: () => void;
  onSendTestNotification: () => void;
  onBack: () => void;
  onUpdatePrefs: (patch: Partial<AppPreferences>) => void;
  onUpdateTarget: (target: number) => void;
  onOpenRecords: () => void;
  onExportData: () => void;
  onResetGuestData: () => void;
  onSignOut: () => void;
}

function ToggleSwitch({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
        checked ? 'bg-[#18A83B]' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export function SettingsView({
  profile,
  prefs,
  isGuest,
  notificationPermission,
  pwa,
  onRequestNotificationPermission,
  onSendTestNotification,
  onBack,
  onUpdatePrefs,
  onUpdateTarget,
  onOpenRecords,
  onExportData,
  onResetGuestData,
  onSignOut,
}: SettingsViewProps) {
  const isDark = prefs.theme === 'dark';

  return (
    <div className="px-4 pt-3 pb-8 space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-10 h-10 -ml-1 rounded-2xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <CaretLeft weight="bold" className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white leading-tight">
            Settings
          </h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Appearance, reminders & preferences
          </p>
        </div>
      </div>

      {/* Appearance: Light / Dark Mode */}
      <section className="card-tactile p-4 bg-white dark:bg-[#161F2E] space-y-3">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Appearance
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onUpdatePrefs({ theme: 'light' })}
            className={`btn-3d min-h-[54px] rounded-2xl font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer ${
              !isDark
                ? 'bg-[#FFF7ED] border-2 border-[#FDBA74] border-b-[4px] text-[#C2410C]'
                : 'bg-slate-800/70 border-2 border-slate-700 border-b-[3px] text-slate-300'
            }`}
          >
            <Sun weight="duotone" className="w-5 h-5" />
            Light
          </button>
          <button
            type="button"
            onClick={() => onUpdatePrefs({ theme: 'dark' })}
            className={`btn-3d min-h-[54px] rounded-2xl font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer ${
              isDark
                ? 'bg-[#1D2F4C] border-2 border-[#3B82F6] border-b-[4px] text-[#93C5FD]'
                : 'bg-[#F7F9FB] border-2 border-[#E5E9F0] border-b-[3px] text-slate-600'
            }`}
          >
            <Moon weight="duotone" className="w-5 h-5" />
            Dark
          </button>
        </div>
      </section>

      {/* Install Phone App (PWA) */}
      <PWAInstallCard
        isInstallable={pwa.isInstallable}
        isInstalled={pwa.isInstalled}
        isIOS={pwa.isIOS}
        onInstall={pwa.onInstall}
        onOpenIOSGuide={pwa.onOpenIOSGuide}
      />

      {/* Smart Reminders */}
      <section className="card-tactile p-4 bg-white dark:bg-[#161F2E] space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#EFF8FF] dark:bg-[#0E2B42] text-[#0E9CE6] flex items-center justify-center shrink-0">
              <Bell weight="duotone" className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-[15px] font-bold text-slate-900 dark:text-white leading-tight">
                Smart reminders
              </h2>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Daily check-in & upcoming class alerts
              </p>
            </div>
          </div>
          <ToggleSwitch
            checked={prefs.smartReminders}
            label="Toggle smart reminders"
            onChange={(next) => onUpdatePrefs({ smartReminders: next })}
          />
        </div>

        <div
          className={`space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800 transition-opacity ${
            prefs.smartReminders ? 'opacity-100' : 'opacity-45 pointer-events-none'
          }`}
        >
          <AppPickerField
            id="settings-reminder-time"
            label={`Daily reminder time · ${formatTime12h(prefs.reminderTime)}`}
            type="time"
            icon={Clock}
            value={prefs.reminderTime}
            onChange={(val) => onUpdatePrefs({ reminderTime: val })}
          />

          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-2">
              Notify before class
            </p>
            <div className="grid grid-cols-3 gap-2">
              {([10, 15, 30] as const).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onUpdatePrefs({ reminderLeadMinutes: mins })}
                  className={`min-h-[40px] rounded-xl font-display font-bold text-xs cursor-pointer transition-colors tabular-nums ${
                    prefs.reminderLeadMinutes === mins
                      ? 'bg-[#0E9CE6] text-white'
                      : 'bg-[#F7F9FB] dark:bg-[#0E1624] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <BellRinging weight="duotone" className="w-4 h-4 text-[#0E9CE6]" />
                  Browser alerts
                </p>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {notificationPermission === 'granted'
                    ? 'Active on this device'
                    : notificationPermission === 'denied'
                      ? 'Blocked — allow in browser site settings'
                      : notificationPermission === 'unsupported'
                        ? 'Not supported in this browser (in-app nudges stay active)'
                        : 'Allow alerts for upcoming classes'}
                </p>
              </div>
              {notificationPermission === 'default' && (
                <button
                  type="button"
                  onClick={onRequestNotificationPermission}
                  className="btn-3d min-h-[38px] px-3 rounded-xl bg-[#0E9CE6] border-b-[3px] border-[#0A7BB8] text-white font-display font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
                >
                  Enable
                </button>
              )}
              {notificationPermission === 'granted' && (
                <span className="text-[11px] font-extrabold text-[#127D2C] dark:text-[#5BE07E] shrink-0">
                  Enabled
                </span>
              )}
            </div>

            {notificationPermission !== 'unsupported' && notificationPermission !== 'denied' && (
              <button
                type="button"
                onClick={onSendTestNotification}
                className="btn-3d w-full min-h-[40px] rounded-xl bg-[#EFF8FF] dark:bg-[#0E2B42] border border-[#B8E1FA] dark:border-[#1B4B72] border-b-[3px] text-[#0A6DA3] dark:text-[#60C5FA] font-display font-bold text-xs cursor-pointer"
              >
                Send test alert
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Alerts & Academic Goals */}
      <section className="card-tactile p-4 bg-white dark:bg-[#161F2E] space-y-4">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Study preferences
        </h2>

        <div className="space-y-2.5">
          <span className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Target weight="duotone" className="w-5 h-5 text-[#18A83B]" />
            Default attendance goal
          </span>
          <GoalPicker
            id="settings-goal"
            value={profile.targetAttendance}
            onChange={onUpdateTarget}
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldWarning weight="duotone" className="w-5 h-5 text-[#EF4444] shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">
                Low-attendance warnings
              </p>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Alert when a subject drops below goal
              </p>
            </div>
          </div>
          <ToggleSwitch
            checked={prefs.lowAttendanceAlerts}
            label="Toggle low attendance warnings"
            onChange={(next) => onUpdatePrefs({ lowAttendanceAlerts: next })}
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <Fire weight="duotone" className="w-5 h-5 text-[#F97316] shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">
                Streak saver nudge
              </p>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Protect your daily study streak
              </p>
            </div>
          </div>
          <ToggleSwitch
            checked={prefs.streakReminders}
            label="Toggle streak saver nudge"
            onChange={(next) => onUpdatePrefs({ streakReminders: next })}
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <Confetti weight="duotone" className="w-5 h-5 text-[#8B5CF6] shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">
                Celebration pops
              </p>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Confetti &amp; feedback toast on check-ins
              </p>
            </div>
          </div>
          <ToggleSwitch
            checked={prefs.celebrationEffects}
            label="Toggle celebration pops"
            onChange={(next) => onUpdatePrefs({ celebrationEffects: next })}
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <CalendarBlank weight="duotone" className="w-5 h-5 text-[#0E9CE6]" />
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Week starts on
            </span>
          </div>
          <div className="inline-flex gap-1 p-0.5 rounded-xl bg-[#EEF2F6] dark:bg-[#0E1624]">
            <button
              type="button"
              onClick={() => onUpdatePrefs({ weekStartsOn: 1 })}
              className={`min-h-[34px] px-3 rounded-lg font-display font-bold text-xs cursor-pointer ${
                prefs.weekStartsOn === 1
                  ? 'bg-white dark:bg-[#1E2C42] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Mon
            </button>
            <button
              type="button"
              onClick={() => onUpdatePrefs({ weekStartsOn: 0 })}
              className={`min-h-[34px] px-3 rounded-lg font-display font-bold text-xs cursor-pointer ${
                prefs.weekStartsOn === 0
                  ? 'bg-white dark:bg-[#1E2C42] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Sun
            </button>
          </div>
        </div>
      </section>

      {/* Data & Records */}
      <section className="card-tactile p-2 bg-white dark:bg-[#161F2E] divide-y divide-slate-100 dark:divide-slate-800">
        <button
          type="button"
          onClick={onOpenRecords}
          className="w-full min-h-[50px] px-3 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl"
        >
          <span className="flex items-center gap-3 text-sm font-bold text-slate-800 dark:text-slate-100">
            <FileText weight="duotone" className="w-5 h-5 text-[#0E9CE6]" />
            Student Records
          </span>
          <CaretRight weight="bold" className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onExportData}
          className="w-full min-h-[50px] px-3 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl"
        >
          <span className="flex items-center gap-3 text-sm font-bold text-slate-800 dark:text-slate-100">
            <DownloadSimple weight="duotone" className="w-5 h-5 text-[#18A83B]" />
            Export schedule backup (JSON)
          </span>
          <CaretRight weight="bold" className="w-4 h-4 text-slate-400" />
        </button>

        {isGuest && (
          <button
            type="button"
            onClick={onResetGuestData}
            className="w-full min-h-[50px] px-3 flex items-center justify-between text-left cursor-pointer hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl"
          >
            <span className="flex items-center gap-3 text-sm font-bold text-[#BE123C] dark:text-[#FDA4AF]">
              <ArrowCounterClockwise weight="duotone" className="w-5 h-5" />
              Reset local guest data
            </span>
            <CaretRight weight="bold" className="w-4 h-4 text-slate-400" />
          </button>
        )}
      </section>

      <button
        type="button"
        onClick={onSignOut}
        className="btn-3d w-full min-h-[48px] px-4 rounded-2xl bg-white dark:bg-[#161F2E] border-2 border-[#E5E9F0] dark:border-[#243248] border-b-[3px] text-[#BE123C] dark:text-[#FDA4AF] font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        <SignOut weight="duotone" className="w-5 h-5" />
        {isGuest ? 'Leave guest preview' : 'Sign out'}
      </button>
    </div>
  );
}
