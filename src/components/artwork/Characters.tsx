import React from 'react';
import { CharacterMood } from '../../types/game';

interface CharacterProps {
  mood: CharacterMood;
  warmth?: number;
  className?: string;
}

/**
 * Original hand-painted-style vector illustration of Mother (Anna):
 * reddish-brown wavy hair, expressive kind eyes, evolving outfit as the house warms up.
 */
export const MotherCharacter: React.FC<CharacterProps> = ({ mood, warmth = 10, className = '' }) => {
  const isWarm = warmth >= 42 || mood === 'happy' || mood === 'celebrating';
  const isCold = mood === 'cold' || mood === 'sad';
  const isCelebrating = mood === 'celebrating';
  const animClass = isCelebrating ? 'anim-celebrate' : isCold ? 'anim-shiver' : 'anim-breathe';

  const dressMain = isWarm ? '#E88A6B' : '#73654B';
  const dressDark = isWarm ? '#C56445' : '#534733';
  const sleeveColor = isWarm ? '#F9EFE1' : '#85775B';
  const cheekOpacity = isWarm ? 0.58 : 0.25;

  return (
    <g className={animClass} aria-label="Mama Anna">
      {/* Ground shadow */}
      <ellipse cx="0" cy="112" rx="28" ry="6.5" fill="rgba(22,28,42,0.32)" />

      {/* Back hair & low bun */}
      <circle cx="-18" cy="14" r="11" fill="#8C3318" />
      <path d="M-19 10 C-24 14 -24 22 -14 23" fill="none" stroke="#6B220E" strokeWidth="1.5" />
      <rect x="-15" y="10" width="4" height="9" rx="2" fill={isWarm ? '#F59E0B' : '#7E57C2'} />

      {/* Dress skirt */}
      <path
        d={isWarm
          ? 'M-20 45 C-28 72 -32 95 -28 106 L28 106 C32 95 28 72 20 45 Z'
          : 'M-18 46 C-26 74 -30 96 -25 107 L25 107 C30 96 26 74 18 46 Z'}
        fill={dressMain}
        stroke="#4A3222"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Dress folds & shading */}
      <path d="M-10 52 C-12 72 -14 90 -12 105" stroke={dressDark} strokeWidth="2.2" fill="none" opacity="0.55" />
      <path d="M10 52 C12 72 14 90 12 105" stroke={dressDark} strokeWidth="2.2" fill="none" opacity="0.55" />

      {/* Apron or cold patches */}
      {isWarm ? (
        <path
          d="M-16 58 L16 58 C18 76 19 92 17 104 L-17 104 C-19 92 -18 76 -16 58 Z"
          fill="#FFF7EB"
          stroke="#D7B27D"
          strokeWidth="1.3"
        />
      ) : (
        <g>
          <rect x="4" y="76" width="12" height="12" rx="2" fill="#2A4D4D" stroke="#182C2C" strokeWidth="1.2" transform="rotate(8 10 82)" />
          <path d="M6 76 L6 80 M10 75 L10 79 M14 77 L14 81" stroke="#FDE68A" strokeWidth="0.8" />
        </g>
      )}

      {/* Shoes */}
      <ellipse cx="-11" cy="109" rx="9" ry="4.2" fill={isWarm ? '#7C4329' : '#6A5B4B'} />
      <ellipse cx="11" cy="109" rx="9" ry="4.2" fill={isWarm ? '#7C4329' : '#6A5B4B'} />

      {/* Torso / Sweater */}
      <path
        d="M-18 28 C-14 23 14 23 18 28 L21 54 C10 58 -10 58 -21 54 Z"
        fill={isWarm ? '#F9EFE1' : '#8A7B5D'}
        stroke="#4A3222"
        strokeWidth="1.5"
      />
      {isWarm ? (
        <path d="M-18 29 C-8 38 8 38 18 29 L19 52 C14 55 8 56 6 56 L6 34 L-6 34 L-6 56 C-12 56 -17 54 -19 52 Z" fill="#C97352" opacity="0.85" />
      ) : (
        <path d="M-13 42 L-3 42 L-4 50 L-14 50 Z" fill="#365955" opacity="0.9" />
      )}
      {/* Warm scarf when cozy */}
      {isWarm && (
        <path d="M-13 24 C-6 31 6 31 13 24 C15 29 10 34 0 34 C-10 34 -15 29 -13 24 Z" fill="#F5B041" stroke="#B4690E" strokeWidth="1.2" />
      )}

      {/* Arms */}
      {isCelebrating ? (
        <g>
          <path d="M-17 31 L-30 11" stroke={sleeveColor} strokeWidth="9" strokeLinecap="round" />
          <circle cx="-31" cy="9" r="5" fill="#F6C8A9" />
          <path d="M17 31 L30 11" stroke={sleeveColor} strokeWidth="9" strokeLinecap="round" />
          <circle cx="31" cy="9" r="5" fill="#F6C8A9" />
        </g>
      ) : isCold ? (
        <g>
          <path d="M-16 32 C-24 44 -14 52 -2 48" stroke={sleeveColor} strokeWidth="8.5" strokeLinecap="round" fill="none" />
          <path d="M16 32 C24 44 14 52 2 48" stroke={sleeveColor} strokeWidth="8.5" strokeLinecap="round" fill="none" />
          <circle cx="-2" cy="48" r="4.8" fill="#F6C8A9" />
          <circle cx="4" cy="47" r="4.8" fill="#F6C8A9" />
        </g>
      ) : (
        <g>
          <path d="M-17 32 C-24 46 -22 56 -14 60" stroke={sleeveColor} strokeWidth="8.5" strokeLinecap="round" fill="none" />
          <circle cx="-13" cy="61" r="4.6" fill="#F6C8A9" />
          <path d="M17 32 C24 46 21 55 15 58" stroke={sleeveColor} strokeWidth="8.5" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="59" r="4.6" fill="#F6C8A9" />
        </g>
      )}

      {/* Neck */}
      <rect x="-5.5" y="16" width="11" height="12" rx="4" fill="#EAC09E" />

      {/* Head */}
      <ellipse cx="0" cy="0" rx="19.5" ry="21.5" fill="#FAD2B6" stroke="#A66B4C" strokeWidth="1.2" />

      {/* Warm rosy cheeks */}
      <ellipse cx="-10" cy="6.5" rx="4.5" ry="2.6" fill="#F48B82" opacity={cheekOpacity} />
      <ellipse cx="10" cy="6.5" rx="4.5" ry="2.6" fill="#F48B82" opacity={cheekOpacity} />

      {/* Hair volume (reddish-brown auburn) */}
      <path
        d="M-20 -1 C-23 -18 -9 -26 4 -25 C17 -24 24 -14 21 1 C17 -7 9 -10 2 -9 C-5 -8 -11 -13 -14 -4 C-16 0 -17 4 -18 5 Z"
        fill="#C35022"
        stroke="#7F2B11"
        strokeWidth="1.3"
      />
      {/* Hair wave highlight */}
      <path
        d="M-12 -18 C-2 -23 11 -21 16 -12"
        fill="none"
        stroke="#F08A4B"
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path d="M-20 -3 C-21 5 -18 11 -14 14" stroke="#A63F18" strokeWidth="3.8" strokeLinecap="round" fill="none" />
      <path d="M19 -2 C21 5 18 10 15 13" stroke="#A63F18" strokeWidth="3.6" strokeLinecap="round" fill="none" />

      {/* Eyebrows */}
      {isCold ? (
        <g stroke="#7A2D14" strokeWidth="2.1" strokeLinecap="round">
          <path d="M-12 -7 L-4 -10" />
          <path d="M12 -7 L4 -10" />
        </g>
      ) : (
        <g stroke="#7A2D14" strokeWidth="2" strokeLinecap="round">
          <path d="M-12 -8 Q-8 -11 -4 -9" fill="none" />
          <path d="M4 -9 Q8 -11 12 -8" fill="none" />
        </g>
      )}

      {/* Eyes with blinking */}
      <g className="anim-blink">
        <ellipse cx="-7.5" cy="-1.5" rx="3.4" ry="4" fill="#FFFFFF" />
        <ellipse cx="7.5" cy="-1.5" rx="3.4" ry="4" fill="#FFFFFF" />
        <circle cx="-7.2" cy="-1" r="2.3" fill="#5A331C" />
        <circle cx="7.2" cy="-1" r="2.3" fill="#5A331C" />
        <circle cx="-6.3" cy="-2.2" r="0.95" fill="#FFFFFF" />
        <circle cx="8.1" cy="-2.2" r="0.95" fill="#FFFFFF" />
      </g>

      {/* Teardrop when cold */}
      {mood === 'cold' && (
        <path d="M-11 2.5 C-13 6 -12.5 8 -10.5 8.5 C-8.5 8 -9 5 -11 2.5 Z" fill="#67D2FF" opacity="0.9" />
      )}

      {/* Cute nose */}
      <path d="M-1 2.5 Q0.5 5 -1.5 5.5" fill="none" stroke="#C78A68" strokeWidth="1.4" strokeLinecap="round" />

      {/* Expressive mouth */}
      {isCold ? (
        <path d="M-5.5 12 Q0 8.5 5.5 12" fill="none" stroke="#A64B41" strokeWidth="2" strokeLinecap="round" />
      ) : isCelebrating ? (
        <path d="M-7 9.5 Q0 17 7 9.5 Z" fill="#D9655B" stroke="#9E3B33" strokeWidth="1" />
      ) : (
        <path d="M-6 10.5 Q0 15.5 6 10.5" fill="none" stroke="#B55248" strokeWidth="2.1" strokeLinecap="round" />
      )}

      {/* Floating hearts when celebrating */}
      {isCelebrating && (
        <g>
          <text x="-26" y="-22" fontSize="12" style={{ animation: 'heartRise 2.2s ease-out infinite' }}>❤️</text>
          <text x="18" y="-28" fontSize="11" style={{ animation: 'heartRise 2.6s ease-out infinite 0.5s' }}>✨</text>
        </g>
      )}
    </g>
  );
};

/**
 * Original vector illustration of little Daughter (Zosia):
 * adorable chestnut-brown ponytail, big expressive eyes, warm evolving outfit.
 */
export const DaughterCharacter: React.FC<CharacterProps> = ({ mood, warmth = 10, className = '' }) => {
  const isWarm = warmth >= 42 || mood === 'happy' || mood === 'celebrating';
  const isCold = mood === 'cold' || mood === 'sad';
  const isCelebrating = mood === 'celebrating';
  const animClass = isCelebrating ? 'anim-celebrate' : isCold ? 'anim-shiver' : 'anim-breathe';

  const dressColor = isWarm ? '#F7A8B8' : '#6A5B47';
  const sleeveColor = isWarm ? '#FFF1F3' : '#9C8F70';

  return (
    <g className={animClass} aria-label="Córka Zosia">
      {/* Ground shadow */}
      <ellipse cx="0" cy="78" rx="19" ry="5" fill="rgba(22,28,42,0.3)" />

      {/* Cute side ponytail */}
      <path d="M13 -8 C24 -10 27 4 21 15 C16 10 15 4 12 -1 Z" fill="#9E6234" stroke="#6B3D1C" strokeWidth="1.2" />
      <circle cx="14" cy="-7" r="3.6" fill={isWarm ? '#F472B6' : '#C2A878'} />

      {/* Legs */}
      <rect x="-8" y="54" width="6.5" height="20" rx="3" fill={isWarm ? '#FFF5F5' : '#F4C8AA'} />
      <rect x="2" y="54" width="6.5" height="20" rx="3" fill={isWarm ? '#FFF5F5' : '#F4C8AA'} />

      {/* Little shoes */}
      <ellipse cx="-5" cy="75" rx="6.5" ry="3.2" fill={isWarm ? '#C84B6E' : '#5E4432'} />
      <ellipse cx="5" cy="75" rx="6.5" ry="3.2" fill={isWarm ? '#C84B6E' : '#5E4432'} />

      {/* Dress */}
      <path
        d="M-13 24 L13 24 L19 57 L-19 57 Z"
        fill={dressColor}
        stroke="#4D352B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Hem trim / cute heart */}
      {isWarm ? (
        <g>
          <path d="M-18 52 L18 52" stroke="#FFE4E8" strokeWidth="3" strokeDasharray="4 3" />
          <path d="M0 37 C-3 33 -7 35 -4 40 L0 44 L4 40 C7 35 3 33 0 37 Z" fill="#FFFFFF" opacity="0.9" />
        </g>
      ) : (
        <rect x="-11" y="42" width="8" height="8" rx="1.5" fill="#465D56" stroke="#2D3D38" strokeWidth="1" />
      )}

      {/* Arms */}
      {isCelebrating ? (
        <g>
          <path d="M-12 28 L-23 12" stroke={sleeveColor} strokeWidth="6.5" strokeLinecap="round" />
          <circle cx="-24" cy="11" r="4" fill="#F9D1B6" />
          <path d="M12 28 L23 12" stroke={sleeveColor} strokeWidth="6.5" strokeLinecap="round" />
          <circle cx="24" cy="11" r="4" fill="#F9D1B6" />
        </g>
      ) : isCold ? (
        <g>
          <path d="M-12 28 C-18 37 -10 42 0 40" stroke={sleeveColor} strokeWidth="6.5" strokeLinecap="round" fill="none" />
          <path d="M12 28 C18 37 10 42 2 40" stroke={sleeveColor} strokeWidth="6.5" strokeLinecap="round" fill="none" />
          <circle cx="0" cy="40" r="3.8" fill="#F9D1B6" />
        </g>
      ) : (
        <g>
          <path d="M-12 28 L-18 44" stroke={sleeveColor} strokeWidth="6.5" strokeLinecap="round" />
          <circle cx="-18" cy="45" r="3.8" fill="#F9D1B6" />
          <path d="M12 28 L18 44" stroke={sleeveColor} strokeWidth="6.5" strokeLinecap="round" />
          <circle cx="18" cy="45" r="3.8" fill="#F9D1B6" />
        </g>
      )}

      {/* Head */}
      <ellipse cx="0" cy="3" rx="18" ry="18.5" fill="#FBD6BC" stroke="#A66D4E" strokeWidth="1.2" />

      {/* Hair cap & cute bangs */}
      <path
        d="M-18 0 C-19 -14 -7 -20 3 -19 C13 -18 19 -10 18 1 C14 -6 7 -8 2 -6 C-3 -9 -11 -7 -16 0 Z"
        fill="#A46537"
        stroke="#6B3D1C"
        strokeWidth="1.2"
      />
      <path d="M-9 -14 Q0 -17 9 -13" stroke="#D18E56" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.7" />

      {/* Cheeks */}
      <ellipse cx="-10" cy="8.5" rx="3.8" ry="2.2" fill="#F68B8B" opacity={isWarm ? 0.6 : 0.3} />
      <ellipse cx="10" cy="8.5" rx="3.8" ry="2.2" fill="#F68B8B" opacity={isWarm ? 0.6 : 0.3} />

      {/* Eyebrows */}
      {isCold ? (
        <g stroke="#6B3D1C" strokeWidth="1.8" strokeLinecap="round">
          <path d="M-11 -4.5 L-4 -7" />
          <path d="M11 -4.5 L4 -7" />
        </g>
      ) : (
        <g stroke="#6B3D1C" strokeWidth="1.7" strokeLinecap="round">
          <path d="M-11 -6 Q-7 -8.5 -4 -6.5" fill="none" />
          <path d="M4 -6.5 Q7 -8.5 11 -6" fill="none" />
        </g>
      )}

      {/* Big cute eyes */}
      <g className="anim-blink">
        <ellipse cx="-6.5" cy="1.5" rx="3.8" ry="4.4" fill="#FFFFFF" />
        <ellipse cx="6.5" cy="1.5" rx="3.8" ry="4.4" fill="#FFFFFF" />
        <circle cx="-6" cy="2" r="2.7" fill="#4E2B14" />
        <circle cx="6" cy="2" r="2.7" fill="#4E2B14" />
        <circle cx="-4.9" cy="0.6" r="1.15" fill="#FFFFFF" />
        <circle cx="7.1" cy="0.6" r="1.15" fill="#FFFFFF" />
      </g>

      {/* Mouth */}
      {isCold ? (
        <path d="M-4 13 Q0 10.5 4 13" fill="none" stroke="#B04D46" strokeWidth="1.8" strokeLinecap="round" />
      ) : isCelebrating ? (
        <path d="M-6 11 Q0 17.5 6 11 Z" fill="#E06262" />
      ) : (
        <path d="M-4.8 11.8 Q0 16 4.8 11.8" fill="none" stroke="#B84F4A" strokeWidth="1.9" strokeLinecap="round" />
      )}

      {/* Breath puff when cold */}
      {isCold && (
        <g opacity="0.65">
          <circle cx="-11" cy="12" r="2.2" fill="#E0F2FE" />
          <circle cx="-15.5" cy="10" r="3" fill="#E0F2FE" opacity="0.6" />
        </g>
      )}

      {isCelebrating && (
        <text x="14" y="-18" fontSize="11" style={{ animation: 'heartRise 2.3s ease-out infinite' }}>💖</text>
      )}
    </g>
  );
};

/** Standalone avatar portrait for Dialogue Overlay */
export const CharacterPortrait: React.FC<{
  speaker: 'mother' | 'daughter';
  mood: CharacterMood;
  warmth?: number;
}> = ({ speaker, mood, warmth = 30 }) => {
  return (
    <div
      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-[3px] shrink-0 shadow-lg flex items-end justify-center ${
        speaker === 'mother'
          ? 'bg-gradient-to-b from-amber-100 to-orange-200 border-amber-400'
          : 'bg-gradient-to-b from-pink-100 to-rose-200 border-rose-400'
      }`}
    >
      <svg viewBox="-34 -34 68 88" className="w-full h-full">
        {speaker === 'mother' ? (
          <MotherCharacter mood={mood} warmth={warmth} />
        ) : (
          <DaughterCharacter mood={mood} warmth={warmth} />
        )}
      </svg>
    </div>
  );
};
