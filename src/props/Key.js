import * as THREE from 'three';
import { KEY_COLOR, KEY_EMISSIVE } from '../atmosphere/palette.js';

const keyMat = new THREE.MeshStandardMaterial({
  color: KEY_COLOR,
  emissive: KEY_EMISSIVE,
  emissiveIntensity: 1.4,
  roughness: 0.45,
  metalness: 0.7,
});

export function Key({ x = 0, z = 0, baseY = 1.3 } = {}) {
  const group = new THREE.Group();

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 16), keyMat);
  group.add(ring);

  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.06), keyMat);
  shaft.position.y = -0.32;
  group.add(shaft);

  const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.06), keyMat);
  tooth.position.set(0.09, -0.5, 0);
  group.add(tooth);

  group.position.set(x, baseY, z);

  const glow = new THREE.PointLight(0xe0b85a, 1.3, 5.5, 2);
  glow.position.set(x, baseY, z);

  return {
    group,
    glow,
    baseY,
    colliders: [],
    interactables: [],
    flickers: [],
    update(t) {
      group.rotation.y += 0.016;
      group.position.y = baseY + Math.sin(t * 1.4) * 0.08;
    },
  };
}
