import React from 'react';
import { Crown, Settings } from 'lucide-react';
import { getXpForNextLevel } from '../../data/gameContent';
import { gameAudio } from '../../services/audio';
import { CoinIcon, DiamondIcon, StarBadgeIcon } from '../artwork/Icons';

interface TopHudProps {
  coins: number;
  diamonds: number;
  level: number;
  xp: number;
  isVip: boolean;
  onOpenSettings: () => void;
  onOpenShop: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  coins,
  diamonds,
  level,
  xp,
  isVip,
  onOpenSettings,
  onOpenShop,
}) => {
  const needed = getXpForNextLevel(level);
  const xpPct = Math.min(100, Math.round((xp / needed) * 100));

  return (
    <header className="relative z-30 flex items-center justify-between gap-2 px-2.5 sm:px-4 py-2 pt-safe bg-gradient-to-b from-[#1e2d44]/92 via-[#23354f]/88 to-[#23354f]/65 backdrop-blur-md border-b border-white/15">
      {/* Level + XP bar */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="relative w-9 h-9 flex items-center justify-center">
          <StarBadgeIcon className="w-9 h-9 drop-shadow" />
          <span className="absolute font-display text-xs font-extrabold text-amber-950 leading-none pt-0.5 tabular-nums">
            {level}
          </span>
        </div>
        <div className="hidden xs:flex sm:flex flex-col w-14 sm:w-20">
          <span className="text-[10px] font-bold text-amber-100 leading-tight whitespace-nowrap">
            Poziom {level}
          </span>
          <div className="h-1.5 w-full rounded-full bg-black/35 overflow-hidden mt-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-300 to-orange-400 transition-transform origin-left duration-300"
              style={{ transform: `scaleX(${xpPct / 100})` }}
            />
          </div>
        </div>
      </div>

      {/* Balances */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={() => {
            gameAudio.playClick();
            onOpenShop();
          }}
          className="flex items-center gap-1.5 h-9 pl-1 pr-2.5 rounded-full bg-[#152030]/80 border-2 border-amber-300/70 shadow-inner active:scale-95 transition-transform cursor-pointer"
          aria-label={`Monety: ${coins}`}
        >
          <CoinIcon className="w-6 h-6 shrink-0" />
          <span className="font-display font-bold text-sm text-amber-100 tabular-nums whitespace-nowrap">
            {coins.toLocaleString('pl-PL')}
          </span>
        </button>

        <button
          onClick={() => {
            gameAudio.playClick();
            onOpenShop();
          }}
          className="flex items-center gap-1.5 h-9 pl-1 pr-2.5 rounded-full bg-[#152030]/80 border-2 border-sky-300/70 shadow-inner active:scale-95 transition-transform cursor-pointer"
          aria-label={`Diamenty: ${diamonds}`}
        >
          <DiamondIcon className="w-5 h-5 shrink-0" />
          <span className="font-display font-bold text-sm text-sky-100 tabular-nums whitespace-nowrap">
            {diamonds.toLocaleString('pl-PL')}
          </span>
        </button>

        {isVip && (
          <div
            className="hidden sm:flex items-center gap-1 h-8 px-2 rounded-full bg-amber-400/20 border border-amber-300/60 text-amber-200 text-xs font-bold"
            title="Aktywny pakiet VIP"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>VIP</span>
          </div>
        )}
      </div>

      {/* Settings button */}
      <button
        onClick={() => {
          gameAudio.playClick();
          onOpenSettings();
        }}
        className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 flex items-center justify-center text-amber-50 active:scale-95 transition-transform shrink-0 cursor-pointer"
        aria-label="Ustawienia"
      >
        <Settings className="w-5 h-5" />
      </button>
    </header>
  );
};
