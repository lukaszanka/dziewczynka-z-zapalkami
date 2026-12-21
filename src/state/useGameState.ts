import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ACHIEVEMENTS,
  DAILY_REWARDS,
  DECORATION_ITEMS,
  DIALOGUE_SCENES,
  MISSIONS,
  REPAIR_ITEMS,
  SHOP_PACKS,
  WEEKLY_CHALLENGES,
  createInitialGameState,
  getRepairDef,
  getRepairsByRoom,
  getTodayKey,
  getXpForNextLevel,
} from '../data/gameContent';
import { gameAudio } from '../services/audio';
import { clearGameState, loadGameState, saveGameState } from '../services/save';
import {
  CharacterMood,
  DialogueScene,
  GameSaveState,
  MinigameResult,
  MissionDef,
  RepairItemDef,
  RoomId,
  ToastMessage,
} from '../types/game';

function addXpToState(state: GameSaveState, amount: number): { next: GameSaveState; leveledUp: boolean } {
  let xp = state.xp + amount;
  let level = state.level;
  let coins = state.coins;
  let diamonds = state.diamonds;
  let leveledUp = false;

  while (xp >= getXpForNextLevel(level)) {
    xp -= getXpForNextLevel(level);
    level += 1;
    coins += 80 + level * 20;
    diamonds += 5;
    leveledUp = true;
  }

  return {
    next: { ...state, xp, level, coins, diamonds },
    leveledUp,
  };
}

export function useGameState() {
  const [state, setState] = useState<GameSaveState>(() => loadGameState());
  const [activeDialogue, setActiveDialogue] = useState<DialogueScene | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [celebrationBurst, setCelebrationBurst] = useState(0);
  const [showChapterComplete, setShowChapterComplete] = useState(false);
  const toastCounter = useRef(1);

  // Sync audio configuration
  useEffect(() => {
    gameAudio.configure(state.audio.musicEnabled, state.audio.sfxEnabled);
  }, [state.audio.musicEnabled, state.audio.sfxEnabled]);

  // Auto-save whenever state changes
  useEffect(() => {
    saveGameState(state);
  }, [state]);

  const pushToast = useCallback((text: string, type: ToastMessage['type'] = 'info', subtext?: string) => {
    const id = toastCounter.current++;
    setToasts((prev) => [...prev.slice(-2), { id, text, subtext, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const triggerCelebration = useCallback(() => {
    setCelebrationBurst((c) => c + 1);
  }, []);

  const queueDialogue = useCallback((sceneId: string) => {
    const scene = DIALOGUE_SCENES[sceneId];
    if (!scene) return;
    setActiveDialogue(scene);
  }, []);

  const startGame = useCallback(() => {
    gameAudio.unlock();
    gameAudio.playClick();
    setState((prev) => {
      if (prev.started) return prev;
      return { ...prev, started: true };
    });
    if (!state.seenDialogues.includes('intro')) {
      queueDialogue('intro');
    }
  }, [queueDialogue, state.seenDialogues]);

  const closeDialogue = useCallback(() => {
    gameAudio.playClick();
    if (!activeDialogue) return;
    const finishedId = activeDialogue.id;
    setActiveDialogue(null);
    setState((prev) => ({
      ...prev,
      seenDialogues: prev.seenDialogues.includes(finishedId)
        ? prev.seenDialogues
        : [...prev.seenDialogues, finishedId],
    }));
  }, [activeDialogue]);

  const getMissingDependencies = useCallback(
    (repairId: string): RepairItemDef[] => {
      const def = getRepairDef(repairId);
      if (!def) return [];
      return def.dependsOn
        .filter((depId) => !state.repairs[depId]?.repaired)
        .map((depId) => getRepairDef(depId))
        .filter((d): d is RepairItemDef => Boolean(d));
    },
    [state.repairs]
  );

  const buyRepair = useCallback(
    (repairId: string, allowOutOfOrder = false): { ok: boolean; reason?: 'funds' | 'already' | 'dependency'; missing?: RepairItemDef[] } => {
      const def = getRepairDef(repairId);
      if (!def) return { ok: false };
      const current = state.repairs[repairId];
      if (current?.repaired) return { ok: false, reason: 'already' };

      const missing = getMissingDependencies(repairId);
      if (missing.length > 0 && !allowOutOfOrder) {
        gameAudio.playWarning();
        return { ok: false, reason: 'dependency', missing };
      }

      if (state.coins < def.cost) {
        gameAudio.playWarning();
        pushToast('Za mało monet!', 'warning', 'Zagraj w minigrę, aby zarobić więcej.');
        return { ok: false, reason: 'funds' };
      }

      const hasPenalty = missing.length > 0;
      let nextDialogueId: string | null = null;
      let showChapDone = false;

      setState((prev) => {
        const nextRepairs = {
          ...prev.repairs,
          [repairId]: {
            repaired: true,
            hasOrderPenalty: hasPenalty,
            efficiency: hasPenalty ? 45 : 100,
          },
        };

        let unlockedRooms = [...prev.unlockedRooms];
        let seenDialogues = [...prev.seenDialogues];

        const updatedBase: GameSaveState = {
          ...prev,
          coins: prev.coins - def.cost,
          repairs: nextRepairs,
          cleanOrderStreak: hasPenalty ? 0 : prev.cleanOrderStreak + 1,
          dailyRepairsDone: prev.dailyRepairsDone + 1,
          weeklyRepairsDone: prev.weeklyRepairsDone + 1,
        };

        // Check bedroom unlock: window, heating_stove, roof_repair, wall_insulation
        const bedroomReady =
          nextRepairs.broken_window?.repaired &&
          nextRepairs.heating_stove?.repaired &&
          nextRepairs.roof_repair?.repaired &&
          nextRepairs.wall_insulation?.repaired;

        if (bedroomReady && !unlockedRooms.includes('bedroom')) {
          unlockedRooms = [...unlockedRooms, 'bedroom'];
          updatedBase.unlockedRooms = unlockedRooms;
        }

        // Check kitchen unlock: new_bed repaired
        if (nextRepairs.new_bed?.repaired && !unlockedRooms.includes('kitchen')) {
          unlockedRooms = [...unlockedRooms, 'kitchen'];
          updatedBase.unlockedRooms = unlockedRooms;
        }

        // Living room complete check
        const livingItems = getRepairsByRoom('living_room');
        const livingDone = livingItems.every((i) => nextRepairs[i.id]?.repaired && !nextRepairs[i.id]?.hasOrderPenalty);

        // Chapter 1 complete check
        const allDone = REPAIR_ITEMS.every((i) => nextRepairs[i.id]?.repaired && !nextRepairs[i.id]?.hasOrderPenalty);
        if (allDone && !prev.chapter1Completed) {
          updatedBase.chapter1Completed = true;
          showChapDone = true;
          nextDialogueId = 'after_chapter1';
        } else if (repairId === 'broken_window' && !seenDialogues.includes('after_window')) {
          nextDialogueId = 'after_window';
        } else if (repairId === 'heating_stove' && !hasPenalty && !seenDialogues.includes('after_stove')) {
          nextDialogueId = 'after_stove';
        } else if (livingDone && !seenDialogues.includes('after_living_room')) {
          nextDialogueId = 'after_living_room';
        } else if (repairId === 'new_bed' && !seenDialogues.includes('after_bed')) {
          nextDialogueId = 'after_bed';
        }

        const { next, leveledUp } = addXpToState(updatedBase, hasPenalty ? Math.floor(def.xpReward * 0.5) : def.xpReward);
        if (leveledUp) {
          window.setTimeout(() => {
            pushToast(`Awans na ${next.level}. poziom!`, 'reward', 'Premia za poziom dodana!');
            gameAudio.playCelebration();
          }, 300);
        }
        return next;
      });

      if (hasPenalty) {
        gameAudio.playWarning();
        pushToast(
          `Usterka: ${def.consequenceShort}`,
          'warning',
          'Napraw brakujący element i usuń usterkę.'
        );
      } else {
        gameAudio.playRepair();
        triggerCelebration();
        pushToast(`Naprawiono: ${def.shortName}`, 'success', `+${def.xpReward} XP`);
      }

      if (nextDialogueId) {
        const dId = nextDialogueId;
        window.setTimeout(() => {
          queueDialogue(dId);
          if (showChapDone) {
            setShowChapterComplete(true);
          }
        }, 420);
      } else if (showChapDone) {
        window.setTimeout(() => setShowChapterComplete(true), 450);
      }

      return { ok: true };
    },
    [getMissingDependencies, pushToast, queueDialogue, state.coins, state.repairs, triggerCelebration]
  );

  const fixOrderPenalty = useCallback(
    (repairId: string): boolean => {
      const def = getRepairDef(repairId);
      const current = state.repairs[repairId];
      if (!def || !current?.hasOrderPenalty) return false;

      const missing = getMissingDependencies(repairId);
      if (missing.length > 0) {
        gameAudio.playWarning();
        pushToast(
          'Najpierw usuń przyczynę!',
          'warning',
          `Napraw: ${missing.map((m) => m.shortName).join(', ')}`
        );
        return false;
      }

      if (state.coins < def.orderPenaltyCost) {
        gameAudio.playWarning();
        pushToast('Za mało monet na poprawkę!', 'warning', `Potrzebujesz ${def.orderPenaltyCost} monet.`);
        return false;
      }

      setState((prev) => {
        const nextRepairs = {
          ...prev.repairs,
          [repairId]: {
            repaired: true,
            hasOrderPenalty: false,
            efficiency: 100,
          },
        };
        const allDone = REPAIR_ITEMS.every((i) => nextRepairs[i.id]?.repaired && !nextRepairs[i.id]?.hasOrderPenalty);
        const updated: GameSaveState = {
          ...prev,
          coins: prev.coins - def.orderPenaltyCost,
          repairs: nextRepairs,
          chapter1Completed: prev.chapter1Completed || allDone,
        };
        if (allDone && !prev.chapter1Completed) {
          window.setTimeout(() => {
            queueDialogue('after_chapter1');
            setShowChapterComplete(true);
          }, 420);
        }
        return addXpToState(updated, 35).next;
      });

      gameAudio.playRepair();
      triggerCelebration();
      pushToast(`Poprawiono: ${def.shortName} (100%)`, 'success', 'Usterka całkowicie usunięta!');
      return true;
    },
    [getMissingDependencies, pushToast, queueDialogue, state.coins, state.repairs, triggerCelebration]
  );

  const buyDecoration = useCallback(
    (decorationId: string): boolean => {
      const def = DECORATION_ITEMS.find((d) => d.id === decorationId);
      if (!def || state.ownedDecorations.includes(decorationId)) return false;

      if (def.currency === 'coins' && state.coins < def.cost) {
        gameAudio.playWarning();
        pushToast('Za mało monet!', 'warning', 'Zagraj w minigrę, aby zebrać monety.');
        return false;
      }
      if (def.currency === 'diamonds' && state.diamonds < def.cost) {
        gameAudio.playWarning();
        pushToast('Za mało diamentów!', 'warning', 'Odbieraj zadania i nagrody codzienne.');
        return false;
      }

      setState((prev) => {
        const updated: GameSaveState = {
          ...prev,
          coins: def.currency === 'coins' ? prev.coins - def.cost : prev.coins,
          diamonds: def.currency === 'diamonds' ? prev.diamonds - def.cost : prev.diamonds,
          ownedDecorations: [...prev.ownedDecorations, decorationId],
        };
        return addXpToState(updated, def.xpReward).next;
      });

      gameAudio.playCelebration();
      triggerCelebration();
      pushToast(`Kupiono: ${def.name}`, 'reward', 'Ozdoba pojawiła się w domu!');
      return true;
    },
    [pushToast, state.coins, state.diamonds, state.ownedDecorations, triggerCelebration]
  );

  const completeMinigame = useCallback(
    (result: MinigameResult) => {
      const bonus = state.isVip ? Math.round(result.coinsEarned * 0.2) : 0;
      const totalCoins = result.coinsEarned + bonus;

      setState((prev) => {
        const updated: GameSaveState = {
          ...prev,
          coins: prev.coins + totalCoins,
          totalCoinsEarned: prev.totalCoinsEarned + totalCoins,
          weeklyCoinsEarned: prev.weeklyCoinsEarned + totalCoins,
          minigamesPlayed: prev.minigamesPlayed + 1,
          dailyMinigamesPlayed: prev.dailyMinigamesPlayed + 1,
          weeklyMinigamesPlayed: prev.weeklyMinigamesPlayed + 1,
          minigamesWon: {
            ...prev.minigamesWon,
            [result.gameId]: (prev.minigamesWon[result.gameId] || 0) + (result.won ? 1 : 0),
          },
        };
        return addXpToState(updated, result.xpEarned).next;
      });

      gameAudio.playCoin();
    },
    [state.isVip]
  );

  const grantAdBonusCoins = useCallback(
    (coins: number, diamonds = 0, label = 'Premia za reklamę (symulacja)') => {
      const today = getTodayKey();
      setState((prev) => ({
        ...prev,
        coins: prev.coins + coins,
        diamonds: prev.diamonds + diamonds,
        totalCoinsEarned: prev.totalCoinsEarned + coins,
        weeklyCoinsEarned: prev.weeklyCoinsEarned + coins,
        adsWatchedToday: prev.lastAdDate === today ? prev.adsWatchedToday + 1 : 1,
        lastAdDate: today,
      }));
      gameAudio.playCelebration();
      pushToast(label, 'reward', `+${coins} monet${diamonds ? ` · +${diamonds} diamentów` : ''}`);
    },
    [pushToast]
  );

  const purchaseSimulatedPack = useCallback(
    (packId: string) => {
      const pack = SHOP_PACKS.find((p) => p.id === packId);
      if (!pack) return false;
      if ((pack.isStarter || pack.isVip) && state.purchasedPacks.includes(packId)) {
        return false;
      }
      setState((prev) => ({
        ...prev,
        coins: prev.coins + pack.coins,
        diamonds: prev.diamonds + pack.diamonds,
        totalCoinsEarned: prev.totalCoinsEarned + pack.coins,
        isVip: prev.isVip || Boolean(pack.isVip),
        purchasedPacks: [...prev.purchasedPacks, packId],
      }));
      gameAudio.playCelebration();
      triggerCelebration();
      pushToast(`Zakup symulowany: ${pack.title}`, 'reward', 'Środki dodane do gry!');
      return true;
    },
    [pushToast, state.purchasedPacks, triggerCelebration]
  );

  const isMissionCompleted = useCallback(
    (m: MissionDef): boolean => {
      switch (m.targetType) {
        case 'dialogue':
          return m.targetId ? state.seenDialogues.includes(m.targetId) : false;
        case 'repair':
          return m.targetId
            ? Boolean(state.repairs[m.targetId]?.repaired && !state.repairs[m.targetId]?.hasOrderPenalty)
            : false;
        case 'minigame':
          return state.minigamesPlayed >= (m.targetCount || 1);
        case 'room_unlock':
          return m.targetId ? state.unlockedRooms.includes(m.targetId as RoomId) : false;
        case 'room_complete': {
          if (!m.targetId) return false;
          const items = getRepairsByRoom(m.targetId as RoomId);
          return items.every((i) => state.repairs[i.id]?.repaired && !state.repairs[i.id]?.hasOrderPenalty);
        }
        case 'chapter_complete':
          return state.chapter1Completed;
        default:
          return false;
      }
    },
    [state]
  );

  const claimMission = useCallback(
    (missionId: string) => {
      const m = MISSIONS.find((x) => x.id === missionId);
      if (!m || state.claimedMissions.includes(missionId) || !isMissionCompleted(m)) return;
      setState((prev) => {
        const updated: GameSaveState = {
          ...prev,
          coins: prev.coins + m.rewardCoins,
          diamonds: prev.diamonds + m.rewardDiamonds,
          totalCoinsEarned: prev.totalCoinsEarned + m.rewardCoins,
          weeklyCoinsEarned: prev.weeklyCoinsEarned + m.rewardCoins,
          claimedMissions: [...prev.claimedMissions, missionId],
        };
        return addXpToState(updated, m.rewardXp).next;
      });
      gameAudio.playCelebration();
      pushToast(`Nagroda za misję: ${m.title}`, 'reward', `+${m.rewardCoins} monet · +${m.rewardDiamonds} diam.`);
    },
    [isMissionCompleted, pushToast, state.claimedMissions]
  );

  const getAchievementProgress = useCallback(
    (achId: string): { current: number; target: number; done: boolean } => {
      const ach = ACHIEVEMENTS.find((a) => a.id === achId);
      if (!ach) return { current: 0, target: 1, done: false };
      let current = 0;
      switch (ach.targetType) {
        case 'repairs':
          current = Object.values(state.repairs).filter((r) => r.repaired && !r.hasOrderPenalty).length;
          break;
        case 'minigames':
          current = state.minigamesPlayed;
          break;
        case 'coins_earned':
          current = state.totalCoinsEarned;
          break;
        case 'decorations':
          current = state.ownedDecorations.length;
          break;
        case 'no_mistake_streak':
          current = state.cleanOrderStreak;
          break;
        case 'level':
          current = state.level;
          break;
        case 'chapter':
          current = state.chapter1Completed ? 1 : 0;
          break;
      }
      return { current: Math.min(current, ach.targetValue), target: ach.targetValue, done: current >= ach.targetValue };
    },
    [state]
  );

  const claimAchievement = useCallback(
    (achId: string) => {
      const ach = ACHIEVEMENTS.find((a) => a.id === achId);
      if (!ach || state.claimedAchievements.includes(achId)) return;
      const prog = getAchievementProgress(achId);
      if (!prog.done) return;
      setState((prev) => {
        const updated: GameSaveState = {
          ...prev,
          coins: prev.coins + ach.rewardCoins,
          diamonds: prev.diamonds + ach.rewardDiamonds,
          totalCoinsEarned: prev.totalCoinsEarned + ach.rewardCoins,
          claimedAchievements: [...prev.claimedAchievements, achId],
        };
        return addXpToState(updated, ach.rewardXp).next;
      });
      gameAudio.playCelebration();
      pushToast(`Osiągnięcie: ${ach.title}`, 'reward', `+${ach.rewardCoins} monet · +${ach.rewardDiamonds} diam.`);
    },
    [getAchievementProgress, pushToast, state.claimedAchievements]
  );

  const claimDailyLogin = useCallback(() => {
    const today = getTodayKey();
    if (state.lastDailyClaimDate === today) return false;
    const dayIndex = state.dailyClaimsCount % DAILY_REWARDS.length;
    const reward = DAILY_REWARDS[dayIndex];
    const vipBonus = state.isVip ? 100 : 0;
    setState((prev) => ({
      ...prev,
      coins: prev.coins + reward.coins + vipBonus,
      diamonds: prev.diamonds + reward.diamonds,
      totalCoinsEarned: prev.totalCoinsEarned + reward.coins + vipBonus,
      dailyClaimsCount: prev.dailyClaimsCount + 1,
      lastDailyClaimDate: today,
    }));
    gameAudio.playCelebration();
    pushToast(
      `Codzienna nagroda (${reward.label})`,
      'reward',
      `+${reward.coins + vipBonus} monet · +${reward.diamonds} diam.`
    );
    return true;
  }, [pushToast, state.dailyClaimsCount, state.isVip, state.lastDailyClaimDate]);

  const claimWeeklyChallenge = useCallback(
    (id: string) => {
      const ch = WEEKLY_CHALLENGES.find((w) => w.id === id);
      if (!ch || state.claimedWeeklyChallenges.includes(id)) return;
      const val =
        ch.targetType === 'minigames'
          ? state.weeklyMinigamesPlayed
          : ch.targetType === 'repairs'
            ? state.weeklyRepairsDone
            : state.weeklyCoinsEarned;
      if (val < ch.targetValue) return;
      setState((prev) => ({
        ...prev,
        coins: prev.coins + ch.rewardCoins,
        diamonds: prev.diamonds + ch.rewardDiamonds,
        totalCoinsEarned: prev.totalCoinsEarned + ch.rewardCoins,
        claimedWeeklyChallenges: [...prev.claimedWeeklyChallenges, id],
      }));
      gameAudio.playCelebration();
      pushToast(`Wyzwanie tygodniowe!`, 'reward', `+${ch.rewardCoins} monet · +${ch.rewardDiamonds} diam.`);
    },
    [pushToast, state.claimedWeeklyChallenges, state.weeklyCoinsEarned, state.weeklyMinigamesPlayed, state.weeklyRepairsDone]
  );

  const setCurrentRoom = useCallback(
    (roomId: RoomId) => {
      if (!state.unlockedRooms.includes(roomId)) {
        gameAudio.playWarning();
        pushToast('Pokój jeszcze zablokowany', 'warning', 'Wykonaj najpierw bieżące zadania remontowe.');
        return;
      }
      gameAudio.playClick();
      setState((prev) => ({ ...prev, currentRoom: roomId }));
    },
    [pushToast, state.unlockedRooms]
  );

  const toggleMusic = useCallback(() => {
    setState((prev) => ({
      ...prev,
      audio: { ...prev.audio, musicEnabled: !prev.audio.musicEnabled },
    }));
  }, []);

  const toggleSfx = useCallback(() => {
    setState((prev) => ({
      ...prev,
      audio: { ...prev.audio, sfxEnabled: !prev.audio.sfxEnabled },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    clearGameState();
    const fresh = createInitialGameState();
    setState(fresh);
    setActiveDialogue(null);
    setShowChapterComplete(false);
    pushToast('Postęp został zresetowany', 'info', 'Możesz zacząć historię od nowa.');
  }, [pushToast]);

  // Derived metrics
  const totalProgress = useMemo(() => {
    const total = REPAIR_ITEMS.length;
    const done = REPAIR_ITEMS.filter((i) => state.repairs[i.id]?.repaired && !state.repairs[i.id]?.hasOrderPenalty).length;
    return { done, total, percent: Math.round((done / total) * 100) };
  }, [state.repairs]);

  const roomProgress = useCallback(
    (roomId: RoomId) => {
      const items = getRepairsByRoom(roomId);
      const done = items.filter((i) => state.repairs[i.id]?.repaired && !state.repairs[i.id]?.hasOrderPenalty).length;
      const penalized = items.filter((i) => state.repairs[i.id]?.hasOrderPenalty).length;
      return { done, total: items.length, penalized, percent: Math.round((done / items.length) * 100) };
    },
    [state.repairs]
  );

  const houseWarmth = useMemo(() => {
    let warmth = 8; // Very cold initially
    for (const item of REPAIR_ITEMS) {
      const r = state.repairs[item.id];
      if (r?.repaired) {
        warmth += r.hasOrderPenalty ? Math.round(item.warmthBonus * 0.35) : item.warmthBonus;
      }
    }
    return Math.min(100, warmth);
  }, [state.repairs]);

  const characterMood: CharacterMood = useMemo(() => {
    if (state.chapter1Completed) return 'celebrating';
    if (celebrationBurst > 0) {
      if (houseWarmth >= 55) return 'happy';
    }
    if (houseWarmth < 25) return 'cold';
    if (houseWarmth < 50) return 'hopeful';
    if (houseWarmth < 80) return 'happy';
    return 'celebrating';
  }, [celebrationBurst, houseWarmth, state.chapter1Completed]);

  const activeMission = useMemo(() => {
    return MISSIONS.find((m) => !state.claimedMissions.includes(m.id)) || MISSIONS[MISSIONS.length - 1];
  }, [state.claimedMissions]);

  const unclaimedNotifications = useMemo(() => {
    const today = getTodayKey();
    const canDaily = state.lastDailyClaimDate !== today ? 1 : 0;
    const readyMissions = MISSIONS.filter((m) => !state.claimedMissions.includes(m.id) && isMissionCompleted(m)).length;
    const readyAch = ACHIEVEMENTS.filter(
      (a) => !state.claimedAchievements.includes(a.id) && getAchievementProgress(a.id).done
    ).length;
    const readyWeekly = WEEKLY_CHALLENGES.filter((w) => {
      if (state.claimedWeeklyChallenges.includes(w.id)) return false;
      const val =
        w.targetType === 'minigames'
          ? state.weeklyMinigamesPlayed
          : w.targetType === 'repairs'
            ? state.weeklyRepairsDone
            : state.weeklyCoinsEarned;
      return val >= w.targetValue;
    }).length;
    return canDaily + readyMissions + readyAch + readyWeekly;
  }, [getAchievementProgress, isMissionCompleted, state]);

  const canClaimDaily = state.lastDailyClaimDate !== getTodayKey();

  return {
    state,
    activeDialogue,
    toasts,
    celebrationBurst,
    showChapterComplete,
    setShowChapterComplete,
    startGame,
    closeDialogue,
    queueDialogue,
    getMissingDependencies,
    buyRepair,
    fixOrderPenalty,
    buyDecoration,
    completeMinigame,
    grantAdBonusCoins,
    purchaseSimulatedPack,
    isMissionCompleted,
    claimMission,
    getAchievementProgress,
    claimAchievement,
    claimDailyLogin,
    claimWeeklyChallenge,
    setCurrentRoom,
    toggleMusic,
    toggleSfx,
    resetProgress,
    pushToast,
    totalProgress,
    roomProgress,
    houseWarmth,
    characterMood,
    activeMission,
    unclaimedNotifications,
    canClaimDaily,
  };
}
