export class HUD {
  constructor(container) {
    this._el = document.createElement('div');
    this._el.id = 'hud';
    container.appendChild(this._el);
    this._el.innerHTML = `
      <div id="objective"><span class="ja"></span></div>
      <div id="collection"><b id="ccount">0</b> <span id="csep">/ 0</span></div>
      <div id="crosshair"></div>
      <div id="prompt"><span class="key">E</span><span id="prompt-text"></span></div>
      <div id="toast"></div>
      <div id="fnote">[ WASD ] 移動 &nbsp;·&nbsp; [ マウス / ドラッグ ] 視点 &nbsp;·&nbsp; [ F ] 懐中電灯 &nbsp;·&nbsp; [ E ] 調べる</div>
      <div id="code-panel">
        <div class="panel-title">暗証番号を入力せよ</div>
        <div id="code-display">_ _ _ _</div>
        <div id="code-buttons"></div>
        <button id="code-submit">確認</button>
        <div id="code-close">[ ESC ] 閉じる</div>
      </div>
    `;

    this._toastTimer = null;
  }

  setObjective(text) {
    const el = this._el.querySelector('.ja');
    if (el) el.textContent = text;
  }

  setCollection(current, max) {
    const cc = document.getElementById('ccount');
    const cs = document.getElementById('csep');
    if (cc) cc.textContent = current;
    if (cs) cs.textContent = max > 0 ? `/ ${max}` : '';
  }

  showPrompt(text) {
    const p = document.getElementById('prompt');
    const t = document.getElementById('prompt-text');
    if (t) t.textContent = text;
    if (p) p.classList.add('show');
  }

  hidePrompt() {
    const p = document.getElementById('prompt');
    if (p) p.classList.remove('show');
  }

  toast(msg, duration = 2600) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => t.classList.remove('show'), duration);
  }

  // Code panel (stage 4)
  showCodePanel(symbols, onSubmit, onClose) {
    const panel = document.getElementById('code-panel');
    const btns = document.getElementById('code-buttons');
    const display = document.getElementById('code-display');
    const submit = document.getElementById('code-submit');
    const close = document.getElementById('code-close');
    if (!panel) return;

    let entry = [];
    btns.innerHTML = '';
    symbols.forEach((sym, i) => {
      const b = document.createElement('button');
      b.className = 'code-btn';
      b.textContent = sym;
      b.addEventListener('click', () => {
        if (entry.length < 4) {
          entry.push(i);
          display.textContent = entry.map(x => symbols[x]).join(' ');
        }
      });
      btns.appendChild(b);
    });

    // Backspace
    const back = document.createElement('button');
    back.className = 'code-btn';
    back.textContent = '⌫';
    back.addEventListener('click', () => {
      entry.pop();
      display.textContent = entry.length ? entry.map(x => symbols[x]).join(' ') : '_ _ _ _';
    });
    btns.appendChild(back);

    submit.onclick = () => { onSubmit([...entry]); entry = []; display.textContent = '_ _ _ _'; };
    close.onclick = () => { this.hideCodePanel(); onClose?.(); };

    panel.classList.add('show');
  }

  hideCodePanel() {
    const panel = document.getElementById('code-panel');
    if (panel) panel.classList.remove('show');
  }

  hide() { this._el.style.display = 'none'; }
  show() { this._el.style.display = ''; }
}
