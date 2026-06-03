import * as THREE from 'three';
import { stages } from './index.js';
import { createBaseLight, tickFlickers } from '../atmosphere/lighting.js';

// API object given to each stage's build() and update()
class StageContext {
  constructor(game, stageIndex, manager) {
    this.scene    = game.scene;
    this.collision = game.collision;
    this.audio    = game.audio;
    this.hud      = game.hud;
    this.player   = game.player;
    this._game    = game;
    this._manager = manager;
    this._idx     = stageIndex;
    this._flickers  = [];
    this._updatables = [];
  }

  // Add any prop ({ group?, colliders?, flickers?, update?, initLight?, glow? })
  add(prop) {
    if (prop.group)  this.scene.add(prop.group);
    if (prop.glow)   this.scene.add(prop.glow);
    if (prop.initLight) prop.initLight(this.scene);
    if (prop.colliders) {
      prop._colIds = prop.colliders.map(c =>
        this.collision.add(c.cx, c.cz, c.hw, c.hd)
      );
    }
    if (prop.flickers) this._flickers.push(...prop.flickers);
    if (prop.update)  this._updatables.push(prop);
    return prop;
  }

  // Register an interactable: prop already added via add(); pass label+callback
  interact(obj3d, label, range, onInteract) {
    this._game.interaction.register({
      id: obj3d.uuid,
      obj: obj3d,
      label,
      range: range ?? 2.4,
      onInteract,
    });
  }

  setObjective(text)        { this.hud.setObjective(text); }
  setCollection(cur, max)   { this.hud.setCollection(cur, max); }
  toast(msg)                { this.hud.toast(msg); }
  complete()                { this._manager.stageClear(this._idx); }

  _tick(dt, t, camera) {
    for (const p of this._updatables) p.update(dt, camera);
    tickFlickers(this._flickers, t);
  }
}

export class StageManager {
  constructor(game) {
    this._game  = game;
    this._ctx   = null;
    this._def   = null;
    this._idx   = 0;
    this._t     = 0;
    this._busy  = false;
  }

  loadStage(index, skipCard = false) {
    if (this._busy) return;
    this._busy = true;

    const def = stages[index];
    if (!def) {
      this._game.endingScreen.show();
      this._busy = false;
      return;
    }

    if (skipCard) {
      this._build(index, def);
    } else {
      this._game.stageCard.show(def, () => this._build(index, def));
    }
  }

  _build(index, def) {
    this._unload();

    this._idx = index;
    this._game.applyFog(index);
    this._game.audio.setStage(index);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      new THREE.MeshStandardMaterial({ color: 0x1c1d1e, roughness: 1.0 })
    );
    ground.rotation.x = -Math.PI / 2;
    this._game.scene.add(ground);

    createBaseLight(this._game.scene);

    const ctx = new StageContext(this._game, index, this);
    this._ctx = ctx;
    this._def = def;

    // Stage-specific bounds + spawn
    const bx = def.bounds?.x ?? 19;
    const bz = def.bounds?.z ?? 19;
    this._game.player.setBounds(bx, bz);
    this._game.player.gateOpen  = false;
    this._game.player.gateZ     = def.gateZ ?? -bz;

    def.build(ctx);

    const sp = def.spawn ?? { x: 0, z: 14 };
    this._game.player.setPosition(sp.x, sp.z, sp.lookY ?? 0);

    this._t = 0;
    this._busy = false;
    this._game.input.activate();     // re-acquire pointer lock for the new stage
  }

  stageClear(index) {
    if (this._busy) return;
    this._busy = true;
    this._game.input.deactivate();   // release pointer lock so button is clickable
    this._game.stageCard.showClear(this._def, () => {
      this._busy = false;
      this.loadStage(index + 1);
    });
  }

  _unload() {
    // Remove everything except the camera (+ its flashlight children) from the scene
    const camera = this._game.camera;
    const toRemove = [];
    this._game.scene.traverse(obj => {
      if (obj !== this._game.scene && obj !== camera && obj.parent === this._game.scene) {
        toRemove.push(obj);
      }
    });
    for (const obj of toRemove) this._game.scene.remove(obj);

    this._game.scene.fog = null;
    this._game.collision.clear();
    this._game.interaction.clear();
    this._ctx = null;
    this._def = null;
  }

  update(dt) {
    if (!this._def || !this._ctx || this._busy) return;
    this._t += dt;
    this._ctx._tick(dt, this._t, this._game.camera);
    this._def.update?.(dt, this._ctx);
  }
}
