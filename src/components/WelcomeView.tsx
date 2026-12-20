import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BellRinging,
  Buildings,
  CalendarBlank,
  CalendarCheck,
  ChartBar,
  Fire,
  GraduationCap,
  Target,
  User,
} from '@phosphor-icons/react';
import { ASSETS, COURSE_OPTIONS, SEMESTER_OPTIONS } from '../types';
import { AppSelectField, AppTextField } from './FormControls';
import { GoalPicker, GoogleLogo, SafeImage } from './UiPrimitives';

export interface OnboardingDraft {
  displayName: string;
  college: string;
  program: string;
  semesterLabel: string;
  targetAttendance: number;
}

interface WelcomeViewProps {
  busy: boolean;
  errorMsg: string | null;
  onGoogleSignIn: () => void;
  onGuestStart: (draft: OnboardingDraft) => void;
}

export function WelcomeView({ busy, errorMsg, onGoogleSignIn, onGuestStart }: WelcomeViewProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [displayName, setDisplayName] = useState('');
  const [college, setCollege] = useState('');
  const [courseChoice, setCourseChoice] = useState('B.Tech / B.E.');
  const [customCourse, setCustomCourse] = useState('');
  const [semesterLabel, setSemesterLabel] = useState('Semester 1');
  const [targetAttendance, setTargetAttendance] = useState(75);

  const handleGuestFinish = () => {
    const finalCourse =
      courseChoice === 'Other' ? customCourse.trim() || 'Other' : courseChoice;
    onGuestStart({
      displayName: displayName.trim() || 'Student',
      college: college.trim(),
      program: finalCourse,
      semesterLabel: semesterLabel.trim() || 'Semester 1',
      targetAttendance,
    });
  };

  return (
    <div className="min-h-[100dvh] bg-[#EEF2F6] dark:bg-[#090E17] flex justify-center">
      <main className="w-full max-w-[440px] min-h-[100dvh] bg-white dark:bg-[#0F1724] sm:shadow-[0_24px_80px_rgba(15,23,42,0.14)] flex flex-col justify-between px-5 pt-5 pb-8">
        {/* Top Progress Bar */}
        <div>
          <div className="flex items-center gap-3 mb-5">
            {step > 0 ? (
              <button
                type="button"
                aria-label="Previous step"
                onClick={() => setStep((s) => (s === 2 ? 1 : 0))}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <ArrowLeft weight="bold" className="w-5 h-5" />
              </button>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-[#18A83B] border-b-[3px] border-[#138A30] flex items-center justify-center text-white font-display font-bold text-base shrink-0">
                M
              </div>
            )}

            <div className="flex-1 h-2.5 rounded-full bg-[#EEF2F6] dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#18A83B] transition-all duration-300"
                style={{ width: `${((step + 1) / 3) * 100}%` }}
              />
            </div>

            {step < 2 ? (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-xs font-extrabold text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer whitespace-nowrap px-1"
              >
                Skip
              </button>
            ) : (
              <span className="text-[11px] font-extrabold text-[#18A83B] tabular-nums w-8 text-right">
                3/3
              </span>
            )}
          </div>

          {step === 0 && (
            <div className="animate-pop-in space-y-5">
              <div className="text-center">
                <span className="font-display text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                  MyScheduler
                </span>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
                  Your playful student planner for attendance, classes & streaks.
                </p>
              </div>

              <div className="rounded-3xl overflow-hidden border-2 border-[#D7ECFC] dark:border-[#1E3B56] bg-[#EAF6FF] dark:bg-[#132638]">
                <SafeImage
                  src={ASSETS.heroBanner}
                  alt="Student desk with planner, calendar, books, and checkmark"
                  className="w-full aspect-[16/9] object-cover"
                  fallbackLabel="MyScheduler"
                />
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-20 h-20 shrink-0 rounded-2xl bg-[#FFF7ED] dark:bg-[#2B1F14] border-2 border-[#FED7AA] dark:border-[#6B4423] p-1 flex items-center justify-center">
                  <SafeImage
                    src={ASSETS.mascotStudy}
                    alt="MyScheduler fox mascot holding a checklist"
                    className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-xl"
                    fallbackLabel="MS"
                  />
                </div>
                <div className="flex-1 bg-[#F7F9FB] dark:bg-[#161F2E] rounded-2xl p-3.5">
                  <p className="text-[15px] font-bold text-slate-800 dark:text-slate-100 leading-snug">
                    Stay ahead of every lecture, lab, and deadline — right in your pocket.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="animate-pop-in space-y-5">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto rounded-3xl bg-[#FFF7ED] dark:bg-[#2B1F14] p-2 mb-3">
                  <SafeImage
                    src={ASSETS.mascotCelebrate}
                    alt="Celebrating fox mascot"
                    className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl"
                    fallbackLabel="MS"
                  />
                </div>
                <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                  Built for real campus days
                </h1>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
                  Everything you need in one distraction-free mobile space.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    icon: CalendarCheck,
                    bg: 'bg-[#ECFDF0] dark:bg-[#10301C]',
                    color: 'text-[#18A83B]',
                    title: 'Timeline cards & quick notes',
                    desc: 'Tap any period to mark Present, Absent, Bunk, or Off with notes.',
                  },
                  {
                    icon: Target,
                    bg: 'bg-[#EFF8FF] dark:bg-[#0E2B42]',
                    color: 'text-[#0E9CE6]',
                    title: 'Smart skip calculator',
                    desc: 'Know immediately how many classes you can miss or must attend.',
                  },
                  {
                    icon: ChartBar,
                    bg: 'bg-[#F5F3FF] dark:bg-[#271B44]',
                    color: 'text-[#8B5CF6]',
                    title: 'Analysis & Student Records',
                    desc: 'Track 7-day momentum, lectures, labs, and calendars.',
                  },
                  {
                    icon: BellRinging,
                    bg: 'bg-[#FFFBEB] dark:bg-[#38270B]',
                    color: 'text-[#D97706]',
                    title: 'Smart reminders & dark mode',
                    desc: 'Choose your daily reminder time and protect your streak.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="card-tactile p-3.5 flex items-center gap-3.5">
                      <div className={`w-11 h-11 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center shrink-0`}>
                        <Icon weight="duotone" className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-display font-bold text-[15px] text-slate-900 dark:text-white leading-tight">
                          {item.title}
                        </h2>
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-pop-in space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-[#ECFDF0] dark:bg-[#10301C] text-[#18A83B] flex items-center justify-center shrink-0">
                  <Fire weight="duotone" className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                    Student record
                  </h1>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Optional for Google sign-in — used immediately for local start.
                  </p>
                </div>
              </div>

              <div className="space-y-3.5 pt-1">
                <AppTextField
                  id="ob-name"
                  label="Your name"
                  icon={User}
                  maxLength={60}
                  value={displayName}
                  onChange={setDisplayName}
                  placeholder="e.g. Priya Sharma"
                />

                <AppTextField
                  id="ob-college"
                  label="College / Institute"
                  icon={Buildings}
                  maxLength={100}
                  value={college}
                  onChange={setCollege}
                  placeholder="e.g. National Institute of Technology"
                />

                <AppSelectField
                  id="ob-course"
                  label="Course"
                  icon={GraduationCap}
                  value={courseChoice}
                  onChange={setCourseChoice}
                  options={COURSE_OPTIONS}
                  placeholder="Select your course"
                />

                {courseChoice === 'Other' && (
                  <AppTextField
                    id="ob-course-custom"
                    label="Enter course name"
                    icon={GraduationCap}
                    maxLength={80}
                    value={customCourse}
                    onChange={setCustomCourse}
                    placeholder="e.g. Integrated M.Sc"
                  />
                )}

                <AppSelectField
                  id="ob-sem"
                  label="Current semester"
                  icon={CalendarBlank}
                  value={semesterLabel}
                  onChange={setSemesterLabel}
                  options={SEMESTER_OPTIONS}
                  placeholder="Select current semester"
                />

                <div className="card-tactile p-3.5 space-y-2">
                  <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Target weight="duotone" className="w-4 h-4 text-[#18A83B]" />
                    Target attendance goal
                  </span>
                  <GoalPicker id="ob-goal" value={targetAttendance} onChange={setTargetAttendance} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom CTA Zone */}
        <div className="space-y-2.5 pt-5">
          {errorMsg && (
            <p className="text-xs font-bold text-[#BE123C] dark:text-[#FDA4AF] bg-[#FFF1F2] dark:bg-[#3B1520] rounded-xl px-3.5 py-2.5 text-center">
              {errorMsg}
            </p>
          )}

          {step < 2 ? (
            <>
              <button
                type="button"
                onClick={() => setStep((s) => (s === 0 ? 1 : 2))}
                className="btn-3d btn-3d-lg w-full min-h-[52px] px-5 rounded-2xl bg-[#18A83B] hover:bg-[#159935] border-b-[4px] border-[#138A30] text-white font-display font-bold text-base tracking-wide flex items-center justify-center gap-2 cursor-pointer"
              >
                {step === 0 ? 'Get started' : 'Set up student record'}
                <ArrowRight weight="bold" className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onGoogleSignIn}
                className="btn-3d w-full min-h-[48px] px-5 rounded-2xl bg-white dark:bg-[#161F2E] border-2 border-[#E5E9F0] dark:border-[#243248] border-b-[3px] text-slate-700 dark:text-slate-100 font-display font-bold text-sm flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                <GoogleLogo className="w-5 h-5" />
                I already have an account
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={onGoogleSignIn}
                className="btn-3d btn-3d-lg w-full min-h-[52px] px-5 rounded-2xl bg-white dark:bg-[#161F2E] border-2 border-[#CBD5E1] dark:border-[#334155] border-b-[4px] text-slate-900 dark:text-white font-display font-bold text-base tracking-wide flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                <GoogleLogo className="w-5 h-5" />
                {busy ? 'Signing in...' : 'Connect with Google'}
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={handleGuestFinish}
                className="btn-3d btn-3d-lg w-full min-h-[48px] px-5 rounded-2xl bg-[#EFF8FF] dark:bg-[#0E2B42] text-[#0A6DA3] dark:text-[#60C5FA] border-b-[3px] border-[#B8E1FA] dark:border-[#1B4B72] font-display font-bold text-[15px] cursor-pointer disabled:opacity-60"
              >
                Start locally with this record
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
