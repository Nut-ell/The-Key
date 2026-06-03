import * as THREE from 'three';

export function createBaseLight(scene) {
  const ambient = new THREE.AmbientLight(0x202832, 0.55);
  scene.add(ambient);
  const hemi = new THREE.HemisphereLight(0x2a3038, 0x0a0a0c, 0.35);
  scene.add(hemi);
  return { ambient, hemi };
}

export function createFlickerLight(scene, x, y, z, color, intensity, distance) {
  const light = new THREE.PointLight(color, intensity, distance, 2);
  light.position.set(x, y, z);
  scene.add(light);
  return {
    light,
    base: intensity,
    phase: Math.random() * 10,
    update(t) {
      const n = Math.sin(t * 8 + this.phase) * Math.sin(t * 2.3 + this.phase * 2);
      this.light.intensity = Math.max(
        0,
        this.base * (0.55 + 0.45 * n) + (Math.random() < 0.02 ? -this.base : 0)
      );
    },
  };
}

export function tickFlickers(flickers, t) {
  for (const fl of flickers) fl.update(t);
}
