import React, { useCallback, useMemo, useState } from 'react';
import { gameAudio } from '../../services/audio';
import { MinigameResult } from '../../types/game';

interface MemoryGameProps {
  onComplete: (result: MinigameResult) => void;
}

type Difficulty = 'easy' | 'medium' | 'hard';

const SYMBOLS = ['🏡', '🔥', '🛏️', '🪴', '🔨', '💡', '🧸', '☕', '🧶', '🧣'];

interface Card {
  uid: number;
  symbol: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const MemoryGame: React.FC<MemoryGameProps> = ({ onComplete }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [seed, setSeed] = useState(1);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [lock, setLock] = useState(false);

  const pairCount = difficulty === 'easy' ? 6 : difficulty === 'medium' ? 8 : 10;

  const cards = useMemo<Card[]>(() => {
    const chosen = SYMBOLS.slice(0, pairCount);
    return shuffle([...chosen, ...chosen]).map((symbol, uid) => ({ uid, symbol }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pairCount, seed]);

  const restart = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setLock(false);
    setSeed((s) => s + 1);
  }, []);

  const handleFlip = (idx: number) => {
    if (lock) return;
    if (flipped.includes(idx)) return;
    const card = cards[idx];
    if (matched.includes(card.symbol)) return;

    gameAudio.playFlip();
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlipped;
      if (cards[a].symbol === cards[b].symbol) {
        const nextMatched = [...matched, cards[a].symbol];
        setMatched(nextMatched);
        setFlipped([]);
        gameAudio.playMatch();

        if (nextMatched.length === pairCount) {
          const finalMoves = moves + 1;
          const diffBonus = difficulty === 'hard' ? 45 : difficulty === 'medium' ? 22 : 0;
          const stars: 1 | 2 | 3 =
            finalMoves <= pairCount + 3 ? 3 : finalMoves <= pairCount * 2 ? 2 : 1;
          const coinsEarned = 65 + diffBonus + stars * 14;
          gameAudio.playCelebration();
          window.setTimeout(() => {
            onComplete({
              gameId: 'memory',
              won: true,
              score: Math.max(100, pairCount * 100 - finalMoves * 12),
              coinsEarned,
              xpEarned: 28 + stars * 8,
              stars,
            });
          }, 420);
        }
      } else {
        setLock(true);
        window.setTimeout(() => {
          setFlipped([]);
          setLock(false);
        }, 620);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="flex items-center gap-1.5 p-1 bg-amber-900/10 rounded-xl">
        {([
          { id: 'easy', label: '6 par' },
          { id: 'medium', label: '8 par' },
          { id: 'hard', label: '10 par' },
        ] as { id: Difficulty; label: string }[]).map((d) => (
          <button
            key={d.id}
            onClick={() => restart(d.id)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              difficulty === d.id ? 'bg-rose-500 text-white shadow' : 'text-amber-950/75 hover:bg-white/60'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <p className="text-xs font-semibold text-amber-950/75 text-center">
        Odkrywaj po dwie karty i znajdź wszystkie pasujące pary!
      </p>

      <div className="flex items-center gap-4 text-xs font-bold text-amber-900 tabular-nums">
        <span>Pary: {matched.length}/{pairCount}</span>
        <span>·</span>
        <span>Ruchy: {moves}</span>
      </div>

      <div
        className="grid gap-2 w-full max-w-[336px]"
        style={{
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        }}
      >
        {cards.map((card, idx) => {
          const isOpen = flipped.includes(idx) || matched.includes(card.symbol);
          const isDone = matched.includes(card.symbol);
          return (
            <button
              key={card.uid}
              onClick={() => handleFlip(idx)}
              className={`aspect-square rounded-2xl border-2 flex items-center justify-center text-3xl transition-all duration-150 cursor-pointer active:scale-95 ${
                isDone
                  ? 'bg-emerald-100 border-emerald-400 shadow-sm'
                  : isOpen
                    ? 'bg-white border-amber-400 shadow-md scale-[1.03]'
                    : 'bg-gradient-to-br from-rose-400 to-orange-400 border-rose-200 shadow-md'
              }`}
              aria-label={isOpen ? card.symbol : 'Zakryta karta'}
            >
              {isOpen ? card.symbol : <span className="text-xl text-white/90 font-display font-bold">?</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};
