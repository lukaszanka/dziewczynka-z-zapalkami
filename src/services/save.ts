import { createInitialGameState, getTodayKey } from '../data/gameContent';
import { GameSaveState } from '../types/game';

const STORAGE_KEY = 'nowy_dom_nowe_zycie_save_v1';

export function loadGameState(): GameSaveState {
  const fresh = createInitialGameState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<GameSaveState>;
    const today = getTodayKey();
    const isNewDay = parsed.lastDailyResetDate !== today;

    return {
      ...fresh,
      ...parsed,
      repairs: {
        ...fresh.repairs,
        ...(parsed.repairs || {}),
      },
      minigamesWon: {
        ...fresh.minigamesWon,
        ...(parsed.minigamesWon || {}),
      },
      audio: {
        ...fresh.audio,
        ...(parsed.audio || {}),
      },
      dailyMinigamesPlayed: isNewDay ? 0 : (parsed.dailyMinigamesPlayed ?? 0),
      dailyRepairsDone: isNewDay ? 0 : (parsed.dailyRepairsDone ?? 0),
      dailyBonusClaimed: isNewDay ? false : (parsed.dailyBonusClaimed ?? false),
      adsWatchedToday: parsed.lastAdDate === today ? (parsed.adsWatchedToday ?? 0) : 0,
      lastDailyResetDate: today,
    };
  } catch {
    return fresh;
  }
}

export function saveGameState(state: GameSaveState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or private browsing mode
  }
}

export function clearGameState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}
