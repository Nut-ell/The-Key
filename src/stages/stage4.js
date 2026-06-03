// STAGE 4 — 木馬の回廊 / The Carousel Crypt
// Read symbols on horses, enter the correct 4-symbol code on the panel to unseal the gate.
import * as THREE from 'three';
import { Carousel }   from '../props/Carousel.js';
import { Fence }      from '../props/Fence.js';
import { Gate }       from '../props/Gate.js';
import { Lurker }     from '../props/Lurker.js';
import { Stall }      from '../props/Stall.js';
import { BrokenSign, BrokenBulb } from '../props/Decoration.js';
import { createFlickerLight } from '../atmosphere/lighting.js';
import { mat } from '../props/helpers.js';

const CODE_SYMBOLS = ['♠', '♥', '♦', '♣', '★', '☽'];
// Correct sequence is fixed: indices 2,0,4,1 → ♦ ♠ ★ ♥
const CORRECT = [2, 0, 4, 1];

export default {
  id: 'stage4',
  title: '木馬の回廊',
  subtitle: 'Listen to the melody.',
  cleared: 'Stage IV — Cleared',
  clearText: '正しい旋律が空気を震わせ、封印が解けた。',

  bounds: { x: 14, z: 14 },
  gateZ: -14,
  spawn: { x: 0, z: 12, lookY: Math.PI },

  build(ctx) {
    const { scene, collision } = ctx;
    const B = 14;

    // Fence
    Fence({ scene, bounds: { x: B, z: B }, gapSide: 'north' });

    // Carousel — horses carry symbols, larger
    const carousel = ctx.add(Carousel({ x: 0, z: 0, horseCount: 6 }));

    // Assign symbols to horses
    const horseSymbols = [2, 0, 4, 1, 5, 3];  // ♦ ♠ ★ ♥ ☽ ♣
    carousel.horses.forEach((horse, i) => {
      horse.userData.symbol = CODE_SYMBOLS[horseSymbols[i % horseSymbols.length]];
      horse.userData.symbolIdx = horseSymbols[i % horseSymbols.length];
    });

    // Symbol display panels near each horse as small glowing boards
    carousel.horses.forEach((horse, i) => {
      const sym = horse.userData.symbol;
      const angle = (i / carousel.horses.length) * Math.PI * 2;
      const r = 5.5;
      const px = Math.cos(angle) * r, pz = Math.sin(angle) * r;

      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(0.6, 0.6),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1c, emissive: 0x402000, emissiveIntensity: 0.4 })
      );
      board.position.set(px, 1.6, pz);
      board.lookAt(0, 1.6, 0); board.rotateY(Math.PI);
      scene.add(board);
    });

    // Stalls with clues written on them (props only, text implied)
    ctx.add(Stall({ x: -11, z:  6, ry: 0.4 }));
    ctx.add(Stall({ x:  11, z:  7, ry: -0.4 }));
    ctx.add(BrokenSign({ x: 5, z: -10 }));

    // Broken bulbs hanging
    for (let i = 0; i < 6; i++) {
      const bx = (i % 3 - 1) * 5;
      const bz = i < 3 ? -7 : 7;
      ctx.add(BrokenBulb({ x: bx, y: 2.8, z: bz }));
    }

    // Code panel — small podium near the gate
    const panelGroup = new THREE.Group();
    const podium = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 1.1, 10),
      new THREE.MeshStandardMaterial({ color: 0x28282a, roughness: 0.8, metalness: 0.5 }));
    podium.position.y = 0.55; panelGroup.add(podium);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0a2010, roughness: 0.9 }));
    screen.position.set(0, 1.12, 0.16); panelGroup.add(screen);
    panelGroup.position.set(0, 0, -10);
    scene.add(panelGroup);
    collision.add(0, -10, 0.45, 0.45);

    // Gate
    const gate = ctx.add(Gate({ x: 0, z: -B + 0.2 }));

    let solved = false;

    // Panel interaction triggers HUD code panel
    ctx.interact(panelGroup, '暗証番号を入力する', 2.8, () => {
      if (solved) { ctx.toast('すでに解錠された。'); return; }
      ctx._game.hud.showCodePanel(
        CODE_SYMBOLS,
        (entry) => {
          const correct = CORRECT.every((v, i) => entry[i] === v);
          if (correct) {
            solved = true;
            ctx._game.hud.hideCodePanel();
            ctx.audio.sfxSuccess();
            ctx.toast('正解——封印が解かれる。');
            gate.openGate(() => {
              if (gate._colIds) gate._colIds.forEach(id => collision.remove(id));
              ctx._game.player.gateOpen = true;
              ctx.audio.sfxGateOpen();
            });
          } else {
            ctx.audio.sfxBuzz();
            ctx.toast('違う……もう一度。');
          }
        },
        () => {}   // close callback
      );
    });

    // Hint stalls
    ctx.interact(
      ctx.add(Stall({ x: 0, z: -6, ry: 0 })).group,
      '掲示を読む', 2.5,
      () => ctx.toast('「菱・斧・星・心……順に従え」')
    );

    // Flickers (very dim, unsettling)
    [
      [ 0, 2.5,  0, 0x4a3828, 1.0, 10],
      [-9, 2.5, -4, 0x282828, 0.3,  6],
      [ 9, 2.5, -4, 0x282830, 0.3,  6],
    ].forEach(([x,y,z,c,i,d]) => ctx._flickers.push(createFlickerLight(scene,x,y,z,c,i,d)));

    // Lurker — reacts to flashlight (aggressive if on)
    const lurker = Lurker({
      spots: [[12,-10],[-12,10],[12,10],[-12,-10],[0,-10],[12,0],[-12,-5]],
      aggression: 0.7,
    });
    scene.add(lurker.group);
    ctx._updatables.push(lurker);

    ctx.setObjective('木馬に刻まれた記号を読み、正しい順番で暗証番号パネルに入力せよ。');
    ctx.setCollection(0, 0);
  },

  update(dt, ctx) {
    if (ctx._game.player.gateOpen && ctx.player.position.z < -13.6) {
      ctx.complete();
    }
  },
};
