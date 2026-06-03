export class EndingScreen {
  constructor(container) {
    this._el = document.createElement('div');
    this._el.id = 'ending-screen';
    this._el.innerHTML = `
      <div class="end-label flicker">Decadence Park &nbsp;—&nbsp; Fin</div>
      <h2>脱 出</h2>
      <div class="end-poem">
        光の消えた遊園地を抜けて、<br>
        あなたはようやく外の空気を吸った。<br>
        <br>
        しかし振り返ると、<br>
        遊園地はもうそこにはなかった。
      </div>
      <div class="end-note flicker">— THE END —</div>
    `;
    container.appendChild(this._el);
  }

  show() {
    this._el.style.display = 'flex';
    requestAnimationFrame(() => this._el.classList.add('visible'));
  }
}
