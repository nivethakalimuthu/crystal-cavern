window.CrystalCavern = window.CrystalCavern || {};

CrystalCavern.Game = class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new CrystalCavern.Renderer(this.canvas);
    this.input = new CrystalCavern.Input();
    this.audio = new CrystalCavern.Audio();

    this.state = 'menu'; // menu, playing, paused, levelComplete, victory, gameOver
    this.levelIndex = 0;
    this.level = CrystalCavern.LEVELS[0];
    this.score = 0;
    this.totalScore = 0;

    this.platforms = [];
    this.spikes = [];
    this.crystals = [];
    this.enemies = [];
    this.particles = [];
    this.floatingTexts = [];
    this.portal = { x: 0, y: 0, w: 48, h: 72 };
    this.portalUnlocked = false;
    this.player = new CrystalCavern.Player(64, 390);

    this.cameraX = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.screenShakeEnabled = true;
    this.level2Unlocked = false;
    try {
      this.level2Unlocked = localStorage.getItem('crystal_cavern_l2_unlocked') === '1';
    } catch (_) {}
    this.elapsedTime = 0;
    this.lastFrameTime = 0;
    this.rafId = null;

    this._cacheUI();
    this._bindUI();
    this._setupResize();
    this.loadLevel(0, false);
    this._showOverlay('menu');
    this.startLoop();
  }

  _cacheUI() {
    this.ui = {
      hud: document.getElementById('hud'),
      health: document.getElementById('hud-health'),
      crystalsText: document.getElementById('hud-crystals-text'),
      dashFill: document.getElementById('hud-dash-fill'),
      dashCount: document.getElementById('hud-dash-count'),
      levelText: document.getElementById('hud-level-text'),
      timerText: document.getElementById('hud-timer-text'),
      scoreText: document.getElementById('hud-score-text'),
      btnRestartHud: document.getElementById('btn-restart-hud'),
      btnMute: document.getElementById('btn-mute'),
      btnPause: document.getElementById('btn-pause'),
      overlays: {
        menu: document.getElementById('overlay-menu'),
        pause: document.getElementById('overlay-pause'),
        levelComplete: document.getElementById('overlay-level-clear'),
        gameOver: document.getElementById('overlay-gameover'),
        victory: document.getElementById('overlay-victory'),
      },
      levelClearTitle: document.getElementById('level-clear-title'),
      levelClearStats: document.getElementById('level-clear-stats'),
      gameoverStats: document.getElementById('gameover-stats'),
      victoryStats: document.getElementById('victory-stats'),
    };
  }

  _bindUI() {
    const showMenuPanel = (panelId) => {
      ['menu-main', 'menu-levels', 'menu-instructions', 'menu-settings', 'menu-story'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('hidden', id !== panelId);
      });
    };
    this._showMenuPanel = showMenuPanel;

    document.getElementById('btn-start').addEventListener('click', () => {
      this.audio.unlock();
      showMenuPanel('menu-story');
    });
    document.getElementById('btn-open-story').addEventListener('click', () => showMenuPanel('menu-story'));
    document.getElementById('btn-back-from-story').addEventListener('click', () => showMenuPanel('menu-main'));
    document.getElementById('btn-story-play').addEventListener('click', () => {
      this.audio.unlock();
      this.totalScore = 0;
      this.loadLevel(0, true);
    });
    document.getElementById('btn-open-levels').addEventListener('click', () => showMenuPanel('menu-levels'));
    document.getElementById('btn-open-instructions').addEventListener('click', () => showMenuPanel('menu-instructions'));
    document.getElementById('btn-open-settings').addEventListener('click', () => showMenuPanel('menu-settings'));
    document.getElementById('btn-back-from-levels').addEventListener('click', () => showMenuPanel('menu-main'));
    document.getElementById('btn-back-from-instructions').addEventListener('click', () => showMenuPanel('menu-main'));
    document.getElementById('btn-back-from-settings').addEventListener('click', () => showMenuPanel('menu-main'));

    document.getElementById('btn-select-l1').addEventListener('click', () => {
      this.audio.unlock();
      this.totalScore = 0;
      this.loadLevel(0, true);
    });
    document.getElementById('btn-select-l2').addEventListener('click', () => {
      if (!this.level2Unlocked) return;
      this.audio.unlock();
      this.totalScore = 0;
      this.loadLevel(1, true);
    });
    this._updateLevel2Card();

    const sfxToggle = document.getElementById('setting-sfx');
    if (sfxToggle) {
      sfxToggle.addEventListener('change', () => {
        this.audio.muted = !sfxToggle.checked;
        this.ui.btnMute.textContent = this.audio.muted ? '🔇' : '🔊';
      });
    }
    const shakeToggle = document.getElementById('setting-shake');
    if (shakeToggle) {
      shakeToggle.addEventListener('change', () => {
        this.screenShakeEnabled = shakeToggle.checked;
      });
    }
    const motionToggle = document.getElementById('setting-motion');
    if (motionToggle) {
      motionToggle.addEventListener('change', () => {
        document.body.classList.toggle('reduced-motion', !motionToggle.checked);
      });
    }

    document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-restart-pause').addEventListener('click', () => this.loadLevel(this.levelIndex, true));
    document.getElementById('btn-menu-pause').addEventListener('click', () => this.returnToMenu());
    document.getElementById('btn-next-level').addEventListener('click', () => {
      this.totalScore += this.score;
      this.loadLevel(this.levelIndex + 1, true);
    });
    document.getElementById('btn-replay-level').addEventListener('click', () => this.loadLevel(this.levelIndex, true));
    document.getElementById('btn-retry').addEventListener('click', () => this.loadLevel(this.levelIndex, true));
    document.getElementById('btn-menu-gameover').addEventListener('click', () => this.returnToMenu());
    document.getElementById('btn-play-again').addEventListener('click', () => {
      this.totalScore = 0;
      this.loadLevel(0, true);
    });
    document.getElementById('btn-menu-victory').addEventListener('click', () => this.returnToMenu());
    if (this.ui.btnRestartHud) {
      this.ui.btnRestartHud.addEventListener('click', () => this.loadLevel(this.levelIndex, true));
    }
    this.ui.btnPause.addEventListener('click', () => this.togglePause());
    this.ui.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.ui.btnMute.textContent = muted ? '🔇' : '🔊';
    });
  }

  _setupResize() {
    const resize = () => {
      const C = CrystalCavern.CONFIG;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = C.VIEW_WIDTH * dpr;
      this.canvas.height = C.VIEW_HEIGHT * dpr;
      this.renderer.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
  }

  _showOverlay(name) {
    Object.values(this.ui.overlays).forEach((el) => el.classList.add('hidden'));
    if (name && this.ui.overlays[name]) {
      this.ui.overlays[name].classList.remove('hidden');
    }
    this.ui.hud.classList.toggle('hidden', name === 'menu');
  }

  returnToMenu() {
    this.state = 'menu';
    this.loadLevel(0, false);
    if (this._showMenuPanel) this._showMenuPanel('menu-main');
    this._showOverlay('menu');
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this._showOverlay('pause');
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this._showOverlay(null);
    }
  }

  loadLevel(index, startPlaying = true) {
    this.levelIndex = Math.max(0, Math.min(index, CrystalCavern.LEVELS.length - 1));
    const def = CrystalCavern.LEVELS[this.levelIndex];
    this.level = def;
    this.score = 0;
    this.portalUnlocked = false;
    this.particles = [];
    this.floatingTexts = [];

    this.platforms = def.platforms.map((p) => ({
      ...p,
      baseX: p.x,
      baseY: p.y,
      dx: 0,
      dy: 0,
      moving: p.moving ? { ...p.moving } : null,
      unstable: !!p.unstable,
      crumbleState: 'solid', // solid | shaking | fallen
      crumbleTimer: 0,
      shakeX: 0,
    }));
    this.spikes = def.spikes.map((s) => ({ ...s }));
    this.stalactites = (def.stalactites || []).map((st) => ({
      ...st,
      baseY: st.y,
      vy: 0,
      state: 'hanging', // hanging | shaking | falling | shattered
      timer: 0,
      shakeX: 0,
    }));
    this.crystals = def.crystals.map((c) => new CrystalCavern.Crystal(c.x, c.y, c.type));
    this.enemies = def.enemies.map((e) => new CrystalCavern.Enemy(e));
    this.switches = (def.switches || []).map((sw) => ({ ...sw, active: false }));
    this.portal = { ...def.portal };
    this.player.reset(def.spawn.x, def.spawn.y);
    this.player.maxHealth = def.maxHealth || CrystalCavern.CONFIG.PLAYER.MAX_HEALTH;
    this.player.health = this.player.maxHealth;
    this.levelDashCooldown = def.dashCooldown || CrystalCavern.CONFIG.PLAYER.DASH_COOLDOWN;
    this.dashesLeft = typeof def.maxDashes === 'number' ? def.maxDashes : Infinity;
    this.levelTimer = 0;
    this.cameraX = 0;
    this.shakeTime = 0;

    this._updateHUD();
    if (startPlaying) {
      this.state = 'playing';
      this._showOverlay(null);
    }
  }

  _updateHUD() {
    // Health hearts
    this.ui.health.innerHTML = '';
    for (let i = 0; i < this.player.maxHealth; i++) {
      const heart = document.createElement('span');
      heart.className = 'heart' + (i >= this.player.health ? ' empty' : '');
      this.ui.health.appendChild(heart);
    }

    const collected = this.crystals.filter((c) => c.collected).length;
    this.ui.crystalsText.textContent = `${collected} / ${this.crystals.length}`;
    this.ui.levelText.textContent = `Level ${this.level.id}: ${this.level.name}`;
    if (this.ui.dashCount) {
      this.ui.dashCount.textContent = Number.isFinite(this.dashesLeft) ? `${this.dashesLeft}` : '∞';
    }
    this.ui.scoreText.textContent = `${this.totalScore + this.score}`;
  }

  startLoop() {
    this.lastFrameTime = performance.now();
    const tick = (now) => {
      const rawDt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;
      const dt = Math.min(rawDt, CrystalCavern.CONFIG.FIXED_DT_MAX);
      this.elapsedTime += dt;

      this.update(dt);
      this.renderer.render(this, this.elapsedTime);

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  update(dt) {
    const flags = this.input.consumeFrameFlags();
    if (flags.pause && (this.state === 'playing' || this.state === 'paused')) {
      this.togglePause();
      return;
    }
    if (flags.restart && (this.state === 'playing' || this.state === 'gameOver')) {
      this.loadLevel(this.levelIndex, true);
      return;
    }

    if (this.state !== 'playing') {
      // Gentle background animation on menu
      for (const c of this.crystals) c.update(dt);
      return;
    }

    if (this.shakeTime > 0) this.shakeTime -= dt;
    this.levelTimer = (this.levelTimer || 0) + dt;
    if (this.ui.timerText) {
      const secs = Math.floor(this.levelTimer);
      const m = String(Math.floor(secs / 60)).padStart(2, '0');
      const s = String(secs % 60).padStart(2, '0');
      this.ui.timerText.textContent = `${m}:${s}`;
    }

    // 1. Update moving & unstable crumbling platforms
    for (const p of this.platforms) {
      if (p.moving) {
        const prevX = p.x;
        const prevY = p.y;
        const offset = Math.sin(this.elapsedTime * p.moving.speed + p.moving.phase) * p.moving.range;
        if (p.moving.axis === 'x') p.x = p.baseX + offset;
        else p.y = p.baseY + offset;
        p.dx = p.x - prevX;
        p.dy = p.y - prevY;
      } else {
        p.dx = 0;
        p.dy = 0;
      }

      if (p.unstable) {
        if (p.crumbleState === 'shaking') {
          p.crumbleTimer -= dt;
          p.shakeX = Math.sin(this.elapsedTime * 55) * 3;
          if (Math.random() < 0.35) {
            this.particles.push(
              new CrystalCavern.Particle(
                p.x + Math.random() * p.w,
                p.y + p.h,
                (Math.random() - 0.5) * 30,
                40 + Math.random() * 50,
                2.5,
                '#fb923c',
                0.45,
                280
              )
            );
          }
          if (p.crumbleTimer <= 0) {
            p.crumbleState = 'fallen';
            p.crumbleTimer = 3.2;
            p.shakeX = 0;
            this._spawnBurst(p.x + p.w * 0.5, p.y + p.h * 0.5, '#f97316', 10, 320);
          }
        } else if (p.crumbleState === 'fallen') {
          p.crumbleTimer -= dt;
          if (p.crumbleTimer <= 0) {
            p.crumbleState = 'solid';
            p.shakeX = 0;
          }
        }
      }
    }

    // 2. Update player physics & collision
    this._updatePlayer(dt, flags);

    // Update dash charge bar smoothly
    if (this.ui.dashFill) {
      const maxCd = this.levelDashCooldown || CrystalCavern.CONFIG.PLAYER.DASH_COOLDOWN;
      const pct = Math.max(0, Math.min(100, (1 - this.player.dashCooldown / maxCd) * 100));
      this.ui.dashFill.style.width = `${pct}%`;
    }

    // 3. Update collectibles
    for (const c of this.crystals) {
      if (c.collected) continue;
      c.update(dt);
      if (this._aabb(this.player, { x: c.x - 11, y: c.drawY - 14, w: 22, h: 28 })) {
        c.collected = true;
        this.score += c.value;
        this.audio.playCrystal();
        this._spawnBurst(c.x, c.drawY, c.color, 12);
        this.floatingTexts.push(new CrystalCavern.FloatingText(c.x, c.drawY - 10, `+${c.value}`, c.core));
        this._checkPortalUnlock();
        this._updateHUD();
      }
    }

    // 4. Update enemies & collision
    for (const e of this.enemies) {
      e.update(dt);
      if (!e.alive) continue;
      if (this._aabb(this.player, e)) {
        const isStomp = this.player.vy > 0 && this.player.y + this.player.h - this.player.vy * dt <= e.y + 14;
        if (isStomp) {
          e.alive = false;
          this.player.vy = -CrystalCavern.CONFIG.PLAYER.JUMP_FORCE * 0.72;
          this.score += 150;
          this.audio.playStomp();
          this._spawnBurst(e.x + e.w * 0.5, e.y + e.h * 0.5, '#fb7185', 14);
          this.floatingTexts.push(new CrystalCavern.FloatingText(e.x + e.w * 0.5, e.y, '+150', '#fde68a'));
          this._triggerShake(0.12, 5);
          this._updateHUD();
        } else {
          this._hurtPlayer(e.x + e.w * 0.5);
        }
      }
    }

    // 5. Hazard spikes
    for (const s of this.spikes) {
      if (s.disabled) continue;
      if (this._aabb(this.player, { x: s.x + 4, y: s.y + 4, w: s.w - 8, h: s.h - 4 })) {
        this._hurtPlayer(s.x + s.w * 0.5);
      }
    }

    // 5b. Falling stalactites / collapsing crystal formations
    for (const st of this.stalactites) {
      if (st.state === 'hanging') {
        const distX = Math.abs(this.player.cx - (st.x + st.w * 0.5));
        if (distX < 92 && this.player.y > st.y + st.h) {
          st.state = 'shaking';
          st.timer = 0.48;
          this.audio.playCrack();
        }
      } else if (st.state === 'shaking') {
        st.timer -= dt;
        st.shakeX = Math.sin(this.elapsedTime * 60) * 3;
        if (Math.random() < 0.35) {
          this.particles.push(
            new CrystalCavern.Particle(
              st.x + Math.random() * st.w,
              st.y + st.h,
              (Math.random() - 0.5) * 20,
              40 + Math.random() * 40,
              2.2,
              '#fb923c',
              0.4,
              260
            )
          );
        }
        if (st.timer <= 0) {
          st.state = 'falling';
          st.shakeX = 0;
          st.vy = 80;
        }
      } else if (st.state === 'falling') {
        st.vy += CrystalCavern.CONFIG.GRAVITY * 0.72 * dt;
        st.y += st.vy * dt;

        // Player hit check
        if (this._aabb(this.player, { x: st.x + 3, y: st.y + 4, w: st.w - 6, h: st.h - 4 })) {
          this._hurtPlayer(st.x + st.w * 0.5);
          st.state = 'shattered';
          st.timer = 4.0;
          this._spawnBurst(st.x + st.w * 0.5, st.y + st.h, '#fb7185', 14, 280);
          continue;
        }

        // Shatter on ground or off-screen
        let hitFloor = st.y + st.h > this.level.worldHeight + 40;
        if (!hitFloor) {
          for (const plat of this.platforms) {
            if (plat.crumbleState === 'fallen') continue;
            if (this._aabb(st, plat)) {
              hitFloor = true;
              break;
            }
          }
        }
        if (hitFloor) {
          st.state = 'shattered';
          st.timer = 4.0;
          this._spawnBurst(st.x + st.w * 0.5, st.y + st.h, '#fb923c', 12, 260);
          this._triggerShake(0.08, 3);
        }
      } else if (st.state === 'shattered') {
        st.timer -= dt;
        if (st.timer <= 0) {
          st.state = 'hanging';
          st.y = st.baseY;
          st.vy = 0;
          st.shakeX = 0;
        }
      }
    }
    // 5c. Environmental rune switches (with sequence puzzle check)
    for (const sw of this.switches || []) {
      if (sw.warnCooldown > 0) sw.warnCooldown -= dt;
      if (!sw.active && this._aabb(this.player, { x: sw.x, y: sw.y - 6, w: sw.w, h: sw.h + 8 })) {
        if (sw.requiresId) {
          const req = this.switches.find((other) => other.id === sw.requiresId);
          if (req && !req.active) {
            if (!sw.warnCooldown || sw.warnCooldown <= 0) {
              sw.warnCooldown = 1.2;
              this.audio.playHurt();
              this._spawnBurst(sw.x + sw.w * 0.5, sw.y, '#fb7185', 8);
              this.floatingTexts.push(
                new CrystalCavern.FloatingText(sw.x + sw.w * 0.5, sw.y - 18, 'HIT #1 FIRST!', '#fda4af')
              );
            }
            continue;
          }
        }
        sw.active = true;
        this.audio.playSwitch();
        this._spawnBurst(sw.x + sw.w * 0.5, sw.y, '#22d3ee', 16);
        if (sw.action === 'disableSpikes' && this.spikes[sw.spikeIndex]) {
          this.spikes[sw.spikeIndex].disabled = true;
          this.floatingTexts.push(
            new CrystalCavern.FloatingText(sw.x + sw.w * 0.5, sw.y - 18, 'SPIKES OFF!', '#67e8f9')
          );
        } else {
          this.floatingTexts.push(
            new CrystalCavern.FloatingText(sw.x + sw.w * 0.5, sw.y - 18, 'GATE OPEN!', '#67e8f9')
          );
        }
      }
    }

    // 6. Pitfall check
    if (this.player.y > this.level.worldHeight + 60) {
      this._hurtPlayer(this.player.cx, true);
    }

    // 7. Exit portal check
    if (this.portalUnlocked && this._aabb(this.player, this.portal)) {
      this._handleLevelClear();
    }

    // 8. Particles & floating text
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(dt);
      if (this.particles[i].life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      this.floatingTexts[i].update(dt);
      if (this.floatingTexts[i].life <= 0) this.floatingTexts.splice(i, 1);
    }

    // 9. Smooth camera follow clamped to level bounds
    const targetCamX = this.player.cx - CrystalCavern.CONFIG.VIEW_WIDTH * 0.42;
    const maxCamX = Math.max(0, this.level.worldWidth - CrystalCavern.CONFIG.VIEW_WIDTH);
    const clampedTarget = Math.max(0, Math.min(maxCamX, targetCamX));
    this.cameraX += (clampedTarget - this.cameraX) * Math.min(1, dt * 7);
  }

  _updatePlayer(dt, flags) {
    const p = this.player;
    const cfg = CrystalCavern.CONFIG.PLAYER;

    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.dashCooldown > 0) p.dashCooldown -= dt;
    if (p.coyoteTimer > 0) p.coyoteTimer -= dt;
    if (p.jumpBufferTimer > 0) p.jumpBufferTimer -= dt;
    if (flags.jump) p.jumpBufferTimer = cfg.JUMP_BUFFER;

    // Horizontal input
    const moveDir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    if (moveDir !== 0 && p.dashTimer <= 0) {
      p.facing = moveDir;
      p.vx += moveDir * cfg.ACCEL * dt;
      if (Math.abs(p.vx) > cfg.SPEED) p.vx = moveDir * cfg.SPEED;
      p.runPhase += dt * 10;
    } else if (p.dashTimer <= 0) {
      const decel = p.onGround ? cfg.FRICTION : cfg.AIR_DRAG;
      if (Math.abs(p.vx) <= decel * dt) p.vx = 0;
      else p.vx -= Math.sign(p.vx) * decel * dt;
    }

    // Dash trigger (respects strict resource cap in Level 2)
    if (flags.dash && p.dashCooldown <= 0 && p.dashTimer <= 0) {
      if (this.dashesLeft <= 0) {
        this.audio.playHurt();
        this.floatingTexts.push(new CrystalCavern.FloatingText(p.cx, p.y - 10, 'NO DASHES!', '#fda4af'));
      } else {
        if (Number.isFinite(this.dashesLeft)) {
          this.dashesLeft -= 1;
          this._updateHUD();
        }
        p.dashTimer = cfg.DASH_DURATION;
        p.dashCooldown = this.levelDashCooldown || cfg.DASH_COOLDOWN;
        p.vx = p.facing * cfg.DASH_SPEED;
        p.vy = 0;
        p.scaleX = 1.28;
        p.scaleY = 0.78;
        this.audio.playDash();
        this._spawnBurst(p.cx, p.cy, this.level.theme.crystalGlow, 8);
      }
    }

    // Jump (coyote time + jump buffer)
    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0 && p.dashTimer <= 0) {
      p.vy = -cfg.JUMP_FORCE;
      p.onGround = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      p.scaleX = 0.78;
      p.scaleY = 1.25;
      this.audio.playJump();
      this._spawnBurst(p.cx, p.y + p.h, '#cbd5e1', 5, 220);
    }

    // Variable jump height when button released early
    if (!this.input.jumpHeld && p.vy < -220 && p.dashTimer <= 0) {
      p.vy *= 0.88;
    }

    // Gravity or dash decay
    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.trail.push({ x: p.x, y: p.y, alpha: 1 });
    } else {
      p.vy = Math.min(CrystalCavern.CONFIG.MAX_FALL_SPEED, p.vy + CrystalCavern.CONFIG.GRAVITY * dt);
    }

    // Fade trail
    for (let i = p.trail.length - 1; i >= 0; i--) {
      p.trail[i].alpha -= dt * 5;
      if (p.trail[i].alpha <= 0) p.trail.splice(i, 1);
    }

    // Move & resolve X
    p.x += p.vx * dt;
    p.x = Math.max(0, Math.min(this.level.worldWidth - p.w, p.x));
    for (const plat of this.platforms) {
      if (plat.crumbleState === 'fallen') continue;
      if (this._aabb(p, plat)) {
        if (p.vx > 0) p.x = plat.x - p.w;
        else if (p.vx < 0) p.x = plat.x + plat.w;
        p.vx = 0;
      }
    }
    // Block against closed environmental switch gates
    for (const sw of this.switches || []) {
      if (sw.gateX !== undefined && !sw.active && this._aabb(p, { x: sw.gateX, y: sw.gateY, w: sw.gateW, h: sw.gateH })) {
        if (p.vx > 0) p.x = sw.gateX - p.w;
        else if (p.vx < 0) p.x = sw.gateX + sw.gateW;
        p.vx = 0;
      }
    }

    // Move & resolve Y
    const wasOnGround = p.onGround;
    p.onGround = false;
    p.y += p.vy * dt;
    for (const plat of this.platforms) {
      if (plat.crumbleState === 'fallen') continue;
      if (this._aabb(p, plat)) {
        if (p.vy >= 0) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.onGround = true;
          p.coyoteTimer = cfg.COYOTE_TIME;
          // Ride moving platforms
          p.x += plat.dx;
          p.y += plat.dy;
          // Trigger unstable crumbling formation warning (plus chain-linked platforms!)
          if (plat.unstable && plat.crumbleState === 'solid') {
            plat.crumbleState = 'shaking';
            plat.crumbleTimer = plat.warnDuration || 0.78;
            this.audio.playCrack();
            if (plat.chainGroup) {
              for (const other of this.platforms) {
                if (other !== plat && other.chainGroup === plat.chainGroup && other.crumbleState === 'solid') {
                  other.crumbleState = 'shaking';
                  other.crumbleTimer = (other.warnDuration || 0.78) + 0.32;
                }
              }
            }
          }
          if (!wasOnGround) {
            p.scaleX = 1.22;
            p.scaleY = 0.82;
            this._spawnBurst(p.cx, p.y + p.h, '#94a3b8', 4, 180);
          }
        } else if (p.vy < 0) {
          p.y = plat.y + plat.h;
          p.vy = 0;
        }
      }
    }

    // Relax squash-and-stretch back to 1
    p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 14);
    p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 14);
  }

  _hurtPlayer(sourceX, fellOut = false) {
    const p = this.player;
    if (p.invulnTimer > 0 && !fellOut) return;

    p.health -= 1;
    p.invulnTimer = CrystalCavern.CONFIG.PLAYER.INVULN_TIME;
    this.audio.playHurt();
    this._triggerShake(0.22, 8);
    this._spawnBurst(p.cx, p.cy, '#fb7185', 14, 300);
    this._updateHUD();

    if (p.health <= 0) {
      this.state = 'gameOver';
      this.ui.gameoverStats.textContent = `Score: ${this.totalScore + this.score} • Level ${this.level.id}`;
      this._showOverlay('gameOver');
      return;
    }

    if (fellOut) {
      p.x = this.level.spawn.x;
      p.y = this.level.spawn.y;
      p.vx = 0;
      p.vy = 0;
    } else {
      const knockDir = p.cx >= sourceX ? 1 : -1;
      p.vx = knockDir * 240;
      p.vy = -360;
    }
  }

  _checkPortalUnlock() {
    if (!this.portalUnlocked && this.crystals.every((c) => c.collected)) {
      this.portalUnlocked = true;
      this.audio.playPortalUnlock();
      this._spawnBurst(
        this.portal.x + this.portal.w * 0.5,
        this.portal.y + this.portal.h * 0.5,
        this.level.theme.portalColor,
        28
      );
      this.floatingTexts.push(
        new CrystalCavern.FloatingText(
          this.portal.x + this.portal.w * 0.5,
          this.portal.y - 12,
          'PORTAL OPEN!',
          this.level.theme.crystalCore
        )
      );
    }
  }

  _updateLevel2Card() {
    const btn = document.getElementById('btn-select-l2');
    const tag = document.getElementById('l2-card-tag');
    const meta = document.getElementById('l2-card-meta');
    if (!btn || !tag || !meta) return;
    if (this.level2Unlocked) {
      btn.disabled = false;
      btn.style.opacity = '1';
      btn.style.cursor = 'pointer';
      tag.textContent = '02 • CHALLENGE';
      meta.textContent = '10 Crystals • 2 Hearts • Strict Limits';
    } else {
      btn.disabled = true;
      btn.style.opacity = '0.55';
      btn.style.cursor = 'not-allowed';
      tag.textContent = '02 • LOCKED';
      meta.textContent = 'Clear Level 1 to Unlock';
    }
  }

  _handleLevelClear() {
    this.audio.playLevelClear();
    const isFinalLevel = this.levelIndex >= CrystalCavern.LEVELS.length - 1;
    if (isFinalLevel) {
      this.totalScore += this.score;
      this.state = 'victory';
      this.ui.victoryStats.textContent = `Final Score: ${this.totalScore}`;
      this._showOverlay('victory');
    } else {
      this.level2Unlocked = true;
      try {
        localStorage.setItem('crystal_cavern_l2_unlocked', '1');
      } catch (_) {}
      this._updateLevel2Card();
      const collected = this.crystals.filter((c) => c.collected).length;
      this.state = 'levelComplete';
      this.ui.levelClearTitle.textContent = `${this.level.name} Cleared!`;
      this.ui.levelClearStats.textContent = `Status: Complete • Crystals: ${collected}/${this.crystals.length} • Score: ${this.score}`;
      this._showOverlay('levelComplete');
    }
  }

  _triggerShake(duration, intensity) {
    if (!this.screenShakeEnabled) return;
    this.shakeTime = Math.max(this.shakeTime, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  _spawnBurst(x, y, color, count, gravity = 120) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 60 + Math.random() * 140;
      this.particles.push(
        new CrystalCavern.Particle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          2 + Math.random() * 3,
          color,
          0.35 + Math.random() * 0.35,
          gravity
        )
      );
    }
  }

  _aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
};
