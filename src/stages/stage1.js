// STAGE 1 — 廃園 / The Outer Grounds
import * as THREE from 'three';
import { Carousel }    from '../props/Carousel.js';
import { FerrisWheel } from '../props/FerrisWheel.js';
import { TicketBooth } from '../props/TicketBooth.js';
import { Stall }       from '../props/Stall.js';
import { Fence }       from '../props/Fence.js';
import { Gate }        from '../props/Gate.js';
import { Key }         from '../props/Key.js';
import { Lurker }      from '../props/Lurker.js';
import { Balloons, BrokenSign, PopcornStand } from '../props/Decoration.js';
import { createFlickerLight } from '../atmosphere/lighting.js';

export default {
  id: 'stage1',
  title: '廃 園',
  subtitle: 'The lights went out long ago.',
  cleared: 'Stage I — Cleared',
  clearText: '錆びた扉が軋み、闇の向こうに次の遊園地が見えた。',

  bounds: { x: 19, z: 19 },
  gateZ: -19,
  spawn: { x: 0, z: 14, lookY: Math.PI },

  build(ctx) {
    const { scene, collision } = ctx;
    const B = 19;

    // Ground circle (plaza)
    const plaza = new THREE.Mesh(
      new THREE.CircleGeometry(11, 40),
      new THREE.MeshStandardMaterial({ color: 0x242220, roughness: 1.0 })
    );
    plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.01;
    scene.add(plaza);

    // Fence perimeter
    Fence({ scene, bounds: { x: B, z: B }, gapSide: 'north' });

    // Props
    ctx.add(Carousel({ x: 0, z: 0 }));
    ctx.add(TicketBooth({ x: -13, z: 9, ry: 0.3 }));
    ctx.add(Stall({ x: 12, z: 10, ry: -0.5 }));
    ctx.add(Stall({ x: 13, z: -8, ry: Math.PI }));
    ctx.add(Stall({ x: -12, z: -10, ry: 0.4 }));
    ctx.add(BrokenSign({ x: -8, z: 5, ry: 0.8 }));
    ctx.add(Balloons({ x: 6, z: -12 }));
    ctx.add(PopcornStand({ x: -5, z: 13 }));

    // Ferris wheel — distant silhouette only, no collision
    const fw = FerrisWheel({ x: -6, z: -42, scale: 1.0 });
    scene.add(fw.group);
    ctx._updatables.push(fw);

    // Ambient flicker lights
    [
      [12, 2.6,  10, 0x70402f, 0.7, 7],
      [-12, 2.6,-10, 0x40503f, 0.6, 7],
      [0,  2.6, -18, 0x507060, 0.5, 8],
    ].forEach(([x,y,z,c,i,d]) => ctx._flickers.push(createFlickerLight(scene,x,y,z,c,i,d)));

    // Gate
    const gate = ctx.add(Gate({ x: 0, z: -B + 0.2 }));

    // Key collection state
    let collected = 0;
    const TOTAL = 3;
    const keyList = [];

    function pickKey(k) {
      scene.remove(k.group);
      scene.remove(k.glow);
      ctx._game.interaction.unregister(k.group.uuid);
      const idx = ctx._updatables.indexOf(k);
      if (idx !== -1) ctx._updatables.splice(idx, 1);
      collected++;
      ctx.setCollection(collected, TOTAL);
      ctx.audio.sfxPickup();
      ctx.toast(collected >= TOTAL
        ? '鍵をすべて集めた——出口の門を開けろ。'
        : `錆びた鍵を手に入れた！（${collected}/${TOTAL}）`
      );
    }

    // Place 3 keys
    [
      { x: -10, z: 11 },
      { x:   5, z:  0 },
      { x:  12, z: 7.5 },
    ].forEach(pos => {
      const k = ctx.add(Key(pos));
      keyList.push(k);
      ctx.interact(k.group, '鍵を拾う', 2.2, () => pickKey(k));
    });

    // Gate interaction
    ctx.interact(
      gate.group,
      () => collected >= TOTAL ? '門を開ける' : `鍵が足りない…（${collected}/${TOTAL}）`,
      4.5,
      () => {
        if (collected < TOTAL) { ctx.toast('まだ鍵が揃っていない。'); return; }
        if (gate.isOpen) return;
        gate.openGate(() => {
          if (gate._colIds) gate._colIds.forEach(id => collision.remove(id));
          ctx._game.player.gateOpen = true;
          ctx.toast('門が開いた……奥へ進め。');
          ctx.audio.sfxGateOpen();
        });
      }
    );

    // Lurker
    const lurker = Lurker({
      spots: [[16,-15],[-16,15],[16,15],[-16,-15],[0,-15],[-15,0],[15,3]],
      aggression: 0.3,
    });
    scene.add(lurker.group);
    ctx._updatables.push(lurker);

    ctx.setObjective('廃園から出るために、錆びた鍵を 3 つ探し、出口の門を開けるのだ。');
    ctx.setCollection(0, TOTAL);

    // store for update()
    this._ctx = ctx;
    this._getCollected = () => collected;
    this._gate = gate;
  },

  update(dt, ctx) {
    if (ctx._game.player.gateOpen && ctx.player.position.z < -18.6) {
      ctx.complete();
    }
  },
};
