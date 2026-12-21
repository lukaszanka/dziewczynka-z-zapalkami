export type RoomId = 'living_room' | 'bedroom' | 'kitchen';

export type CurrencyType = 'coins' | 'diamonds';

export type NavTab = 'home' | 'renovation' | 'tasks' | 'shop' | 'minigames' | 'map';

export type MinigameId = 'maze' | 'sorting' | 'matching' | 'catcher' | 'memory';

export type CharacterMood = 'cold' | 'sad' | 'hopeful' | 'happy' | 'celebrating';

export type RepairStatus = 'locked' | 'damaged' | 'damaged_by_order' | 'repaired';

export interface RepairItemDef {
  id: string;
  roomId: RoomId;
  name: string;
  shortName: string;
  description: string;
  cost: number;
  xpReward: number;
  /** Prerequisites recommended BEFORE purchasing this item. */
  dependsOn: string[];
  /** Extra coin cost to fix damage caused by buying out of order. */
  orderPenaltyCost: number;
  /** Warning shown before purchasing out of order. */
  dependencyWarning: string;
  /** Speaker & line when clicking before prereq is fixed. */
  motherAdvice: string;
  /** Consequence text shown if bought out of order. */
  consequenceText: string;
  /** Consequence badge shown inside the room/sheet. */
  consequenceShort: string;
  /** Coordinates in the 360x500 SVG room scene for hotspot pin placement. */
  hotspot: { x: number; y: number };
  /** Heat contribution (0..35) for living comfort meter. */
  warmthBonus: number;
  /** Visual category icon name. */
  icon: 'window' | 'door' | 'roof' | 'chimney' | 'stove' | 'ceiling' | 'wall' | 'insulation' | 'moisture' | 'floor' | 'wiring' | 'lamp' | 'wallpaper' | 'bed' | 'wardrobe' | 'sink' | 'cabinet' | 'counter' | 'fridge';
  /** Mission step hint */
  priorityOrder: number;
}

export interface RoomDef {
  id: RoomId;
  name: string;
  subtitle: string;
  unlockRequirementText: string;
  chapterId: number;
}

export interface DecorationItemDef {
  id: string;
  roomId: RoomId;
  name: string;
  description: string;
  currency: CurrencyType;
  cost: number;
  xpReward: number;
  emoji: string;
  placement: { x: number; y: number };
  /** Optional seasonal or VIP flag */
  tag?: string;
}

export interface MissionDef {
  id: string;
  order: number;
  title: string;
  description: string;
  rewardCoins: number;
  rewardDiamonds: number;
  rewardXp: number;
  targetType: 'dialogue' | 'repair' | 'minigame' | 'room_unlock' | 'room_complete' | 'decoration' | 'chapter_complete';
  targetId?: string;
  targetCount?: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  rewardCoins: number;
  rewardDiamonds: number;
  rewardXp: number;
  targetType: 'repairs' | 'minigames' | 'coins_earned' | 'decorations' | 'no_mistake_streak' | 'level' | 'chapter';
  targetValue: number;
}

export interface DailyRewardDef {
  day: number;
  coins: number;
  diamonds: number;
  label: string;
}

export interface ShopPackDef {
  id: string;
  title: string;
  description: string;
  priceLabel: string;
  diamonds: number;
  coins: number;
  bonusLabel?: string;
  isVip?: boolean;
  isStarter?: boolean;
  accent: 'gold' | 'violet' | 'green' | 'blue';
}

export interface ChapterDef {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  unlocked: boolean;
  rooms: RoomId[];
}

export interface DialogueLine {
  speaker: 'mother' | 'daughter';
  speakerName: string;
  text: string;
  mood: CharacterMood;
}

export interface DialogueScene {
  id: string;
  title: string;
  lines: DialogueLine[];
}

export interface WeeklyChallengeDef {
  id: string;
  title: string;
  description: string;
  targetType: 'minigames' | 'repairs' | 'coins_earned';
  targetValue: number;
  rewardCoins: number;
  rewardDiamonds: number;
}

export interface SavedRepairState {
  repaired: boolean;
  /** True if purchased while a prerequisite was still broken -> reduced efficiency / damaged! */
  hasOrderPenalty: boolean;
  /** Efficiency percentage (40-100) for heaters / insulation / etc. */
  efficiency: number;
}

export interface AudioSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
}

export interface GameSaveState {
  version: number;
  started: boolean;
  coins: number;
  diamonds: number;
  xp: number;
  level: number;
  totalCoinsEarned: number;
  minigamesPlayed: number;
  minigamesWon: Record<MinigameId, number>;
  repairs: Record<string, SavedRepairState>;
  ownedDecorations: string[];
  unlockedRooms: RoomId[];
  currentRoom: RoomId;
  claimedMissions: string[];
  claimedAchievements: string[];
  claimedWeeklyChallenges: string[];
  seenDialogues: string[];
  /** Daily login tracking (generous, never resets streak harshly) */
  dailyClaimsCount: number;
  lastDailyClaimDate: string | null;
  /** Simulated monetization flags */
  isVip: boolean;
  purchasedPacks: string[];
  adsWatchedToday: number;
  lastAdDate: string | null;
  /** Streak of repairs done in recommended dependency order */
  cleanOrderStreak: number;
  chapter1Completed: boolean;
  chapter1RewardClaimed: boolean;
  /** Today's mission progress */
  dailyMinigamesPlayed: number;
  dailyRepairsDone: number;
  lastDailyResetDate: string | null;
  dailyBonusClaimed: boolean;
  audio: AudioSettings;
  /** Weekly progress */
  weeklyCoinsEarned: number;
  weeklyMinigamesPlayed: number;
  weeklyRepairsDone: number;
}

export interface ToastMessage {
  id: number;
  text: string;
  subtext?: string;
  type: 'success' | 'warning' | 'info' | 'reward';
}

export interface MinigameResult {
  gameId: MinigameId;
  won: boolean;
  score: number;
  coinsEarned: number;
  xpEarned: number;
  stars: 1 | 2 | 3;
}
