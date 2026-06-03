import * as THREE from 'three';
import { Renderer } from './Renderer.js';
import { InputManager } from './InputManager.js';
import { PlayerController } from './PlayerController.js';
import { Flashlight } from './Flashlight.js';
import { CollisionWorld } from './CollisionWorld.js';
import { InteractionSystem } from './InteractionSystem.js';
import { AudioEngine } from './AudioEngine.js';
import { HUD } from './HUD.js';
import { createBaseLight } from '../atmosphere/lighting.js';
import { mountEffects } from '../atmosphere/effects.js';
import { StageManager } from '../stages/StageManager.js';
import { TitleScreen } from '../ui/TitleScreen.js';
import { StageCard } from '../ui/StageCard.js';
import { EndingScreen } from '../ui/EndingScreen.js';
import { STAGE_FOG } from '../atmosphere/palette.js';

export class Game {
  constructor(container) {
    this._container = container;

    // Three.js fundamentals
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 120);
    this.camera.position.set(0, 1.65, 15);

    // Sub-systems
    this.renderer = new Renderer(container);
    this.input = new InputManager(this.renderer.domElement);
    this.collision = new CollisionWorld();
    this.player = new PlayerController(this.camera, this.input, this.collision);
    this.flashlight = new Flashlight(this.camera, this.scene);
    this.audio = new AudioEngine();
    this.hud = new HUD(container);
    this.interaction = new InteractionSystem(this.player, this.hud);

    mountEffects(container);
    createBaseLight(this.scene);

    // UI layers
    this.titleScreen = new TitleScreen(container, () => this._onStart());
    this.stageCard = new StageCard(container);
    this.endingScreen = new EndingScreen(container);

    this.stageManager = new StageManager(this);

    // Resize
    window.addEventListener('resize', () => this._onResize());

    this._running = false;
    this._last = performance.now();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  _onStart() {
    this._running = true;
    this.audio.init();
    this.audio.resume();
    this.input.activate();
    this.hud.show();

    this.input.on('KeyE', () => this.interaction.tryInteract());
    this.input.on('KeyF', () => this.flashlight.toggle());

    this.stageManager.loadStage(0, /*skipCard=*/true);
  }

  _onResize() {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
  }

  applyFog(index) {
    const cfg = STAGE_FOG[Math.min(index, STAGE_FOG.length - 1)];
    this.scene.fog = new THREE.FogExp2(cfg.color, cfg.density);
    this.scene.background = new THREE.Color(cfg.color);
  }

  _loop(now) {
    const dt = Math.min((now - this._last) / 1000, 0.05);
    this._last = now;

    if (this._running) {
      this.player.update(dt);
      this.interaction.update();
      this.flashlight.update();
      this.stageManager.update(dt);
    }

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this._loop);
  }
}
