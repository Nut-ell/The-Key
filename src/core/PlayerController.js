import * as THREE from 'three';

export class PlayerController {
  constructor(camera, input, collision) {
    this.camera = camera;
    this.input = input;
    this.collision = collision;

    this.euler = new THREE.Euler(0, 0, 0, 'YXZ');
    this.bob = 0;
    this.eyeHeight = 1.65;

    // Bounds — set by stage
    this.bounds = { x: 19, z: 19 };
    this.gateOpen = false;   // set true by stage when gate unlocks
    this.gateZ = -19;        // Z position of gate opening
  }

  setBounds(x, z) { this.bounds = { x, z }; }

  setPosition(x, z, lookY = 0) {
    this.camera.position.set(x, this.eyeHeight, z);
    this.euler.set(0, lookY, 0);
    this.camera.quaternion.setFromEuler(this.euler);
  }

  update(dt) {
    // Mouse look
    const { dx, dy } = this.input.consumeMouse();
    this.euler.y -= dx * 0.0025;
    this.euler.x -= dy * 0.0025;
    this.euler.x = Math.max(-Math.PI / 2 + 0.05, Math.min(Math.PI / 2 - 0.05, this.euler.x));
    this.camera.quaternion.setFromEuler(this.euler);

    // Movement
    const speed = (this.input.keys['ShiftLeft'] ? 5.4 : 3.1) * dt;
    const fwdX = -Math.sin(this.euler.y);
    const fwdZ = -Math.cos(this.euler.y);
    const rightX = -fwdZ;
    const rightZ = fwdX;

    let mx = 0, mz = 0;
    if (this.input.keys['KeyW']) { mx += fwdX; mz += fwdZ; }
    if (this.input.keys['KeyS']) { mx -= fwdX; mz -= fwdZ; }
    if (this.input.keys['KeyD']) { mx += rightX; mz += rightZ; }
    if (this.input.keys['KeyA']) { mx -= rightX; mz -= rightZ; }

    const len = Math.hypot(mx, mz);
    if (len > 0) {
      mx = (mx / len) * speed;
      mz = (mz / len) * speed;
      let nx = this.camera.position.x + mx;
      let nz = this.camera.position.z + mz;

      // Boundary clamp
      const atGate = this.gateOpen && Math.abs(nx) < 1.3;
      nx = Math.max(-this.bounds.x + 0.6, Math.min(this.bounds.x - 0.6, nx));
      nz = Math.min(this.bounds.z - 0.6, nz);
      nz = atGate
        ? Math.max(this.gateZ - 5, nz)
        : Math.max(-this.bounds.z + 0.6, nz);

      [nx, nz] = this.collision.resolve(nx, nz);
      this.camera.position.x = nx;
      this.camera.position.z = nz;
      this.bob += speed * 1.6;
    }

    this.camera.position.y = this.eyeHeight + Math.sin(this.bob) * 0.04;
  }

  get position() { return this.camera.position; }
  get dirX() { return -Math.sin(this.euler.y); }
  get dirZ() { return -Math.cos(this.euler.y); }
}
