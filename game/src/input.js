// input.js — keyboard and mouse state for the game.
// Tracks which keys are held, which were pressed this frame, and where the
// mouse is over the canvas (in canvas coordinates) with a click latch the
// menus can consume.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.held = new Set();       // key codes currently down
    this.pressed = new Set();    // key codes that went down since last frame
    this.mouseX = 0;
    this.mouseY = 0;
    this.clicked = false;        // left button went down since last frame
    this._bind();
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
