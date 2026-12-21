import React from 'react';
import { ClipboardCheck, Gamepad2, Hammer, Map, ShoppingBag } from 'lucide-react';
import { gameAudio } from '../../services/audio';
import { NavTab } from '../../types/game';

interface BottomNavProps {
  activeTab: NavTab;
  taskBadgeCount: number;
  hasPenaltyItems: boolean;
  onSelect: (tab: NavTab) => void;
}

const ITEMS: { id: NavTab; label: string; Icon: React.FC<{ className?: string }>; gradient: string }[] = [
  { id: 'renovation', label: 'Remont', Icon: Hammer, gradient: 'from-amber-400 to-orange-500' },
  { id: 'tasks', label: 'Zadania', Icon: ClipboardCheck, gradient: 'from-emerald-400 to-teal-500' },
  { id: 'minigames', label: 'Minigry', Icon: Gamepad2, gradient: 'from-sky-400 to-indigo-500' },
  { id: 'shop', label: 'Sklep', Icon: ShoppingBag, gradient: 'from-rose-400 to-pink-500' },
  { id: 'map', label: 'Mapa', Icon: Map, gradient: 'from-violet-400 to-purple-500' },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  taskBadgeCount,
  hasPenaltyItems,
  onSelect,
}) => {
  return (
    <nav
      className="relative z-30 grid grid-cols-5 gap-1.5 px-2 pt-2 pb-safe bg-gradient-to-t from-[#192638] via-[#21324b] to-[#283c59]/95 border-t-2 border-amber-200/25"
      aria-label="Nawigacja gry"
    >
      {ITEMS.map(({ id, label, Icon, gradient }) => {
        const isActive = activeTab === id;
        const showCount = id === 'tasks' && taskBadgeCount > 0;
        const showAlert = id === 'renovation' && hasPenaltyItems;

        return (
          <button
            key={id}
            onClick={() => {
              gameAudio.playClick();
              onSelect(id);
            }}
            className={`relative flex flex-col items-center justify-center min-h-[56px] rounded-2xl transition-all active:scale-95 cursor-pointer ${
              isActive
                ? `bg-gradient-to-b ${gradient} text-white shadow-lg -translate-y-1 border-2 border-white/80`
                : 'bg-white/10 hover:bg-white/16 text-blue-100 border border-white/10'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="font-display text-[11px] font-bold leading-tight mt-0.5 whitespace-nowrap">
              {label}
            </span>
            {showCount && (
              <span className="absolute -top-1.5 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-red-500 border-2 border-white text-white text-[10px] font-extrabold flex items-center justify-center shadow tabular-nums">
                {taskBadgeCount}
              </span>
            )}
            {showAlert && (
              <span className="absolute -top-1.5 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-amber-500 border-2 border-white text-amber-950 text-[10px] font-extrabold flex items-center justify-center shadow">
                !
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
