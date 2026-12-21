import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { gameAudio } from '../../services/audio';
import { MinigameResult } from '../../types/game';

interface CoinCatcherGameProps {
  onComplete: (result: MinigameResult) => void;
}

interface FallingItem {
  id: number;
  x: number;
  y: number;
  speed: number;
  type: 'coin' | 'bag' | 'log' | 'icicle';
  radius: number;
}

const DURATION_SEC = 26;
const W = 320;
const H = 360;

export const CoinCatcherGame: React.FC<CoinCatcherGameProps> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const basketXRef = useRef(W / 2);
  const itemsRef = useRef<FallingItem[]>([]);
  const scoreRef = useRef(0);
  const caughtRef = useRef(0);
  const livesRef = useRef(3);
  const timeLeftRef = useRef(DURATION_SEC);
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const runningRef = useRef(false);
  const nextIdRef = useRef(1);
  const lastSpawnRef = useRef(0);

  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(DURATION_SEC);

  const endGame = useCallback(() => {
    if (!runningRef.current) return;
    runningRef.current = false;
    const finalScore = scoreRef.current;
    const won = finalScore >= 60;
    const stars: 1 | 2 | 3 = finalScore >= 180 ? 3 : finalScore >= 110 ? 2 : 1;
    const coinsEarned = Math.max(40, Math.min(185, Math.round(finalScore * 0.72) + 30));
    gameAudio.playCelebration();
    onComplete({
      gameId: 'catcher',
      won,
      score: finalScore,
      coinsEarned,
      xpEarned: won ? 36 : 18,
      stars,
    });
  }, [onComplete]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (!started) return;
    runningRef.current = true;
    itemsRef.current = [];
    scoreRef.current = 0;
    caughtRef.current = 0;
    livesRef.current = 3;
    timeLeftRef.current = DURATION_SEC;
    lastSpawnRef.current = 0;
    setScore(0);
    setLives(3);
    setTimeLeft(DURATION_SEC);

    let rafId = 0;
    let lastTime = performance.now();
    let timerAccum = 0;

    const loop = (now: number) => {
      if (!runningRef.current) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      timerAccum += dt;
      if (timerAccum >= 1) {
        timerAccum -= 1;
        timeLeftRef.current = Math.max(0, timeLeftRef.current - 1);
        setTimeLeft(timeLeftRef.current);
        if (timeLeftRef.current <= 0) {
          endGame();
          return;
        }
      }

      // Keyboard movement
      const speed = 260;
      if (keysRef.current.left) basketXRef.current -= speed * dt;
      if (keysRef.current.right) basketXRef.current += speed * dt;
      basketXRef.current = Math.max(36, Math.min(W - 36, basketXRef.current));

      // Spawn falling objects
      lastSpawnRef.current += dt;
      const spawnInterval = Math.max(0.45, 0.78 - (DURATION_SEC - timeLeftRef.current) * 0.01);
      if (lastSpawnRef.current >= spawnInterval) {
        lastSpawnRef.current = 0;
        const r = Math.random();
        const type: FallingItem['type'] =
          r < 0.56 ? 'coin' : r < 0.72 ? 'bag' : r < 0.84 ? 'log' : 'icicle';
        itemsRef.current.push({
          id: nextIdRef.current++,
          x: 24 + Math.random() * (W - 48),
          y: -18,
          speed: (type === 'icicle' ? 145 : type === 'bag' ? 160 : 122) + Math.random() * 48,
          type,
          radius: type === 'bag' ? 16 : 14,
        });
      }

      // Update & collide
      const basketY = H - 40;
      const remaining: FallingItem[] = [];
      for (const item of itemsRef.current) {
        item.y += item.speed * dt;
        const hitX = Math.abs(item.x - basketXRef.current) < 38;
        const hitY = item.y > basketY - 16 && item.y < basketY + 20;

        if (hitX && hitY) {
          if (item.type === 'icicle') {
            livesRef.current -= 1;
            setLives(livesRef.current);
            gameAudio.playWarning();
            if (livesRef.current <= 0) {
              endGame();
              return;
            }
          } else {
            const pts = item.type === 'bag' ? 28 : item.type === 'log' ? 16 : 12;
            scoreRef.current += pts;
            caughtRef.current += 1;
            setScore(scoreRef.current);
            gameAudio.playCoin();
          }
          continue;
        }
        if (item.y < H + 30) {
          remaining.push(item);
        }
      }
      itemsRef.current = remaining;

      // Render canvas
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, '#263B59');
        grad.addColorStop(0.75, '#466589');
        grad.addColorStop(1, '#DCEAF5');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Snow ground
        ctx.fillStyle = '#F1F5F9';
        ctx.beginPath();
        ctx.ellipse(W / 2, H + 12, W * 0.72, 46, 0, 0, Math.PI * 2);
        ctx.fill();

        // Cozy stars
        ctx.fillStyle = 'rgba(255,250,210,0.7)';
        for (let i = 0; i < 12; i++) {
          ctx.beginPath();
          ctx.arc((i * 59 + 18) % W, (i * 37 + 16) % 130, (i % 2) + 1.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Falling items
        for (const item of itemsRef.current) {
          if (item.type === 'coin') {
            ctx.fillStyle = '#B45309';
            ctx.beginPath();
            ctx.arc(item.x, item.y + 2, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FBBF24';
            ctx.beginPath();
            ctx.arc(item.x, item.y, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FEF3C7';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#FFFBEB';
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('★', item.x, item.y + 0.5);
          } else if (item.type === 'bag') {
            ctx.font = '26px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('💰', item.x, item.y);
          } else if (item.type === 'log') {
            ctx.font = '25px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🪵', item.x, item.y);
          } else {
            ctx.fillStyle = '#BAE6FD';
            ctx.strokeStyle = '#0284C7';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(item.x - 10, item.y - 14);
            ctx.lineTo(item.x + 10, item.y - 14);
            ctx.lineTo(item.x, item.y + 18);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        }

        // Wicker basket
        const bx = basketXRef.current;
        const by = basketY;
        ctx.fillStyle = '#92400E';
        ctx.beginPath();
        ctx.roundRect(bx - 34, by - 12, 68, 28, [4, 4, 14, 14]);
        ctx.fill();
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.roundRect(bx - 36, by - 16, 72, 10, 5);
        ctx.fill();
        ctx.strokeStyle = '#FEF3C7';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Weave lines
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bx - 16, by - 6); ctx.lineTo(bx - 12, by + 15);
        ctx.moveTo(bx, by - 6); ctx.lineTo(bx, by + 15);
        ctx.moveTo(bx + 16, by - 6); ctx.lineTo(bx + 12, by + 15);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      runningRef.current = false;
      cancelAnimationFrame(rafId);
    };
  }, [endGame, started]);

  const updatePointerX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W;
    basketXRef.current = Math.max(36, Math.min(W - 36, x));
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <p className="text-xs font-semibold text-amber-950/75 text-center">
        Łap złote monety, woreczki i drewno. Unikaj spadających sopli!
      </p>

      <div className="flex items-center justify-between w-full max-w-[320px] text-xs font-bold text-amber-900 tabular-nums">
        <span>Punkty: {score}</span>
        <span>Czas: {timeLeft}s</span>
        <span>Serca: {'❤️'.repeat(Math.max(0, lives))}{'🖤'.repeat(Math.max(0, 3 - lives))}</span>
      </div>

      <div className="relative rounded-2xl overflow-hidden border-[3px] border-[#8FA8C4] shadow-xl touch-none">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="block w-[min(86vw,320px)] h-auto touch-none cursor-ew-resize"
          onPointerMove={(e) => {
            if (started) updatePointerX(e.clientX);
          }}
          onPointerDown={(e) => {
            if (started) updatePointerX(e.clientX);
          }}
        />
        {!started && (
          <div className="absolute inset-0 bg-[#1e2d44]/75 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 p-4 text-center">
            <span className="text-5xl">🧺</span>
            <h4 className="font-display text-xl font-bold text-amber-100">Gotowa do łapania?</h4>
            <p className="text-xs text-blue-100 max-w-[220px]">
              Przesuwaj koszyk palcem, myszką lub strzałkami w lewo i prawo.
            </p>
            <button
              onClick={() => {
                gameAudio.playClick();
                setStarted(true);
              }}
              className="game-btn-gold px-7 py-2.5 rounded-xl text-amber-950 font-display font-bold text-sm cursor-pointer"
            >
              Rozpocznij
            </button>
          </div>
        )}
      </div>

      {started && (
        <div className="flex items-center gap-6">
          <button
            onPointerDown={() => { keysRef.current.left = true; }}
            onPointerUp={() => { keysRef.current.left = false; }}
            onPointerLeave={() => { keysRef.current.left = false; }}
            className="w-14 h-12 rounded-xl game-btn-wood flex items-center justify-center text-amber-900 cursor-pointer"
            aria-label="Przesuń w lewo"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <button
            onPointerDown={() => { keysRef.current.right = true; }}
            onPointerUp={() => { keysRef.current.right = false; }}
            onPointerLeave={() => { keysRef.current.right = false; }}
            className="w-14 h-12 rounded-xl game-btn-wood flex items-center justify-center text-amber-900 cursor-pointer"
            aria-label="Przesuń w prawo"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
};
