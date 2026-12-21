import React from 'react';
import { RepairItemDef } from '../../types/game';
import {
  BrickWall,
  DoorClosed,
  Droplets,
  Flame,
  Hammer,
  Home,
  LampCeiling,
  Layers,
  Paintbrush,
  PanelTop,
  Refrigerator,
  ShieldCheck,
  Sparkles,
  BedDouble,
  Box,
  UtensilsCrossed,
  Zap,
  Waves,
} from 'lucide-react';

export const CoinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="coinGrad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFF5B8" />
        <stop offset="45%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#B45309" />
      </radialGradient>
    </defs>
    <circle cx="16" cy="17" r="13" fill="#92400E" />
    <circle cx="16" cy="15.5" r="13" fill="url(#coinGrad)" stroke="#FEF3C7" strokeWidth="1.5" />
    <circle cx="16" cy="15.5" r="9.2" fill="none" stroke="#D97706" strokeWidth="1.6" />
    <path
      d="M16 9.5L17.9 13.4L22.2 14L19.1 17L19.8 21.3L16 19.2L12.2 21.3L12.9 17L9.8 14L14.1 13.4L16 9.5Z"
      fill="#FFFBEB"
      opacity="0.92"
    />
  </svg>
);

export const DiamondIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="diaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E0F2FE" />
        <stop offset="35%" stopColor="#38BDF8" />
        <stop offset="75%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#4338CA" />
      </linearGradient>
    </defs>
    <polygon points="8,7 24,7 29,14 16,28 3,14" fill="url(#diaGrad)" stroke="#E0F2FE" strokeWidth="1.4" strokeLinejoin="round" />
    <polygon points="8,7 16,14 3,14" fill="#BAE6FD" opacity="0.7" />
    <polygon points="16,7 24,7 16,14" fill="#7DD3FC" opacity="0.8" />
    <polygon points="8,7 16,7 16,14" fill="#FFFFFF" opacity="0.65" />
    <polygon points="16,14 29,14 16,28" fill="#1D4ED8" opacity="0.55" />
    <polygon points="11,14 16,28 16,14" fill="#60A5FA" opacity="0.5" />
  </svg>
);

export const StarBadgeIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="starGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>
    <path
      d="M16 2.5L20 11L29.2 12.2L22.5 18.6L24.2 27.8L16 23.3L7.8 27.8L9.5 18.6L2.8 12.2L12 11L16 2.5Z"
      fill="url(#starGrad)"
      stroke="#FEF3C7"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

export const RepairCategoryIcon: React.FC<{ icon: RepairItemDef['icon']; className?: string }> = ({
  icon,
  className = 'w-4 h-4',
}) => {
  switch (icon) {
    case 'window':
      return <PanelTop className={className} />;
    case 'door':
      return <DoorClosed className={className} />;
    case 'roof':
      return <Home className={className} />;
    case 'chimney':
      return <BrickWall className={className} />;
    case 'stove':
      return <Flame className={className} />;
    case 'ceiling':
      return <Layers className={className} />;
    case 'wall':
      return <Hammer className={className} />;
    case 'insulation':
      return <ShieldCheck className={className} />;
    case 'moisture':
      return <Droplets className={className} />;
    case 'floor':
      return <Layers className={className} />;
    case 'wiring':
      return <Zap className={className} />;
    case 'lamp':
      return <LampCeiling className={className} />;
    case 'wallpaper':
      return <Paintbrush className={className} />;
    case 'bed':
      return <BedDouble className={className} />;
    case 'wardrobe':
      return <Box className={className} />;
    case 'sink':
      return <Waves className={className} />;
    case 'cabinet':
      return <UtensilsCrossed className={className} />;
    case 'counter':
      return <Sparkles className={className} />;
    case 'fridge':
      return <Refrigerator className={className} />;
    default:
      return <Hammer className={className} />;
  }
};
