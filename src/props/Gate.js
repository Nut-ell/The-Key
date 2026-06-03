import * as THREE from 'three';
import { MATS, box, cyl } from './helpers.js';
import { mat } from './helpers.js';

const doorMat = mat(0x29302e, 0.8, 0.4);

export function Gate({ x = 0, z = -19 } = {}) {
  const group = new THREE.Group();

  // Side posts
  for (const sx of [-1.6, 1.6]) {
    const p = box(0.3, 3.2, 0.3, MATS.metal);
    p.position.set(sx, 1.6, 0);
    group.add(p);
  }

  // Left door leaf
  const doorL = box(1.5, 3.0, 0.12, doorMat);
  doorL.geometry.translate(0.75, 0, 0);
  doorL.position.set(-1.5, 1.6, 0);
  group.add(doorL);

  // Right door leaf
  const doorR = box(1.5, 3.0, 0.12, doorMat);
  doorR.geometry.translate(-0.75, 0, 0);
  doorR.position.set(1.5, 1.6, 0);
  group.add(doorR);

  // Arch
  const arch = box(3.8, 0.6, 0.2, MATS.roof);
  arch.position.set(0, 3.5, 0);
  group.add(arch);

  group.position.set(x, 0, z);

  let open = false;
  let animating = false;

  function openGate(onDone) {
    if (animating || open) return;
    animating = true;
    let t = 0;
    const step = () => {
      t += 0.012;
      const a = Math.min(t, 1);
      doorL.rotation.y = -a * Math.PI * 0.42;
      doorR.rotation.y =  a * Math.PI * 0.42;
      if (a < 1) requestAnimationFrame(step);
      else { open = true; animating = false; onDone?.(); }
    };
    requestAnimationFrame(step);
  }

  return {
    group,
    doorL,
    doorR,
    colliders: [{ cx: x, cz: z, hw: 1.9, hd: 0.4 }],
    interactables: [],
    flickers: [],
    update() {},
    openGate,
    get isOpen() { return open; },
  };
}
