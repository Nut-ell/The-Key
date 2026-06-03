import * as THREE from 'three';
import { COLORS } from '../atmosphere/palette.js';

export function mat(color, roughness = 0.95, metalness = 0.0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

// Shared materials (reuse to reduce draw calls)
const cache = {};
export function sharedMat(key, color, roughness = 0.95, metalness = 0.0) {
  if (!cache[key]) cache[key] = mat(color, roughness, metalness);
  return cache[key];
}

export const MATS = {
  get ground()  { return sharedMat('ground',  COLORS.ground); },
  get dirt()    { return sharedMat('dirt',    COLORS.dirt); },
  get fence()   { return sharedMat('fence',   COLORS.fence, 0.9, 0.2); },
  get wood()    { return sharedMat('wood',    COLORS.wood); },
  get boothA()  { return sharedMat('boothA',  COLORS.boothA); },
  get stripeA() { return sharedMat('stripeA', COLORS.stripeA); },
  get stripeB() { return sharedMat('stripeB', COLORS.stripeB); },
  get pole()    { return sharedMat('pole',    COLORS.pole, 0.7, 0.4); },
  get roof()    { return sharedMat('roof',    COLORS.roof); },
  get metal()   { return sharedMat('metal',   COLORS.metal, 0.6, 0.6); },
  get dark()    { return sharedMat('dark',    COLORS.dark); },
  get horse()   { return sharedMat('horse',   COLORS.horse); },
  get mirror()  { return sharedMat('mirror',  COLORS.mirror, 0.05, 0.9); },
  get rust()    { return sharedMat('rust',    COLORS.rust); },
  get lever()   { return sharedMat('lever',   COLORS.lever, 0.7, 0.5); },
  get terminal(){ return sharedMat('terminal',COLORS.terminal, 0.8, 0.3); },
};

export function box(w, h, d, material) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
}

export function cyl(rt, rb, h, segs, material) {
  return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), material);
}
