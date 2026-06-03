import * as THREE from 'three';
import { MATS, box, cyl } from './helpers.js';
import { createFlickerLight } from '../atmosphere/lighting.js';

// Returns { group, colliders, interactables, update(dt), flickers }
export function Carousel({ x = 0, z = 0, horseCount = 8 } = {}) {
  const group = new THREE.Group();

  // Base platform
  const base = cyl(4.2, 4.4, 0.4, 24, MATS.wood);
  base.position.y = 0.2;
  group.add(base);

  // Center pole
  const centerPole = cyl(0.35, 0.35, 4.2, 16, MATS.pole);
  centerPole.position.y = 2.3;
  group.add(centerPole);

  // Roof cone
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 1.8, 16), MATS.roof);
  roof.position.y = 5.3;
  group.add(roof);

  // Roof rim stripes
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const stripe = box(0.3, 1.7, 0.05, i % 2 ? MATS.stripeA : MATS.stripeB);
    stripe.position.set(Math.cos(a) * 4.5, 4.55, Math.sin(a) * 4.5);
    stripe.rotation.y = -a;
    stripe.rotation.z = 0.5;
    group.add(stripe);
  }

  // Horse ring (animated)
  const horseRing = new THREE.Group();
  const symbols = ['♠', '♥', '♦', '♣', '★', '☽', '⚡', '✦'];
  for (let i = 0; i < horseCount; i++) {
    const a = (i / horseCount) * Math.PI * 2;
    const r = 3.2;

    const pole = cyl(0.05, 0.05, 3, 8, MATS.metal);
    pole.position.set(Math.cos(a) * r, 2.0, Math.sin(a) * r);
    horseRing.add(pole);

    const horse = box(1.0, 0.55, 0.32, MATS.horse);
    horse.position.set(Math.cos(a) * r, 1.1 + Math.sin(i) * 0.18, Math.sin(a) * r);
    horse.rotation.y = -a + Math.PI / 2;
    horse.userData.symbol = symbols[i % symbols.length];
    horse.userData.index = i;
    horseRing.add(horse);

    // Horse head nub
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), MATS.horse);
    head.position.set(Math.cos(a) * r + Math.cos(a) * 0.5, 1.4 + Math.sin(i) * 0.18, Math.sin(a) * r + Math.sin(a) * 0.5);
    horseRing.add(head);
  }
  group.add(horseRing);
  group.position.set(x, 0, z);

  const scene_ref = { _scene: null };
  const flicker = {
    light: null, base: 0.9, phase: Math.random() * 10,
    update(t) {
      if (!this.light) return;
      const n = Math.sin(t * 8 + this.phase) * Math.sin(t * 2.3 + this.phase * 2);
      this.light.intensity = Math.max(0, this.base * (0.55 + 0.45 * n) + (Math.random() < 0.02 ? -this.base : 0));
    },
  };

  return {
    group,
    horseRing,
    roof,
    horses: horseRing.children.filter(c => c.userData.symbol),
    colliders: [{ cx: x, cz: z, hw: 3.0, hd: 3.0 }],
    interactables: [],
    flickers: [flicker],
    initLight(scene) {
      const l = new THREE.PointLight(0x6a5a3a, 0.9, 9, 2);
      l.position.set(x, 2.6, z);
      scene.add(l);
      flicker.light = l;
    },
    update(dt) {
      horseRing.rotation.y += dt * 0.12;
      roof.rotation.y += dt * 0.12;
    },
  };
}
