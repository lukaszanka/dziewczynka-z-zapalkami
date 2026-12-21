import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Flame,
  Gamepad2,
  Home,
  Lock,
  Play,
  Snowflake,
  Sparkles,
  Target,
} from 'lucide-react';
import { HouseScene } from './components/artwork/HouseScene';
import { CoinIcon } from './components/artwork/Icons';
import { MinigameHub } from './components/minigames/MinigameHub';
import { BottomNav } from './components/ui/BottomNav';
import { ChapterCompleteModal } from './components/ui/ChapterCompleteModal';
import { DialogueOverlay } from './components/ui/DialogueOverlay';
import { MapSheet } from './components/ui/MapSheet';
import { RenovationSheet } from './components/ui/RenovationSheet';
import { RepairModal } from './components/ui/RepairModal';
import { SettingsModal } from './components/ui/SettingsModal';
import { ShopSheet } from './components/ui/ShopSheet';
import { TasksSheet } from './components/ui/TasksSheet';
import { ToastBanner } from './components/ui/ToastBanner';
import { TopHud } from './components/ui/TopHud';
import { MINIGAME_META, REPAIR_ITEMS, ROOMS, getRepairsByRoom } from './data/gameContent';
import { gameAudio } from './services/audio';
import { useGameState } from './state/useGameState';
import { NavTab, RepairItemDef } from './types/game';

export default function App() {
  const game = useGameState();
  const { state } = game;

  const [activeSheet, setActiveSheet] = useState<NavTab>('home');
  const [selectedRepair, setSelectedRepair] = useState<RepairItemDef | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  const currentRoomDef = ROOMS.find((r) => r.id === state.currentRoom) || ROOMS[0];
  const currentRoomProg = game.roomProgress(state.currentRoom);

  const hasPenaltyItems = useMemo(
    () => Object.values(state.repairs).some((r) => r.hasOrderPenalty),
    [state.repairs]
  );

  // Recommend the next clean-order repair in current room for pulsing hotspot
  const recommendedRepair = useMemo(() => {
    const items = getRepairsByRoom(state.currentRoom);
    const penalized = items.find((i) => state.repairs[i.id]?.hasOrderPenalty);
    if (penalized) return penalized;
    const readyClean = items.find(
      (i) =>
        !state.repairs[i.id]?.repaired &&
        i.dependsOn.every((dep) => state.repairs[dep]?.repaired)
    );
    return readyClean || items.find((i) => !state.repairs[i.id]?.repaired) || null;
  }, [state.currentRoom, state.repairs]);

  const handleNavSelect = (tab: NavTab) => {
    setSelectedRepair(null);
    setActiveSheet((prev) => (prev === tab ? 'home' : tab));
  };

  const handleSelectRepair = (item: RepairItemDef) => {
    if (item.roomId !== state.currentRoom) {
      game.setCurrentRoom(item.roomId);
    }
    setActiveSheet('home');
    setSelectedRepair(item);
  };

  const handleRepairBuy = (allowOutOfOrder: boolean) => {
    if (!selectedRepair) return;
    const res = game.buyRepair(selectedRepair.id, allowOutOfOrder);
    if (res.ok) {
      setSelectedRepair(null);
    }
  };

  const handleFixPenalty = () => {
    if (!selectedRepair) return;
    const ok = game.fixOrderPenalty(selectedRepair.id);
    if (ok) {
      setSelectedRepair(null);
    }
  };

  const warmthBgClass =
    game.houseWarmth < 35
      ? 'from-[#1a283d] via-[#243753] to-[#1a2639]'
      : game.houseWarmth < 70
        ? 'from-[#283244] via-[#3f3834] to-[#232b38]'
        : 'from-[#3a2c22] via-[#593c24] to-[#2b211a]';

  const nextObjectiveMissingPenalty = hasPenaltyItems;

  return (
    <div
      className={`h-[100dvh] w-full overflow-hidden bg-gradient-to-br ${warmthBgClass} flex items-center justify-center transition-colors duration-700`}
    >
      {/* Desktop ambient snow/glow framing */}
      <div className="w-full h-full lg:max-w-[1080px] lg:h-[min(94dvh,860px)] lg:flex lg:gap-5 lg:p-4 items-stretch justify-center">
        {/* Main 9:16 Game Viewport */}
        <div className="relative w-full h-full lg:max-w-[460px] lg:rounded-[34px] lg:overflow-hidden lg:border-[4px] lg:border-[#c99b5e]/80 lg:shadow-[0_24px_64px_rgba(0,0,0,0.55)] flex flex-col bg-[#1e2d44]">
          {/* TOP HUD */}
          <TopHud
            coins={state.coins}
            diamonds={state.diamonds}
            level={state.level}
            xp={state.xp}
            isVip={state.isVip}
            onOpenSettings={() => setShowSettings(true)}
            onOpenShop={() => setActiveSheet('shop')}
          />

          {/* CENTER: Interactive Illustrated House Scene */}
          <main className="relative flex-1 min-h-0 overflow-hidden">
            <HouseScene
              roomId={state.currentRoom}
              repairs={state.repairs}
              ownedDecorations={state.ownedDecorations}
              warmth={game.houseWarmth}
              mood={game.characterMood}
              coins={state.coins}
              celebrationBurst={game.celebrationBurst}
              recommendedRepairId={recommendedRepair?.id}
              onSelectRepair={handleSelectRepair}
            />

            {/* Compact floating top overlay: Room tabs & Warmth meter */}
            {state.started && (
              <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
                {/* Room quick-switch buttons */}
                <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#182436]/75 backdrop-blur-md border border-white/20 pointer-events-auto">
                  {ROOMS.map((room) => {
                    const unlocked = state.unlockedRooms.includes(room.id);
                    const active = state.currentRoom === room.id;
                    return (
                      <button
                        key={room.id}
                        onClick={() => game.setCurrentRoom(room.id)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-display font-bold flex items-center gap-1 transition-all whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-amber-400 text-amber-950 shadow'
                            : unlocked
                              ? 'text-blue-50 hover:bg-white/15'
                              : 'text-blue-200/50'
                        }`}
                        aria-label={room.name}
                      >
                        {!unlocked && <Lock className="w-3 h-3" />}
                        {room.name}
                      </button>
                    );
                  })}
                </div>

                {/* Warmth indicator */}
                <div
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-[#182436]/78 backdrop-blur-md border border-white/20 text-white shrink-0 pointer-events-auto"
                  title="Ciepło domu"
                >
                  {game.houseWarmth < 40 ? (
                    <Snowflake className="w-4 h-4 text-sky-300" />
                  ) : (
                    <Flame className="w-4 h-4 text-amber-400" />
                  )}
                  <span className="font-display font-bold text-xs tabular-nums">
                    {game.houseWarmth}%
                  </span>
                </div>
              </div>
            )}

            {/* Compact floating current objective banner at bottom of scene */}
            {state.started && (
              <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20 flex items-end justify-between gap-2 pointer-events-none">
                <button
                  onClick={() => {
                    gameAudio.playClick();
                    if (recommendedRepair) {
                      handleSelectRepair(recommendedRepair);
                    } else {
                      setActiveSheet('tasks');
                    }
                  }}
                  className={`flex-1 max-w-[300px] px-3 py-2 rounded-2xl backdrop-blur-md border-2 text-left flex items-center gap-2.5 shadow-lg pointer-events-auto active:scale-[0.98] transition-transform cursor-pointer ${
                    nextObjectiveMissingPenalty
                      ? 'bg-rose-900/88 border-rose-300 text-white'
                      : 'bg-[#1a283d]/82 border-amber-300/75 text-amber-50'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      nextObjectiveMissingPenalty ? 'bg-rose-500' : 'bg-amber-400 text-amber-950'
                    }`}
                  >
                    {nextObjectiveMissingPenalty ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <Target className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-bold opacity-80 leading-tight truncate">
                      {nextObjectiveMissingPenalty
                        ? 'Usterka do poprawki!'
                        : `Misja ${game.activeMission.order} · ${currentRoomProg.done}/${currentRoomProg.total} w ${currentRoomDef.name === 'Salon' ? 'salonie' : currentRoomDef.name === 'Sypialnia' ? 'sypialni' : 'kuchni'}`}
                    </div>
                    <div className="font-display font-bold text-xs sm:text-[13px] leading-tight truncate">
                      {recommendedRepair
                        ? `${recommendedRepair.name}`
                        : game.activeMission.title}
                    </div>
                  </div>
                  {recommendedRepair && !state.repairs[recommendedRepair.id]?.repaired && (
                    <span className="flex items-center gap-0.5 text-xs font-display font-bold text-amber-300 tabular-nums shrink-0">
                      <CoinIcon className="w-3.5 h-3.5" />
                      {recommendedRepair.cost}
                    </span>
                  )}
                </button>

                {/* Quick Dialogue / Story Hint */}
                <button
                  onClick={() => {
                    gameAudio.playClick();
                    if (state.chapter1Completed) {
                      game.queueDialogue('after_chapter1');
                    } else {
                      game.queueDialogue(
                        !state.repairs.broken_window?.repaired ? 'intro' : 'after_window'
                      );
                    }
                  }}
                  className="w-11 h-11 rounded-2xl bg-[#1a283d]/82 hover:bg-[#243651] border-2 border-white/30 text-amber-200 flex items-center justify-center shadow-lg pointer-events-auto active:scale-95 transition-transform cursor-pointer shrink-0"
                  aria-label="Posłuchaj rozmowy"
                  title="Rozmowa mamy i Zosi"
                >
                  <Sparkles className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* First-Launch Title Overlay right over the live animated winter house */}
            {!state.started && (
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-between py-10 px-6 bg-gradient-to-b from-[#1a283d]/70 via-[#1a283d]/25 to-[#1a283d]/82">
                <div className="text-center anim-pop-in mt-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-amber-200 mb-2">
                    <Home className="w-4 h-4" />
                    <span>Rozdział 1: Zima w Starym Domu</span>
                  </div>
                  <h1
                    className="font-display text-4xl sm:text-[42px] font-bold text-amber-50 leading-[1.06] drop-shadow-[0_4px_14px_rgba(0,0,0,0.6)]"
                    style={{ textWrap: 'balance' }}
                  >
                    NOWY DOM
                    <span className="block text-amber-300 text-3xl sm:text-4xl mt-1">
                      NOWE ŻYCIE
                    </span>
                  </h1>
                </div>

                <div className="w-full max-w-[290px] flex flex-col items-center gap-3 mb-2">
                  <p className="text-center text-sm font-bold text-amber-50/95 drop-shadow leading-snug">
                    Pomóż Annie i małej Zosi ogrzać i odbudować ich wymarzony dom.
                  </p>
                  <button
                    onClick={game.startGame}
                    className="game-btn-gold w-full py-4 px-6 rounded-2xl text-amber-950 font-display font-bold text-xl flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <Play className="w-6 h-6 fill-current" />
                    Rozpocznij grę
                  </button>
                </div>
              </div>
            )}
          </main>

          {/* BOTTOM NAV */}
          <BottomNav
            activeTab={activeSheet}
            taskBadgeCount={game.unclaimedNotifications}
            hasPenaltyItems={hasPenaltyItems}
            onSelect={handleNavSelect}
          />
        </div>

        {/* Desktop Companion Panel (keeps widescreen balanced & functional) */}
        <aside className="hidden lg:flex flex-col w-[360px] gap-4 py-2">
          <div className="game-panel rounded-3xl p-5 flex flex-col gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-amber-950 leading-tight">
                Nowy Dom – Nowe Życie
              </h2>
              <p className="text-xs font-semibold text-amber-900/70 mt-1">
                Rozdział 1: Zima w Starym Domu · {game.totalProgress.done}/{REPAIR_ITEMS.length} napraw
              </p>
            </div>

            {/* Overall Renovation Progress */}
            <div className="p-3.5 rounded-2xl bg-white/85 border border-[#e5c997]">
              <div className="flex justify-between text-xs font-bold text-amber-950 mb-1.5 tabular-nums">
                <span>Postęp odbudowy</span>
                <span>{game.totalProgress.percent}%</span>
              </div>
              <div className="h-3 rounded-full bg-amber-950/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-transform origin-left duration-500"
                  style={{ transform: `scaleX(${game.totalProgress.percent / 100})` }}
                />
              </div>
              <div className="flex justify-between items-center mt-2.5 text-xs font-bold text-amber-900/80 tabular-nums">
                <span className="flex items-center gap-1">
                  <Flame className="w-4 h-4 text-orange-500" />
                  Ciepło w domu: {game.houseWarmth}%
                </span>
                <span>Seria: {state.cleanOrderStreak}</span>
              </div>
            </div>

            {/* Active Mission Card */}
            <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300">
              <div className="text-[11px] font-bold text-amber-800">
                Aktualna misja ({game.activeMission.order}/9)
              </div>
              <div className="font-display font-bold text-base text-amber-950 mt-0.5">
                {game.activeMission.title}
              </div>
              <p className="text-xs font-semibold text-amber-900/75 mt-0.5">
                {game.activeMission.description}
              </p>
              <button
                onClick={() => {
                  gameAudio.playClick();
                  setActiveSheet('tasks');
                }}
                className="game-btn-gold w-full py-2 mt-3 rounded-xl text-amber-950 font-display font-bold text-xs cursor-pointer"
              >
                Zobacz wszystkie zadania
              </button>
            </div>

            {/* Quick Minigames Launch */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display font-bold text-sm text-amber-950 flex items-center gap-1.5">
                  <Gamepad2 className="w-4 h-4 text-sky-600" />
                  Zarabiaj monety
                </h3>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {(Object.keys(MINIGAME_META) as (keyof typeof MINIGAME_META)[]).map((id) => (
                  <button
                    key={id}
                    onClick={() => {
                      gameAudio.playClick();
                      setActiveSheet('minigames');
                    }}
                    className="p-2 rounded-2xl bg-white/90 border border-[#e5c997] hover:border-amber-500 flex flex-col items-center gap-0.5 transition-transform active:scale-95 cursor-pointer"
                    title={MINIGAME_META[id].name}
                  >
                    <span className="text-2xl leading-none">{MINIGAME_META[id].icon}</span>
                    <span className="text-[9px] font-bold text-amber-950 truncate w-full text-center">
                      {MINIGAME_META[id].name.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="text-[11px] font-semibold text-amber-900/60 leading-snug pt-1 border-t border-[#e4c694]">
              Wskazówka: klikaj bezpośrednio elementy w domu lub użyj przycisku <strong>Remont</strong>. Najpierw uszczelnij okno, dach i komin!
            </div>
          </div>
        </aside>
      </div>

      {/* Overlays & Modals */}
      {selectedRepair && (
        <RepairModal
          item={selectedRepair}
          repairState={
            state.repairs[selectedRepair.id] || {
              repaired: false,
              hasOrderPenalty: false,
              efficiency: 0,
            }
          }
          missingDeps={game.getMissingDependencies(selectedRepair.id)}
          coins={state.coins}
          warmth={game.houseWarmth}
          onClose={() => setSelectedRepair(null)}
          onBuy={handleRepairBuy}
          onFixPenalty={handleFixPenalty}
          onGoToDep={(dep) => handleSelectRepair(dep)}
          onOpenMinigames={() => {
            setSelectedRepair(null);
            setActiveSheet('minigames');
          }}
        />
      )}

      {activeSheet === 'renovation' && (
        <RenovationSheet
          currentRoom={state.currentRoom}
          repairs={state.repairs}
          coins={state.coins}
          roomProgressPercent={currentRoomProg.percent}
          onSelectRepair={handleSelectRepair}
          onClose={() => setActiveSheet('home')}
        />
      )}

      {activeSheet === 'tasks' && (
        <TasksSheet
          state={state}
          canClaimDaily={game.canClaimDaily}
          isMissionCompleted={game.isMissionCompleted}
          getAchievementProgress={game.getAchievementProgress}
          onClaimMission={game.claimMission}
          onClaimAchievement={game.claimAchievement}
          onClaimDaily={game.claimDailyLogin}
          onClaimWeekly={game.claimWeeklyChallenge}
          onClose={() => setActiveSheet('home')}
        />
      )}

      {activeSheet === 'shop' && (
        <ShopSheet
          coins={state.coins}
          diamonds={state.diamonds}
          ownedDecorations={state.ownedDecorations}
          purchasedPacks={state.purchasedPacks}
          isVip={state.isVip}
          adsWatchedToday={state.adsWatchedToday}
          onBuyDecoration={game.buyDecoration}
          onPurchasePack={game.purchaseSimulatedPack}
          onAdBonus={(c, d) => game.grantAdBonusCoins(c, d, 'Premia ze sklepu (symulacja)')}
          onClose={() => setActiveSheet('home')}
        />
      )}

      {activeSheet === 'minigames' && (
        <MinigameHub
          isVip={state.isVip}
          onClose={() => setActiveSheet('home')}
          onMinigameComplete={game.completeMinigame}
          onDoubleBonusClaimed={(bonus) =>
            game.grantAdBonusCoins(bonus, 0, 'Podwójna nagroda (symulacja)')
          }
        />
      )}

      {activeSheet === 'map' && (
        <MapSheet
          currentRoom={state.currentRoom}
          unlockedRooms={state.unlockedRooms}
          roomProgress={game.roomProgress}
          onSelectRoom={game.setCurrentRoom}
          onClose={() => setActiveSheet('home')}
        />
      )}

      {showSettings && (
        <SettingsModal
          audio={state.audio}
          isVip={state.isVip}
          onToggleMusic={game.toggleMusic}
          onToggleSfx={game.toggleSfx}
          onResetProgress={game.resetProgress}
          onClose={() => setShowSettings(false)}
        />
      )}

      {game.activeDialogue && (
        <DialogueOverlay
          scene={game.activeDialogue}
          warmth={game.houseWarmth}
          onComplete={game.closeDialogue}
        />
      )}

      {game.showChapterComplete && !game.activeDialogue && (
        <ChapterCompleteModal onClose={() => game.setShowChapterComplete(false)} />
      )}

      <ToastBanner toasts={game.toasts} />
    </div>
  );
}
