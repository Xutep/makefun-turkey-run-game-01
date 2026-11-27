// Keyboard and mouse input: keys held, keys just pressed this frame,
// and a click/tap that starts or restarts the game.

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    this.clicked = false;
    this.onKey = null;
    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.key.toLowerCase());
      this.held.add(event.key.toLowerCase());
      if (this.onKey) this.onKey(event.key.toLowerCase());
    });
    window.addEventListener('keyup', (event) => {
      this.held.delete(event.key.toLowerCase());
    });
    canvas.addEventListener('pointerdown', () => {
      this.clicked = true;
    });
    window.addEventListener('blur', () => {
      this.held.clear();
    });
  }

  isHeld(...keys) {
    return keys.some((k) => this.held.has(k));
  }

  wasPressed(...keys) {
    return keys.some((k) => this.pressed.has(k));
  }

  /** Clear the just-pressed set at the end of each frame. */
  endFrame() {
    this.pressed.clear();
    this.clicked = false;
  }
}
