import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { gameAudio } from '../../services/audio';
import { DialogueScene } from '../../types/game';
import { CharacterPortrait } from '../artwork/Characters';

interface DialogueOverlayProps {
  scene: DialogueScene;
  warmth: number;
  onComplete: () => void;
}

export const DialogueOverlay: React.FC<DialogueOverlayProps> = ({ scene, warmth, onComplete }) => {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [scene.id]);

  const line = scene.lines[idx];
  const isLast = idx >= scene.lines.length - 1;

  const handleNext = () => {
    gameAudio.playClick();
    if (isLast) {
      onComplete();
    } else {
      setIdx((i) => i + 1);
    }
  };

  if (!line) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center p-3 sm:p-6 bg-[#0f172a]/55 backdrop-blur-[2px]"
      onClick={handleNext}
    >
      <div
        className="game-panel w-full max-w-lg rounded-3xl p-4 flex items-center gap-3.5 anim-pop-in cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          handleNext();
        }}
      >
        <CharacterPortrait speaker={line.speaker} mood={line.mood} warmth={warmth} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className={`font-display font-bold text-sm ${
                line.speaker === 'mother' ? 'text-amber-800' : 'text-rose-700'
              }`}
            >
              {line.speakerName}
            </span>
            <span className="text-[11px] font-bold text-amber-900/50 tabular-nums">
              {idx + 1}/{scene.lines.length}
            </span>
          </div>
          <p className="text-sm sm:text-[15px] font-bold text-amber-950 leading-snug">
            „{line.text}”
          </p>
          <div className="flex justify-end mt-2">
            <span className="inline-flex items-center gap-1 text-xs font-display font-bold text-amber-700">
              {isLast ? 'Rozumiem' : 'Dalej'}
              <ChevronRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
