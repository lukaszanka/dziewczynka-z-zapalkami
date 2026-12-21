import React, { useState } from 'react';
import { CheckCircle2, Gift, X } from 'lucide-react';
import { ACHIEVEMENTS, DAILY_REWARDS, MISSIONS, WEEKLY_CHALLENGES } from '../../data/gameContent';
import { gameAudio } from '../../services/audio';
import { GameSaveState, MissionDef } from '../../types/game';
import { CoinIcon, DiamondIcon } from '../artwork/Icons';

interface TasksSheetProps {
  state: GameSaveState;
  canClaimDaily: boolean;
  isMissionCompleted: (m: MissionDef) => boolean;
  getAchievementProgress: (id: string) => { current: number; target: number; done: boolean };
  onClaimMission: (id: string) => void;
  onClaimAchievement: (id: string) => void;
  onClaimDaily: () => void;
  onClaimWeekly: (id: string) => void;
  onClose: () => void;
}

type Tab = 'missions' | 'daily' | 'achievements';

export const TasksSheet: React.FC<TasksSheetProps> = ({
  state,
  canClaimDaily,
  isMissionCompleted,
  getAchievementProgress,
  onClaimMission,
  onClaimAchievement,
  onClaimDaily,
  onClaimWeekly,
  onClose,
}) => {
  const [tab, setTab] = useState<Tab>('missions');
  const currentDayIdx = state.dailyClaimsCount % DAILY_REWARDS.length;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#182436]/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="game-panel w-full sm:max-w-lg max-h-[90dvh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden anim-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#e4c694] bg-gradient-to-r from-[#fff6e3] to-[#fce8c2]">
          <h2 className="font-display text-xl font-bold text-amber-950">Zadania i nagrody</h2>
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

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-2.5 bg-[#f7ebd2] border-b border-[#e4c694]">
          {([
            { id: 'missions', label: 'Misje' },
            { id: 'daily', label: canClaimDaily ? 'Codzienne •' : 'Codzienne' },
            { id: 'achievements', label: 'Osiągnięcia' },
          ] as { id: Tab; label: string }[]).map((t) => (
            <button
              key={t.id}
              onClick={() => {
                gameAudio.playClick();
                setTab(t.id);
              }}
              className={`py-2 px-2 rounded-xl font-display font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
                tab === t.id
                  ? 'bg-emerald-500 text-white shadow'
                  : 'bg-white/60 text-amber-950/75 hover:bg-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto custom-scroll flex flex-col gap-3 flex-1">
          {tab === 'missions' &&
            MISSIONS.map((m) => {
              const claimed = state.claimedMissions.includes(m.id);
              const ready = !claimed && isMissionCompleted(m);

              return (
                <div
                  key={m.id}
                  className={`p-3 rounded-2xl border-2 flex items-center gap-3 ${
                    claimed
                      ? 'bg-emerald-50/70 border-emerald-200 opacity-75'
                      : ready
                        ? 'bg-amber-50 border-amber-400 shadow-sm'
                        : 'bg-white/90 border-[#e5c997]'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-amber-900/10 font-display font-bold text-amber-950 flex items-center justify-center shrink-0 tabular-nums">
                    {claimed ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : m.order}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-sm text-amber-950">{m.title}</div>
                    <p className="text-[11px] font-semibold text-amber-900/70 leading-snug">
                      {m.description}
                    </p>
                    <div className="flex items-center gap-2.5 mt-1 text-[11px] font-bold text-amber-800 tabular-nums">
                      <span className="flex items-center gap-0.5"><CoinIcon className="w-3.5 h-3.5" />{m.rewardCoins}</span>
                      <span className="flex items-center gap-0.5"><DiamondIcon className="w-3.5 h-3.5" />{m.rewardDiamonds}</span>
                      <span>+{m.rewardXp} XP</span>
                    </div>
                  </div>
                  {ready && (
                    <button
                      onClick={() => onClaimMission(m.id)}
                      className="game-btn-green px-3 py-2 rounded-xl text-white font-display font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Odbierz
                    </button>
                  )}
                </div>
              );
            })}

          {tab === 'daily' && (
            <div className="flex flex-col gap-4">
              <div className="p-3 rounded-2xl bg-white/90 border-2 border-[#e5c997]">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-display font-bold text-base text-amber-950 flex items-center gap-1.5">
                    <Gift className="w-5 h-5 text-amber-600" />
                    Kalendarz nagród
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700">Nigdy nie tracisz postępu!</span>
                </div>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {DAILY_REWARDS.map((r, i) => {
                    const isNext = i === currentDayIdx;
                    const isTaken = i < currentDayIdx;
                    return (
                      <div
                        key={r.day}
                        className={`p-2 rounded-xl border-2 text-center flex flex-col items-center gap-0.5 ${
                          r.day === 7 ? 'col-span-2' : ''
                        } ${
                          isTaken
                            ? 'bg-emerald-50 border-emerald-300 opacity-75'
                            : isNext && canClaimDaily
                              ? 'bg-amber-100 border-amber-500 shadow'
                              : 'bg-amber-50/50 border-[#e5c997]'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-amber-900/75">{r.label}</span>
                        <span className="flex items-center gap-0.5 text-xs font-display font-bold text-amber-900 tabular-nums">
                          <CoinIcon className="w-3.5 h-3.5" />
                          {r.coins}
                        </span>
                        <span className="flex items-center gap-0.5 text-[10px] font-bold text-sky-700 tabular-nums">
                          <DiamondIcon className="w-3 h-3" />+{r.diamonds}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <button
                  onClick={onClaimDaily}
                  disabled={!canClaimDaily}
                  className="game-btn-gold w-full py-2.5 rounded-xl text-amber-950 font-display font-bold text-sm cursor-pointer disabled:opacity-55"
                >
                  {canClaimDaily ? 'Odbierz dzisiejszą nagrodę' : 'Dzisiejsza nagroda odebrana'}
                </button>
              </div>

              <div>
                <h3 className="font-display font-bold text-sm text-amber-950 mb-2">
                  Wyzwania tygodniowe
                </h3>
                <div className="flex flex-col gap-2">
                  {WEEKLY_CHALLENGES.map((w) => {
                    const claimed = state.claimedWeeklyChallenges.includes(w.id);
                    const val =
                      w.targetType === 'minigames'
                        ? state.weeklyMinigamesPlayed
                        : w.targetType === 'repairs'
                          ? state.weeklyRepairsDone
                          : state.weeklyCoinsEarned;
                    const done = val >= w.targetValue;
                    return (
                      <div
                        key={w.id}
                        className="p-3 rounded-2xl bg-white/90 border-2 border-[#e5c997] flex items-center gap-3"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="font-display font-bold text-sm text-amber-950">{w.title}</div>
                          <p className="text-[11px] font-semibold text-amber-900/70">{w.description}</p>
                          <div className="h-2 rounded-full bg-amber-950/15 overflow-hidden mt-1.5">
                            <div
                              className="h-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-transform origin-left"
                              style={{ transform: `scaleX(${Math.min(1, val / w.targetValue)})` }}
                            />
                          </div>
                          <div className="text-[10px] font-bold text-amber-800 mt-1 tabular-nums">
                            {Math.min(val, w.targetValue)} / {w.targetValue} · +{w.rewardCoins} monet · +{w.rewardDiamonds} diam.
                          </div>
                        </div>
                        {done && !claimed ? (
                          <button
                            onClick={() => onClaimWeekly(w.id)}
                            className="game-btn-green px-3 py-2 rounded-xl text-white font-display font-bold text-xs cursor-pointer shrink-0"
                          >
                            Odbierz
                          </button>
                        ) : claimed ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'achievements' &&
            ACHIEVEMENTS.map((ach) => {
              const prog = getAchievementProgress(ach.id);
              const claimed = state.claimedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`p-3 rounded-2xl border-2 flex items-center gap-3 ${
                    claimed ? 'bg-emerald-50/70 border-emerald-200 opacity-75' : 'bg-white/90 border-[#e5c997]'
                  }`}
                >
                  <div className="w-11 h-11 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-2xl shrink-0">
                    {ach.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-sm text-amber-950">{ach.title}</div>
                    <p className="text-[11px] font-semibold text-amber-900/70">{ach.description}</p>
                    <div className="h-1.5 rounded-full bg-amber-950/15 overflow-hidden mt-1.5">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-transform origin-left"
                        style={{ transform: `scaleX(${prog.current / prog.target})` }}
                      />
                    </div>
                    <div className="text-[10px] font-bold text-amber-800 mt-0.5 tabular-nums">
                      {prog.current}/{prog.target} · +{ach.rewardCoins} monet · +{ach.rewardDiamonds} diam.
                    </div>
                  </div>
                  {prog.done && !claimed ? (
                    <button
                      onClick={() => onClaimAchievement(ach.id)}
                      className="game-btn-gold px-3 py-2 rounded-xl text-amber-950 font-display font-bold text-xs cursor-pointer shrink-0"
                    >
                      Odbierz
                    </button>
                  ) : claimed ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                  ) : null}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
