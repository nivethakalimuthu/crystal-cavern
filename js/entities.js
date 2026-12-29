window.CrystalCavern = window.CrystalCavern || {};

(function () {
  const C = CrystalCavern.CONFIG;

  class Player {
    constructor(x, y) {
      this.w = C.PLAYER.WIDTH;
      this.h = C.PLAYER.HEIGHT;
      this.reset(x, y);
    }

    reset(x, y) {
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.dashTimer = 0;
      this.dashCooldown = 0;
      this.invulnTimer = 0;
      this.health = C.PLAYER.MAX_HEALTH;
      this.maxHealth = C.PLAYER.MAX_HEALTH;
      this.scaleX = 1;
      this.scaleY = 1;
      this.runPhase = 0;
      this.trail = [];
    }

    get cx() {
      return this.x + this.w * 0.5;
    }

    get cy() {
      return this.y + this.h * 0.5;
    }
  }

  class Enemy {
    constructor(def) {
      this.type = def.type;
      this.alive = true;
      this.hitFlash = 0;
      this.phase = Math.random() * Math.PI * 2;

      if (this.type === 'slime') {
        this.w = 34;
        this.h = 28;
        this.x = def.x;
        this.y = def.y;
        this.minX = def.minX;
        this.maxX = def.maxX;
        this.speed = def.speed;
        this.dir = 1;
      } else {
        this.w = 36;
        this.h = 24;
        this.originX = def.x;
        this.originY = def.y;
        this.x = def.x;
        this.y = def.y;
        this.rangeX = def.rangeX || 90;
        this.rangeY = def.rangeY || 28;
        this.speed = def.speed || 2;
        this.dir = 1;
      }
    }

    update(dt) {
      if (!this.alive) return;
      this.phase += dt * 5;
      if (this.hitFlash > 0) this.hitFlash -= dt;

      if (this.type === 'slime') {
        this.x += this.dir * this.speed * dt;
        if (this.x <= this.minX) {
          this.x = this.minX;
          this.dir = 1;
        } else if (this.x + this.w >= this.maxX) {
          this.x = this.maxX - this.w;
          this.dir = -1;
        }
      } else {
        const prevX = this.x;
        this.x = this.originX + Math.sin(this.phase * 0.45 * this.speed) * this.rangeX;
        this.y = this.originY + Math.cos(this.phase * 0.9 * this.speed) * this.rangeY;
        this.dir = this.x >= prevX ? 1 : -1;
      }
    }
  }

  class Crystal {
    constructor(x, y, type = 'cyan') {
      this.x = x;
      this.y = y;
      this.w = 22;
      this.h = 28;
      this.type = type;
      this.value = type === 'purple' ? 200 : type === 'blue' ? 150 : 100;
      this.color = type === 'purple' ? '#c084fc' : type === 'blue' ? '#38bdf8' : '#2dd4bf';
      this.core = type === 'purple' ? '#f3e8ff' : type === 'blue' ? '#e0f2fe' : '#a7f3d0';
      this.collected = false;
      this.bobPhase = Math.random() * Math.PI * 2;
    }

    update(dt) {
      this.bobPhase += dt * 3.2;
    }

    get drawY() {
      return this.y + Math.sin(this.bobPhase) * 5;
    }
  }

  class Particle {
    constructor(x, y, vx, vy, size, color, life, gravity = 0) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.size = size;
      this.color = color;
      this.life = life;
      this.maxLife = life;
      this.gravity = gravity;
    }

    update(dt) {
      this.life -= dt;
      this.vy += this.gravity * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    }
  }

  class FloatingText {
    constructor(x, y, text, color) {
      this.x = x;
      this.y = y;
      this.text = text;
      this.color = color;
      this.life = 0.85;
      this.maxLife = 0.85;
    }

    update(dt) {
      this.life -= dt;
      this.y -= 36 * dt;
    }
  }

  CrystalCavern.Player = Player;
  CrystalCavern.Enemy = Enemy;
  CrystalCavern.Crystal = Crystal;
  CrystalCavern.Particle = Particle;
  CrystalCavern.FloatingText = FloatingText;
})();
