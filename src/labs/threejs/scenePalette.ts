/**
 * Central WebGL numeric color tokens for Three.js interactive labs.
 * Using 24-bit integer literals avoids runtime CSS string parsing and
 * keeps every lab aligned with the editorial palette.
 */
export const SCENE_PALETTE = {
  background: 0x0c0f16,
  amber: 0xe5a93b,
  gold: 0xf5c542,
  emerald: 0x34d399,
  sky: 0x38bdf8,
  white: 0xffffff,
  warmLight: 0xfff1d6,
  gridMajor: 0x334155,
  gridMinor: 0x1e293b,
  tileDark: 'rgb(24, 32, 48)',
  tileLight: 'rgb(214, 220, 232)',
  tileAccent: 'rgb(229, 169, 59)',
  cutoutGreen: 'rgb(52, 211, 153)',
} as const;
