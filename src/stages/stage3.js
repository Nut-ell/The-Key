// STAGE 3 — 鏡の館 / Hall of Mirrors
// A mirror maze with one real exit and three fake ones. Find the way out.
import * as THREE from 'three';
import { MirrorWall }  from '../props/MirrorPanel.js';
import { Gate }        from '../props/Gate.js';
import { Lurker }      from '../props/Lurker.js';
import { BrokenSign }  from '../props/Decoration.js';
import { createFlickerLight } from '../atmosphere/lighting.js';
import { mat } from '../props/helpers.js';

const wallMat = mat(0x1c1e20, 0.95);
const ceilMat = mat(0x141516, 1.0);

function addWallBox(scene, collision, x, z, w, d) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 3.2, d), wallMat);
  m.position.set(x, 1.6, z);
  scene.add(m);
  collision.add(x, z, w / 2 + 0.05, d / 2 + 0.05);
}

export default {
  id: 'stage3',
  title: '鏡の館',
  subtitle: 'Which reflection is real?',
  cleared: 'Stage III — Cleared',
  clearText: 'すべての鏡を背にして、ようやく本物の出口が見えた。',

  bounds: { x: 14, z: 20 },
  gateZ: -20,
  spawn: { x: 0, z: 18, lookY: Math.PI },

  build(ctx) {
    const { scene, collision } = ctx;

    // Ceiling to heighten claustrophobia
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(28, 40), ceilMat);
    ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.2;
    scene.add(ceil);

    // Outer walls
    addWallBox(scene, collision,   0,  19, 28, 0.3);   // south (entry) wall
    addWallBox(scene, collision,   0, -19, 28, 0.3);   // north wall
    addWallBox(scene, collision, -14,   0, 0.3, 38);   // west wall
    addWallBox(scene, collision,  14,   0, 0.3, 38);   // east wall

    // --- Maze walls (simple but disorientating layout) ---
    // Row 1
    addWallBox(scene, collision, -8,  14, 0.3, 8);
    addWallBox(scene, collision,  4,  12, 12, 0.3);
    // Row 2
    addWallBox(scene, collision,  8,   6, 0.3, 10);
    addWallBox(scene, collision, -4,   6, 16, 0.3);
    // Row 3
    addWallBox(scene, collision, -6,   0, 0.3, 10);
    addWallBox(scene, collision,  2,  -2, 20, 0.3);
    // Row 4
    addWallBox(scene, collision, 10,  -8, 0.3, 10);
    addWallBox(scene, collision, -2,  -8, 16, 0.3);
    // Row 5
    addWallBox(scene, collision,  4, -14, 0.3, 10);
    addWallBox(scene, collision, -8, -12, 10, 0.3);

    // Mirror panels on inner walls
    const mirrorPositions = [
      { x: -8, z: 10, ry: 0 },
      { x:  4,  z: 3, ry: 0 },
      { x:  8, z: -4, ry: Math.PI/2 },
      { x: -6, z: -6, ry: Math.PI/2 },
      { x:  4, z:-11, ry: 0 },
      { x: -8, z:-10, ry: Math.PI/2 },
    ];
    mirrorPositions.forEach(({ x, z, ry }) => {
      const m = ctx.add(MirrorWall({ x, z, w: 2.5, h: 3.0, ry }));
      // Don't add mirror colliders (they're flush with maze walls)
      if (m._colIds) m._colIds.forEach(id => collision.remove(id));
    });

    // 3 fake doors (visually identical to real gate, but walled off or loop back)
    const fakeDoors = [
      { x: -12, z: -12 },
      { x:  12, z: -16 },
      { x:  -4, z: -18 },
    ];
    fakeDoors.forEach(({ x, z }) => {
      const g = ctx.add(Gate({ x, z }));
      // Block the way through with an invisible wall
      collision.add(x, z - 1.5, 2.0, 1.0);
      ctx.interact(
        g.group,
        '扉を調べる',
        3.5,
        () => ctx.toast('行き止まり——これは偽物の出口だ。')
      );
    });

    // Real exit — north center
    const realGate = ctx.add(Gate({ x: 0, z: -19 }));
    ctx.interact(
      realGate.group,
      '扉を開ける',
      4.0,
      () => {
        if (realGate.isOpen) return;
        realGate.openGate(() => {
          if (realGate._colIds) realGate._colIds.forEach(id => collision.remove(id));
          ctx._game.player.gateOpen = true;
          ctx.toast('ここが本物の出口だ……！');
          ctx.audio.sfxGateOpen();
        });
      }
    );

    // Decorations
    ctx.add(BrokenSign({ x: -3, z: 15 }));
    ctx.add(BrokenSign({ x:  5, z: 8, ry: 1.2 }));

    // Dim flickers only
    [
      [ 0, 2.5,  14, 0x303840, 0.4, 7],
      [-8, 2.5,   4, 0x283430, 0.3, 6],
      [ 8, 2.5,  -8, 0x302830, 0.4, 6],
      [ 0, 2.5, -16, 0x304040, 0.5, 8],
    ].forEach(([x,y,z,c,i,d]) => ctx._flickers.push(createFlickerLight(scene,x,y,z,c,i,d)));

    // Lurker — stalks in narrow corridors
    const lurker = Lurker({
      spots: [
        [-10,  8], [ 6, 10], [-4,  4], [ 10,  0],
        [ -8, -4], [  2, -6], [ 10,-12], [-10,-16],
      ],
      aggression: 0.65,
    });
    scene.add(lurker.group);
    ctx._updatables.push(lurker);

    ctx.setObjective('鏡の迷宮を抜けろ——偽物の出口に惑わされるな。');
    ctx.setCollection(0, 0);
  },

  update(dt, ctx) {
    if (ctx._game.player.gateOpen && ctx.player.position.z < -19.4) {
      ctx.complete();
    }
  },
};
