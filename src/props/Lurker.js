import * as THREE from 'three';
import { MATS } from './helpers.js';

// The shadowy figure that moves when not in view
export function Lurker({ spots = [], aggression = 0.3 } = {}) {
  const group = new THREE.Group();

  // Silhouette body
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.4, 10), MATS.dark);
  torso.position.y = 1.0;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), MATS.dark);
  head.position.y = 1.85;
  group.add(head);

  // Subtle limb suggestions
  for (const sx of [-0.3, 0.3]) {
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 1.0, 8), MATS.dark);
    limb.position.set(sx, 0.5, 0);
    limb.rotation.z = sx * 0.3;
    group.add(limb);
  }

  let currentSpot = 0;
  if (spots.length > 0) {
    group.position.set(spots[0][0], 0, spots[0][1]);
  }

  let timer = 2 + Math.random() * 2;
  const minInterval = Math.max(1.5, 3.5 - aggression * 3);
  const camDir = new THREE.Vector3();
  const toFig = new THREE.Vector3();
  let visible = false;

  return {
    group,
    colliders: [],
    interactables: [],
    flickers: [],
    update(dt, camera) {
      timer -= dt;
      if (timer > 0 || spots.length < 2) return;

      // Check if player is looking at lurker
      camera.getWorldDirection(camDir);
      toFig.set(
        group.position.x - camera.position.x,
        0,
        group.position.z - camera.position.z
      ).normalize();
      camDir.y = 0; camDir.normalize();
      const dot = camDir.dot(toFig);
      const dist = Math.hypot(
        group.position.x - camera.position.x,
        group.position.z - camera.position.z
      );

      visible = dot > 0.5 && dist < 28;
      if (visible) { timer = minInterval * 0.5; return; }

      // Teleport to a new spot out of view
      let tries = 0;
      let s;
      do {
        s = spots[Math.floor(Math.random() * spots.length)];
        tries++;
      } while (
        tries < 10 &&
        Math.hypot(s[0] - camera.position.x, s[1] - camera.position.z) < 7
      );

      group.position.set(s[0], 0, s[1]);
      group.lookAt(camera.position.x, 1.0, camera.position.z);
      timer = minInterval + Math.random() * 2;
    },
  };
}
