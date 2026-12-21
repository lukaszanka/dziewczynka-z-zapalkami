import React from 'react';
import { Home, Lock, X } from 'lucide-react';
import { CHAPTERS, ROOMS } from '../../data/gameContent';
import { gameAudio } from '../../services/audio';
import { RoomId } from '../../types/game';

interface MapSheetProps {
  currentRoom: RoomId;
  unlockedRooms: RoomId[];
  roomProgress: (id: RoomId) => { done: number; total: number; percent: number; penalized: number };
  onSelectRoom: (id: RoomId) => void;
  onClose: () => void;
}

export const MapSheet: React.FC<MapSheetProps> = ({
  currentRoom,
  unlockedRooms,
  roomProgress,
  onSelectRoom,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#182436]/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="game-panel w-full sm:max-w-lg max-h-[90dvh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden anim-slide-up">
        <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#e4c694] bg-gradient-to-r from-[#fff6e3] to-[#fce8c2]">
          <h2 className="font-display text-xl font-bold text-amber-950">Mapa domu i rozdziały</h2>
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

        <div className="p-4 overflow-y-auto custom-scroll flex flex-col gap-4">
          {/* Active Chapter Rooms */}
          <div>
            <h3 className="font-display font-bold text-sm text-amber-950 mb-2">
              Pokoje w Rozdziale 1
            </h3>
            <div className="grid grid-cols-1 gap-2.5">
              {ROOMS.map((room) => {
                const unlocked = unlockedRooms.includes(room.id);
                const prog = roomProgress(room.id);
                const active = room.id === currentRoom;
                return (
                  <button
                    key={room.id}
                    onClick={() => {
                      if (unlocked) {
                        onSelectRoom(room.id);
                        onClose();
                      } else {
                        gameAudio.playWarning();
                      }
                    }}
                    className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 text-left transition-all ${
                      active
                        ? 'bg-amber-100 border-amber-500 shadow'
                        : unlocked
                          ? 'bg-white/95 border-[#e5c997] hover:border-amber-400 cursor-pointer'
                          : 'bg-slate-200/70 border-slate-300 opacity-80'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                        unlocked
                          ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
                          : 'bg-slate-400 text-white'
                      }`}
                    >
                      {unlocked ? <Home className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-bold text-base text-amber-950 flex items-center gap-2">
                        {room.name}
                        {active && (
                          <span className="text-[10px] font-bold text-amber-800">· Tutaj jesteś</span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-amber-900/70">
                        {unlocked ? `${room.subtitle} · ${prog.done}/${prog.total} napraw` : room.unlockRequirementText}
                      </p>
                      {unlocked && (
                        <div className="h-2 rounded-full bg-amber-950/15 overflow-hidden mt-1.5">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-transform origin-left"
                            style={{ transform: `scaleX(${prog.percent / 100})` }}
                          />
                        </div>
                      )}
                    </div>
                    {unlocked && (
                      <span className="font-display font-bold text-sm text-amber-900 tabular-nums shrink-0">
                        {prog.percent}%
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chapters Roadmap (1-6) */}
          <div>
            <h3 className="font-display font-bold text-sm text-amber-950 mb-2">
              Kolejne rozdziały historii
            </h3>
            <div className="flex flex-col gap-2">
              {CHAPTERS.map((ch) => (
                <div
                  key={ch.id}
                  className={`p-3 rounded-2xl border-2 flex items-center gap-3 ${
                    ch.unlocked
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-white/60 border-[#e0cda9] opacity-80'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-sm shrink-0 ${
                      ch.unlocked ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-600'
                    }`}
                  >
                    {ch.unlocked ? ch.id : <Lock className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-amber-950 truncate">
                      {ch.title}
                    </div>
                    <p className="text-[11px] font-semibold text-amber-900/65 leading-snug">
                      {ch.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
