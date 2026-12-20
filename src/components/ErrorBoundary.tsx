import React from 'react';
import { ASSETS } from '../types';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Something went wrong.' };
  }

  componentDidCatch(error: Error) {
    console.error('MyScheduler ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-[#EEF2F6] flex items-center justify-center p-4">
          <div className="w-full max-w-[400px] card-tactile p-6 text-center bg-white">
            <img
              src={ASSETS.emptyFox}
              alt="Fox resting on books"
              className="w-28 h-28 mx-auto object-contain mix-blend-multiply mb-3"
              referrerPolicy="no-referrer"
            />
            <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
              Oops, hit a tiny snag
            </h1>
            <p className="text-sm text-slate-600 mb-5 break-words">
              Please reload the app to get back to your schedule.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-3d btn-3d-lg w-full py-3.5 px-5 rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-base tracking-wide cursor-pointer"
            >
              Reload MyScheduler
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
