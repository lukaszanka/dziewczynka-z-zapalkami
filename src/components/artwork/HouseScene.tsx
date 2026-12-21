import React, { useMemo } from 'react';
import { DECORATION_ITEMS, getRepairsByRoom } from '../../data/gameContent';
import { CharacterMood, RepairItemDef, RoomId, SavedRepairState } from '../../types/game';
import { DaughterCharacter, MotherCharacter } from './Characters';
import { CoinIcon } from './Icons';

interface HouseSceneProps {
  roomId: RoomId;
  repairs: Record<string, SavedRepairState>;
  ownedDecorations: string[];
  warmth: number;
  mood: CharacterMood;
  coins: number;
  celebrationBurst: number;
  recommendedRepairId?: string | null;
  onSelectRepair: (item: RepairItemDef) => void;
}

export const HouseScene: React.FC<HouseSceneProps> = ({
  roomId,
  repairs,
  ownedDecorations,
  warmth,
  mood,
  coins,
  celebrationBurst,
  recommendedRepairId,
  onSelectRepair,
}) => {
  const isFixed = (id: string) => Boolean(repairs[id]?.repaired && !repairs[id]?.hasOrderPenalty);
  const isAnyRepaired = (id: string) => Boolean(repairs[id]?.repaired);
  const hasPenalty = (id: string) => Boolean(repairs[id]?.hasOrderPenalty);

  const roomItems = useMemo(() => getRepairsByRoom(roomId), [roomId]);
  const roomDecorations = useMemo(
    () => DECORATION_ITEMS.filter((d) => d.roomId === roomId && ownedDecorations.includes(d.id)),
    [ownedDecorations, roomId]
  );

  // Decorative snow flakes array (deterministic)
  const snowflakes = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        x: (i * 23 + 12) % 350,
        r: 1.5 + (i % 3) * 1.1,
        dur: 4.5 + (i % 5) * 1.1,
        delay: -(i * 0.65),
      })),
    []
  );

  const showIndoorSnow =
    roomId === 'living_room' && (!isFixed('broken_window') || !isFixed('roof_repair'));

  const livingStoveLit = isAnyRepaired('heating_stove');
  const livingStovePenalized = hasPenalty('heating_stove');
  const roofFixed = isFixed('roof_repair');
  const ceilingFixed = isFixed('ceiling_renovation');
  const windowFixed = isFixed('broken_window');
  const doorFixed = isFixed('door_insulation');
  const chimneyFixed = isFixed('chimney_repair');
  const wallSealFixed = isFixed('wall_seal');
  const wallInsFixed = isFixed('wall_insulation');
  const moistureFixed = isFixed('moisture_fix');
  const floorFixed = isFixed('new_flooring');

  // Bedroom states
  const wiringFixed = isFixed('electrical_wiring');
  const lampLit = isAnyRepaired('new_lighting');
  const lampPenalized = hasPenalty('new_lighting');
  const wallpaperFixed = isAnyRepaired('bedroom_wallpaper');
  const wallpaperPenalized = hasPenalty('bedroom_wallpaper');
  const bedFixed = isFixed('new_bed');
  const wardrobeFixed = isFixed('new_wardrobe');

  // Kitchen states
  const sinkFixed = isFixed('broken_sink');
  const cabinetsFixed = isAnyRepaired('kitchen_cabinets');
  const cabinetsPenalized = hasPenalty('kitchen_cabinets');
  const counterFixed = isAnyRepaired('damaged_countertop');
  const counterPenalized = hasPenalty('damaged_countertop');
  const fridgeFixed = isAnyRepaired('old_refrigerator');
  const fridgePenalized = hasPenalty('old_refrigerator');

  // Ambient glow overlay intensity based on warmth
  const warmGlowOpacity = Math.min(0.32, Math.max(0, (warmth - 20) / 250));

  return (
    <div className="relative w-full h-full overflow-hidden flex items-center justify-center bg-[#1e2d44]">
      <svg
        viewBox="0 0 360 490"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block touch-manipulation"
        role="img"
        aria-label={
          roomId === 'living_room'
            ? 'Interaktywny salon w domu'
            : roomId === 'bedroom'
              ? 'Interaktywna sypialnia Zosi'
              : 'Interaktywna kuchnia'
        }
      >
        <defs>
          {/* Skies & Walls */}
          <linearGradient id="winterSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#263B59" />
            <stop offset="100%" stopColor="#5D7FA3" />
          </linearGradient>
          <linearGradient id="coldWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4E617A" />
            <stop offset="100%" stopColor="#35465D" />
          </linearGradient>
          <linearGradient id="sealedWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#85929E" />
            <stop offset="100%" stopColor="#657382" />
          </linearGradient>
          <linearGradient id="warmWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF2D6" />
            <stop offset="100%" stopColor="#F1CFA0" />
          </linearGradient>
          <linearGradient id="coldFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#46556B" />
            <stop offset="100%" stopColor="#2A3647" />
          </linearGradient>
          <linearGradient id="warmFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C88B4F" />
            <stop offset="100%" stopColor="#9A6232" />
          </linearGradient>
          <linearGradient id="bedColdWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3C4D6B" />
            <stop offset="100%" stopColor="#2B3952" />
          </linearGradient>
          <linearGradient id="bedWarmWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDEBF2" />
            <stop offset="100%" stopColor="#E6D8F2" />
          </linearGradient>
          <linearGradient id="kitWarmWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5F7E8" />
            <stop offset="100%" stopColor="#DDE8CE" />
          </linearGradient>
          <radialGradient id="stoveGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFB84D" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#F97316" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lampGlow" cx="50%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.72" />
            <stop offset="50%" stopColor="#FBBF24" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="roofWarm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C4D2B" />
            <stop offset="100%" stopColor="#563218" />
          </linearGradient>
          <linearGradient id="doorWarm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B86B35" />
            <stop offset="100%" stopColor="#85451F" />
          </linearGradient>
          <linearGradient id="stoveIron" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A5568" />
            <stop offset="100%" stopColor="#1F2937" />
          </linearGradient>
          <linearGradient id="stoveCold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#607C9C" />
            <stop offset="100%" stopColor="#38506D" />
          </linearGradient>
        </defs>

        {/* ================= SALON (LIVING ROOM) ================= */}
        {roomId === 'living_room' && (
          <g>
            {/* Outer sky (visible through damaged roof) */}
            <rect x="0" y="0" width="360" height="120" fill="url(#winterSky)" />

            {/* Back Wall */}
            <rect
              x="0"
              y="88"
              width="360"
              height="248"
              fill={wallInsFixed ? 'url(#warmWall)' : wallSealFixed ? 'url(#sealedWall)' : 'url(#coldWall)'}
            />

            {/* Brick texture when unsealed */}
            {!wallInsFixed && (
              <g opacity={wallSealFixed ? 0.14 : 0.3} stroke="#233044" strokeWidth="1.5" fill="none">
                <path d="M0 120 H360 M0 150 H360 M0 180 H360 M0 210 H360 M0 240 H360 M0 270 H360 M0 300 H360" />
                <path d="M40 120 V150 M120 120 V150 M220 120 V150 M300 120 V150" />
                <path d="M70 150 V180 M170 150 V180 M260 150 V180" />
                <path d="M35 180 V210 M140 180 V210 M240 180 V210 M325 180 V210" />
                <path d="M85 240 V270 M205 240 V270 M295 240 V270" />
              </g>
            )}

            {/* Cozy Wainscoting panels when insulated */}
            {wallInsFixed && (
              <g>
                <rect x="0" y="252" width="360" height="84" fill="#E3BC8B" stroke="#C59763" strokeWidth="2" />
                {[24, 72, 120, 168, 216, 264, 312].map((x) => (
                  <rect key={x} x={x} y="264" width="36" height="58" rx="4" fill="#ECC99A" stroke="#C79A66" strokeWidth="1.4" />
                ))}
                {/* Subtle wall stripes */}
                <g opacity="0.12" fill="#D97706">
                  {[20, 60, 100, 140, 180, 220, 260, 300, 340].map((x) => (
                    <rect key={x} x={x} y="92" width="12" height="160" />
                  ))}
                </g>
              </g>
            )}

            {/* Cracks on walls if not sealed (or order penalty on insulation) */}
            {(!wallSealFixed || hasPenalty('wall_insulation')) && (
              <g stroke={hasPenalty('wall_insulation') ? '#574C41' : '#1E293B'} strokeWidth="2.8" fill="none" strokeLinecap="round" opacity={hasPenalty('wall_insulation') ? 0.65 : 0.85}>
                <path d="M118 228 L108 248 L122 262 L112 284 L126 300" />
                <path d="M122 262 L134 268" />
                <path d="M236 146 L224 166 L232 182 L222 198" />
              </g>
            )}

            {/* Floor */}
            <polygon
              points="0,334 360,334 360,490 0,490"
              fill={floorFixed ? 'url(#warmFloor)' : 'url(#coldFloor)'}
            />
            {floorFixed ? (
              <g stroke={hasPenalty('new_flooring') ? '#4B3621' : '#7D4C23'} strokeWidth="1.6" opacity="0.7">
                {[356, 382, 412, 444, 476].map((y) => (
                  <line key={y} x1="0" y1={y} x2="360" y2={y} />
                ))}
                <line x1="72" y1="334" x2="36" y2="490" />
                <line x1="180" y1="334" x2="180" y2="490" />
                <line x1="288" y1="334" x2="324" y2="490" />
                {hasPenalty('new_flooring') && (
                  <g>
                    <ellipse cx="140" cy="396" rx="34" ry="8" fill="#1E3A5F" opacity="0.35" />
                    <path d="M90 382 Q150 374 210 384" stroke="#451A03" strokeWidth="2.5" fill="none" />
                  </g>
                )}
              </g>
            ) : (
              <g>
                {/* Cracked cold concrete floor */}
                <path d="M30 370 L68 386 L55 415 M210 365 L240 398 L272 390" stroke="#1E293B" strokeWidth="2.2" fill="none" />
                {/* Snow drifts & moisture puddles */}
                {!moistureFixed && (
                  <g>
                    <ellipse cx="70" cy="356" rx="38" ry="11" fill="#60A5FA" opacity="0.36" />
                    <ellipse cx="74" cy="355" rx="22" ry="6" fill="#93C5FD" opacity="0.45" />
                    <ellipse cx="290" cy="374" rx="26" ry="7" fill="#60A5FA" opacity="0.28" />
                  </g>
                )}
                {!windowFixed && (
                  <path d="M0 335 Q45 322 92 344 Q62 365 0 362 Z" fill="#DCE9F5" opacity="0.72" />
                )}
              </g>
            )}

            {/* Baseboard */}
            <rect x="0" y="328" width="360" height="9" fill={floorFixed ? '#6E3F1D' : '#2C3A4E'} />

            {/* Roof & Ceiling */}
            <g>
              {/* Attic roof slope */}
              <polygon
                points="0,0 360,0 360,108 0,108"
                fill={ceilingFixed ? '#FFF4DE' : roofFixed ? 'url(#roofWarm)' : '#2B384C'}
              />
              {/* Exposed roof rafters / wooden beams */}
              <rect x="0" y="92" width="360" height="16" fill={roofFixed ? '#6C3D1E' : '#3A4352'} stroke="#231910" strokeWidth="1.5" />
              <polygon points="0,0 180,0 0,92" fill={roofFixed ? '#5C3418' : '#243247'} />
              <polygon points="360,0 180,0 360,92" fill={roofFixed ? '#5C3418' : '#243247'} />
              {roofFixed && (
                <g stroke="#8F572F" strokeWidth="2.5">
                  <line x1="60" y1="0" x2="60" y2="92" />
                  <line x1="120" y1="0" x2="120" y2="92" />
                  <line x1="180" y1="0" x2="180" y2="92" />
                  <line x1="240" y1="0" x2="240" y2="92" />
                  <line x1="300" y1="0" x2="300" y2="92" />
                </g>
              )}
              {/* Broken roof hole letting winter sky & rain inside */}
              {!roofFixed && (
                <g>
                  <polygon points="115,28 195,22 214,68 134,76" fill="url(#winterSky)" stroke="#1E293B" strokeWidth="2" />
                  <line x1="120" y1="42" x2="206" y2="38" stroke="#47382D" strokeWidth="6" strokeLinecap="round" transform="rotate(-6 165 40)" />
                  <circle cx="152" cy="40" r="2" fill="#FFFFFF" opacity="0.85" />
                  <circle cx="184" cy="36" r="1.5" fill="#FFFFFF" opacity="0.7" />
                  {/* Dripping rain/snow melt inside! */}
                  {[135, 162, 188].map((x, idx) => (
                    <line
                      key={x}
                      x1={x}
                      y1="72"
                      x2={x}
                      y2="86"
                      stroke="#7DD3FC"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      style={{ animation: `rainDrop 1.6s linear infinite ${idx * 0.45}s` }}
                    />
                  ))}
                </g>
              )}
              {/* Stain penalty if ceiling fixed while roof still broken */}
              {hasPenalty('ceiling_renovation') && (
                <g opacity="0.65">
                  <ellipse cx="164" cy="100" rx="34" ry="8" fill="#5D4A3A" />
                  <ellipse cx="170" cy="105" rx="18" ry="5" fill="#3B82F6" opacity="0.45" />
                </g>
              )}
            </g>

            {/* Chimney pipe & masonry behind stove */}
            <g>
              <rect
                x="255"
                y="62"
                width="44"
                height="172"
                fill={chimneyFixed ? '#A65B43' : '#535C6B'}
                stroke={chimneyFixed ? '#6E3626' : '#2D3748'}
                strokeWidth="2"
              />
              {/* Brick pattern */}
              <g stroke={chimneyFixed ? '#7C3E2D' : '#323B48'} strokeWidth="1.2" opacity="0.65">
                {[82, 102, 122, 142, 162, 182, 202].map((y) => (
                  <line key={y} x1="255" y1={y} x2="299" y2={y} />
                ))}
              </g>
              {!chimneyFixed && (
                <g>
                  <path d="M268 96 L282 118 L272 138" stroke="#1A202C" strokeWidth="3.2" fill="none" />
                  <circle cx="288" cy="112" r="5" fill="#1F2937" opacity="0.7" />
                </g>
              )}
            </g>

            {/* WINDOW (left wall) */}
            <g>
              <rect x="40" y="138" width="92" height="92" rx="6" fill="url(#winterSky)" stroke={windowFixed ? '#7C4D2B' : '#3E4856'} strokeWidth="8" />
              {/* Snowy outdoor landscape */}
              <polygon points="44,218 68,186 92,218" fill="#466380" />
              <polygon points="84,218 110,178 130,218" fill="#3B5670" />
              <rect x="44" y="212" width="84" height="16" fill="#E8F1F8" />
              {/* Moon & stars */}
              <circle cx="62" cy="156" r="7" fill="#FEF9C3" opacity="0.9" />
              <circle cx="110" cy="152" r="1.8" fill="#FFFFFF" />
              <circle cx="95" cy="164" r="1.3" fill="#FFFFFF" />

              {windowFixed ? (
                <g>
                  {/* Intact warm panes with light reflection */}
                  <line x1="86" y1="142" x2="86" y2="226" stroke="#8F572F" strokeWidth="4" />
                  <line x1="44" y1="184" x2="128" y2="184" stroke="#8F572F" strokeWidth="4" />
                  <polygon points="50,146 66,146 48,174" fill="#FFFFFF" opacity="0.22" />
                  <polygon points="92,188 106,188 90,212" fill="#FFFFFF" opacity="0.18" />
                  {/* Cozy pastel curtains */}
                  <path d="M36 136 Q48 168 42 232 L28 232 L28 136 Z" fill="#FDE6B8" stroke="#D9A860" strokeWidth="1.5" />
                  <path d="M136 136 Q124 168 130 232 L144 232 L144 136 Z" fill="#FDE6B8" stroke="#D9A860" strokeWidth="1.5" />
                </g>
              ) : (
                <g>
                  {/* Broken jagged glass shards */}
                  <polygon points="44,142 74,142 56,172 44,160" fill="#BAE6FD" opacity="0.58" stroke="#E0F2FE" strokeWidth="1" />
                  <polygon points="104,142 128,142 128,192 112,168" fill="#BAE6FD" opacity="0.55" stroke="#E0F2FE" strokeWidth="1" />
                  <polygon points="44,212 66,196 86,226 44,226" fill="#BAE6FD" opacity="0.5" />
                  {/* Boarded crooked plank */}
                  <rect x="44" y="186" width="84" height="10" fill="#6D5744" transform="rotate(-11 86 190)" stroke="#3D2E22" strokeWidth="1.2" />
                  {/* Animated freezing wind drafts blowing in */}
                  {[160, 178, 198].map((y, idx) => (
                    <path
                      key={y}
                      d={`M56 ${y} Q95 ${y - 8} 138 ${y + 2}`}
                      fill="none"
                      stroke="#BAE6FD"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      style={{ animation: `draftWind 2.1s ease-out infinite ${idx * 0.55}s` }}
                    />
                  ))}
                </g>
              )}
              {/* Window sill */}
              <rect x="34" y="226" width="104" height="10" rx="3" fill={windowFixed ? '#9C6234' : '#4B5563'} stroke="#2A2018" strokeWidth="1.3" />
            </g>

            {/* DOOR (center) */}
            <g>
              <rect x="150" y="160" width="68" height="170" rx="4" fill={doorFixed ? '#5D371B' : '#323E4D'} />
              <rect
                x="156"
                y="166"
                width="56"
                height="164"
                rx="2"
                fill={doorFixed ? 'url(#doorWarm)' : '#5A616C'}
                stroke={doorFixed ? '#6E3818' : '#2E3540'}
                strokeWidth="2"
              />
              {doorFixed ? (
                <g>
                  <rect x="166" y="178" width="36" height="58" rx="3" fill="#C97E46" stroke="#7A3F1C" strokeWidth="1.4" />
                  <rect x="166" y="248" width="36" height="62" rx="3" fill="#C97E46" stroke="#7A3F1C" strokeWidth="1.4" />
                  <circle cx="202" cy="244" r="4.5" fill="#FBBF24" stroke="#92400E" strokeWidth="1.2" />
                </g>
              ) : (
                <g>
                  <line x1="176" y1="166" x2="176" y2="330" stroke="#3B424D" strokeWidth="1.6" />
                  <line x1="194" y1="166" x2="194" y2="330" stroke="#3B424D" strokeWidth="1.6" />
                  <rect x="152" y="324" width="64" height="6" fill="#93C5FD" opacity="0.45" />
                  <circle cx="202" cy="244" r="3.6" fill="#6B7280" />
                </g>
              )}
            </g>

            {/* HEATING STOVE (right, inspired by reference!) */}
            <g>
              {livingStoveLit && !livingStovePenalized && (
                <circle cx="276" cy="272" r="98" fill="url(#stoveGlow)" />
              )}
              {livingStoveLit && livingStovePenalized && (
                <circle cx="276" cy="272" r="48" fill="url(#stoveGlow)" opacity="0.45" />
              )}

              {/* Stovepipe */}
              <rect x="266" y="182" width="22" height="54" fill={livingStoveLit ? '#374151' : '#536A84'} stroke="#1F2937" strokeWidth="1.6" />
              {/* Stove body */}
              <rect x="236" y="232" width="80" height="92" rx="10" fill={livingStoveLit ? 'url(#stoveIron)' : 'url(#stoveCold)'} stroke="#111827" strokeWidth="2" />
              {/* Legs */}
              <rect x="242" y="320" width="12" height="14" rx="2" fill="#1F2937" />
              <rect x="298" y="320" width="12" height="14" rx="2" fill="#1F2937" />

              {/* Iconic Temperature Dial (blue -> yellow -> red!) */}
              <g transform="translate(276, 254)">
                <path d="M-16 4 A16 16 0 0 1 16 4 Z" fill="#E5E7EB" stroke="#374151" strokeWidth="1.5" />
                <path d="M-14 3 A14 14 0 0 1 -5 -10" stroke="#3B82F6" strokeWidth="5" fill="none" />
                <path d="M-5 -10 A14 14 0 0 1 6 -10" stroke="#FBBF24" strokeWidth="5" fill="none" />
                <path d="M6 -10 A14 14 0 0 1 14 3" stroke="#EF4444" strokeWidth="5" fill="none" />
                {/* Needle angle reflects actual efficiency! */}
                <line
                  x1="0"
                  y1="2"
                  x2={livingStoveLit ? (livingStovePenalized ? '-3' : '11') : '-11'}
                  y2={livingStoveLit ? (livingStovePenalized ? '-9' : '-5') : '-4'}
                  stroke="#111827"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="0" cy="2" r="2.5" fill="#111827" />
              </g>

              {/* Firebox */}
              <path d="M250 314 L250 282 A26 16 0 0 1 302 282 L302 314 Z" fill="#111827" stroke="#6B7280" strokeWidth="2" />
              {livingStoveLit ? (
                <g className="anim-flame">
                  <path
                    d={
                      livingStovePenalized
                        ? 'M266 312 Q276 294 286 312 Z'
                        : 'M256 312 Q268 274 276 292 Q285 270 296 312 Z'
                    }
                    fill="#F97316"
                  />
                  <path
                    d={
                      livingStovePenalized
                        ? 'M271 312 Q276 300 281 312 Z'
                        : 'M264 312 Q276 283 288 312 Z'
                    }
                    fill="#FDE047"
                  />
                </g>
              ) : (
                <g>
                  <rect x="260" y="302" width="32" height="7" rx="3" fill="#4B5563" />
                  <circle cx="276" cy="296" r="2" fill="#94A3B8" opacity="0.6" />
                </g>
              )}

              {/* Dark smoke warning if stove lit with broken chimney or window! */}
              {livingStovePenalized && (
                <g>
                  {[0, 1, 2].map((i) => (
                    <circle
                      key={i}
                      cx={276 + i * 8}
                      cy={225}
                      r={10 + i * 4}
                      fill="#1F2937"
                      opacity="0.5"
                      style={{ animation: `smokeRise 2.4s ease-out infinite ${i * 0.7}s` }}
                    />
                  ))}
                </g>
              )}
            </g>

            {/* Decorations placed inside Salon */}
            {roomDecorations.map((dec) => {
              if (dec.id === 'flower_rug') {
                return (
                  <g key={dec.id}>
                    <ellipse cx="176" cy="396" rx="92" ry="26" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
                    <ellipse cx="176" cy="396" rx="74" ry="18" fill="#D9F99D" stroke="#65A30D" strokeWidth="2" strokeDasharray="6 4" />
                    <ellipse cx="176" cy="396" rx="44" ry="10" fill="#FDBA74" />
                  </g>
                );
              }
              if (dec.id === 'window_plant') {
                return (
                  <g key={dec.id} transform="translate(64,225)">
                    <polygon points="-8,0 8,0 6,-12 -6,-12" fill="#C2410C" />
                    <ellipse cx="-5" cy="-16" rx="6" ry="3.5" fill="#22C55E" transform="rotate(-25 -5 -16)" />
                    <ellipse cx="5" cy="-16" rx="6" ry="3.5" fill="#16A34A" transform="rotate(25 5 -16)" />
                    <ellipse cx="0" cy="-21" rx="4" ry="7" fill="#4ADE80" />
                  </g>
                );
              }
              if (dec.id === 'wall_painting') {
                return (
                  <g key={dec.id} transform="translate(208,132)">
                    <rect x="0" y="0" width="38" height="30" rx="3" fill="#FFFBEB" stroke="#92400E" strokeWidth="3" />
                    <path d="M6 24 A13 13 0 0 1 32 24" fill="none" stroke="#EF4444" strokeWidth="2.5" />
                    <path d="M10 24 A9 9 0 0 1 28 24" fill="none" stroke="#FBBF24" strokeWidth="2.5" />
                    <path d="M14 24 A5 5 0 0 1 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5" />
                  </g>
                );
              }
              if (dec.id === 'fairy_lights') {
                return (
                  <g key={dec.id}>
                    <path d="M22 108 Q180 142 338 108" fill="none" stroke="#78350F" strokeWidth="2" />
                    {[48, 86, 126, 166, 206, 246, 286, 318].map((x, idx) => (
                      <circle key={x} cx={x} cy={112 + Math.sin(idx * 0.5) * 14} r="4.5" fill={idx % 2 === 0 ? '#FEF08A' : '#FDBA74'} />
                    ))}
                  </g>
                );
              }
              if (dec.id === 'winter_wreath') {
                return (
                  <g key={dec.id} transform="translate(184,198)">
                    <circle cx="0" cy="0" r="13" fill="none" stroke="#15803D" strokeWidth="6" />
                    <circle cx="-9" cy="-4" r="2.2" fill="#EF4444" />
                    <circle cx="8" cy="5" r="2.2" fill="#EF4444" />
                    <circle cx="0" cy="11" r="3" fill="#DC2626" />
                  </g>
                );
              }
              return null;
            })}

            {/* Mother & Daughter standing in Living Room */}
            <g transform="translate(132, 294)">
              <MotherCharacter mood={mood} warmth={warmth} />
            </g>
            <g transform="translate(192, 330)">
              <DaughterCharacter mood={mood} warmth={warmth} />
            </g>

            {/* Falling indoor snow when window or roof is broken */}
            {showIndoorSnow && (
              <g pointerEvents="none">
                {snowflakes.map((f, i) => (
                  <circle
                    key={i}
                    cx={f.x}
                    cy={-10}
                    r={f.r}
                    fill="#FFFFFF"
                    opacity="0.82"
                    style={{ animation: `snowFall ${f.dur}s linear infinite ${f.delay}s` }}
                  />
                ))}
              </g>
            )}
          </g>
        )}

        {/* ================= SYPIALNIA (BEDROOM) ================= */}
        {roomId === 'bedroom' && (
          <g>
            {/* Walls */}
            <rect
              x="0"
              y="0"
              width="360"
              height="336"
              fill={wallpaperFixed ? 'url(#bedWarmWall)' : 'url(#bedColdWall)'}
            />
            {/* Starry pastel wallpaper motif */}
            {wallpaperFixed && (
              <g opacity="0.55" fill="#F59E0B">
                {[38, 92, 152, 214, 274, 326].map((x, idx) => (
                  <text key={x} x={x} y={132 + (idx % 2) * 34} fontSize="14">✦</text>
                ))}
                {[60, 128, 240, 304].map((x, idx) => (
                  <text key={x} x={x} y={214 + (idx % 2) * 26} fontSize="11">★</text>
                ))}
              </g>
            )}
            {/* Damp stain penalty if wallpaper bought before roof fix */}
            {wallpaperPenalized && (
              <ellipse cx="90" cy="148" rx="34" ry="22" fill="#475569" opacity="0.45" />
            )}

            {/* Floor */}
            <rect x="0" y="334" width="360" height="156" fill={bedFixed ? '#C9986B' : '#3C485B'} />
            <rect x="0" y="328" width="360" height="9" fill={bedFixed ? '#8C5E35' : '#253042'} />

            {/* Cozy bedroom rug when bed is fixed */}
            {bedFixed && (
              <ellipse cx="182" cy="400" rx="115" ry="28" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2.5" strokeDasharray="7 4" />
            )}

            {/* Window */}
            <rect x="135" y="132" width="90" height="82" rx="8" fill="#1E2F4D" stroke={wallpaperFixed ? '#B8845C' : '#4A5568'} strokeWidth="6" />
            <circle cx="198" cy="156" r="10" fill="#FEF08A" opacity="0.9" />
            <circle cx="156" cy="154" r="1.8" fill="#FFFFFF" />
            <circle cx="170" cy="176" r="1.5" fill="#FFFFFF" />
            <rect x="139" y="200" width="82" height="12" fill="#DCE9F5" />

            {/* Ceiling Lamp */}
            <g>
              {lampLit && !lampPenalized && (
                <circle cx="180" cy="112" r="145" fill="url(#lampGlow)" />
              )}
              <line x1="180" y1="0" x2="180" y2="66" stroke="#374151" strokeWidth="3" />
              {lampLit ? (
                <g>
                  <path d="M150 96 L166 64 L194 64 L210 96 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
                  <circle cx="180" cy="96" r="8" fill="#FFFBEB" opacity={lampPenalized ? 0.45 : 1} />
                  {lampPenalized && (
                    <g stroke="#FACC15" strokeWidth="2.2">
                      <line x1="180" y1="106" x2="192" y2="118" />
                      <line x1="168" y1="106" x2="158" y2="116" />
                    </g>
                  )}
                </g>
              ) : (
                <circle cx="180" cy="74" r="9" fill="#64748B" stroke="#334155" strokeWidth="2" />
              )}
            </g>

            {/* Electrical wiring box */}
            <g transform="translate(268,162)">
              <rect x="0" y="0" width="32" height="44" rx="4" fill={wiringFixed ? '#F3F4F6' : '#475569'} stroke={wiringFixed ? '#9CA3AF' : '#1E293B'} strokeWidth="2" />
              {wiringFixed ? (
                <path d="M10 22 L15 27 L24 16" stroke="#16A34A" strokeWidth="3" fill="none" strokeLinecap="round" />
              ) : (
                <g stroke="#FBBF24" strokeWidth="2.5" fill="none">
                  <path d="M18 8 L10 22 L18 22 L12 36" />
                </g>
              )}
            </g>

            {/* Bed (left) */}
            <g transform="translate(36,246)">
              {bedFixed ? (
                <g>
                  <rect x="0" y="18" width="142" height="72" rx="10" fill="#B67948" stroke="#6E401C" strokeWidth="2" />
                  <rect x="8" y="34" width="128" height="44" rx="8" fill="#FFF1F2" stroke="#F472B6" strokeWidth="1.5" />
                  {/* Fluffy quilt */}
                  <path d="M46 34 L136 34 L136 78 L46 78 C54 64 54 48 46 34 Z" fill="#F9A8D4" stroke="#DB2777" strokeWidth="1.4" />
                  {/* Pillows */}
                  <rect x="14" y="28" width="36" height="24" rx="10" fill="#FFFFFF" stroke="#FBCFE8" strokeWidth="1.5" />
                  {/* Headboard */}
                  <rect x="-4" y="0" width="18" height="92" rx="6" fill="#9A5E31" stroke="#5A3318" strokeWidth="2" />
                </g>
              ) : (
                <g>
                  <rect x="0" y="42" width="134" height="46" rx="4" fill="#5D6470" stroke="#374151" strokeWidth="2" />
                  <rect x="8" y="34" width="118" height="18" rx="4" fill="#94A3B8" />
                  <path d="M38 34 L98 52 L114 38" stroke="#475569" strokeWidth="2" fill="none" />
                </g>
              )}
            </g>

            {/* Wardrobe (right) */}
            <g transform="translate(232,202)">
              {wardrobeFixed ? (
                <g>
                  <rect x="0" y="0" width="88" height="130" rx="8" fill="#FCE7C8" stroke="#B67948" strokeWidth="2.5" />
                  <line x1="44" y1="6" x2="44" y2="124" stroke="#B67948" strokeWidth="2" />
                  <circle cx="35" cy="68" r="4" fill="#D97706" />
                  <circle cx="53" cy="68" r="4" fill="#D97706" />
                </g>
              ) : (
                <g>
                  <rect x="0" y="6" width="84" height="122" rx="4" fill="#4E5866" stroke="#2D3748" strokeWidth="2" />
                  <rect x="4" y="14" width="36" height="106" fill="#5E6878" transform="rotate(-4 22 68)" stroke="#374151" strokeWidth="1.5" />
                </g>
              )}
            </g>

            {/* Bedroom Decorations */}
            {roomDecorations.map((dec) => {
              if (dec.id === 'plush_bear') {
                return (
                  <g key={dec.id} transform="translate(92,262)">
                    <circle cx="-8" cy="-10" r="5" fill="#B45309" />
                    <circle cx="8" cy="-10" r="5" fill="#B45309" />
                    <circle cx="0" cy="-2" r="10" fill="#D97706" />
                    <circle cx="0" cy="12" r="12" fill="#D97706" />
                    <circle cx="-3.5" cy="-4" r="1.5" fill="#1F2937" />
                    <circle cx="3.5" cy="-4" r="1.5" fill="#1F2937" />
                    <circle cx="0" cy="0" r="2.2" fill="#FEF3C7" />
                  </g>
                );
              }
              if (dec.id === 'star_garland') {
                return (
                  <g key={dec.id} transform="translate(76,136)">
                    <circle cx="0" cy="0" r="14" fill="none" stroke="#F472B6" strokeWidth="2.5" />
                    <line x1="-8" y1="14" x2="-10" y2="34" stroke="#FDE047" strokeWidth="2" />
                    <line x1="0" y1="14" x2="0" y2="38" stroke="#F472B6" strokeWidth="2" />
                    <line x1="8" y1="14" x2="10" y2="32" stroke="#38BDF8" strokeWidth="2" />
                  </g>
                );
              }
              return null;
            })}

            {/* Characters */}
            <g transform="translate(178, 304)">
              <MotherCharacter mood={mood} warmth={warmth} />
            </g>
            <g transform="translate(226, 336)">
              <DaughterCharacter mood={mood} warmth={warmth} />
            </g>
          </g>
        )}

        {/* ================= KUCHNIA (KITCHEN) ================= */}
        {roomId === 'kitchen' && (
          <g>
            <rect
              x="0"
              y="0"
              width="360"
              height="336"
              fill={cabinetsFixed ? 'url(#kitWarmWall)' : 'url(#coldWall)'}
            />
            {/* Cozy tile backsplash */}
            {cabinetsFixed && (
              <g fill="#FFFFFF" opacity="0.65" stroke="#B7C9A8" strokeWidth="1">
                {[180, 200, 220].map((y) =>
                  [32, 64, 96, 128, 160, 192, 224].map((x) => (
                    <rect key={`${x}-${y}`} x={x} y={y} width="32" height="20" />
                  ))
                )}
              </g>
            )}

            {/* Floor */}
            <rect x="0" y="334" width="360" height="156" fill={cabinetsFixed ? '#D6B089' : '#3B485A'} />
            <rect x="0" y="328" width="360" height="9" fill={cabinetsFixed ? '#8C6239' : '#263242'} />

            {/* Upper Cabinets */}
            <g transform="translate(36,112)">
              {cabinetsFixed ? (
                <g transform={cabinetsPenalized ? 'rotate(-2 100 36)' : undefined}>
                  <rect x="0" y="0" width="204" height="68" rx="8" fill="#A7C4A0" stroke="#5A7A54" strokeWidth="2.5" />
                  <line x1="68" y1="4" x2="68" y2="64" stroke="#5A7A54" strokeWidth="2" />
                  <line x1="136" y1="4" x2="136" y2="64" stroke="#5A7A54" strokeWidth="2" />
                  <circle cx="60" cy="48" r="3.5" fill="#FDE68A" />
                  <circle cx="128" cy="48" r="3.5" fill="#FDE68A" />
                  <circle cx="196" cy="48" r="3.5" fill="#FDE68A" />
                </g>
              ) : (
                <g>
                  <rect x="0" y="4" width="200" height="62" rx="4" fill="#526071" stroke="#2C3745" strokeWidth="2" />
                  <rect x="6" y="10" width="60" height="50" fill="#64748B" transform="rotate(6 36 35)" />
                </g>
              )}
            </g>

            {/* Lower Cabinets */}
            <g transform="translate(36,242)">
              <rect
                x="0"
                y="0"
                width="206"
                height="90"
                rx="6"
                fill={cabinetsFixed ? '#A7C4A0' : '#4C596B'}
                stroke={cabinetsFixed ? '#5A7A54' : '#2B3544'}
                strokeWidth="2.2"
              />
              {cabinetsFixed && (
                <g>
                  <line x1="100" y1="4" x2="100" y2="86" stroke="#5A7A54" strokeWidth="2" />
                  <circle cx="90" cy="24" r="3.5" fill="#FDE68A" />
                  <circle cx="110" cy="24" r="3.5" fill="#FDE68A" />
                </g>
              )}
            </g>

            {/* Countertop */}
            <rect
              x="30"
              y="228"
              width="218"
              height="18"
              rx="4"
              fill={counterFixed ? '#C88B4F' : '#64748B'}
              stroke={counterFixed ? '#7C4D2B' : '#334155'}
              strokeWidth="2"
              transform={counterPenalized ? 'rotate(2.2 139 237)' : undefined}
            />

            {/* Sink & Faucet */}
            <g transform="translate(76,204)">
              <rect x="0" y="22" width="54" height="14" rx="3" fill={sinkFixed ? '#E2E8F0' : '#475569'} stroke="#334155" strokeWidth="1.8" />
              <path d="M27 22 L27 4 C27 -4 40 -4 40 4 L40 10" fill="none" stroke={sinkFixed ? '#F59E0B' : '#94A3B8'} strokeWidth="4.5" strokeLinecap="round" />
              {!sinkFixed && (
                <g>
                  <circle cx="40" cy="18" r="3.2" fill="#60A5FA" style={{ animation: 'rainDrop 1.4s linear infinite' }} />
                  <ellipse cx="40" cy="128" rx="22" ry="6" fill="#60A5FA" opacity="0.45" />
                </g>
              )}
            </g>

            {/* Refrigerator */}
            <g transform="translate(256,162)">
              {fridgeFixed ? (
                <g>
                  <rect x="0" y="0" width="76" height="170" rx="14" fill="#FFF7E6" stroke="#D4A66A" strokeWidth="2.5" />
                  <line x1="2" y1="62" x2="74" y2="62" stroke="#D4A66A" strokeWidth="2" />
                  <rect x="10" y="24" width="6" height="24" rx="3" fill="#B45309" />
                  <rect x="10" y="78" width="6" height="32" rx="3" fill="#B45309" />
                  {fridgePenalized && (
                    <text x="38" y="42" textAnchor="middle" fontSize="22">⚡</text>
                  )}
                </g>
              ) : (
                <g>
                  <rect x="0" y="0" width="76" height="170" rx="8" fill="#5D6B7D" stroke="#2D3748" strokeWidth="2" />
                  <line x1="2" y1="62" x2="74" y2="62" stroke="#2D3748" strokeWidth="2" />
                  <path d="M22 92 L54 118" stroke="#334155" strokeWidth="2" />
                </g>
              )}
            </g>

            {/* Cocoa mug set decoration */}
            {roomDecorations.some((d) => d.id === 'cocoa_mug_set') && (
              <g transform="translate(182,214)">
                <rect x="0" y="4" width="12" height="12" rx="3" fill="#EF4444" />
                <rect x="16" y="4" width="12" height="12" rx="3" fill="#3B82F6" />
                <circle cx="38" cy="10" r="8" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.5" />
              </g>
            )}

            {/* Characters */}
            <g transform="translate(116, 306)">
              <MotherCharacter mood={mood} warmth={warmth} />
            </g>
            <g transform="translate(174, 338)">
              <DaughterCharacter mood={mood} warmth={warmth} />
            </g>
          </g>
        )}

        {/* Warm golden lighting overlay as house improves */}
        {warmGlowOpacity > 0 && (
          <rect x="0" y="0" width="360" height="490" fill="#FFB347" opacity={warmGlowOpacity} pointerEvents="none" />
        )}

        {/* Celebration sparkles burst */}
        {celebrationBurst > 0 && (
          <g key={celebrationBurst} pointerEvents="none">
            {[
              { x: 180, y: 210, tx: -65, ty: -70 },
              { x: 180, y: 210, tx: 65, ty: -65 },
              { x: 180, y: 210, tx: -80, ty: 20 },
              { x: 180, y: 210, tx: 75, ty: 15 },
              { x: 180, y: 210, tx: 0, ty: -90 },
              { x: 180, y: 210, tx: -35, ty: -85 },
              { x: 180, y: 210, tx: 40, ty: -80 },
            ].map((s, i) => (
              <text
                key={i}
                x={s.x}
                y={s.y}
                fontSize="20"
                style={
                  {
                    '--tx': `${s.tx}px`,
                    '--ty': `${s.ty}px`,
                    animation: 'sparkleBurst 900ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
                  } as React.CSSProperties
                }
              >
                ✨
              </text>
            ))}
          </g>
        )}

        {/* Interactive Renovation Hotspot Pins */}
        {roomItems.map((item) => {
          const st = repairs[item.id];
          if (st?.repaired && !st?.hasOrderPenalty) return null;

          const penalized = Boolean(st?.hasOrderPenalty);
          const isRecommended = item.id === recommendedRepairId && !penalized;
          const canAfford = penalized ? coins >= item.orderPenaltyCost : coins >= item.cost;
          const missingDeps = item.dependsOn.some((dep) => !repairs[dep]?.repaired);

          return (
            <g
              key={item.id}
              transform={`translate(${item.hotspot.x}, ${item.hotspot.y})`}
              onClick={() => onSelectRepair(item)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`${item.name} - ${penalized ? 'wymaga poprawki' : `${item.cost} monet`}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectRepair(item);
                }
              }}
            >
              {/* Outer highlight ring for recommended objective */}
              {(isRecommended || penalized) && (
                <circle
                  cx="0"
                  cy="0"
                  r="24"
                  fill={penalized ? 'rgba(239,68,68,0.28)' : 'rgba(251,191,36,0.32)'}
                  stroke={penalized ? '#EF4444' : '#FBBF24'}
                  strokeWidth="2.5"
                />
              )}

              <g className={isRecommended || penalized ? 'anim-pin' : ''}>
                {/* Pin shadow */}
                <ellipse cx="0" cy="19" rx="12" ry="3.5" fill="rgba(0,0,0,0.28)" />
                {/* Pin badge */}
                <rect
                  x="-30"
                  y="-17"
                  width="60"
                  height="32"
                  rx="16"
                  fill={
                    penalized
                      ? '#DC2626'
                      : missingDeps
                        ? '#475569'
                        : canAfford
                          ? '#F59E0B'
                          : '#334155'
                  }
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                />
                {penalized ? (
                  <text x="0" y="4" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="Fredoka, Nunito, sans-serif">
                    ! USTERKA
                  </text>
                ) : (
                  <g>
                    <circle cx="-15" cy="-1" r="8.5" fill="#FBBF24" stroke="#FEF3C7" strokeWidth="1.3" />
                    <circle cx="-15" cy="-1" r="5.5" fill="none" stroke="#B45309" strokeWidth="1" />
                    <text
                      x="8"
                      y="3.5"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="12"
                      fontWeight="800"
                      fontFamily="Fredoka, Nunito, sans-serif"
                    >
                      {item.cost}
                    </text>
                  </g>
                )}
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
