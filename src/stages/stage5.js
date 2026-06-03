// STAGE 5 — 中央塔 / The Heart (Finale)
// Activate 3 terminals in near-darkness while avoiding the lurker. Then escape.
import * as THREE from 'three';
import { Carousel }   from '../props/Carousel.js';
import { FerrisWheel } from '../props/FerrisWheel.js';
import { Fence }      from '../props/Fence.js';
import { Gate }       from '../props/Gate.js';
import { Terminal }   from '../props/Terminal.js';
import { Lurker }     from '../props/Lurker.js';
import { TicketBooth } from '../props/TicketBooth.js';
import { BrokenSign, Balloons } from '../props/Decoration.js';
import { createFlickerLight } from '../atmosphere/lighting.js';
import { mat } from '../props/helpers.js';

export default {
  id: 'stage5',
  title: '中央塔',
  subtitle: 'The heart of the park — still beating.',
  cleared: 'Stage V — Cleared',
  clearText: null,  // leads to ending screen

  bounds: { x: 18, z: 18 },
  gateZ: -18,
  spawn: { x: 0, z: 16, lookY: Math.PI },

  build(ctx) {
    const { scene, collision } = ctx;
    const B = 18;

    Fence({ scene, bounds: { x: B, z: B }, gapSide: 'north' });

    // Central carousel — decrepit, barely spinning
    ctx.add(Carousel({ x: 0, z: 0, horseCount: 6 }));

    // Distant ferris wheel silhouette
    const fw = FerrisWheel({ x: 5, z: -48, scale: 1.5, broken: true });
    scene.add(fw.group);
    ctx._updatables.push(fw);

    // Ticket booth
    ctx.add(TicketBooth({ x: -14, z: 10, ry: 0.5 }));

    // Decorations
    ctx.add(BrokenSign({ x:  8, z: 10 }));
    ctx.add(BrokenSign({ x: -6, z: -8, ry: 1.1 }));
    ctx.add(Balloons({ x: 10, z: -5 }));

    // Tall central tower silhouette
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 2.4, 20, 16),
      mat(0x0d0e10, 1.0)
    );
    tower.position.set(0, 10, -5);
    scene.add(tower);
    collision.add(0, -5, 2.5, 2.5);

    // 3 terminals scattered around
    const termPositions = [
      { x: -12, z:  4, ry: 0.8 },
      { x:   9, z: -6, ry: -1.0 },
      { x:  -4, z:-13, ry: 0.2 },
    ];

    let activated = 0;
    const TOTAL = 3;
    const terminals = [];

    termPositions.forEach((pos, i) => {
      const t = Terminal({ ...pos, id: `t${i}` });
      ctx.add(t);
      terminals.push(t);

      ctx.interact(t.group, () => t.isActive ? '（起動済み）' : '端末を起動する', 2.5, () => {
        if (t.isActive) { ctx.toast('この端末はすでに稼働している。'); return; }
        t.activate(scene);
        activated++;
        ctx.setCollection(activated, TOTAL);
        ctx.audio.sfxBuzz();

        if (activated >= TOTAL) {
          setTimeout(() => {
            ctx.audio.sfxSuccess();
            ctx.toast('すべての端末が起動した——今すぐ脱出しろ！');

            // Open gate
            gate.openGate(() => {
              if (gate._colIds) gate._colIds.forEach(id => collision.remove(id));
              ctx._game.player.gateOpen = true;
              ctx.audio.sfxGateOpen();
            });
          }, 800);
        } else {
          ctx.toast(`端末を起動した（${activated}/${TOTAL}）`);
        }
      });
    });

    // Gate
    const gate = ctx.add(Gate({ x: 0, z: -B + 0.2 }));

    // Attempt to examine gate before all terminals
    ctx.interact(
      gate.group,
      () => activated >= TOTAL ? '外へ出る' : `端末を起動せよ（${activated}/${TOTAL}）`,
      4.5,
      () => {
        if (activated < TOTAL) ctx.toast('まだ端末が全部起動していない。');
      }
    );

    // Extremely dim flickers — almost pitch black
    [
      [  0, 2.5,  0, 0x201810, 0.35, 8],
      [-12, 2.5,  4, 0x181818, 0.2,  5],
      [  9, 2.5, -6, 0x181820, 0.2,  5],
      [ -4, 2.5,-13, 0x1a1818, 0.2,  5],
      [  0, 2.5,-16, 0x204030, 0.3,  8],
    ].forEach(([x,y,z,c,i,d]) => ctx._flickers.push(createFlickerLight(scene,x,y,z,c,i,d)));

    // Lurker — maximum aggression, multiple instances
    [
      { spots: [[16,-14],[-16,14],[14,10],[-14,-8],[0,-14],[-16,0],[14,-4]], aggression: 0.85 },
      { spots: [[-15,12],[15,-12],[0,12],[-10,-12],[12,6]], aggression: 0.75 },
    ].forEach(opts => {
      const l = Lurker(opts);
      scene.add(l.group);
      ctx._updatables.push(l);
    });

    ctx.setObjective('すべての端末（3つ）を起動し、この場所から脱出せよ。光を消すな。');
    ctx.setCollection(0, TOTAL);
  },

  update(dt, ctx) {
    if (ctx._game.player.gateOpen && ctx.player.position.z < -17.6) {
      // Final stage — show ending instead of stage card
      ctx._manager._busy = true;
      ctx._game.audio.fadeOut(4);
      ctx._game.endingScreen.show();
    }
  },
};
