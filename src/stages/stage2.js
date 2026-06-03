// STAGE 2 — 観覧車 / The Wheel
// Restore power by pulling two levers → gondola descends → climb in to exit
import * as THREE from 'three';
import { FerrisWheel } from '../props/FerrisWheel.js';
import { Fence }       from '../props/Fence.js';
import { Gate }        from '../props/Gate.js';
import { Lever }       from '../props/Lever.js';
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

    // Breaker boxes on opposite sides (visually: small box on a post)
    const mkBreaker = (x, z, ry, id) => {
      const g = new THREE.Group();
      // Post
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.08,1.8,8),
        new THREE.MeshStandardMaterial({ color:0x2a2826, roughness:0.7, metalness:0.5 }));
      post.position.y = 0.9; g.add(post);
      // Box
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.55,0.7,0.3),
        new THREE.MeshStandardMaterial({ color:0x1e2420, roughness:0.8, metalness:0.4 }));
      box.position.set(0,1.85,0); g.add(box);
      g.position.set(x,0,z); g.rotation.y = ry;
      return g;
    };

    const lev1Mesh = mkBreaker(-10, -2, 0.5, 'fuse1');
    const lev2Mesh = mkBreaker(  10,  1,-0.5, 'fuse2');
    scene.add(lev1Mesh);
    scene.add(lev2Mesh);
    collision.add(-10, -2, 0.5, 0.5);
    collision.add( 10,  1, 0.5, 0.5);

    let lev1Active = false;
    let lev2Active = false;

    function checkPower() {
      if (lev1Active && lev2Active) {
        // Ferris wheel speeds up, gondola descends
        ctx.toast('電源が入った……観覧車が動き始める。');
        ctx.audio.sfxSuccess();

        // Add a "gondola boarding" interactable near the wheel base
        const boardPos = new THREE.Vector3(0, 0, -8 + 9 * 1.3);
        const proxy = new THREE.Object3D();
        proxy.position.copy(boardPos);
        scene.add(proxy);

        setTimeout(() => {
          ctx.interact(proxy, 'ゴンドラに乗る', 3.5, () => {
            ctx.audio.sfxPickup();
            ctx.complete();
          });
        }, 1200);
      }
    }

    ctx.interact(lev1Mesh, lev1Active ? '(稼働中)' : 'ブレーカーを入れる', 2.5, () => {
      if (lev1Active) return;
      lev1Active = true;
      ctx.audio.sfxBuzz();
      ctx.toast('西のブレーカーを入れた（1/2）');
      checkPower();
    });

    ctx.interact(lev2Mesh, lev2Active ? '(稼働中)' : 'ブレーカーを入れる', 2.5, () => {
      if (lev2Active) return;
      lev2Active = true;
      ctx.audio.sfxBuzz();
      ctx.toast('東のブレーカーを入れた（2/2）');
      checkPower();
    });

    // Gate (locked until solved)
    const gate = ctx.add(Gate({ x: 0, z: -B + 0.2 }));

    // Ambient
    [
      [-8, 3, -8, 0x304858, 0.8, 10],
      [ 8, 3, -6, 0x403030, 0.6,  8],
      [ 0, 3, -B, 0x506050, 0.5,  8],
    ].forEach(([x,y,z,c,i,d]) => ctx._flickers.push(createFlickerLight(scene,x,y,z,c,i,d)));

    // Lurker — more aggressive
    const lurker = Lurker({
      spots: [[14,-12],[-14,12],[14,12],[-14,-12],[0,-12],[-12,0],[12,4],[-8,-8]],
      aggression: 0.55,
    });
    scene.add(lurker.group);
    ctx._updatables.push(lurker);

    ctx.setObjective('2 つのブレーカーを入れて観覧車に電力を供給し、ゴンドラで脱出せよ。');
    ctx.setCollection(0, 0);

    this._fwRef = fw;
  },

  update(dt, ctx) {
    // No zone-exit check — completed via gondola interaction above
  },
};
