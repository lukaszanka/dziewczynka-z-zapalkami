import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { gameAudio } from '../../services/audio';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return (
      <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
        <Smartphone className="w-4 h-4 shrink-0" />
        Gra jest zainstalowana na tym urządzeniu.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {isInstallable ? (
        <button
          onClick={() => {
            gameAudio.playClick();
            void install();
          }}
          className="game-btn-green w-full py-2.5 px-4 rounded-xl text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Zainstaluj grę na telefonie
        </button>
      ) : (
        <button
          onClick={() => {
            gameAudio.playClick();
            setShowGuide((s) => !s);
          }}
          className="w-full py-2.5 px-4 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-display font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          <Smartphone className="w-4 h-4" />
          Jak zainstalować grę na {isIOS ? 'iPhone / iPad' : 'Androidzie'}?
        </button>
      )}

      {showGuide && (
        <div className="p-3 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-slate-700 leading-relaxed">
          {isIOS ? (
            <>
              1. Otwórz grę w <strong>Safari</strong>.<br />
              2. Dotknij ikony <strong>Udostępnij</strong> na dole ekranu.<br />
              3. Wybierz <strong>Dodaj do ekranu głównego</strong>.
            </>
          ) : (
            <>
              1. Otwórz link gry w <strong>Chrome</strong> na telefonie.<br />
              2. Kliknij menu <strong>⋮</strong> w prawym górnym rogu.<br />
              3. Wybierz <strong>Zainstaluj aplikację</strong> lub <strong>Dodaj do ekranu głównego</strong>.
            </>
          )}
        </div>
      )}
    </div>
  );
};
