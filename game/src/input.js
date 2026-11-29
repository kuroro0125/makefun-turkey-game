// input.js — keyboard, mouse and touch state for the game.
// Tracks which keys are held, which were pressed this frame, and where the
// mouse is over the canvas (in canvas coordinates) with a click latch the
// menus can consume. On touch devices an on-screen button pad (built in
// index.html, shown by its stylesheet on small / coarse-pointer screens)
// feeds the exact same held/pressed sets, so gameplay code never needs
// to know which device produced an intent.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.held = new Set();       // key codes currently down
    this.pressed = new Set();    // key codes that went down since last frame
    this.mouseX = 0;
    this.mouseY = 0;
    this.clicked = false;        // left button went down since last frame
    this.touchMode = false;      // true once a touch / pad button is used
    this._bind();
    this._bindTouchPad();
  }

  // Wire the on-screen pad: each button carries data-key="Code" and acts
  // exactly like that physical key — held while the finger is down, and a
  // one-frame press on touchdown (so JUMP and DECOY fire immediately).
  // Pointer events cover touch, pen and mouse uniformly; touchstart is
  // also handled so older mobile browsers still drive the pad.
  _bindTouchPad() {
    const pad = document.getElementById('touch-controls');
    if (!pad) return;
    const show = () => {
      this.touchMode = true;
      document.body.classList.add('has-touch');
    };
    window.addEventListener('touchstart', show, { passive: true, once: true });
    for (const btn of pad.querySelectorAll('[data-key]')) {
      const code = btn.getAttribute('data-key');
      const down = (e) => {
        e.preventDefault();
        show();
        if (!this.held.has(code)) this.pressed.add(code);
        this.held.add(code);
        btn.classList.add('active');
      };
      const up = (e) => {
        if (e) e.preventDefault();
        this.held.delete(code);
        btn.classList.remove('active');
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('pointerleave', up);
      btn.addEventListener('touchstart', down, { passive: false });
      btn.addEventListener('touchend', up, { passive: false });
      btn.addEventListener('touchcancel', up, { passive: false });
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    }
  }

  _bind() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) this.pressed.add(e.code);
      this.held.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    window.addEventListener('blur', () => this.held.clear());

    this.canvas.addEventListener('mousemove', (e) => {
      const r = this.canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - r.left) * (this.canvas.width / r.width);
      this.mouseY = (e.clientY - r.top) * (this.canvas.height / r.height);
    });
    this.canvas.addEventListener('mousedown', (e) => {
      const r = this.canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - r.left) * (this.canvas.width / r.width);
      this.mouseY = (e.clientY - r.top) * (this.canvas.height / r.height);
      this.clicked = true;
    });
    // A tap on the canvas is a click (title / end-screen buttons are
    // canvas-drawn), so touch players can start and restart runs.
    this.canvas.addEventListener('touchstart', (e) => {
      const t = e.changedTouches[0];
      if (!t) return;
      const r = this.canvas.getBoundingClientRect();
      this.mouseX = (t.clientX - r.left) * (this.canvas.width / r.width);
      this.mouseY = (t.clientY - r.top) * (this.canvas.height / r.height);
      this.clicked = true;
    }, { passive: true });
  }

  // Movement intents, each true when any of its keys is held.
  get left() { return this.held.has('ArrowLeft') || this.held.has('KeyA'); }
  get right() { return this.held.has('ArrowRight') || this.held.has('KeyD'); }
  get crouch() { return this.held.has('ArrowDown') || this.held.has('KeyS'); }
  get dash() { return this.held.has('ShiftLeft') || this.held.has('ShiftRight'); }

  wasPressed(...codes) { return codes.some((c) => this.pressed.has(c)); }
  jumpPressed() { return this.wasPressed('ArrowUp', 'KeyW', 'Space'); }
  confirmPressed() { return this.wasPressed('Enter', 'Space'); }

  // Called once at the end of every frame by the game loop.
  endFrame() {
    this.pressed.clear();
    this.clicked = false;
  }

  clickIn(x, y, w, h) {
    return this.clicked && this.mouseX >= x && this.mouseX <= x + w &&
           this.mouseY >= y && this.mouseY <= y + h;
  }

  hovering(x, y, w, h) {
    return this.mouseX >= x && this.mouseX <= x + w &&
           this.mouseY >= y && this.mouseY <= y + h;
  }
}
