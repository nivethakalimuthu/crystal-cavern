window.CrystalCavern = window.CrystalCavern || {};

CrystalCavern.Input = class InputManager {
  constructor() {
    this.keys = new Set();
    this.touch = { left: false, right: false, jump: false, dash: false };
    this.jumpJustPressed = false;
    this.dashJustPressed = false;
    this.pauseJustPressed = false;
    this.restartJustPressed = false;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);

    window.addEventListener('keydown', this._onKeyDown, { passive: false });
    window.addEventListener('keyup', this._onKeyUp);
    this._bindTouch();
  }

  _bindTouch() {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const container = document.getElementById('touch-controls');
    if (isTouch && container) {
      container.classList.remove('hidden');
    }
    if (!container) return;

    const buttons = container.querySelectorAll('[data-control]');
    buttons.forEach((btn) => {
      const control = btn.dataset.control;
      const press = (e) => {
        e.preventDefault();
        if (control === 'jump' && !this.touch.jump) this.jumpJustPressed = true;
        if (control === 'dash' && !this.touch.dash) this.dashJustPressed = true;
        this.touch[control] = true;
      };
      const release = (e) => {
        e.preventDefault();
        this.touch[control] = false;
      };
      btn.addEventListener('touchstart', press, { passive: false });
      btn.addEventListener('touchend', release, { passive: false });
      btn.addEventListener('touchcancel', release, { passive: false });
      btn.addEventListener('mousedown', press);
      btn.addEventListener('mouseup', release);
      btn.addEventListener('mouseleave', release);
    });
  }

  _onKeyDown(e) {
    const code = e.code;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
      e.preventDefault();
    }
    if (!this.keys.has(code)) {
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        this.jumpJustPressed = true;
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX' || code === 'KeyJ') {
        this.dashJustPressed = true;
      }
      if (code === 'KeyP' || code === 'Escape') {
        this.pauseJustPressed = true;
      }
      if (code === 'KeyR') {
        this.restartJustPressed = true;
      }
    }
    this.keys.add(code);
  }

  _onKeyUp(e) {
    this.keys.delete(e.code);
  }

  get left() {
    return this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.touch.left;
  }

  get right() {
    return this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.touch.right;
  }

  get jumpHeld() {
    return this.keys.has('Space') || this.keys.has('ArrowUp') || this.keys.has('KeyW') || this.touch.jump;
  }

  consumeFrameFlags() {
    const flags = {
      jump: this.jumpJustPressed,
      dash: this.dashJustPressed,
      pause: this.pauseJustPressed,
      restart: this.restartJustPressed,
    };
    this.jumpJustPressed = false;
    this.dashJustPressed = false;
    this.pauseJustPressed = false;
    this.restartJustPressed = false;
    return flags;
  }
};
