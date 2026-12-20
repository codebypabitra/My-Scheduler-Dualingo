import {
  CheckCircle,
  DeviceMobile,
  DownloadSimple,
  Export,
  PlusSquare,
  WifiSlash,
  X,
} from '@phosphor-icons/react';
import { BottomSheet } from './UiPrimitives';

export function OfflineBanner({ isOnline }: { isOnline: boolean }) {
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="px-4 py-2 bg-[#FFFBEB] dark:bg-[#38270B] border-b border-[#FDE68A] dark:border-[#5D4110] flex items-center gap-2 text-xs font-bold text-[#B45309] dark:text-[#FCD34D]"
    >
      <WifiSlash weight="duotone" className="w-4 h-4 shrink-0" />
      <span className="truncate">Offline — changes will sync when back online</span>
    </div>
  );
}

interface IOSInstallSheetProps {
  open: boolean;
  onClose: () => void;
}

export function IOSInstallSheet({ open, onClose }: IOSInstallSheetProps) {
  return (
    <BottomSheet open={open} title="Add to Home Screen" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          Install MyScheduler on your iPhone or iPad for full-screen access and offline support.
        </p>

        <ol className="space-y-3">
          <li className="flex items-start gap-3 p-3 rounded-2xl bg-[#F7F9FB] dark:bg-[#0E1624] border border-[#E5E9F0] dark:border-[#243248]">
            <span className="w-9 h-9 rounded-xl bg-[#EFF8FF] dark:bg-[#0E2B42] text-[#0E9CE6] flex items-center justify-center shrink-0">
              <Export weight="duotone" className="w-5 h-5" />
            </span>
            <div>
              <p className="font-display font-bold text-sm text-slate-900 dark:text-white">
                1. Tap the Share button
              </p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Look at the bottom toolbar in Safari.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3 p-3 rounded-2xl bg-[#F7F9FB] dark:bg-[#0E1624] border border-[#E5E9F0] dark:border-[#243248]">
            <span className="w-9 h-9 rounded-xl bg-[#ECFDF0] dark:bg-[#10301C] text-[#18A83B] flex items-center justify-center shrink-0">
              <PlusSquare weight="duotone" className="w-5 h-5" />
            </span>
            <div>
              <p className="font-display font-bold text-sm text-slate-900 dark:text-white">
                2. Select &ldquo;Add to Home Screen&rdquo;
              </p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Scroll down the share sheet if needed.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3 p-3 rounded-2xl bg-[#F7F9FB] dark:bg-[#0E1624] border border-[#E5E9F0] dark:border-[#243248]">
            <span className="w-9 h-9 rounded-xl bg-[#F5F3FF] dark:bg-[#271B44] text-[#8B5CF6] flex items-center justify-center shrink-0">
              <DeviceMobile weight="duotone" className="w-5 h-5" />
            </span>
            <div>
              <p className="font-display font-bold text-sm text-slate-900 dark:text-white">
                3. Tap Add in the top right
              </p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                MyScheduler will launch like a native phone app.
              </p>
            </div>
          </li>
        </ol>

        <button
          type="button"
          onClick={onClose}
          className="btn-3d btn-3d-lg w-full min-h-[48px] rounded-2xl bg-[#0E9CE6] border-b-[4px] border-[#0A7BB8] text-white font-display font-bold text-sm cursor-pointer"
        >
          Got it
        </button>
      </div>
    </BottomSheet>
  );
}

interface TodayInstallPromptProps {
  isInstallable: boolean;
  isIOS: boolean;
  dismissed: boolean;
  onInstall: () => void;
  onOpenIOSGuide: () => void;
  onDismiss: () => void;
}

export function TodayInstallPrompt({
  isInstallable,
  isIOS,
  dismissed,
  onInstall,
  onOpenIOSGuide,
  onDismiss,
}: TodayInstallPromptProps) {
  if (dismissed || (!isInstallable && !isIOS)) return null;

  return (
    <section className="card-tactile p-3.5 bg-[#ECFDF0] dark:bg-[#10301C] border-[#B6EBC3] dark:border-[#1E5631] flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-[#18A83B] text-white flex items-center justify-center shrink-0 border-b-[3px] border-[#138A30]">
        <DownloadSimple weight="bold" className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-display font-bold text-sm text-slate-900 dark:text-white leading-tight">
          Install MyScheduler
        </p>
        <p className="text-[11px] font-semibold text-[#127D2C] dark:text-[#5BE07E]">
          Use offline from your home screen
        </p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={isInstallable ? onInstall : onOpenIOSGuide}
          className="btn-3d min-h-[38px] px-3 rounded-xl bg-[#18A83B] border-b-[3px] border-[#138A30] text-white font-display font-bold text-xs cursor-pointer whitespace-nowrap"
        >
          {isInstallable ? 'Install' : 'How'}
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss install prompt"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
        >
          <X weight="bold" className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}

interface PWAInstallCardProps {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => void;
  onOpenIOSGuide: () => void;
}

export function PWAInstallCard({
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
  onOpenIOSGuide,
}: PWAInstallCardProps) {
  return (
    <section className="card-tactile p-4 bg-white dark:bg-[#161F2E] space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#ECFDF0] dark:bg-[#10301C] text-[#18A83B] flex items-center justify-center shrink-0">
          {isInstalled ? (
            <CheckCircle weight="fill" className="w-5 h-5" />
          ) : (
            <DeviceMobile weight="duotone" className="w-5 h-5" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[15px] font-bold text-slate-900 dark:text-white leading-tight">
            {isInstalled ? 'Installed on device' : 'Install phone app'}
          </h2>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isInstalled
              ? 'Running offline-ready from your home screen'
              : 'Launch full screen with offline schedule access'}
          </p>
        </div>
      </div>

      {!isInstalled && (
        <button
          type="button"
          onClick={isInstallable ? onInstall : onOpenIOSGuide}
          className="btn-3d w-full min-h-[44px] px-4 rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <DownloadSimple weight="bold" className="w-4 h-4" />
          {isInstallable
            ? 'Install MyScheduler'
            : isIOS
              ? 'Show iPhone install steps'
              : 'How to install on your phone'}
        </button>
      )}
    </section>
  );
}
