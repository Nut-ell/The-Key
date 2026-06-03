import * as THREE from 'three';
import { MATS, box } from './helpers.js';
import { mat } from './helpers.js';

const mirrorFaceMat = new THREE.MeshStandardMaterial({
  color: 0x304040,
  roughness: 0.05,
  metalness: 0.95,
  envMapIntensity: 1.0,
});

export function MirrorWall({ x = 0, z = 0, w = 3.0, h = 3.0, ry = 0 } = {}) {
  const group = new THREE.Group();

  // Frame
  const frame = box(w + 0.18, h + 0.18, 0.14, MATS.metal);
  group.add(frame);

  // Mirror face
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mirrorFaceMat);
  face.position.z = 0.075;
  group.add(face);

  group.position.set(x, h / 2, z);
  group.rotation.y = ry;

  return {
    group,
    colliders: [{ cx: x, cz: z, hw: Math.abs(Math.cos(ry)) * w / 2 + 0.1, hd: Math.abs(Math.sin(ry)) * w / 2 + 0.1 }],
    interactables: [],
    flickers: [],
    update() {},
  };
}

// Narrow mirrored corridor segment
export function MirrorCorridor({ x = 0, z = 0, length = 4, width = 2.5, ry = 0 } = {}) {
  const group = new THREE.Group();
  const h = 3.0;

  // Left and right mirror walls
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(length, h), mirrorFaceMat);
    wall.position.set(side * width / 2, h / 2, 0);
    wall.rotation.y = -side * Math.PI / 2;
    group.add(wall);

    const frame = box(0.1, h, length, MATS.metal);
    frame.position.set(side * (width / 2 + 0.05), h / 2, 0);
    group.add(frame);
  }

  // Ceiling and floor trim
  const ceil = box(width, 0.1, length, MATS.dark);
  ceil.position.y = h;
  group.add(ceil);

  group.position.set(x, 0, z);
  group.rotation.y = ry;

  return {
    group,
    // Solid side walls for collision
    colliders: [
      { cx: x - Math.cos(ry) * width / 2, cz: z - Math.sin(ry) * width / 2, hw: 0.15, hd: length / 2 + 0.2 },
      { cx: x + Math.cos(ry) * width / 2, cz: z + Math.sin(ry) * width / 2, hw: 0.15, hd: length / 2 + 0.2 },
    ],
    interactables: [],
    flickers: [],
    update() {},
  };
}
