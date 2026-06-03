// Art direction constants — source of truth for all stage rendering
export const FOG_COLOR = 0x121417;

export const COLORS = {
  ground:  0x1c1d1e,
  dirt:    0x242220,
  fence:   0x2b2925,
  wood:    0x322e28,
  boothA:  0x3a352f,
  stripeA: 0x5a4140,   // faded red
  stripeB: 0x4f4a42,   // faded grey-green
  pole:    0x3d3933,
  roof:    0x60413e,
  metal:   0x33312e,
  dark:    0x0a0a0c,
  horse:   0x4a443c,
  mirror:  0x2a3030,
  rust:    0x3d2f28,
  lever:   0x302e2c,
  terminal:0x1a2020,
};

export const KEY_COLOR    = 0x8a7340;
export const KEY_EMISSIVE = 0xc69a3a;

export const FLASHLIGHT_COLOR = 0xfff0d6;

// Per-stage fog density
export const STAGE_FOG = [
  { color: FOG_COLOR, density: 0.055 }, // stage 1
  { color: 0x0e1014, density: 0.066 }, // stage 2
  { color: 0x0c0e11, density: 0.074 }, // stage 3
  { color: 0x0a0c0e, density: 0.082 }, // stage 4
  { color: 0x080909, density: 0.092 }, // stage 5
];
