export class InputManager {
  constructor(canvas) {
    this.keys = {};
    this.mouseDX = 0;
    this.mouseDY = 0;
    this._locked = false;
    this._dragging = false;
    this._listeners = {};   // eventName -> [fn]

    canvas.addEventListener('mousedown', (e) => {
      if (!this._active) return;
      e.preventDefault();
      this._dragging = true;
      if (!this._locked) {
        try { canvas.requestPointerLock(); } catch (_) {}
      }
    });
    window.addEventListener('mouseup', () => { this._dragging = false; });

    document.addEventListener('pointerlockchange', () => {
      this._locked = document.pointerLockElement === canvas;
    });
    document.addEventListener('pointerlockerror', () => { this._locked = false; });

    document.addEventListener('mousemove', (e) => {
      if (!this._active) return;
      if (!this._locked && !this._dragging) return;
      this.mouseDX += e.movementX;
      this.mouseDY += e.movementY;
    });

    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      this._emit(e.code);
    });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    this._active = false;
    this._canvas = canvas;
  }

  activate() {
    this._active = true;
    try { this._canvas.requestPointerLock(); } catch (_) {}
  }

  deactivate() {
    this._active = false;
    document.exitPointerLock();
  }

  consumeMouse() {
    const dx = this.mouseDX;
    const dy = this.mouseDY;
    this.mouseDX = 0;
    this.mouseDY = 0;
    return { dx, dy };
  }

  on(code, fn) {
    if (!this._listeners[code]) this._listeners[code] = [];
    this._listeners[code].push(fn);
  }

  off(code, fn) {
    if (!this._listeners[code]) return;
    this._listeners[code] = this._listeners[code].filter(f => f !== fn);
  }

  clearListeners() { this._listeners = {}; }

  _emit(code) {
    if (!this._active) return;
    const fns = this._listeners[code];
    if (fns) fns.forEach(f => f());
  }
}
