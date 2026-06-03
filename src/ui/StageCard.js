export class StageCard {
  constructor(container) {
    this._el = document.createElement('div');
    this._el.id = 'stage-card';
    this._el.innerHTML = `
      <div class="sc-label flicker" id="sc-label"></div>
      <h2 id="sc-title"></h2>
      <div class="sc-sub" id="sc-sub"></div>
      <p id="sc-text"></p>
      <button class="sc-next" id="sc-next">進む</button>
    `;
    container.appendChild(this._el);
    this._onNext = null;
    document.getElementById('sc-next').addEventListener('click', () => {
      this._hide(() => this._onNext?.());
    });
  }

  // Show "Stage N begins" card before stage loads
  show(stageDef, onNext) {
    this._onNext = onNext;
    const stageNum = ['I','II','III','IV','V'][this._stageNumFrom(stageDef.id)] ?? '?';
    document.getElementById('sc-label').textContent = `Stage ${stageNum}`;
    document.getElementById('sc-title').textContent = stageDef.title;
    document.getElementById('sc-sub').textContent = stageDef.subtitle;
    document.getElementById('sc-text').textContent = '';
    document.getElementById('sc-next').textContent = '入る';
    this._show();
  }

  // Show "Stage N cleared" card after clearing
  showClear(stageDef, onNext) {
    this._onNext = onNext;
    const stageNum = ['I','II','III','IV','V'][this._stageNumFrom(stageDef?.id)] ?? '?';
    document.getElementById('sc-label').textContent = stageDef?.cleared ?? `Stage ${stageNum} — Cleared`;
    document.getElementById('sc-title').textContent = stageDef?.title ?? '';
    document.getElementById('sc-sub').textContent = '';
    document.getElementById('sc-text').textContent = stageDef?.clearText ?? '';
    document.getElementById('sc-next').textContent = '次のステージへ';
    this._show();
  }

  _stageNumFrom(id) {
    const m = id?.match(/stage(\d)/);
    return m ? parseInt(m[1]) - 1 : 0;
  }

  _show() {
    this._el.style.display = 'flex';
    requestAnimationFrame(() => this._el.classList.add('visible'));
  }

  _hide(cb) {
    this._el.classList.remove('visible');
    setTimeout(() => {
      this._el.style.display = 'none';
      cb?.();
    }, 1000);
  }
}
