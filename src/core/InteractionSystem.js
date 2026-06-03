// Proximity + facing direction check; shows HUD prompt and dispatches E-key
export class InteractionSystem {
  constructor(player, hud) {
    this.player = player;
    this.hud = hud;
    this._items = [];     // { id, obj, label, range, onInteract }
    this._focused = null;
  }

  register(item) {
    // item: { id, obj: THREE.Object3D, label: string | () => string, range?: number, onInteract: fn }
    this._items.push(item);
  }

  unregister(id) {
    this._items = this._items.filter(i => i.id !== id);
    if (this._focused && this._focused.id === id) {
      this._focused = null;
      this.hud.hidePrompt();
    }
  }

  clear() {
    this._items = [];
    this._focused = null;
    this.hud.hidePrompt();
  }

  tryInteract() {
    if (this._focused) this._focused.onInteract();
  }

  update() {
    const px = this.player.position.x;
    const pz = this.player.position.z;
    const fx = this.player.dirX;
    const fz = this.player.dirZ;

    let best = null;
    let bestD = Infinity;

    for (const item of this._items) {
      const ox = item.obj.position.x;
      const oz = item.obj.position.z;
      const d = Math.hypot(px - ox, pz - oz);
      const range = item.range ?? 2.4;
      if (d >= range) continue;

      // Must be roughly facing toward it (or very close)
      const facing = ((ox - px) * fx + (oz - pz) * fz) / (d || 1);
      if (d < 1.2 || facing > 0.3) {
        if (d < bestD) { bestD = d; best = item; }
      }
    }

    this._focused = best;
    if (best) {
      const label = typeof best.label === 'function' ? best.label() : best.label;
      this.hud.showPrompt(label);
    } else {
      this.hud.hidePrompt();
    }
  }
}
