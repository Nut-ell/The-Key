export class TitleScreen {
  constructor(container, onStart) {
    this._el = document.createElement('div');
    this._el.id = 'title-screen';
    this._el.innerHTML = `
      <div class="small flicker">Decadence Park &nbsp;—&nbsp; A Horror Arcade</div>
      <h1>退 廃 の 遊 園 地</h1>
      <div class="sub">The lights went out long ago.</div>
      <button id="start-btn">入 場 す る</button>
      <div id="title-controls">
        移動 <span>W A S D</span> &nbsp;／&nbsp; 視点 <span>マウス</span> &nbsp;／&nbsp; 懐中電灯 <span>F</span> &nbsp;／&nbsp; 調べる <span>E</span><br>
        クリックでマウス操作・ESCで解除。
      </div>
    `;
    container.appendChild(this._el);

    document.getElementById('start-btn').addEventListener('click', () => {
      this._el.classList.add('hide');
      setTimeout(() => { this._el.style.display = 'none'; }, 800);
      onStart();
    });
  }
}
