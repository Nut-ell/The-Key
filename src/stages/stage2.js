// STAGE 2 — 観覧車 / The Wheel
// Restore power via 2 breakers → ferris wheel speeds up → gate opens
import * as THREE from 'three';
import { FerrisWheel } from '../props/FerrisWheel.js';
import { Fence }       from '../props/Fence.js';
import { Gate }        from '../props/Gate.js';
import { Lurker }      from '../props/Lurker.js';
import { Stall }       from '../props/Stall.js';
import { BrokenSign }  from '../props/Decoration.js';
import { createFlickerLight } from '../atmosphere/lighting.js';

export default {
  id: 'stage2',
  title: '観覧車',
  subtitle: 'The wheel still turns.',
  cleared: 'Stage II — Cleared',
  clearText: 'ゴンドラが軋みを上げて下りてきた。乗り込んだ瞬間、世界が暗転した。',

  bounds: { x: 16, z: 16 },
  gateZ: -16,
  spawn: { x: 0, z: 13, lookY: Math.PI },

  build(ctx) {
    const { scene, collision } = ctx;
    const B = 16;

    Fence({ scene, bounds: { x: B, z: B }, gapSide: 'north' });

    // Main ferris wheel — close-up, broken
    const fw = ctx.add(FerrisWheel({ x: 0, z: -8, scale: 1.3, broken: true, gondolaCount: 10 }));

    // Stalls for atmosphere
    ctx.add(Stall({ x: -11, z:  5, ry: 0.8 }));
    ctx.add(Stall({ x:  11, z:  6, ry: -0.6 }));
    ctx.add(BrokenSign({ x: -6, z: 2 }));

    // Breaker box factory — small post + box, no separate collision needed
    const mkBreaker = (x, z, ry) => {
      const g = new THREE.Group();
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 1.8, 8),
        new THREE.MeshStandardMaterial({ color: 0x2a2826, roughness: 0.7, metalness: 0.5 })
      );
      post.position.y = 0.9;
      g.add(post);
      const bx = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.7, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x1e2420, roughness: 0.8, metalness: 0.4 })
      );
      bx.position.set(0, 1.85, 0);
      g.add(bx);
      g.position.set(x, 0, z);
      g.rotation.y = ry;
      scene.add(g);
      return g;
    };

    const lev1 = mkBreaker(-10, -2, 0.5);
    const lev2 = mkBreaker( 10,  1, -0.5);

    let lev1On = false;
    let lev2On = false;
    let powered = false;

    // Gate — opens when both breakers are on
    const gate = ctx.add(Gate({ x: 0, z: -B + 0.2 }));

    function activatePower() {
      if (powered) return;
      powered = true;

      ctx.audio.sfxSuccess();
      ctx.toast('電源が入った——観覧車が動き始める！出口の門へ向かえ。');

      // Visually speed up the wheel
      fw.speed = 0.07;

      // Open the gate after a dramatic pause
      setTimeout(() => {
        gate.openGate(() => {
          if (gate._colIds) gate._colIds.forEach(id => collision.remove(id));
          ctx._game.player.gateOpen = true;
          ctx.toast('門が開いた——今すぐ出ろ！');
          ctx.audio.sfxGateOpen();
        });
      }, 1800);
    }

    // Labels are functions so they update after activation
    ctx.interact(
      lev1,
      () => lev1On ? '（稼働中）' : 'ブレーカーを入れる',
      2.5,
      () => {
        if (lev1On) { ctx.toast('このブレーカーはすでに入っている。'); return; }
        lev1On = true;
        ctx.audio.sfxBuzz();
        ctx.toast('西のブレーカーを入れた（1/2）');
        if (lev2On) activatePower();
      }
    );

    ctx.interact(
      lev2,
      () => lev2On ? '（稼働中）' : 'ブレーカーを入れる',
      2.5,
      () => {
        if (lev2On) { ctx.toast('このブレーカーはすでに入っている。'); return; }
        lev2On = true;
        ctx.audio.sfxBuzz();
        ctx.toast('東のブレーカーを入れた（2/2）');
        if (lev1On) activatePower();
      }
    );

    // Gate examine before powered
    ctx.interact(
      gate.group,
      () => powered ? '（門は開いている）' : 'ブレーカーを探せ',
      4.5,
      () => { if (!powered) ctx.toast('何かで電源を復旧しなければ開かない。'); }
    );

    // Ambient flicker lights
    [
      [-8, 3, -8, 0x304858, 0.8, 10],
      [ 8, 3, -6, 0x403030, 0.6,  8],
      [ 0, 3, -B, 0x506050, 0.5,  8],
    ].forEach(([x,y,z,c,i,d]) => ctx._flickers.push(createFlickerLight(scene, x, y, z, c, i, d)));

    // Lurker
    const lurker = Lurker({
      spots: [[14,-12],[-14,12],[14,12],[-14,-12],[0,-12],[-12,0],[12,4],[-8,-8]],
      aggression: 0.55,
    });
    scene.add(lurker.group);
    ctx._updatables.push(lurker);

    ctx.setObjective('2 つのブレーカーを入れて電源を復旧し、観覧車を動かして脱出せよ。');
    ctx.setCollection(0, 0);
  },

  update(dt, ctx) {
    if (ctx._game.player.gateOpen && ctx.player.position.z < -15.6) {
      ctx.complete();
    }
  },
};
