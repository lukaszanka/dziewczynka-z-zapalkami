import React, { useCallback, useEffect, useState } from 'react';
import { gameAudio } from '../../services/audio';
import { MinigameResult } from '../../types/game';

interface MatchingGameProps {
  onComplete: (result: MinigameResult) => void;
}

const SIZE = 6;
const TARGET_SCORE = 300;
const MAX_MOVES = 14;
const TILES = ['🧱', '🔨', '💡', '🪴', '🪵', '❤️'];
const TILE_BG = [
  'bg-orange-100 border-orange-300',
  'bg-sky-100 border-sky-300',
  'bg-yellow-100 border-yellow-300',
  'bg-emerald-100 border-emerald-300',
  'bg-amber-100 border-amber-300',
  'bg-rose-100 border-rose-300',
];

function randomTile(): number {
  return Math.floor(Math.random() * TILES.length);
}

function createInitialBoard(): number[][] {
  const board: number[][] = [];
  for (let r = 0; r < SIZE; r++) {
    const row: number[] = [];
    for (let c = 0; c < SIZE; c++) {
      let t = randomTile();
      let tries = 0;
      while (
        tries < 15 &&
        ((c >= 2 && row[c - 1] === t && row[c - 2] === t) ||
          (r >= 2 && board[r - 1][c] === t && board[r - 2][c] === t))
      ) {
        t = randomTile();
        tries++;
      }
      row.push(t);
    }
    board.push(row);
  }
  return board;
}

function findMatches(board: number[][]): Set<string> {
  const matched = new Set<string>();
  // Horizontal
  for (let r = 0; r < SIZE; r++) {
    let run = 1;
    for (let c = 1; c <= SIZE; c++) {
      if (c < SIZE && board[r][c] === board[r][c - 1] && board[r][c] >= 0) {
        run++;
      } else {
        if (run >= 3) {
          for (let k = c - run; k < c; k++) matched.add(`${r}-${k}`);
        }
        run = 1;
      }
    }
  }
  // Vertical
  for (let c = 0; c < SIZE; c++) {
    let run = 1;
    for (let r = 1; r <= SIZE; r++) {
      if (r < SIZE && board[r][c] === board[r - 1][c] && board[r][c] >= 0) {
        run++;
      } else {
        if (run >= 3) {
          for (let k = r - run; k < r; k++) matched.add(`${k}-${c}`);
        }
        run = 1;
      }
    }
  }
  return matched;
}

function collapseBoard(board: number[][], matched: Set<string>): number[][] {
  const next = board.map((row) => [...row]);
  matched.forEach((key) => {
    const [r, c] = key.split('-').map(Number);
    next[r][c] = -1;
  });

  for (let c = 0; c < SIZE; c++) {
    const col: number[] = [];
    for (let r = SIZE - 1; r >= 0; r--) {
      if (next[r][c] >= 0) col.push(next[r][c]);
    }
    while (col.length < SIZE) {
      col.push(randomTile());
    }
    for (let r = SIZE - 1; r >= 0; r--) {
      next[r][c] = col[SIZE - 1 - r];
    }
  }
  return next;
}

export const MatchingGame: React.FC<MatchingGameProps> = ({ onComplete }) => {
  const [board, setBoard] = useState<number[][]>(() => createInitialBoard());
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(MAX_MOVES);
  const [comboText, setComboText] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const finishGame = useCallback(
    (finalScore: number) => {
      const won = finalScore >= TARGET_SCORE;
      const stars: 1 | 2 | 3 = finalScore >= 480 ? 3 : finalScore >= TARGET_SCORE ? 2 : 1;
      const coinsEarned = won ? 105 + Math.min(60, Math.floor((finalScore - TARGET_SCORE) / 6)) : 45;
      gameAudio.playCelebration();
      onComplete({
        gameId: 'matching',
        won,
        score: finalScore,
        coinsEarned,
        xpEarned: won ? 38 : 18,
        stars,
      });
    },
    [onComplete]
  );

  useEffect(() => {
    if (movesLeft === 0 && !busy) {
      const timer = window.setTimeout(() => finishGame(score), 380);
      return () => window.clearTimeout(timer);
    }
  }, [busy, finishGame, movesLeft, score]);

  const handleTileClick = (r: number, c: number) => {
    if (busy || movesLeft <= 0) return;
    if (!selected) {
      gameAudio.playFlip();
      setSelected({ r, c });
      return;
    }
    if (selected.r === r && selected.c === c) {
      setSelected(null);
      return;
    }
    const dist = Math.abs(selected.r - r) + Math.abs(selected.c - c);
    if (dist !== 1) {
      gameAudio.playFlip();
      setSelected({ r, c });
      return;
    }

    // Attempt swap
    const swapped = board.map((row) => [...row]);
    const temp = swapped[selected.r][selected.c];
    swapped[selected.r][selected.c] = swapped[r][c];
    swapped[r][c] = temp;
    setSelected(null);

    const initialMatches = findMatches(swapped);
    if (initialMatches.size === 0) {
      gameAudio.playWarning();
      setComboText('Brak dopasowania');
      window.setTimeout(() => setComboText(null), 700);
      return;
    }

    setBusy(true);
    let current = swapped;
    let totalGained = 0;
    let cascade = 0;

    const runCascade = () => {
      const matches = findMatches(current);
      if (matches.size === 0) {
        setBusy(false);
        const nextScore = score + totalGained;
        setScore(nextScore);
        setMovesLeft((m) => m - 1);
        if (nextScore >= TARGET_SCORE && movesLeft - 1 > 0 && nextScore >= 520) {
          finishGame(nextScore);
        }
        return;
      }
      cascade += 1;
      totalGained += matches.size * 15 * cascade;
      gameAudio.playMatch();
      if (cascade >= 2) {
        setComboText(`Kombo x${cascade}!`);
      } else {
        setComboText(`+${matches.size * 15}`);
      }
      current = collapseBoard(current, matches);
      setBoard(current);
      window.setTimeout(runCascade, 260);
    };

    setBoard(swapped);
    window.setTimeout(runCascade, 160);
    window.setTimeout(() => setComboText(null), 1100);
  };

  const progress = Math.min(1, score / TARGET_SCORE);

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <p className="text-xs font-semibold text-amber-950/75 text-center">
        Zamieniaj sąsiednie kafelki, aby ułożyć co najmniej 3 takie same symbole!
      </p>

      <div className="w-full max-w-[332px] flex items-center justify-between text-xs font-bold text-amber-900 tabular-nums">
        <span>Wynik: {score}/{TARGET_SCORE}</span>
        <span>Ruchy: {movesLeft}</span>
      </div>
      <div className="w-full max-w-[332px] h-2.5 bg-amber-950/15 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-transform origin-left duration-300"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <div className="h-5 text-xs font-display font-bold text-amber-600">
        {comboText || '\u00A0'}
      </div>

      <div
        className="grid gap-1.5 p-2 rounded-2xl bg-[#2F405B] border-[3px] border-[#8FA8C4] shadow-inner"
        style={{
          gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`,
          width: 'min(100%, 332px)',
          aspectRatio: '1 / 1',
        }}
      >
        {board.map((row, r) =>
          row.map((tile, c) => {
            const isSel = selected?.r === r && selected?.c === c;
            return (
              <button
                key={`${r}-${c}`}
                onClick={() => handleTileClick(r, c)}
                className={`rounded-xl border-2 flex items-center justify-center text-xl sm:text-2xl transition-transform active:scale-95 cursor-pointer ${
                  TILE_BG[tile] || 'bg-white border-amber-200'
                } ${isSel ? 'ring-3 ring-amber-400 scale-105 z-10' : ''}`}
                aria-label={TILES[tile]}
              >
                {TILES[tile]}
              </button>
            );
          })
        )}
      </div>

      {score >= TARGET_SCORE && movesLeft > 0 && (
        <button
          onClick={() => finishGame(score)}
          className="game-btn-green px-6 py-2.5 rounded-xl text-white font-display font-bold text-sm cursor-pointer"
        >
          Odbierz nagrodę ({score} pkt)
        </button>
      )}
    </div>
  );
};
