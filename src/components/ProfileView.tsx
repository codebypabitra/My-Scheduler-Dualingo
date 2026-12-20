import {
  BookOpen,
  Buildings,
  CalendarBlank,
  CaretLeft,
  CaretRight,
  EnvelopeSimple,
  FileText,
  GearSix,
  GraduationCap,
  PencilSimple,
  SignOut,
  Target,
} from '@phosphor-icons/react';
import {
  ASSETS,
  type Subject,
  type TaskItem,
  type UserProfile,
} from '../types';
import { GoogleLogo, SafeImage } from './UiPrimitives';

interface ProfileViewProps {
  profile: UserProfile;
  isGuest: boolean;
  subjects: Subject[];
  tasks: TaskItem[];
  seeding: boolean;
  onBack: () => void;
  onEditProfile: () => void;
  onOpenSettings: () => void;
  onOpenRecords: () => void;
  onLoadStarter: () => void;
  onSwitchToGoogle: () => void;
  onSignOut: () => void;
}

export function ProfileView({
  profile,
  isGuest,
  subjects,
  tasks,
  seeding,
  onBack,
  onEditProfile,
  onOpenSettings,
  onOpenRecords,
  onLoadStarter,
  onSwitchToGoogle,
  onSignOut,
}: ProfileViewProps) {
  const completedTasks = tasks.filter((t) => t.completed).length;

  return (
    <div className="pb-10">
      {/* Android Sticky Top App Bar */}
      <header className="sticky top-0 z-20 px-4 pt-3 pb-2.5 bg-white/95 dark:bg-[#0F1724]/95 backdrop-blur-xl shadow-[0_1px_0_rgba(15,23,42,0.05)] dark:shadow-[0_1px_0_rgba(255,255,255,0.05)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="w-10 h-10 -ml-1 rounded-2xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all cursor-pointer"
          >
            <CaretLeft weight="bold" className="w-5 h-5" />
          </button>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white truncate">
            Profile
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open settings"
          className="w-10 h-10 rounded-2xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all cursor-pointer"
        >
          <GearSix weight="duotone" className="w-5 h-5" />
        </button>
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* Elevated Hero Identity Card */}
        <section className="card-tactile overflow-hidden bg-white dark:bg-[#161F2E]">
          <div className="h-20 bg-gradient-to-br from-[#0E9CE6] via-[#22B8CF] to-[#18A83B] dark:from-[#0C4A6E] dark:via-[#0F766E] dark:to-[#14532D] relative">
            <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/15" />
            <div className="absolute left-8 -bottom-4 w-16 h-16 rounded-full bg-white/10" />
          </div>

          <div className="px-5 pb-5">
            <div className="flex items-end justify-between -mt-12 mb-3">
              <div className="relative">
                <div className="w-24 h-24 rounded-3xl bg-[#FFF7ED] dark:bg-[#2B1F14] border-4 border-white dark:border-[#161F2E] shadow-md p-1.5">
                  <SafeImage
                    src={profile.streakCount >= 3 ? ASSETS.mascotCelebrate : ASSETS.mascotStudy}
                    alt="Student avatar mascot"
                    className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl"
                    fallbackLabel={profile.displayName.slice(0, 2).toUpperCase()}
                  />
                </div>
                <button
                  type="button"
                  onClick={onEditProfile}
                  aria-label="Edit profile details"
                  className="btn-3d absolute -right-1 -bottom-1 w-8 h-8 rounded-xl bg-[#0E9CE6] border-2 border-white dark:border-[#161F2E] border-b-[3px] text-white flex items-center justify-center shadow-sm cursor-pointer"
                >
                  <PencilSimple weight="bold" className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={onEditProfile}
                className="btn-3d min-h-[38px] px-3.5 rounded-xl bg-[#F4F6FA] dark:bg-[#0E1624] border-2 border-[#E5E9F2] dark:border-[#243248] border-b-[3px] text-slate-700 dark:text-slate-200 font-display font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <PencilSimple weight="duotone" className="w-4 h-4 text-[#0E9CE6]" />
                Edit profile
              </button>
            </div>

            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white leading-tight">
              {profile.displayName}
            </h2>
            <p className="text-[13px] font-bold text-slate-600 dark:text-slate-300 mt-0.5">
              {profile.program || 'Course not set'} · {profile.semesterLabel || 'Semester not set'}
            </p>
            {profile.college?.trim() && (
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1.5">
                <Buildings weight="duotone" className="w-4 h-4 text-[#0E9CE6] shrink-0" />
                <span className="truncate">{profile.college}</span>
              </p>
            )}
            {profile.email && !isGuest && (
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1.5 mt-1">
                <EnvelopeSimple weight="duotone" className="w-4 h-4 shrink-0" />
                <span className="truncate">{profile.email}</span>
              </p>
            )}
          </div>
        </section>

        {/* 3-Column Stats Strip */}
        <section className="grid grid-cols-3 gap-2.5 tabular-nums">
          <div className="card-tactile p-3.5 bg-white dark:bg-[#161F2E] flex flex-col items-center text-center">
            <div className="w-9 h-9 rounded-xl bg-[#FFF7ED] dark:bg-[#3A220D] flex items-center justify-center mb-1.5">
              <SafeImage
                src={ASSETS.streakFlame}
                alt="Streak"
                className="w-6 h-6 object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-full"
                fallbackLabel="F"
              />
            </div>
            <p className="font-display text-xl font-bold text-slate-900 dark:text-white leading-none">
              {profile.streakCount}
            </p>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">
              Day streak
            </p>
          </div>

          <div className="card-tactile p-3.5 bg-white dark:bg-[#161F2E] flex flex-col items-center text-center">
            <div className="w-9 h-9 rounded-xl bg-[#EFF8FF] dark:bg-[#0E2B42] text-[#0E9CE6] flex items-center justify-center mb-1.5">
              <BookOpen weight="duotone" className="w-5 h-5" />
            </div>
            <p className="font-display text-xl font-bold text-slate-900 dark:text-white leading-none">
              {subjects.length}
            </p>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">
              Subjects
            </p>
          </div>

          <div className="card-tactile p-3.5 bg-white dark:bg-[#161F2E] flex flex-col items-center text-center">
            <div className="w-9 h-9 rounded-xl bg-[#ECFDF0] dark:bg-[#10301C] text-[#18A83B] flex items-center justify-center mb-1.5">
              <Target weight="duotone" className="w-5 h-5" />
            </div>
            <p className="font-display text-xl font-bold text-slate-900 dark:text-white leading-none">
              {profile.targetAttendance}%
            </p>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">
              Goal
            </p>
          </div>
        </section>

        {/* Structured Academic Details Card */}
        <section className="card-tactile bg-white dark:bg-[#161F2E] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Academic details
            </h3>
            <button
              type="button"
              onClick={onEditProfile}
              className="text-xs font-extrabold text-[#0E9CE6] hover:text-[#0A7BB8] cursor-pointer"
            >
              Update
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <button
              type="button"
              onClick={onEditProfile}
              className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-[#EFF8FF] dark:bg-[#0E2B42] text-[#0E9CE6] flex items-center justify-center shrink-0">
                <Buildings weight="duotone" className="w-5 h-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-slate-400">
                  College / Institute
                </p>
                <p className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                  {profile.college?.trim() || 'Tap to add your college'}
                </p>
              </div>
              <CaretRight weight="bold" className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onEditProfile}
              className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-[#F5F3FF] dark:bg-[#271B44] text-[#8B5CF6] flex items-center justify-center shrink-0">
                <GraduationCap weight="duotone" className="w-5 h-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-slate-400">
                  Course
                </p>
                <p className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                  {profile.program || 'Tap to select course'}
                </p>
              </div>
              <CaretRight weight="bold" className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onEditProfile}
              className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-[#ECFDF0] dark:bg-[#10301C] text-[#18A83B] flex items-center justify-center shrink-0">
                <CalendarBlank weight="duotone" className="w-5 h-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-slate-400">
                  Current semester
                </p>
                <p className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                  {profile.semesterLabel || 'Tap to select semester'}
                </p>
              </div>
              <CaretRight weight="bold" className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
            </button>
          </div>
        </section>

        {/* Quick Navigation Rows */}
        <section className="card-tactile p-1.5 bg-white dark:bg-[#161F2E] divide-y divide-slate-100 dark:divide-slate-800">
          <button
            type="button"
            onClick={onOpenRecords}
            className="w-full min-h-[56px] px-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl transition-colors"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-[#EFF8FF] dark:bg-[#0E2B42] text-[#0E9CE6] flex items-center justify-center shrink-0">
                <FileText weight="duotone" className="w-5 h-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  Student Records
                </span>
                <span className="block text-[11.5px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'} · {completedTasks} tasks done
                </span>
              </span>
            </span>
            <CaretRight weight="bold" className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full min-h-[56px] px-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl transition-colors"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-[#F5F3FF] dark:bg-[#271B44] text-[#8B5CF6] flex items-center justify-center shrink-0">
                <GearSix weight="duotone" className="w-5 h-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  Settings & Reminders
                </span>
                <span className="block text-[11.5px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                  Theme, notifications & week start
                </span>
              </span>
            </span>
            <CaretRight weight="bold" className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        </section>

        {subjects.length === 0 && (
          <button
            type="button"
            disabled={seeding}
            onClick={onLoadStarter}
            className="btn-3d btn-3d-lg w-full min-h-[48px] px-4 rounded-2xl bg-[#0E9CE6] border-b-[4px] border-[#0A7BB8] text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <BookOpen weight="duotone" className="w-5 h-5" />
            {seeding ? 'Loading sample semester...' : 'Load sample semester'}
          </button>
        )}

        <section className="space-y-2.5 pt-1">
          {isGuest && (
            <button
              type="button"
              onClick={onSwitchToGoogle}
              className="btn-3d btn-3d-lg w-full min-h-[50px] px-4 rounded-2xl bg-white dark:bg-[#161F2E] border-2 border-[#CBD5E1] dark:border-[#334155] border-b-[4px] text-slate-900 dark:text-white font-display font-bold text-[15px] flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <GoogleLogo className="w-5 h-5" />
              Connect with Google
            </button>
          )}

          <button
            type="button"
            onClick={onSignOut}
            className="btn-3d w-full min-h-[46px] px-4 rounded-2xl bg-white dark:bg-[#161F2E] border-2 border-[#E5E9F0] dark:border-[#243248] border-b-[3px] text-[#BE123C] dark:text-[#FDA4AF] font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <SignOut weight="duotone" className="w-5 h-5" />
            {isGuest ? 'Leave guest preview' : 'Sign out'}
          </button>
        </section>
      </div>
    </div>
  );
}
