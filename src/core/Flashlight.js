import * as THREE from 'three';
import { FLASHLIGHT_COLOR } from '../atmosphere/palette.js';

const BASE_INTENSITY = 2.6;

export class Flashlight {
  constructor(camera, scene) {
    this.on = true;

    this._spot = new THREE.SpotLight(FLASHLIGHT_COLOR, BASE_INTENSITY, 22, Math.PI / 6.5, 0.5, 1.4);
    this._spot.position.set(0, 0, 0.2);

    this._target = new THREE.Object3D();
    this._target.position.set(0, 0, -1);

    camera.add(this._spot);
    camera.add(this._target);
    this._spot.target = this._target;
    scene.add(camera);  // camera must be in scene for child lights to work
  }

  toggle() {
    this.on = !this.on;
    this._spot.intensity = this.on ? BASE_INTENSITY : 0;
  }

  update() {
    if (this.on) {
      this._spot.intensity = BASE_INTENSITY * (0.92 + Math.random() * 0.08);
    }
  }
}
