import * as THREE from 'three';

export class Renderer {
  constructor(container) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.renderer.setSize(innerWidth, innerHeight);

    const canvas = this.renderer.domElement;
    canvas.id = 'game-canvas';
    container.appendChild(canvas);

    window.addEventListener('resize', () => this._onResize());
  }

  _onResize() {
    this.renderer.setSize(innerWidth, innerHeight);
  }

  render(scene, camera) {
    this.renderer.render(scene, camera);
  }

  get domElement() { return this.renderer.domElement; }
}
