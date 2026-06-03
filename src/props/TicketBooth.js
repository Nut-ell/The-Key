import * as THREE from 'three';
import { MATS, box } from './helpers.js';

export function TicketBooth({ x = 0, z = 0, ry = 0 } = {}) {
  const group = new THREE.Group();

  const body = box(2.6, 2.4, 2.0, MATS.boothA);
  body.position.y = 1.2;
  group.add(body);

  // Roof
  const roof = box(3.0, 0.25, 2.4, MATS.roof);
  roof.position.y = 2.5;
  group.add(roof);

  // Window
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), MATS.dark);
  win.position.set(0, 1.4, 1.005);
  group.add(win);

  // Sign board
  const sign = box(2.2, 0.3, 0.08, MATS.rust);
  sign.position.set(0, 2.75, 1.0);
  group.add(sign);

  group.position.set(x, 0, z);
  group.rotation.y = ry;

  return {
    group,
    colliders: [{ cx: x, cz: z, hw: 1.5, hd: 1.2 }],
    interactables: [],
    flickers: [],
    update() {},
  };
}
