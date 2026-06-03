import * as THREE from 'three';
import { MATS } from './helpers.js';

export function buildFenceLine(scene, x1, z1, x2, z2, gapStart = null, gapEnd = null) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const posts = Math.round(len / 1.5);
  const angle = -Math.atan2(z2 - z1, x2 - x1);

  for (let i = 0; i <= posts; i++) {
    const t = i / posts;
    if (gapStart != null && t > gapStart && t < gapEnd) continue;
    const px = x1 + (x2 - x1) * t;
    const pz = z1 + (z2 - z1) * t;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.12), MATS.fence);
    post.position.set(px, 1.2, pz);
    scene.add(post);
  }

  for (const h of [0.7, 1.7]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.07), MATS.fence);
    rail.position.set((x1 + x2) / 2, h, (z1 + z2) / 2);
    rail.rotation.y = angle;
    scene.add(rail);
  }
}

// Build full perimeter fence for rectangular bounds, with optional gap side
export function Fence({ scene, bounds, gapSide = 'north' } = {}) {
  const B = bounds;
  // north (-Z): entry/exit gap in center
  buildFenceLine(scene, -B.x, -B.z, B.x, -B.z,
    gapSide === 'north' ? 0.42 : null,
    gapSide === 'north' ? 0.58 : null);
  buildFenceLine(scene,  B.x, -B.z,  B.x,  B.z);
  buildFenceLine(scene,  B.x,  B.z, -B.x,  B.z);
  buildFenceLine(scene, -B.x,  B.z, -B.x, -B.z);
}
