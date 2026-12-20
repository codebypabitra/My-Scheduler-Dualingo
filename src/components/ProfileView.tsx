import {
  BookOpen,
  CaretLeft,
  CaretRight,
  FileText,
  GearSix,
  PencilSimple,
  SignOut,
  Sparkle,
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
    <div className="px-4 pt-3 pb-8 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="w-10 h-10 -ml-1 rounded-2xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <CaretLeft weight="bold" className="w-5 h-5" />
          </button>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Profile
          </h1>
        </div>
        <button
          type="button"
          onClick={onEditProfile}
          className="btn-3d min-h-[40px] px-3.5 rounded-xl bg-white dark:bg-[#161F2E] border-2 border-[#E5E9F0] dark:border-[#243248] border-b-[3px] text-slate-700 dark:text-slate-200 font-display font-bold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <PencilSimple weight="duotone" className="w-4 h-4" />
          Edit
        </button>
      </div>

      {/* Hero Student Card */}
      <section className="card-tactile p-5 bg-white dark:bg-[#161F2E] text-center">
        <div className="w-24 h-24 mx-auto rounded-3xl bg-[#FFF7ED] dark:bg-[#2B1F14] border-2 border-[#FED7AA] dark:border-[#6B4423] p-1.5 mb-3">
          <SafeImage
            src={profile.streakCount >= 3 ? ASSETS.mascotCelebrate : ASSETS.mascotStudy}
            alt="Student avatar mascot"
            className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl"
            fallbackLabel={profile.displayName.slice(0, 2).toUpperCase()}
          />
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          {profile.displayName}
        </h2>
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-0.5">
          {profile.studentId ? `${profile.studentId} · ` : ''}
          {profile.program || 'Student'} · {profile.semesterLabel || 'Current Term'}
        </p>
        {profile.email && !isGuest && (
          <p className="text-[11px] font-semibold text-slate-400 mt-1">{profile.email}</p>
        )}
      </section>

      {/* 3-Column Stats */}
      <section className="grid grid-cols-3 gap-2.5 tabular-nums">
        <div className="card-tactile p-3 bg-white dark:bg-[#161F2E] text-center">
          <SafeImage
            src={ASSETS.streakFlame}
            alt="Streak"
            className="w-7 h-7 mx-auto object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-full mb-1"
            fallbackLabel="F"
          />
          <p className="font-display text-xl font-bold text-slate-900 dark:text-white leading-none">
            {profile.streakCount}
          </p>
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">Day streak</p>
        </div>

        <div className="card-tactile p-3 bg-white dark:bg-[#161F2E] text-center">
          <Sparkle weight="fill" className="w-6 h-6 mx-auto text-[#0E9CE6] mb-1.5" />
          <p className="font-display text-xl font-bold text-slate-900 dark:text-white leading-none">
            {profile.xp}
          </p>
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">Total XP</p>
        </div>

        <div className="card-tactile p-3 bg-white dark:bg-[#161F2E] text-center">
          <Target weight="duotone" className="w-6 h-6 mx-auto text-[#18A83B] mb-1.5" />
          <p className="font-display text-xl font-bold text-slate-900 dark:text-white leading-none">
            {profile.targetAttendance}%
          </p>
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">Goal</p>
        </div>
      </section>

      {/* Quick Navigation Rows */}
      <section className="card-tactile p-2 bg-white dark:bg-[#161F2E] divide-y divide-slate-100 dark:divide-slate-800">
        <button
          type="button"
          onClick={onOpenRecords}
          className="w-full min-h-[50px] px-3 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl"
        >
          <span className="flex items-center gap-3 text-sm font-bold text-slate-800 dark:text-slate-100">
            <FileText weight="duotone" className="w-5 h-5 text-[#0E9CE6]" />
            Student Records ({subjects.length} subjects · {completedTasks} done)
          </span>
          <CaretRight weight="bold" className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full min-h-[50px] px-3 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl"
        >
          <span className="flex items-center gap-3 text-sm font-bold text-slate-800 dark:text-slate-100">
            <GearSix weight="duotone" className="w-5 h-5 text-[#8B5CF6]" />
            Settings & Reminders
          </span>
          <CaretRight weight="bold" className="w-4 h-4 text-slate-400" />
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
  );
}
