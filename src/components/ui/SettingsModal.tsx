import React, { useState } from 'react';
import { Crown, Music, RotateCcw, Volume2, X } from 'lucide-react';
import { gameAudio } from '../../services/audio';
import { AudioSettings } from '../../types/game';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  audio: AudioSettings;
  isVip: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  audio,
  isVip,
  onToggleMusic,
  onToggleSfx,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#182436]/75 backdrop-blur-sm p-4">
      <div className="game-panel w-full max-w-sm rounded-3xl overflow-hidden anim-pop-in">
        <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#e4c694] bg-gradient-to-r from-[#fff6e3] to-[#fce8c2]">
          <h2 className="font-display text-xl font-bold text-amber-950">Ustawienia</h2>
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

        <div className="p-4 flex flex-col gap-3">
          <button
            onClick={() => {
              onToggleMusic();
              gameAudio.playClick();
            }}
            className="flex items-center justify-between p-3 rounded-2xl bg-white/90 border-2 border-[#e5c997] cursor-pointer"
          >
            <span className="flex items-center gap-2.5 font-display font-bold text-sm text-amber-950">
              <Music className="w-5 h-5 text-amber-600" />
              Muzyka w tle
            </span>
            <span
              className={`px-3 py-1 rounded-xl text-xs font-bold ${
                audio.musicEnabled ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {audio.musicEnabled ? 'Włączona' : 'Wyłączona'}
            </span>
          </button>

          <button
            onClick={() => {
              onToggleSfx();
              if (!audio.sfxEnabled) gameAudio.playClick();
            }}
            className="flex items-center justify-between p-3 rounded-2xl bg-white/90 border-2 border-[#e5c997] cursor-pointer"
          >
            <span className="flex items-center gap-2.5 font-display font-bold text-sm text-amber-950">
              <Volume2 className="w-5 h-5 text-amber-600" />
              Efekty dźwiękowe
            </span>
            <span
              className={`px-3 py-1 rounded-xl text-xs font-bold ${
                audio.sfxEnabled ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {audio.sfxEnabled ? 'Włączone' : 'Wyłączone'}
            </span>
          </button>

          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
            <div className="flex items-center gap-1.5 font-display font-bold mb-0.5">
              <Crown className="w-4 h-4 text-amber-500" />
              Status konta: {isVip ? 'VIP (bez reklam)' : 'Standardowy'}
            </div>
            Postęp zapisuje się automatycznie w pamięci przeglądarki.
          </div>

          <PWAInstallButton />

          {!confirmReset ? (
            <button
              onClick={() => {
                gameAudio.playWarning();
                setConfirmReset(true);
              }}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-display font-bold text-xs cursor-pointer mt-1"
            >
              <RotateCcw className="w-4 h-4" />
              Zresetuj postęp gry
            </button>
          ) : (
            <div className="p-3 rounded-2xl bg-rose-50 border-2 border-rose-300 text-center">
              <p className="text-xs font-bold text-rose-800 mb-2">
                Czy na pewno chcesz zacząć grę od samego początku?
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 font-display font-bold text-xs cursor-pointer"
                >
                  Anuluj
                </button>
                <button
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="flex-1 py-2 rounded-xl bg-rose-600 text-white font-display font-bold text-xs cursor-pointer"
                >
                  Tak, zresetuj
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
