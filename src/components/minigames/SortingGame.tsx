import React, { useMemo, useState } from 'react';
import { gameAudio } from '../../services/audio';
import { MinigameResult } from '../../types/game';

interface SortingGameProps {
  onComplete: (result: MinigameResult) => void;
}

type CategoryId = 'tools' | 'warmth' | 'decor';
type Difficulty = 'easy' | 'medium' | 'hard';

interface SortItem {
  id: string;
  label: string;
  emoji: string;
  category: CategoryId;
}

const CATEGORIES: { id: CategoryId; name: string; emoji: string; color: string }[] = [
  { id: 'tools', name: 'Narzędzia', emoji: '🧰', color: 'from-sky-400 to-blue-500' },
  { id: 'warmth', name: 'Ciepło', emoji: '🔥', color: 'from-amber-400 to-orange-500' },
  { id: 'decor', name: 'Dekoracje', emoji: '🏡', color: 'from-rose-400 to-pink-500' },
];

const ITEM_POOL: SortItem[] = [
  { id: 't1', label: 'Młotek', emoji: '🔨', category: 'tools' },
  { id: 't2', label: 'Klucz', emoji: '🔧', category: 'tools' },
  { id: 't3', label: 'Piła', emoji: '🪚', category: 'tools' },
  { id: 't4', label: 'Śrubokręt', emoji: '🪛', category: 'tools' },
  { id: 't5', label: 'Pędzel', emoji: '🖌️', category: 'tools' },
  { id: 'w1', label: 'Drewno', emoji: '🪵', category: 'warmth' },
  { id: 'w2', label: 'Szalik', emoji: '🧣', category: 'warmth' },
  { id: 'w3', label: 'Rękawiczki', emoji: '🧤', category: 'warmth' },
  { id: 'w4', label: 'Kakao', emoji: '☕', category: 'warmth' },
  { id: 'w5', label: 'Świeca', emoji: '🕯️', category: 'warmth' },
  { id: 'd1', label: 'Kwiatek', emoji: '🪴', category: 'decor' },
  { id: 'd2', label: 'Obrazek', emoji: '🖼️', category: 'decor' },
  { id: 'd3', label: 'Miś', emoji: '🧸', category: 'decor' },
  { id: 'd4', label: 'Lampa', emoji: '🛋️', category: 'decor' },
  { id: 'd5', label: 'Bukiet', emoji: '💐', category: 'decor' },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const SortingGame: React.FC<SortingGameProps> = ({ onComplete }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<'ok' | 'bad' | null>(null);
  const [roundSeed, setRoundSeed] = useState(1);

  const count = difficulty === 'easy' ? 6 : difficulty === 'medium' ? 9 : 12;

  const deck = useMemo(() => {
    const perCat = Math.ceil(count / 3);
    const t = shuffle(ITEM_POOL.filter((i) => i.category === 'tools')).slice(0, perCat);
    const w = shuffle(ITEM_POOL.filter((i) => i.category === 'warmth')).slice(0, perCat);
    const d = shuffle(ITEM_POOL.filter((i) => i.category === 'decor')).slice(0, perCat);
    return shuffle([...t, ...w, ...d]).slice(0, count);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, roundSeed]);

  const currentItem = deck[index];

  const startDifficulty = (diff: Difficulty) => {
    setDifficulty(diff);
    setIndex(0);
    setCorrect(0);
    setMistakes(0);
    setFeedback(null);
    setRoundSeed((s) => s + 1);
  };

  const handleSort = (cat: CategoryId) => {
    if (!currentItem || feedback) return;
    const isRight = currentItem.category === cat;
    const nextCorrect = isRight ? correct + 1 : correct;
    const nextMistakes = isRight ? mistakes : mistakes + 1;

    setFeedback(isRight ? 'ok' : 'bad');
    if (isRight) {
      gameAudio.playMatch();
      setCorrect(nextCorrect);
    } else {
      gameAudio.playWarning();
      setMistakes(nextMistakes);
    }

    window.setTimeout(() => {
      setFeedback(null);
      if (index + 1 >= deck.length) {
        const diffBonus = difficulty === 'hard' ? 40 : difficulty === 'medium' ? 20 : 0;
        const coinsEarned = 45 + nextCorrect * 10 + diffBonus;
        const stars: 1 | 2 | 3 = nextMistakes === 0 ? 3 : nextMistakes <= 2 ? 2 : 1;
        gameAudio.playCelebration();
        onComplete({
          gameId: 'sorting',
          won: nextCorrect >= Math.ceil(deck.length * 0.5),
          score: nextCorrect * 100 - nextMistakes * 20,
          coinsEarned,
          xpEarned: 28 + stars * 8,
          stars,
        });
      } else {
        setIndex((i) => i + 1);
      }
    }, 340);
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="flex items-center gap-1.5 p-1 bg-amber-900/10 rounded-xl">
        {([
          { id: 'easy', label: '6 szt.' },
          { id: 'medium', label: '9 szt.' },
          { id: 'hard', label: '12 szt.' },
        ] as { id: Difficulty; label: string }[]).map((d) => (
          <button
            key={d.id}
            onClick={() => startDifficulty(d.id)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              difficulty === d.id ? 'bg-emerald-500 text-white shadow' : 'text-amber-950/75 hover:bg-white/60'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <p className="text-xs font-semibold text-amber-950/75 text-center">
        Wskaż właściwy koszyk dla wyświetlonego przedmiotu.
      </p>

      {/* Progress */}
      <div className="w-full max-w-[320px]">
        <div className="flex justify-between text-xs font-bold text-amber-900 mb-1 tabular-nums">
          <span>Przedmiot {Math.min(index + 1, deck.length)}/{deck.length}</span>
          <span>Poprawne: {correct}</span>
        </div>
        <div className="h-2.5 bg-amber-950/15 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-transform origin-left duration-300"
            style={{ transform: `scaleX(${index / deck.length})` }}
          />
        </div>
      </div>

      {/* Active item card */}
      {currentItem && (
        <div
          className={`w-44 h-44 rounded-3xl flex flex-col items-center justify-center gap-2 border-[3px] shadow-xl transition-transform ${
            feedback === 'ok'
              ? 'bg-emerald-100 border-emerald-500 scale-105'
              : feedback === 'bad'
                ? 'bg-rose-100 border-rose-500 -rotate-3'
                : 'bg-white border-amber-300 anim-pop-in'
          }`}
          key={currentItem.id + index}
        >
          <span className="text-6xl leading-none">{currentItem.emoji}</span>
          <span className="font-display font-bold text-lg text-amber-950">{currentItem.label}</span>
        </div>
      )}

      {/* Sorting bins */}
      <div className="grid grid-cols-3 gap-2.5 w-full max-w-[360px]">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleSort(cat.id)}
            className={`min-h-[88px] rounded-2xl bg-gradient-to-b ${cat.color} text-white border-2 border-white/80 shadow-lg flex flex-col items-center justify-center gap-1 p-2 active:translate-y-1 transition-transform cursor-pointer`}
          >
            <span className="text-3xl leading-none">{cat.emoji}</span>
            <span className="font-display text-xs sm:text-sm font-bold leading-tight">{cat.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
