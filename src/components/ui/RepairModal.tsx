import React from 'react';
import { AlertTriangle, CheckCircle2, Gamepad2, Wrench, X } from 'lucide-react';
import { gameAudio } from '../../services/audio';
import { RepairItemDef, SavedRepairState } from '../../types/game';
import { CharacterPortrait } from '../artwork/Characters';
import { CoinIcon, RepairCategoryIcon } from '../artwork/Icons';

interface RepairModalProps {
  item: RepairItemDef;
  repairState: SavedRepairState;
  missingDeps: RepairItemDef[];
  coins: number;
  warmth: number;
  onClose: () => void;
  onBuy: (allowOutOfOrder: boolean) => void;
  onFixPenalty: () => void;
  onGoToDep: (dep: RepairItemDef) => void;
  onOpenMinigames: () => void;
}

export const RepairModal: React.FC<RepairModalProps> = ({
  item,
  repairState,
  missingDeps,
  coins,
  warmth,
  onClose,
  onBuy,
  onFixPenalty,
  onGoToDep,
  onOpenMinigames,
}) => {
  const isPenalized = repairState.hasOrderPenalty;
  const hasDepsWarning = !repairState.repaired && missingDeps.length > 0;
  const canAfford = coins >= item.cost;
  const canAffordPenalty = coins >= item.orderPenaltyCost;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#182436]/70 backdrop-blur-sm p-0 sm:p-4">
      <div className="game-panel w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden anim-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#e4c694] bg-gradient-to-r from-[#fff6e3] to-[#fce8c2]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow shrink-0 ${
                isPenalized ? 'bg-red-500' : 'bg-gradient-to-br from-amber-400 to-orange-500'
              }`}
            >
              <RepairCategoryIcon icon={item.icon} className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold text-amber-950 truncate">
                {item.name}
              </h3>
              <p className="text-[11px] font-bold text-amber-900/65">
                {isPenalized ? `Wydajność: ${repairState.efficiency}% · Wymaga poprawki` : `+${item.xpReward} XP · +${item.warmthBonus} ciepła`}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              gameAudio.playClick();
              onClose();
            }}
            className="w-9 h-9 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 flex items-center justify-center text-amber-950 cursor-pointer shrink-0"
            aria-label="Zamknij"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 flex flex-col gap-3.5 max-h-[75dvh] overflow-y-auto custom-scroll">
          <p className="text-sm font-semibold text-amber-950/85 leading-relaxed">
            {isPenalized ? item.consequenceText : item.description}
          </p>

          {/* Mother's contextual advice */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-amber-50 border border-amber-200">
            <CharacterPortrait
              speaker="mother"
              mood={isPenalized ? 'sad' : hasDepsWarning ? 'cold' : 'hopeful'}
              warmth={warmth}
            />
            <div className="text-xs font-semibold text-amber-950 leading-relaxed">
              <span className="font-display font-bold text-amber-800 block mb-0.5">Anna:</span>
              „{isPenalized ? `Naprawmy przyczynę, żeby ${item.shortName.toLowerCase()} działał w 100%!` : item.motherAdvice}”
            </div>
          </div>

          {/* Dependency warning box */}
          {(hasDepsWarning || (isPenalized && missingDeps.length > 0)) && (
            <div className="p-3 rounded-2xl bg-rose-50 border-2 border-rose-300 flex flex-col gap-2">
              <div className="flex items-start gap-2 text-rose-800">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <div className="font-display font-bold text-sm">
                    {isPenalized ? 'Najpierw napraw przyczynę usterki' : 'Zalecana kolejność napraw'}
                  </div>
                  <p className="text-xs font-semibold text-rose-700 leading-snug mt-0.5">
                    {item.dependencyWarning}
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-1.5 pt-1">
                {missingDeps.map((dep) => (
                  <button
                    key={dep.id}
                    onClick={() => {
                      gameAudio.playClick();
                      onGoToDep(dep);
                    }}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-white border border-rose-200 hover:border-amber-400 text-xs font-bold text-amber-950 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-amber-600" />
                      Przejdź do: {dep.name}
                    </span>
                    <span className="flex items-center gap-1 tabular-nums text-amber-700">
                      <CoinIcon className="w-4 h-4" />
                      {dep.cost}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action area */}
          {isPenalized ? (
            <div className="flex flex-col gap-2">
              <button
                onClick={onFixPenalty}
                disabled={missingDeps.length > 0}
                className="game-btn-green w-full py-3 px-4 rounded-2xl text-white font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>Usuń usterkę</span>
                <span className="flex items-center gap-1 ml-1 tabular-nums">
                  (<CoinIcon className="w-4 h-4" /> {item.orderPenaltyCost})
                </span>
              </button>
              {!canAffordPenalty && missingDeps.length === 0 && (
                <button
                  onClick={() => {
                    gameAudio.playClick();
                    onOpenMinigames();
                  }}
                  className="game-btn-blue w-full py-2.5 rounded-xl text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4" />
                  Zarabiaj monety w minigrach
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {canAfford ? (
                hasDepsWarning ? (
                  <>
                    <button
                      onClick={() => onGoToDep(missingDeps[0])}
                      className="game-btn-green w-full py-3 px-4 rounded-2xl text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Wrench className="w-4 h-4" />
                      Najpierw napraw: {missingDeps[0].shortName} ({missingDeps[0].cost})
                    </button>
                    <button
                      onClick={() => onBuy(true)}
                      className="w-full py-2.5 px-4 rounded-xl bg-amber-900/10 hover:bg-amber-900/15 border border-amber-900/20 text-amber-900 font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      Kup mimo ryzyka straty (+{item.orderPenaltyCost} koszt poprawki)
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => onBuy(false)}
                    className="game-btn-gold w-full py-3.5 px-4 rounded-2xl text-amber-950 font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Napraw teraz</span>
                    <span className="flex items-center gap-1 ml-1 tabular-nums">
                      <CoinIcon className="w-5 h-5" />
                      {item.cost}
                    </span>
                  </button>
                )
              ) : (
                <>
                  <div className="text-center text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl py-2 tabular-nums">
                    Brakuje Ci {item.cost - coins} monet (masz {coins} / {item.cost}).
                  </div>
                  <button
                    onClick={() => {
                      gameAudio.playClick();
                      onOpenMinigames();
                    }}
                    className="game-btn-blue w-full py-3 rounded-2xl text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Gamepad2 className="w-5 h-5" />
                    Zagraj w minigrę po monety
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
