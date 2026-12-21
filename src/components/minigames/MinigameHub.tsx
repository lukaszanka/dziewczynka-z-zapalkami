import React, { useState } from 'react';
import { ArrowLeft, Play, Sparkles, X } from 'lucide-react';
import { MINIGAME_META } from '../../data/gameContent';
import { gameAudio } from '../../services/audio';
import { monetizationService } from '../../services/monetization';
import { MinigameId, MinigameResult } from '../../types/game';
import { CoinIcon, StarBadgeIcon } from '../artwork/Icons';
import { CoinCatcherGame } from './CoinCatcherGame';
import { MatchingGame } from './MatchingGame';
import { MazeGame } from './MazeGame';
import { MemoryGame } from './MemoryGame';
import { SortingGame } from './SortingGame';

interface MinigameHubProps {
  isVip: boolean;
  onClose: () => void;
  onMinigameComplete: (result: MinigameResult) => void;
  onDoubleBonusClaimed: (bonusCoins: number) => void;
}

const GAME_ORDER: MinigameId[] = ['maze', 'sorting', 'matching', 'catcher', 'memory'];

export const MinigameHub: React.FC<MinigameHubProps> = ({
  isVip,
  onClose,
  onMinigameComplete,
  onDoubleBonusClaimed,
}) => {
  const [activeGame, setActiveGame] = useState<MinigameId | null>(null);
  const [lastResult, setLastResult] = useState<MinigameResult | null>(null);
  const [adPlaying, setAdPlaying] = useState(false);
  const [adSecondsLeft, setAdSecondsLeft] = useState(0);
  const [doubled, setDoubled] = useState(false);

  const handleComplete = (res: MinigameResult) => {
    setLastResult(res);
    setDoubled(false);
    onMinigameComplete(res);
  };

  const handleWatchAdDouble = async () => {
    if (!lastResult || doubled || adPlaying) return;
    gameAudio.playClick();
    setAdPlaying(true);
    const adRes = await monetizationService.showRewardedAd('minigame_double', (sec) => {
      setAdSecondsLeft(sec);
    });
    setAdPlaying(false);
    if (adRes.rewardGranted) {
      setDoubled(true);
      onDoubleBonusClaimed(lastResult.coinsEarned);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#182436]/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="game-panel w-full sm:max-w-lg max-h-[92dvh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden anim-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#e4c694] bg-gradient-to-r from-[#fff6e3] to-[#fce8c2]">
          <div className="flex items-center gap-2">
            {activeGame && (
              <button
                onClick={() => {
                  gameAudio.playClick();
                  setActiveGame(null);
                  setLastResult(null);
                }}
                className="w-9 h-9 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 flex items-center justify-center text-amber-950 cursor-pointer"
                aria-label="Wróć do listy minigier"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h2 className="font-display text-xl font-bold text-amber-950">
              {activeGame ? MINIGAME_META[activeGame].name : 'Minigry'}
            </h2>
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

        {/* Body */}
        <div className="p-4 overflow-y-auto custom-scroll flex-1">
          {!activeGame ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-semibold text-amber-950/75">
                Graj w krótkie, relaksujące minigry i zarabiaj monety na remont domu.
              </p>
              {isVip && (
                <div className="px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs font-bold text-blue-900">
                  Premia VIP aktywna: +20% więcej monet za każdą minigrę!
                </div>
              )}
              <div className="grid grid-cols-1 gap-2.5">
                {GAME_ORDER.map((id) => {
                  const meta = MINIGAME_META[id];
                  return (
                    <button
                      key={id}
                      onClick={() => {
                        gameAudio.playClick();
                        setLastResult(null);
                        setActiveGame(id);
                      }}
                      className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/90 border-2 border-[#e5c997] hover:border-amber-500 shadow-sm active:scale-[0.99] transition-all text-left cursor-pointer"
                    >
                      <div
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${meta.color} flex items-center justify-center text-3xl shadow-md shrink-0`}
                      >
                        {meta.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-display font-bold text-base text-amber-950 truncate">
                          {meta.name}
                        </div>
                        <div className="text-xs font-semibold text-amber-900/70 truncate">
                          {meta.subtitle}
                        </div>
                        <div className="flex items-center gap-1 mt-1 text-xs font-bold text-amber-700 tabular-nums">
                          <CoinIcon className="w-4 h-4" />
                          <span>do {meta.baseReward}+ monet</span>
                        </div>
                      </div>
                      <div className="game-btn-gold w-11 h-11 rounded-xl flex items-center justify-center text-amber-950 shrink-0">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : lastResult ? (
            /* Reward Summary Screen */
            <div className="flex flex-col items-center gap-4 py-4 text-center anim-pop-in">
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`transition-transform ${s <= lastResult.stars ? 'scale-110' : 'opacity-30 grayscale'}`}
                  >
                    <StarBadgeIcon className="w-11 h-11" />
                  </div>
                ))}
              </div>
              <h3 className="font-display text-2xl font-bold text-amber-950">
                {lastResult.won ? 'Świetna robota!' : 'Dobra próba!'}
              </h3>
              <p className="text-xs font-semibold text-amber-900/75 tabular-nums">
                Wynik: {lastResult.score} pkt · +{lastResult.xpEarned} XP
              </p>

              <div className="px-6 py-3 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center gap-2.5">
                <CoinIcon className="w-8 h-8" />
                <span className="font-display text-3xl font-bold text-amber-900 tabular-nums">
                  +{doubled ? lastResult.coinsEarned * 2 : lastResult.coinsEarned}
                </span>
              </div>

              {!doubled && (
                <button
                  onClick={handleWatchAdDouble}
                  disabled={adPlaying}
                  className="game-btn-violet w-full max-w-[290px] py-3 px-4 rounded-2xl text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                >
                  <Sparkles className="w-4 h-4" />
                  {adPlaying
                    ? `Symulacja reklamy... (${adSecondsLeft}s)`
                    : `Podwój nagrodę (+${lastResult.coinsEarned})`}
                </button>
              )}
              {!doubled && (
                <p className="text-[11px] font-semibold text-amber-900/55 -mt-2">
                  Opcjonalna symulacja reklamy z nagrodą
                </p>
              )}

              <div className="flex items-center gap-3 w-full max-w-[290px] pt-2">
                <button
                  onClick={() => {
                    gameAudio.playClick();
                    setLastResult(null);
                  }}
                  className="game-btn-blue flex-1 py-2.5 rounded-xl text-white font-display font-bold text-sm cursor-pointer"
                >
                  Zagraj znowu
                </button>
                <button
                  onClick={() => {
                    gameAudio.playClick();
                    onClose();
                  }}
                  className="game-btn-green flex-1 py-2.5 rounded-xl text-white font-display font-bold text-sm cursor-pointer"
                >
                  Do domu
                </button>
              </div>
            </div>
          ) : (
            /* Active Minigame Canvas */
            <div className="py-1">
              {activeGame === 'maze' && <MazeGame onComplete={handleComplete} />}
              {activeGame === 'sorting' && <SortingGame onComplete={handleComplete} />}
              {activeGame === 'matching' && <MatchingGame onComplete={handleComplete} />}
              {activeGame === 'catcher' && <CoinCatcherGame onComplete={handleComplete} />}
              {activeGame === 'memory' && <MemoryGame onComplete={handleComplete} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
