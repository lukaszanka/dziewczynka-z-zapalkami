import React, { useState } from 'react';
import { CheckCircle2, Crown, Sparkles, X } from 'lucide-react';
import { DECORATION_ITEMS, ROOMS, SHOP_PACKS } from '../../data/gameContent';
import { gameAudio } from '../../services/audio';
import { monetizationService } from '../../services/monetization';
import { RoomId, ShopPackDef } from '../../types/game';
import { CoinIcon, DiamondIcon } from '../artwork/Icons';

interface ShopSheetProps {
  coins: number;
  diamonds: number;
  ownedDecorations: string[];
  purchasedPacks: string[];
  isVip: boolean;
  adsWatchedToday: number;
  onBuyDecoration: (id: string) => void;
  onPurchasePack: (packId: string) => void;
  onAdBonus: (coins: number, diamonds: number) => void;
  onClose: () => void;
}

type ShopTab = 'decorations' | 'packs' | 'rewards';

export const ShopSheet: React.FC<ShopSheetProps> = ({
  coins,
  diamonds,
  ownedDecorations,
  purchasedPacks,
  isVip,
  adsWatchedToday,
  onBuyDecoration,
  onPurchasePack,
  onAdBonus,
  onClose,
}) => {
  const [tab, setTab] = useState<ShopTab>('decorations');
  const [confirmPack, setConfirmPack] = useState<ShopPackDef | null>(null);
  const [busy, setBusy] = useState(false);
  const [adSecondsLeft, setAdSecondsLeft] = useState(0);

  const getRoomLabel = (roomId: RoomId) => ROOMS.find((r) => r.id === roomId)?.name || roomId;

  const handleConfirmPurchase = async () => {
    if (!confirmPack || busy) return;
    setBusy(true);
    const res = await monetizationService.purchasePack(confirmPack.id);
    setBusy(false);
    if (res.success) {
      onPurchasePack(confirmPack.id);
      setConfirmPack(null);
    }
  };

  const handleWatchFreeAd = async () => {
    if (busy || adsWatchedToday >= 5) return;
    gameAudio.playClick();
    setBusy(true);
    const res = await monetizationService.showRewardedAd('shop_free_coins', (sec) => {
      setAdSecondsLeft(sec);
    });
    setBusy(false);
    if (res.rewardGranted) {
      onAdBonus(120, 3);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#182436]/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="game-panel w-full sm:max-w-lg max-h-[90dvh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden anim-slide-up">
        <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#e4c694] bg-gradient-to-r from-[#fff6e3] to-[#fce8c2]">
          <h2 className="font-display text-xl font-bold text-amber-950">Sklep rodzinny</h2>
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

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-2.5 bg-[#f7ebd2] border-b border-[#e4c694]">
          {([
            { id: 'decorations', label: 'Dekoracje' },
            { id: 'packs', label: 'Pakiety' },
            { id: 'rewards', label: 'Bonusy' },
          ] as { id: ShopTab; label: string }[]).map((t) => (
            <button
              key={t.id}
              onClick={() => {
                gameAudio.playClick();
                setTab(t.id);
              }}
              className={`py-2 px-2 rounded-xl font-display font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                tab === t.id
                  ? 'bg-rose-500 text-white shadow'
                  : 'bg-white/60 text-amber-950/75 hover:bg-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto custom-scroll flex flex-col gap-3 flex-1">
          {tab === 'decorations' && (
            <>
              <p className="text-xs font-semibold text-amber-950/75">
                Kupione dekoracje natychmiast pojawią się w wyremontowanym pokoju!
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {DECORATION_ITEMS.map((item) => {
                  const owned = ownedDecorations.includes(item.id);
                  const canAfford = item.currency === 'coins' ? coins >= item.cost : diamonds >= item.cost;
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-2xl border-2 flex flex-col justify-between gap-2 ${
                        owned ? 'bg-emerald-50/80 border-emerald-300' : 'bg-white/95 border-[#e5c997]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <span className="text-3xl leading-none">{item.emoji}</span>
                          <span className="text-[10px] font-bold text-amber-900/60">
                            {getRoomLabel(item.roomId)}
                          </span>
                        </div>
                        <div className="font-display font-bold text-sm text-amber-950 mt-2 leading-tight">
                          {item.name}
                        </div>
                        <p className="text-[11px] font-semibold text-amber-900/65 mt-0.5 leading-snug">
                          {item.description}
                        </p>
                      </div>

                      {owned ? (
                        <div className="flex items-center justify-center gap-1 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-display font-bold">
                          <CheckCircle2 className="w-4 h-4" /> Posiadasz
                        </div>
                      ) : (
                        <button
                          onClick={() => onBuyDecoration(item.id)}
                          className={`w-full py-2 rounded-xl font-display font-bold text-xs flex items-center justify-center gap-1 cursor-pointer tabular-nums ${
                            item.currency === 'diamonds'
                              ? 'game-btn-violet text-white'
                              : canAfford
                                ? 'game-btn-gold text-amber-950'
                                : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {item.currency === 'coins' ? (
                            <CoinIcon className="w-4 h-4" />
                          ) : (
                            <DiamondIcon className="w-4 h-4" />
                          )}
                          {item.cost}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'packs' && (
            <>
              <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-[11px] font-semibold text-blue-900">
                Tryb prototypu: wszystkie zakupy w sklepie są <strong>symulacją</strong> i nie pobierają prawdziwych pieniędzy. Całą fabułę przejdziesz za darmo.
              </div>
              {SHOP_PACKS.map((pack) => {
                const alreadyOwned = (pack.isStarter || pack.isVip) && purchasedPacks.includes(pack.id);
                const btnClass =
                  pack.accent === 'green'
                    ? 'game-btn-green text-white'
                    : pack.accent === 'violet'
                      ? 'game-btn-violet text-white'
                      : pack.accent === 'blue'
                        ? 'game-btn-blue text-white'
                        : 'game-btn-gold text-amber-950';

                return (
                  <div
                    key={pack.id}
                    className="p-3.5 rounded-2xl bg-white/95 border-2 border-[#e5c997] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {pack.isVip && <Crown className="w-4 h-4 text-amber-500 shrink-0" />}
                        <span className="font-display font-bold text-sm text-amber-950 truncate">
                          {pack.title}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-amber-900/70 leading-snug mt-0.5">
                        {pack.description}
                      </p>
                      <div className="flex items-center gap-2.5 mt-1.5 text-xs font-bold text-amber-900 tabular-nums">
                        {pack.coins > 0 && (
                          <span className="flex items-center gap-0.5">
                            <CoinIcon className="w-4 h-4" />+{pack.coins}
                          </span>
                        )}
                        {pack.diamonds > 0 && (
                          <span className="flex items-center gap-0.5">
                            <DiamondIcon className="w-4 h-4" />+{pack.diamonds}
                          </span>
                        )}
                      </div>
                    </div>

                    {alreadyOwned ? (
                      <span className="px-3 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-display font-bold shrink-0">
                        Aktywne
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          gameAudio.playClick();
                          setConfirmPack(pack);
                        }}
                        className={`${btnClass} px-3.5 py-2.5 rounded-xl font-display font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer`}
                      >
                        {pack.priceLabel.replace(' (symulacja)', '')}
                      </button>
                    )}
                  </div>
                );
              })}
            </>
          )}

          {tab === 'rewards' && (
            <div className="flex flex-col gap-3">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 border-2 border-violet-200 text-center flex flex-col items-center gap-2.5">
                <Sparkles className="w-8 h-8 text-violet-500" />
                <h3 className="font-display font-bold text-lg text-violet-950">
                  Darmowe wsparcie rodziny
                </h3>
                <p className="text-xs font-semibold text-violet-900/75 max-w-[280px]">
                  Obejrzyj krótką symulację reklamy, aby otrzymać premię monet i diamentów (maks. 5 dziennie).
                </p>
                <div className="flex items-center gap-3 text-sm font-display font-bold text-amber-900 tabular-nums">
                  <span className="flex items-center gap-1"><CoinIcon className="w-5 h-5" />+120</span>
                  <span className="flex items-center gap-1"><DiamondIcon className="w-5 h-5" />+3</span>
                </div>
                <button
                  onClick={handleWatchFreeAd}
                  disabled={busy || adsWatchedToday >= 5}
                  className="game-btn-violet w-full max-w-[260px] py-3 rounded-2xl text-white font-display font-bold text-sm cursor-pointer disabled:opacity-60"
                >
                  {adsWatchedToday >= 5
                    ? 'Wykorzystano dzienny limit (5/5)'
                    : busy
                      ? `Symulacja reklamy... (${adSecondsLeft}s)`
                      : `Obejrzyj i odbierz (${adsWatchedToday}/5)`}
                </button>
              </div>
              {isVip && (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-xs font-bold text-amber-900 text-center">
                  Status VIP: brak reklam przerywnikowych i codzienna premia +100 monet!
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Explicit simulated purchase confirmation */}
      {confirmPack && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className="game-panel w-full max-w-sm rounded-3xl p-5 text-center anim-pop-in">
            <h3 className="font-display text-xl font-bold text-amber-950">
              Potwierdź symulację zakupu
            </h3>
            <p className="text-sm font-semibold text-amber-900/80 mt-2">
              {confirmPack.title} — {confirmPack.priceLabel}
            </p>
            <p className="text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded-xl p-2.5 mt-3">
              To jest wersja testowa. Żadne prawdziwe pieniądze nie zostaną pobrane z Twojego konta.
            </p>
            <div className="flex gap-2.5 mt-4">
              <button
                onClick={() => setConfirmPack(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-200 text-slate-800 font-display font-bold text-sm cursor-pointer"
              >
                Anuluj
              </button>
              <button
                onClick={handleConfirmPurchase}
                disabled={busy}
                className="game-btn-green flex-1 py-2.5 rounded-xl text-white font-display font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Przetwarzanie...' : 'Potwierdzam'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
