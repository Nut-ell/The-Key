import * as THREE from 'three';
import { MATS, box } from './helpers.js';
import { mat } from './helpers.js';

const screenMat = mat(0x0a2010, 0.9, 0.0);
const activeMat = mat(0x1a5030, 0.9, 0.0);

export function Terminal({ x = 0, z = 0, ry = 0, id = 'terminal0' } = {}) {
  const group = new THREE.Group();

  // Body
  const body = box(0.8, 1.4, 0.5, MATS.terminal);
  body.position.y = 0.7;
  group.add(body);

  // Screen
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.38), screenMat);
  screen.position.set(0, 1.05, 0.252);
  group.add(screen);

  // Stand
  const stand = box(0.6, 0.1, 0.4, MATS.metal);
  stand.position.y = 0.05;
  group.add(stand);

  // Indicator light
  const indicator = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), screenMat);
  indicator.position.set(0.2, 1.38, 0.252);
  group.add(indicator);

  group.position.set(x, 0, z);
  group.rotation.y = ry;

  let active = false;
  const glow = new THREE.PointLight(0x40ff80, 0, 4, 2);
  glow.position.set(x, 1.2, z);

  function activate(scene) {
    if (active) return;
    active = true;
    screen.material = activeMat;
    indicator.material = mat(0x40ff80, 0.5, 0);
    if (scene) {
      glow.intensity = 0.6;
      scene.add(glow);
    }
  }

  return {
    group,
    id,
    glow,
    colliders: [],
    interactables: [],
    flickers: [],
    update() {},
    activate,
    get isActive() { return active; },
  };
}
