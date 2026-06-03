import * as THREE from 'three';
import { MATS, box, cyl } from './helpers.js';

export function Stall({ x = 0, z = 0, ry = 0, label = '' } = {}) {
  const group = new THREE.Group();

  // Counter
  const counter = box(3.0, 1.1, 1.4, MATS.wood);
  counter.position.y = 0.55;
  group.add(counter);

  // Poles
  for (const sx of [-1.4, 1.4]) {
    const p = cyl(0.06, 0.06, 2.6, 8, MATS.pole);
    p.position.set(sx, 1.3, -0.6);
    group.add(p);
  }

  // Stripe awning
  for (let i = 0; i < 6; i++) {
    const stripe = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 1.6),
      i % 2 ? MATS.stripeA : MATS.stripeB
    );
    stripe.position.set(-1.25 + i * 0.5, 2.3, 0.0);
    stripe.rotation.x = -Math.PI / 3;
    group.add(stripe);
  }

  // Back wall
  const back = box(3.0, 2.0, 0.12, MATS.boothA);
  back.position.set(0, 1.0, -1.0);
  group.add(back);

  group.position.set(x, 0, z);
  group.rotation.y = ry;

  return {
    group,
    colliders: [{ cx: x, cz: z, hw: 1.7, hd: 1.0 }],
    interactables: [],
    flickers: [],
    update() {},
  };
}
