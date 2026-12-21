import React from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { ROOMS, getRepairDef, getRepairsByRoom } from '../../data/gameContent';
import { gameAudio } from '../../services/audio';
import { RepairItemDef, RoomId, SavedRepairState } from '../../types/game';
import { CoinIcon, RepairCategoryIcon } from '../artwork/Icons';

interface RenovationSheetProps {
  currentRoom: RoomId;
  repairs: Record<string, SavedRepairState>;
  coins: number;
  roomProgressPercent: number;
  onSelectRepair: (item: RepairItemDef) => void;
  onClose: () => void;
}

export const RenovationSheet: React.FC<RenovationSheetProps> = ({
  currentRoom,
  repairs,
  coins,
  roomProgressPercent,
  onSelectRepair,
  onClose,
}) => {
  const room = ROOMS.find((r) => r.id === currentRoom);
  const items = getRepairsByRoom(currentRoom);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#182436]/70 backdrop-blur-sm p-0 sm:p-4">
      <div className="game-panel w-full sm:max-w-lg max-h-[88dvh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden anim-slide-up">
        <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#e4c694] bg-gradient-to-r from-[#fff6e3] to-[#fce8c2]">
          <div>
            <h2 className="font-display text-xl font-bold text-amber-950">
              Plan remontu · {room?.name}
            </h2>
            <p className="text-xs font-semibold text-amber-900/70 tabular-nums">
              Postęp pokoju: {roomProgressPercent}% · Kolejność ma znaczenie!
            </p>
          </div>
          <button
            onClick={() => {
              gameAudio.playClick();
              onClose();
            }}
            className="w-9 h-9 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 flex items-center justify-center text-amber-950 cursor-pointer"
            aria-label="Zamknij"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto custom-scroll flex flex-col gap-2.5">
          <div className="h-2.5 w-full rounded-full bg-amber-950/15 overflow-hidden mb-1">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-transform origin-left duration-300"
              style={{ transform: `scaleX(${roomProgressPercent / 100})` }}
            />
          </div>

          {items.map((item) => {
            const st = repairs[item.id];
            const isDone = Boolean(st?.repaired && !st?.hasOrderPenalty);
            const isPenalized = Boolean(st?.hasOrderPenalty);
            const missingDeps = item.dependsOn
              .filter((dep) => !repairs[dep]?.repaired)
              .map((dep) => getRepairDef(dep)?.shortName)
              .filter(Boolean);
            const canAfford = isPenalized ? coins >= item.orderPenaltyCost : coins >= item.cost;

            return (
              <button
                key={item.id}
                disabled={isDone}
                onClick={() => {
                  gameAudio.playClick();
                  onSelectRepair(item);
                }}
                className={`flex items-center gap-3 p-3 rounded-2xl border-2 text-left transition-all ${
                  isDone
                    ? 'bg-emerald-50/80 border-emerald-200 opacity-85'
                    : isPenalized
                      ? 'bg-rose-50 border-rose-400 shadow-sm cursor-pointer active:scale-[0.99]'
                      : 'bg-white/95 border-[#e5c997] hover:border-amber-500 shadow-sm cursor-pointer active:scale-[0.99]'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    isDone
                      ? 'bg-emerald-500 text-white'
                      : isPenalized
                        ? 'bg-rose-500 text-white'
                        : missingDeps.length > 0
                          ? 'bg-slate-500 text-white'
                          : 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : isPenalized ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : (
                    <RepairCategoryIcon icon={item.icon} className="w-5 h-5" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-sm text-amber-950 truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] font-semibold leading-tight mt-0.5">
                    {isDone ? (
                      <span className="text-emerald-700">Naprawiono (100%)</span>
                    ) : isPenalized ? (
                      <span className="text-rose-700">{item.consequenceShort} · Dotknij, aby poprawić</span>
                    ) : missingDeps.length > 0 ? (
                      <span className="text-slate-600">Zalecane najpierw: {missingDeps.join(', ')}</span>
                    ) : (
                      <span className="text-amber-800/80">Gotowe do naprawy</span>
                    )}
                  </div>
                </div>

                {!isDone && (
                  <div
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-display font-bold tabular-nums shrink-0 ${
                      isPenalized
                        ? 'bg-rose-500 text-white'
                        : canAfford
                          ? 'bg-amber-400 text-amber-950'
                          : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    <CoinIcon className="w-4 h-4" />
                    <span>{isPenalized ? item.orderPenaltyCost : item.cost}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
