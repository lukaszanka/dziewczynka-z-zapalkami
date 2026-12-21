import React from 'react';
import { Sparkles } from 'lucide-react';
import { CharacterPortrait } from '../artwork/Characters';
import { StarBadgeIcon } from '../artwork/Icons';

interface ChapterCompleteModalProps {
  onClose: () => void;
}

export const ChapterCompleteModal: React.FC<ChapterCompleteModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center bg-[#101c2e]/80 backdrop-blur-sm p-4">
      <div className="game-panel w-full max-w-md rounded-3xl p-6 text-center anim-pop-in">
        <div className="flex justify-center gap-1 mb-2">
          <StarBadgeIcon className="w-10 h-10" />
          <StarBadgeIcon className="w-12 h-12 -mt-1.5" />
          <StarBadgeIcon className="w-10 h-10" />
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-amber-950">
          Rozdział 1 ukończony!
        </h2>
        <p className="text-sm font-semibold text-amber-900/80 mt-2 leading-relaxed">
          Zima za oknem wciąż trwa, ale w domu Anny i Zosi jest już ciepło, bezpiecznie i przytulnie. Dziękujemy za uratowanie ich domu!
        </p>

        <div className="flex justify-center items-center gap-4 my-5">
          <CharacterPortrait speaker="mother" mood="celebrating" warmth={100} />
          <Sparkles className="w-7 h-7 text-amber-500" />
          <CharacterPortrait speaker="daughter" mood="celebrating" warmth={100} />
        </div>

        <p className="text-xs font-bold text-emerald-700 mb-4">
          Możesz dalej dekorować pokoje, grać w minigry i zbierać osiągnięcia! Kolejne rozdziały już w przygotowaniu.
        </p>

        <button
          onClick={onClose}
          className="game-btn-gold w-full py-3 rounded-2xl text-amber-950 font-display font-bold text-base cursor-pointer"
        >
          Wróć do naszego ciepłego domu
        </button>
      </div>
    </div>
  );
};
