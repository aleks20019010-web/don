import React from 'react';
import { MATERIAL_PALETTES, MaterialSeedId } from './MaterialYouPhone';

interface ClipVaultSvgIconProps {
  size?: number;
  shape?: 'squircle' | 'circle' | 'rounded';
  monochrome?: boolean;
  seed?: MaterialSeedId;
}

export const ClipVaultSvgIcon: React.FC<ClipVaultSvgIconProps> = ({
  size = 56,
  shape = 'squircle',
  monochrome = false,
  seed = 'lavender',
}) => {
  const palette = MATERIAL_PALETTES[seed];
  const uid = React.useId().replace(/:/g, '');
  const clipRadius = shape === 'circle' ? 54 : shape === 'squircle' ? 28 : 22;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 108 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-label="Иконка приложения ClipVault"
    >
      <defs>
        <clipPath id={`clip-${uid}`}>
          <rect x="0" y="0" width="108" height="108" rx={clipRadius} />
        </clipPath>

        <linearGradient id={`bg-base-${uid}`} x1="0" y1="0" x2="108" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#24124A" />
          <stop offset="0.52" stopColor="#161338" />
          <stop offset="1" stopColor="#091B36" />
        </linearGradient>

        <radialGradient id={`bg-pink-${uid}`} cx="22" cy="20" r="68" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FF2E88" stopOpacity="0.72" />
          <stop offset="0.55" stopColor="#9D4EDD" stopOpacity="0.25" />
          <stop offset="1" stopColor="#24124A" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`bg-cyan-${uid}`} cx="88" cy="88" r="70" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#00E5FF" stopOpacity="0.69" />
          <stop offset="0.55" stopColor="#0088FF" stopOpacity="0.22" />
          <stop offset="1" stopColor="#091B36" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`bg-gold-${uid}`} cx="86" cy="18" r="46" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FF9E44" stopOpacity="0.33" />
          <stop offset="1" stopColor="#24124A" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`rim-${uid}`} x1="24" y1="25" x2="84" y2="83" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FF4B91" />
          <stop offset="0.35" stopColor="#FF9F43" />
          <stop offset="0.68" stopColor="#9B5DE5" />
          <stop offset="1" stopColor="#00F5D4" />
        </linearGradient>

        <linearGradient id={`glass-${uid}`} x1="27" y1="28" x2="81" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#251A4B" />
          <stop offset="0.55" stopColor="#171334" />
          <stop offset="1" stopColor="#0F1B33" />
        </linearGradient>

        <linearGradient id={`bar-${uid}`} x1="53" y1="33" x2="67" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#00F5D4" />
          <stop offset="1" stopColor="#00BBF9" />
        </linearGradient>

        <linearGradient id={`play-${uid}`} x1="38" y1="39" x2="63" y2="67" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FF3D77" />
          <stop offset="0.5" stopColor="#FF7B54" />
          <stop offset="1" stopColor="#FFD166" />
        </linearGradient>

        <linearGradient id={`dl-${uid}`} x1="55" y1="45" x2="75" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#56FFFF" />
          <stop offset="0.55" stopColor="#00D2FF" />
          <stop offset="1" stopColor="#3A86FF" />
        </linearGradient>

        <linearGradient id={`dock-${uid}`} x1="33.5" y1="75" x2="74.5" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FF4B91" />
          <stop offset="0.5" stopColor="#9B5DE5" />
          <stop offset="1" stopColor="#00F5D4" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#clip-${uid})`}>
        {monochrome ? (
          <>
            <rect x="0" y="0" width="108" height="108" fill={palette.surfaceHigh} />
            <path
              d="M39,27 L69,27 A13,13 0 0,1 82,40 L82,68 A13,13 0 0,1 69,81 L39,81 A13,13 0 0,1 26,68 L26,40 A13,13 0 0,1 39,27 Z"
              stroke={palette.primary}
              strokeWidth="4.2"
              fill="none"
            />
            <path
              d="M40.5,40.5 C38.8,39.5 36.8,40.7 36.8,42.7 L36.8,61.3 C36.8,63.3 38.8,64.5 40.5,63.5 L55.2,54.2 C56.8,53.2 56.8,50.8 55.2,49.8 Z M64,41.5 C65.1,41.5 66,42.4 66,43.5 L66,54.2 L68.8,51.4 C69.6,50.6 70.8,50.6 71.6,51.4 C72.4,52.2 72.4,53.4 71.6,54.2 L65.4,60.4 C64.6,61.2 63.4,61.2 62.6,60.4 L56.4,54.2 C55.6,53.4 55.6,52.2 56.4,51.4 C57.2,50.6 58.4,50.6 59.2,51.4 L62,54.2 L62,43.5 C62,42.4 62.9,41.5 64,41.5 Z M36.5,68.5 L71.5,68.5 A2,2 0 0,1 73.5,70.5 A2,2 0 0,1 71.5,72.5 L36.5,72.5 A2,2 0 0,1 34.5,70.5 A2,2 0 0,1 36.5,68.5 Z"
              fill={palette.primary}
            />
          </>
        ) : (
          <>
            <rect x="0" y="0" width="108" height="108" fill={`url(#bg-base-${uid})`} />
            <rect x="0" y="0" width="108" height="108" fill={`url(#bg-pink-${uid})`} />
            <rect x="0" y="0" width="108" height="108" fill={`url(#bg-cyan-${uid})`} />
            <rect x="0" y="0" width="108" height="108" fill={`url(#bg-gold-${uid})`} />
            <path d="M-12,34 L48,-12 L68,-12 L-12,54 Z" fill="#FFFFFF" fillOpacity="0.08" />
            <path d="M56,120 L120,68 L120,90 L80,120 Z" fill="#FFFFFF" fillOpacity="0.05" />

            {/* Drop shadow */}
            <path
              d="M39,29 L69,29 A15,15 0 0,1 84,44 L84,72 A15,15 0 0,1 69,87 L39,87 A15,15 0 0,1 24,72 L24,44 A15,15 0 0,1 39,29 Z"
              fill="#050312"
              fillOpacity="0.53"
            />
            {/* Iridescent outer tile */}
            <path
              d="M39,25 L69,25 A15,15 0 0,1 84,40 L84,68 A15,15 0 0,1 69,83 L39,83 A15,15 0 0,1 24,68 L24,40 A15,15 0 0,1 39,25 Z"
              fill={`url(#rim-${uid})`}
            />
            {/* Inner dark glass */}
            <path
              d="M39,28 L69,28 A12,12 0 0,1 81,40 L81,68 A12,12 0 0,1 69,80 L39,80 A12,12 0 0,1 27,68 L27,40 A12,12 0 0,1 39,28 Z"
              fill={`url(#glass-${uid})`}
            />
            {/* Top glass sheen */}
            <path
              d="M39,28 L69,28 A12,12 0 0,1 81,40 L81,44 Q54,36 27,44 L27,40 A12,12 0 0,1 39,28 Z"
              fill="#FFFFFF"
              fillOpacity="0.15"
            />

            {/* Platform dots */}
            <circle cx="35.5" cy="33.5" r="2.1" fill="#FF3B5C" />
            <circle cx="41.5" cy="33.5" r="2.1" fill="#FFB703" />
            <circle cx="47.5" cy="33.5" r="2.1" fill="#00E5FF" />

            {/* Header progress track */}
            <rect x="52.8" y="32.3" width="21.4" height="2.4" rx="1.2" fill="#FFFFFF" fillOpacity="0.16" />
            <rect x="52.8" y="32.3" width="13.9" height="2.4" rx="1.2" fill={`url(#bar-${uid})`} />

            {/* Play shadow */}
            <path
              d="M42.5,41.8 C40.5,40.6 38,42.0 38,44.4 L38,67.6 C38,70.0 40.5,71.4 42.5,70.2 L62.8,58.6 C64.8,57.4 64.8,54.6 62.8,53.4 Z"
              fill="#060410"
              fillOpacity="0.33"
            />
            {/* Play triangle */}
            <path
              d="M42.5,39.8 C40.5,38.6 38,40.0 38,42.4 L38,65.6 C38,68.0 40.5,69.4 42.5,68.2 L62.8,56.6 C64.8,55.4 64.8,52.6 62.8,51.4 Z"
              fill={`url(#play-${uid})`}
            />
            <path
              d="M41.8,41.3 C40.7,40.6 39.5,41.3 39.5,42.5 L39.5,53.5 L60.5,53.0 Z"
              fill="#FFFFFF"
              fillOpacity="0.28"
            />

            {/* Protective halo + Cyan Download badge */}
            <circle cx="65" cy="55.5" r="14" fill="#14112E" />
            <circle cx="65" cy="55.5" r="11.5" fill={`url(#dl-${uid})`} />
            <path
              d="M65,48.5 C65.8,48.5 66.5,49.2 66.5,50 L66.5,56.2 L69.1,53.6 C69.7,53.0 70.6,53.0 71.2,53.6 C71.8,54.2 71.8,55.1 71.2,55.7 L66.1,60.8 C65.5,61.4 64.5,61.4 63.9,60.8 L58.8,55.7 C58.2,55.1 58.2,54.2 58.8,53.6 C59.4,53.0 60.3,53.0 60.9,53.6 L63.5,56.2 L63.5,50 C63.5,49.2 64.2,48.5 65,48.5 Z M59.5,62.3 L70.5,62.3 C71.2,62.3 71.8,62.9 71.8,63.6 C71.8,64.3 71.2,64.9 70.5,64.9 L59.5,64.9 C58.8,64.9 58.2,64.3 58.2,63.6 C58.2,62.9 58.8,62.3 59.5,62.3 Z"
              fill="#0D142B"
            />

            {/* Bottom dock bar */}
            <rect x="33.5" y="73.5" width="41" height="3" rx="1.5" fill={`url(#dock-${uid})`} />

            {/* Star glint */}
            <path
              d="M71.5,37.5 L72.5,40.0 L75.0,41.0 L72.5,42.0 L71.5,44.5 L70.5,42.0 L68.0,41.0 L70.5,40.0 Z"
              fill="#FFFFFF"
              fillOpacity="0.9"
            />
          </>
        )}
      </g>
    </svg>
  );
};
