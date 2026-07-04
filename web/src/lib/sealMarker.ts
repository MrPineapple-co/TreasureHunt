import { shade } from './color';
import { GALLERY_ID, SPA_ID } from './hunt';

export type SealMarkerVariant = 'current' | 'restored';
/** 'locked' markers are never rendered on the map — see MapScreen — but the type still models the concept. */
export type SealState = SealMarkerVariant | 'locked';

const SILVER_HEX = '#b9c2c9';
const GOLD_HEX = '#d4af5a';

/** Field stops carry the team's seal color; the gallery and spa are fixed metallic markers regardless of team. */
export function resolveMarkerColor(locationId: string, teamSealColor: string): string {
  if (locationId === GALLERY_ID) return SILVER_HEX;
  if (locationId === SPA_ID) return GOLD_HEX;
  return teamSealColor;
}

/**
 * Builds a wax-seal marker icon (data URI) tinted to a team's chosen seal
 * color, so map pins carry the team's identity instead of a single fixed
 * palette. Rendered as an SVG gradient rather than a static asset per
 * color so any hex works without pre-exporting a file per team.
 */
export function buildSealMarkerDataUrl(baseColor: string, variant: SealMarkerVariant): string {
  const highlight = shade(baseColor, 0.35);
  const rim = shade(baseColor, -0.45);
  const deepShadow = shade(baseColor, -0.6);
  const engraveLight = shade(baseColor, 0.55);
  const engraveDark = shade(baseColor, -0.35);

  const emblem =
    variant === 'current'
      ? // Scallop shell, matching the brand mark.
        `<path d="M32 15c0 0 -13 6 -13 19 0 8 6 14 13 14s13-6 13-14c0-13-13-19-13-19Z" fill="${engraveDark}" opacity="0.9" transform="translate(0.6 0.6)"/>
         <path d="M32 15c0 0 -13 6 -13 19 0 8 6 14 13 14s13-6 13-14c0-13-13-19-13-19Z" fill="${engraveLight}"/>
         <g stroke="${engraveDark}" stroke-width="0.9" opacity="0.55" fill="none">
           <path d="M32 17v27"/>
           <path d="M32 19c-3 6-9 9-11 15"/>
           <path d="M32 19c3 6 9 9 11 15"/>
           <path d="M32 24c-2 5-6 7-8 12"/>
           <path d="M32 24c2 5 6 7 8 12"/>
         </g>`
      : // Restoration checkmark.
        `<path d="M22 31l7 7 13-15" fill="none" stroke="${deepShadow}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 1)" opacity="0.5"/>
         <path d="M22 30l7 7 13-15" fill="none" stroke="${engraveLight}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <defs>
      <radialGradient id="wax" cx="36%" cy="30%" r="75%">
        <stop offset="0%" stop-color="${highlight}"/>
        <stop offset="55%" stop-color="${baseColor}"/>
        <stop offset="100%" stop-color="${rim}"/>
      </radialGradient>
    </defs>
    <ellipse cx="32" cy="58" rx="15" ry="3.5" fill="#1c130b" opacity="0.28"/>
    <circle cx="32" cy="31" r="26" fill="${deepShadow}" opacity="0.35"/>
    <circle cx="32" cy="30" r="26" fill="url(#wax)"/>
    <circle cx="32" cy="30" r="26" fill="none" stroke="${rim}" stroke-width="1.5"/>
    <circle cx="32" cy="30" r="21" fill="none" stroke="${highlight}" stroke-width="1" opacity="0.35"/>
    ${emblem}
  </svg>`;

  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
