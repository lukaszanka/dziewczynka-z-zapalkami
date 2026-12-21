import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { gameAudio } from '../../services/audio';
import { MinigameResult } from '../../types/game';

interface MazeGameProps {
  onComplete: (result: MinigameResult) => void;
}

type Difficulty = 'easy' | 'medium' | 'hard';

const MAZE_MAPS: Record<Difficulty, string[][]> = {
  easy: [
    ['S', '0', '1', '0', '0', '0', '0'],
    ['1', '0', '1', '0', '1', '1', '0'],
    ['0', '0', '0', 'C', '1', '0', '0'],
    ['0', '1', '1', '1', '1', '0', '1'],
    ['0', '0', 'C', '0', '0', '0', '0'],
    ['1', '1', '1', '0', '1', '1', '0'],
    ['0', '0', 'C', '0', '0', 'C', 'E'],
  ],
  medium: [
    ['S', '0', '0', '1', '0', '0', '0', '1', '0'],
    ['1', '1', '0', '1', '0', '1', '0', '1', '0'],
    ['0', 'C', '0', '0', '0', '1', 'C', '0', '0'],
    ['0', '1', '1', '1', '0', '1', '1', '1', '0'],
    ['0', '0', '0', '1', '0', '0', '0', '1', '0'],
    ['1', '1', '0', '1', '1', '1', '0', '0', '0'],
    ['0', 'C', '0', '0', 'C', '1', '0', '1', '1'],
    ['0', '1', '1', '1', '0', '0', '0', 'C', '0'],
    ['0', '0', '0', '0', '0', '1', '0', '0', 'E'],
  ],
  hard: [
    ['S', '0', '1', '0', '0', '0', '1', '0', 'C', '0', '0'],
    ['1', '0', '1', '0', '1', '0', '1', '0', '1', '1', '0'],
    ['0', '0', '0', '0', '1', '0', '0', '0', '0', '1', '0'],
    ['0', '1', '1', '1', '1', '1', '1', '1', '0', '1', '0'],
    ['0', 'C', '0', '0', '0', 'C', '0', '1', '0', '0', '0'],
    ['1', '1', '1', '0', '1', '1', '0', '1', '1', '1', '0'],
    ['0', '0', '0', '0', '1', '0', '0', '0', 'C', '1', '0'],
    ['0', '1', '1', '1', '1', '0', '1', '1', '0', '1', '0'],
    ['0', '0', 'C', '0', '0', '0', '1', '0', '0', '0', '0'],
    ['1', '1', '1', '1', '0', '1', '1', '0', '1', '1', '0'],
    ['0', '0', '0', 'C', '0', '0', '0', '0', '1', '0', 'E'],
  ],
};

export const MazeGame: React.FC<MazeGameProps> = ({ onComplete }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [pos, setPos] = useState({ r: 0, c: 0 });
  const [collected, setCollected] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [finished, setFinished] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const grid = MAZE_MAPS[difficulty];
  const rows = grid.length;
  const cols = grid[0].length;

  const totalCoins = useMemo(() => {
    let count = 0;
    grid.forEach((row) => row.forEach((cell) => { if (cell === 'C') count += 1; }));
    return count;
  }, [grid]);

  const resetMaze = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    setPos({ r: 0, c: 0 });
    setCollected([]);
    setMoves(0);
    setFinished(false);
  }, []);

  const move = useCallback(
    (dr: number, dc: number) => {
      if (finished) return;
      const nr = pos.r + dr;
      const nc = pos.c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) return;
      if (grid[nr][nc] === '1') {
        gameAudio.playWarning();
        return;
      }

      gameAudio.playFlip();
      setPos({ r: nr, c: nc });
      setMoves((m) => m + 1);

      const key = `${nr}-${nc}`;
      let nextCollected = collected;
      if (grid[nr][nc] === 'C' && !collected.includes(key)) {
        nextCollected = [...collected, key];
        setCollected(nextCollected);
        gameAudio.playCoin();
      }

      if (grid[nr][nc] === 'E') {
        setFinished(true);
        const diffBonus = difficulty === 'hard' ? 45 : difficulty === 'medium' ? 25 : 0;
        const coinsEarned = 75 + diffBonus + nextCollected.length * 18;
        const stars: 1 | 2 | 3 =
          nextCollected.length >= totalCoins ? 3 : nextCollected.length >= Math.ceil(totalCoins / 2) ? 2 : 1;
        gameAudio.playCelebration();
        window.setTimeout(() => {
          onComplete({
            gameId: 'maze',
            won: true,
            score: nextCollected.length * 100 + Math.max(0, 200 - moves * 4),
            coinsEarned,
            xpEarned: 30 + (stars * 8),
            stars,
          });
        }, 420);
      }
    },
    [collected, cols, difficulty, finished, grid, moves, onComplete, pos.c, pos.r, rows, totalCoins]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'w', 'W'].includes(e.key)) { e.preventDefault(); move(-1, 0); }
      else if (['ArrowDown', 's', 'S'].includes(e.key)) { e.preventDefault(); move(1, 0); }
      else if (['ArrowLeft', 'a', 'A'].includes(e.key)) { e.preventDefault(); move(0, -1); }
      else if (['ArrowRight', 'd', 'D'].includes(e.key)) { e.preventDefault(); move(0, 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) move(0, dx > 0 ? 1 : -1);
    else move(dy > 0 ? 1 : -1, 0);
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      {/* Difficulty switcher */}
      <div className="flex items-center gap-1.5 p-1 bg-amber-900/10 rounded-xl">
        {([
          { id: 'easy', label: 'Łatwy' },
          { id: 'medium', label: 'Średni' },
          { id: 'hard', label: 'Trudny' },
        ] as { id: Difficulty; label: string }[]).map((d) => (
          <button
            key={d.id}
            onClick={() => resetMaze(d.id)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              difficulty === d.id
                ? 'bg-amber-500 text-white shadow'
                : 'text-amber-950/75 hover:bg-white/60'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <p className="text-xs font-semibold text-amber-950/75 text-center">
        Doprowadź latarnię (👧) do ciepłego domku (🏡). Zbieraj złote monety po drodze!
      </p>

      {/* Stats line */}
      <div className="flex items-center gap-4 text-xs font-bold text-amber-900 tabular-nums">
        <span>Monety: {collected.length}/{totalCoins}</span>
        <span>·</span>
        <span>Ruchy: {moves}</span>
      </div>

      {/* Maze grid */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="p-2 bg-[#3A4D6B] rounded-2xl border-[3px] border-[#8FA8C4] shadow-inner select-none"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gap: '3px',
          width: 'min(100%, 340px)',
          aspectRatio: '1 / 1',
        }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const isPlayer = pos.r === r && pos.c === c;
            const isWall = cell === '1';
            const isCoin = cell === 'C' && !collected.includes(`${r}-${c}`);
            const isExit = cell === 'E';

            return (
              <div
                key={`${r}-${c}`}
                onClick={() => {
                  const dr = r - pos.r;
                  const dc = c - pos.c;
                  if (Math.abs(dr) + Math.abs(dc) === 1) move(dr, dc);
                }}
                className={`rounded-md flex items-center justify-center transition-colors ${
                  isWall
                    ? 'bg-[#223047] shadow-inner'
                    : isExit
                      ? 'bg-gradient-to-br from-amber-300 to-orange-400 cursor-pointer'
                      : 'bg-[#FFF5E1] cursor-pointer'
                }`}
              >
                {isPlayer ? (
                  <span className="text-base sm:text-lg leading-none drop-shadow">👧</span>
                ) : isExit ? (
                  <span className="text-base sm:text-lg leading-none">🏡</span>
                ) : isCoin ? (
                  <span className="text-sm sm:text-base leading-none anim-float">🪙</span>
                ) : null}
              </div>
            );
          })
        )}
      </div>

      {/* Touch D-Pad */}
      <div className="grid grid-cols-3 gap-2 pt-1">
        <div />
        <button
          onClick={() => move(-1, 0)}
          className="w-12 h-12 rounded-xl game-btn-wood flex items-center justify-center text-amber-900 active:translate-y-0.5 cursor-pointer"
          aria-label="W górę"
        >
          <ArrowUp className="w-6 h-6" />
        </button>
        <div />
        <button
          onClick={() => move(0, -1)}
          className="w-12 h-12 rounded-xl game-btn-wood flex items-center justify-center text-amber-900 active:translate-y-0.5 cursor-pointer"
          aria-label="W lewo"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <button
          onClick={() => move(1, 0)}
          className="w-12 h-12 rounded-xl game-btn-wood flex items-center justify-center text-amber-900 active:translate-y-0.5 cursor-pointer"
          aria-label="W dół"
        >
          <ArrowDown className="w-6 h-6" />
        </button>
        <button
          onClick={() => move(0, 1)}
          className="w-12 h-12 rounded-xl game-btn-wood flex items-center justify-center text-amber-900 active:translate-y-0.5 cursor-pointer"
          aria-label="W prawo"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
