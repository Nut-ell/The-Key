import * as THREE from 'three';
import { MATS, box, cyl } from './helpers.js';

// Wall-mounted lever that can be pulled — returns { group, colliders, interactables, activate(), isActive }
export function Lever({ x = 0, z = 0, ry = 0, id = 'lever0', wallZ = null } = {}) {
  const group = new THREE.Group();

  // Base plate
  const plate = box(0.6, 0.8, 0.1, MATS.lever);
  plate.position.set(0, 0, 0);
  group.add(plate);

  // Handle
  const handle = cyl(0.04, 0.04, 0.6, 8, MATS.metal);
  handle.position.set(0, 0.15, 0.15);
  handle.rotation.x = Math.PI / 3; // angled down = off
  group.add(handle);

  // Grip
  const grip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), MATS.metal);
  grip.position.set(0, 0.45, 0.42);
  group.add(grip);

  group.position.set(x, 1.3, z);
  group.rotation.y = ry;

  let active = false;

  function activate() {
    if (active) return;
    active = true;
    // Animate handle up
    let t = 0;
    const step = () => {
      t += 0.05;
      handle.rotation.x = Math.PI / 3 - (t / 1) * (Math.PI * 0.65);
      grip.position.set(0, 0.45 - t * 0.3, 0.42 - t * 0.25);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  return {
    group,
    id,
    colliders: [],
    interactables: [],
    flickers: [],
    update() {},
    activate,
    get isActive() { return active; },
  };
}
