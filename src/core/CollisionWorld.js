// AABB collision — register boxes, resolve player position
export class CollisionWorld {
  constructor() {
    this._boxes = new Map(); // id -> {minX,maxX,minZ,maxZ}
    this._nextId = 0;
  }

  add(cx, cz, hw, hd) {
    const id = this._nextId++;
    this._boxes.set(id, { minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd });
    return id;
  }

  remove(id) { this._boxes.delete(id); }

  clear() { this._boxes.clear(); }

  resolve(nx, nz, radius = 0.45) {
    for (const box of this._boxes.values()) {
      if (
        nx > box.minX - radius && nx < box.maxX + radius &&
        nz > box.minZ - radius && nz < box.maxZ + radius
      ) {
        const dl = Math.abs(nx - (box.minX - radius));
        const dr = Math.abs((box.maxX + radius) - nx);
        const dt = Math.abs(nz - (box.minZ - radius));
        const db = Math.abs((box.maxZ + radius) - nz);
        const m = Math.min(dl, dr, dt, db);
        if      (m === dl) nx = box.minX - radius;
        else if (m === dr) nx = box.maxX + radius;
        else if (m === dt) nz = box.minZ - radius;
        else               nz = box.maxZ + radius;
      }
    }
    return [nx, nz];
  }
}
