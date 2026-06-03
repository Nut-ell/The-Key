import * as THREE from 'three';
import { MATS, box, cyl } from './helpers.js';
import { mat } from './helpers.js';

// Fallen/broken sign
export function BrokenSign({ x = 0, z = 0, ry = 0 } = {}) {
  const group = new THREE.Group();
  const board = box(1.8, 0.6, 0.08, MATS.boothA);
  board.position.y = 0.5;
  board.rotation.z = 0.6;
  group.add(board);
  const pole = cyl(0.04, 0.04, 1.2, 6, MATS.metal);
  pole.position.y = 0.1;
  pole.rotation.z = 0.35;
  group.add(pole);
  group.position.set(x, 0, z);
  group.rotation.y = ry;
  return { group, colliders: [], interactables: [], flickers: [], update() {} };
}

// Deflated balloon cluster
export function Balloons({ x = 0, z = 0 } = {}) {
  const group = new THREE.Group();
  const colors = [0x4a3535, 0x354040, 0x3a3a30];
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.18 - i * 0.02, 10, 8),
      mat(colors[i % 3], 0.9)
    );
    b.scale.y = 0.7 + Math.random() * 0.3;
    b.position.set(Math.cos(i * 1.8) * 0.25, 1.8 - i * 0.15, Math.sin(i * 1.8) * 0.25);
    group.add(b);
    // String
    const str = cyl(0.005, 0.005, 0.8 + i * 0.1, 4, MATS.dark);
    str.position.set(b.position.x, 1.1 - i * 0.05, b.position.z);
    group.add(str);
  }
  group.position.set(x, 0, z);
  return { group, colliders: [], interactables: [], flickers: [], update() {} };
}

// Popcorn stand (toppled)
export function PopcornStand({ x = 0, z = 0, ry = 0 } = {}) {
  const group = new THREE.Group();
  const body = box(0.7, 1.2, 0.7, MATS.boothA);
  body.position.y = 0.3;
  body.rotation.z = 0.8;
  group.add(body);
  const stripe = box(0.72, 0.2, 0.72, MATS.stripeA);
  stripe.position.set(0.1, 0.8, 0);
  stripe.rotation.z = 0.8;
  group.add(stripe);
  group.position.set(x, 0, z);
  group.rotation.y = ry;
  return { group, colliders: [], interactables: [], flickers: [], update() {} };
}

// Broken light bulb on wire
export function BrokenBulb({ x = 0, y = 2.8, z = 0 } = {}) {
  const group = new THREE.Group();
  const wire = cyl(0.008, 0.008, 0.5, 4, MATS.dark);
  wire.position.y = 0.25;
  group.add(wire);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), MATS.dark);
  group.add(bulb);
  group.position.set(x, y, z);
  return { group, colliders: [], interactables: [], flickers: [], update() {} };
}
