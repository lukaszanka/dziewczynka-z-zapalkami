import React from 'react';
import { ToastMessage } from '../../types/game';

interface ToastBannerProps {
  toasts: ToastMessage[];
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toasts }) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed top-[68px] left-1/2 -translate-x-1/2 z-[70] flex flex-col gap-2 items-center pointer-events-none w-[min(92vw,360px)]">
      {toasts.map((t) => {
        const tone =
          t.type === 'success'
            ? 'bg-emerald-600/95 border-emerald-200 text-white'
            : t.type === 'warning'
              ? 'bg-rose-600/95 border-rose-200 text-white'
              : t.type === 'reward'
                ? 'bg-amber-500/95 border-amber-100 text-amber-950'
                : 'bg-slate-800/95 border-slate-300 text-white';

        return (
          <div
            key={t.id}
            className={`px-4 py-2 rounded-2xl border-2 shadow-xl backdrop-blur-md text-center anim-pop-in ${tone}`}
          >
            <div className="font-display font-bold text-sm leading-tight">{t.text}</div>
            {t.subtext && <div className="text-[11px] font-bold opacity-90 mt-0.5">{t.subtext}</div>}
          </div>
        );
      })}
    </div>
  );
};
