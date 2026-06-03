import * as THREE from 'three';
import { MATS, box, cyl } from './helpers.js';

// Large ferris wheel silhouette — distant or close-up with gondolas
export function FerrisWheel({ x = 0, z = -40, scale = 1.0, broken = false, gondolaCount = 12 } = {}) {
  const group = new THREE.Group();
  const R = 9 * scale;

  // Main ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.25 * scale, 8, 40), MATS.dark);
  group.add(ring);

  // Support legs
  const legMat = MATS.metal;
  for (const sx of [-R * 0.55, R * 0.55]) {
    const leg = box(0.4 * scale, R * 1.1, 0.4 * scale, legMat);
    leg.position.set(sx, -R * 0.55, 0);
    group.add(leg);
  }

  // Hub
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.6 * scale, 0.6 * scale, 0.5 * scale, 12), MATS.metal);
  hub.rotation.x = Math.PI / 2;
  group.add(hub);

  // Spokes and gondolas
  const gondolas = [];
  for (let i = 0; i < gondolaCount; i++) {
    const a = (i / gondolaCount) * Math.PI * 2;
    const spoke = cyl(0.08 * scale, 0.08 * scale, R, 6, MATS.dark);
    spoke.rotation.z = a;
    group.add(spoke);

    const cab = box(1.2 * scale, 1.2 * scale, 1.0 * scale, MATS.dark);
    cab.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
    group.add(cab);
    gondolas.push(cab);
  }

  group.position.set(x, R + (broken ? -0.8 : 0), z);
  group.rotation.z = broken ? 0.04 : 0;

  const prop = {
    group,
    gondolas,
    colliders: [{ cx: x, cz: z, hw: 1.5 * scale, hd: 1.5 * scale }],
    interactables: [],
    flickers: [],
    speed: broken ? 0.008 : 0.015,   // writable — caller can change after power-on
    update(dt) {
      group.rotation.z += dt * prop.speed;
    },
  };
  return prop;
}
