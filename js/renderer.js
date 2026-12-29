window.CrystalCavern = window.CrystalCavern || {};

CrystalCavern.Renderer = class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.motes = Array.from({ length: 46 }, () => ({
      x: Math.random() * 1600,
      y: Math.random() * 540,
      r: 1 + Math.random() * 2.2,
      speed: 8 + Math.random() * 18,
      drift: Math.random() * Math.PI * 2,
    }));
  }

  render(game, time) {
    const ctx = this.ctx;
    const W = CrystalCavern.CONFIG.VIEW_WIDTH;
    const H = CrystalCavern.CONFIG.VIEW_HEIGHT;
    const level = game.level;
    const theme = level.theme;

    ctx.save();

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, theme.bgTop);
    bg.addColorStop(0.6, theme.bgBottom);
    bg.addColorStop(1, '#04060f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle magical light shafts from cavern fissures
    this._drawLightShafts(ctx, game.cameraX * 0.18, theme.crystalGlow, W, H, time);

    // Parallax cavern arches, pillars & stalactites
    this._drawParallaxLayer(ctx, game.cameraX * 0.22, theme.archFar, W, H, 120, 0.72, theme.crystalGlow, time);
    this._drawParallaxLayer(ctx, game.cameraX * 0.45, theme.archNear, W, H, 88, 1.0, theme.crystalGlow, time);

    // Ambient floating dust motes
    this._drawMotes(ctx, time, game.cameraX * 0.35, theme.moteColor, W, H);

    // Apply camera & screen shake
    const shakeX = game.shakeTime > 0 ? (Math.random() - 0.5) * game.shakeIntensity : 0;
    const shakeY = game.shakeTime > 0 ? (Math.random() - 0.5) * game.shakeIntensity : 0;
    ctx.translate(Math.round(-game.cameraX + shakeX), Math.round(shakeY));

    // Draw chain links connecting linked unstable platforms
    const chains = {};
    for (const p of game.platforms) {
      if (p.chainGroup) {
        (chains[p.chainGroup] = chains[p.chainGroup] || []).push(p);
      }
    }
    for (const group of Object.values(chains)) {
      if (group.length < 2) continue;
      ctx.save();
      ctx.strokeStyle = group.some((p) => p.crumbleState === 'shaking') ? '#fb923c' : 'rgba(251, 146, 60, 0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      for (let i = 0; i < group.length - 1; i++) {
        const a = group[i];
        const b = group[i + 1];
        ctx.moveTo(a.x + a.w * 0.5, a.y + a.h * 0.5);
        ctx.lineTo(b.x + b.w * 0.5, b.y + b.h * 0.5);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Draw platforms
    for (const p of game.platforms) {
      this._drawPlatform(ctx, p, theme);
    }

    // Draw spikes
    for (const s of game.spikes) {
      this._drawSpikes(ctx, s);
    }

    // Draw falling stalactites
    for (const st of game.stalactites || []) {
      this._drawStalactite(ctx, st, theme);
    }

    // Draw environmental rune switches & energy gates
    for (const sw of game.switches || []) {
      this._drawSwitch(ctx, sw, time);
    }

    // Draw portal
    this._drawPortal(ctx, game.portal, game.portalUnlocked, theme, time);

    // Draw crystals
    for (const c of game.crystals) {
      if (!c.collected) this._drawCrystal(ctx, c, theme, time);
    }

    // Draw enemies
    for (const e of game.enemies) {
      if (e.alive) this._drawEnemy(ctx, e, theme, time);
    }

    // Draw player
    this._drawPlayer(ctx, game.player, theme, time);

    // Draw particles
    for (const pt of game.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Draw floating texts
    ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const ft of game.floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = '#040812';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Soft cavern shadow vignette for atmospheric depth
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, H * 0.36, W * 0.5, H * 0.5, W * 0.72);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(2, 4, 12, 0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  _drawLightShafts(ctx, offset, glowColor, W, H, time) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const baseX = ((i * 310 - offset) % (W + 320) + (W + 320)) % (W + 320) - 120;
      const sway = Math.sin(time * 0.5 + i * 1.7) * 14;
      const grad = ctx.createLinearGradient(baseX, 0, baseX + 110, H * 0.9);
      grad.addColorStop(0, glowColor + '1c');
      grad.addColorStop(0.55, glowColor + '0b');
      grad.addColorStop(1, glowColor + '00');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(baseX + sway, 0);
      ctx.lineTo(baseX + 75 + sway, 0);
      ctx.lineTo(baseX + 210 + sway, H);
      ctx.lineTo(baseX + 45 + sway, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawParallaxLayer(ctx, offset, color, W, H, pillarStep, scale, glowColor, time) {
    ctx.fillStyle = color;
    const startX = -((offset % (pillarStep * 2)) + pillarStep);
    for (let x = startX; x < W + pillarStep * 2; x += pillarStep * 2) {
      // Rocky pillar
      const pw = 40 * scale;
      ctx.fillRect(x, 0, pw, H);

      // Hanging stalactite
      const stalH = 62 * scale + Math.sin(x * 0.05) * 18;
      ctx.beginPath();
      ctx.moveTo(x + pw + 16, 0);
      ctx.lineTo(x + pw + 58, 0);
      ctx.lineTo(x + pw + 37, stalH);
      ctx.closePath();
      ctx.fill();

      // Distant cavern arch
      ctx.beginPath();
      ctx.moveTo(x + pw, 0);
      ctx.quadraticCurveTo(x + pillarStep, 118 * scale, x + pillarStep * 2, 0);
      ctx.closePath();
      ctx.fill();

      // Glowing distant crystal formation at pillar base
      if (scale > 0.85) {
        const pulse = 0.28 + Math.sin(time * 2 + x * 0.02) * 0.1;
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = glowColor;
        ctx.beginPath();
        ctx.moveTo(x + pw - 6, H);
        ctx.lineTo(x + pw + 12, H - 54);
        ctx.lineTo(x + pw + 26, H);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + pw + 10, H);
        ctx.lineTo(x + pw + 24, H - 34);
        ctx.lineTo(x + pw + 36, H);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = color;
      }
    }
  }

  _drawMotes(ctx, time, camOffset, color, W, H) {
    ctx.fillStyle = color;
    for (const m of this.motes) {
      const mx = ((m.x - camOffset + Math.sin(time * 0.7 + m.drift) * 20) % W + W) % W;
      const my = ((m.y - time * m.speed * 0.45) % H + H) % H;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawPlatform(ctx, p, theme) {
    if (p.crumbleState === 'fallen') {
      // Ghost outline showing where the formation will regenerate
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.35)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 6);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const ox = p.shakeX || 0;
    ctx.save();
    ctx.translate(ox, 0);

    // Contact shadow underneath ledge
    ctx.fillStyle = 'rgba(2, 5, 14, 0.38)';
    ctx.beginPath();
    ctx.roundRect(p.x + 3, p.y + 6, p.w - 2, p.h, 6);
    ctx.fill();

    // Base rocky body
    ctx.fillStyle = p.crumbleState === 'shaking' ? '#431407' : theme.platformFill;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 6);
    ctx.fill();

    // Glowing fracture lines on unstable formations
    if (p.unstable) {
      ctx.strokeStyle = p.crumbleState === 'shaking' ? '#fb923c' : 'rgba(251, 146, 60, 0.65)';
      ctx.lineWidth = p.crumbleState === 'shaking' ? 2 : 1.4;
      ctx.beginPath();
      ctx.moveTo(p.x + p.w * 0.25, p.y + 2);
      ctx.lineTo(p.x + p.w * 0.32, p.y + p.h * 0.6);
      ctx.lineTo(p.x + p.w * 0.28, p.y + p.h - 2);
      ctx.moveTo(p.x + p.w * 0.68, p.y + 2);
      ctx.lineTo(p.x + p.w * 0.62, p.y + p.h * 0.55);
      ctx.lineTo(p.x + p.w * 0.72, p.y + p.h - 2);
      ctx.stroke();
    }

    // Subtle stone strata / cracks
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.fillRect(p.x + 4, p.y + 9, p.w - 8, p.h - 12);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let sx = p.x + 18; sx < p.x + p.w - 18; sx += 44) {
      ctx.fillRect(sx, p.y + 11, 22, 3);
    }

    // Small underside rocky stalactite teeth for floating ledges
    if (p.h <= 32) {
      ctx.fillStyle = theme.platformFill;
      for (let tx = p.x + 16; tx < p.x + p.w - 18; tx += 38) {
        ctx.beginPath();
        ctx.moveTo(tx, p.y + p.h - 1);
        ctx.lineTo(tx + 12, p.y + p.h - 1);
        ctx.lineTo(tx + 6, p.y + p.h + 8);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Decorative glowing micro-crystal cluster on wide static platforms
    if (!p.moving && p.w >= 140) {
      const cx = p.x + 20;
      ctx.fillStyle = theme.crystalGlow;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.moveTo(cx - 5, p.y);
      ctx.lineTo(cx, p.y - 11);
      ctx.lineTo(cx + 5, p.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = theme.crystalCore;
      ctx.beginPath();
      ctx.moveTo(cx + 3, p.y);
      ctx.lineTo(cx + 7, p.y - 7);
      ctx.lineTo(cx + 10, p.y);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Top mossy / crystal rim
    ctx.fillStyle = theme.platformEdge;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, 8, [6, 6, 2, 2]);
    ctx.fill();

    // Highlight edge
    ctx.fillStyle = theme.platformHighlight;
    ctx.globalAlpha = p.moving ? 0.9 : 0.48;
    ctx.fillRect(p.x + 6, p.y + 1, p.w - 12, 2);
    ctx.globalAlpha = 1;

    // Moving platform indicator gems
    if (p.moving) {
      ctx.fillStyle = theme.crystalCore;
      ctx.beginPath();
      ctx.arc(p.x + p.w * 0.5, p.y + p.h * 0.55, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawStalactite(ctx, st, theme) {
    if (st.state === 'shattered') return;
    ctx.save();
    ctx.translate(st.shakeX || 0, 0);

    const cx = st.x + st.w * 0.5;
    const isWarn = st.state === 'shaking' || st.state === 'falling';
    ctx.fillStyle = isWarn ? '#fb923c' : '#64748b';
    ctx.beginPath();
    ctx.moveTo(st.x, st.y);
    ctx.lineTo(st.x + st.w, st.y);
    ctx.lineTo(cx, st.y + st.h);
    ctx.closePath();
    ctx.fill();

    // Glowing fracture tip
    ctx.fillStyle = isWarn ? '#fef08a' : theme.crystalGlow;
    ctx.beginPath();
    ctx.moveTo(cx - 4, st.y + st.h * 0.6);
    ctx.lineTo(cx + 4, st.y + st.h * 0.6);
    ctx.lineTo(cx, st.y + st.h);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  _drawSpikes(ctx, s) {
    if (s.hiddenInPit || s.disabled) return;
    const count = Math.max(2, Math.floor(s.w / 14));
    const sw = s.w / count;
    for (let i = 0; i < count; i++) {
      const sx = s.x + i * sw;
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.moveTo(sx, s.y + s.h);
      ctx.lineTo(sx + sw * 0.5, s.y);
      ctx.lineTo(sx + sw, s.y + s.h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffe4e6';
      ctx.beginPath();
      ctx.moveTo(sx + sw * 0.5, s.y + 1);
      ctx.lineTo(sx + sw * 0.65, s.y + s.h * 0.55);
      ctx.lineTo(sx + sw * 0.5, s.y + s.h * 0.55);
      ctx.closePath();
      ctx.fill();
    }
  }

  _drawCrystal(ctx, c, theme, time) {
    const cx = c.x;
    const cy = c.drawY;
    const pulse = 1 + Math.sin(time * 4 + c.bobPhase) * 0.12;
    const glowColor = c.color || theme.crystalGlow;
    const coreColor = c.core || theme.crystalCore;

    // Outer glow
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26 * pulse);
    grad.addColorStop(0, glowColor + '88');
    grad.addColorStop(1, glowColor + '00');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 26 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Distinct crystal silhouette per type
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = glowColor;

    if (c.type === 'blue') {
      // Hexagonal Sapphire Gem
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(11, -5);
      ctx.lineTo(11, 5);
      ctx.lineTo(0, 13);
      ctx.lineTo(-11, 5);
      ctx.lineTo(-11, -5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(6, -3);
      ctx.lineTo(6, 3);
      ctx.lineTo(0, 9);
      ctx.lineTo(-6, 3);
      ctx.lineTo(-6, -3);
      ctx.closePath();
      ctx.fill();
    } else if (c.type === 'purple') {
      // Radiant 4-point Amethyst Star Crystal
      ctx.rotate(Math.sin(time * 2 + c.bobPhase) * 0.18);
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(5, -5);
      ctx.lineTo(15, 0);
      ctx.lineTo(5, 5);
      ctx.lineTo(0, 16);
      ctx.lineTo(-5, 5);
      ctx.lineTo(-15, 0);
      ctx.lineTo(-5, -5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Classic Cyan Diamond Shard
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(10, -2);
      ctx.lineTo(6, 13);
      ctx.lineTo(-6, 13);
      ctx.lineTo(-10, -2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(4, -2);
      ctx.lineTo(0, 9);
      ctx.lineTo(-5, -2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawSwitch(ctx, sw, time) {
    // Rune pressure plate
    ctx.save();
    ctx.fillStyle = sw.active ? '#22d3ee' : '#c084fc';
    ctx.beginPath();
    ctx.roundRect(sw.x, sw.active ? sw.y + 8 : sw.y, sw.w, sw.active ? 10 : sw.h, 4);
    ctx.fill();

    // Glowing rune indicator above switch
    const pulse = 0.7 + Math.sin(time * 5) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = sw.active ? '#cffafe' : '#f3e8ff';
    ctx.beginPath();
    ctx.arc(sw.x + sw.w * 0.5, sw.y - 10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Sequence number inside the rune orb
    if (sw.order) {
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sw.active ? '✓' : String(sw.order), sw.x + sw.w * 0.5, sw.y - 6.5);
    }

    // Energy barrier gate (visible while closed)
    if (sw.gateX !== undefined && !sw.active) {
      const grad = ctx.createLinearGradient(sw.gateX, sw.gateY, sw.gateX + sw.gateW, sw.gateY);
      grad.addColorStop(0, 'rgba(192, 132, 252, 0.2)');
      grad.addColorStop(0.5, 'rgba(232, 121, 249, 0.85)');
      grad.addColorStop(1, 'rgba(192, 132, 252, 0.2)');
      ctx.fillStyle = grad;
      ctx.fillRect(sw.gateX, sw.gateY, sw.gateW, sw.gateH);
      ctx.strokeStyle = '#f5d0fe';
      ctx.lineWidth = 2;
      ctx.strokeRect(sw.gateX + 2, sw.gateY, sw.gateW - 4, sw.gateH);
    }
    ctx.restore();
  }

  _drawPortal(ctx, portal, unlocked, theme, time) {
    const cx = portal.x + portal.w * 0.5;
    const cy = portal.y + portal.h * 0.5;

    ctx.save();
    // Stone frame
    ctx.strokeStyle = unlocked ? theme.portalColor : '#475569';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(cx, cy, portal.w * 0.52, portal.h * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (unlocked) {
      // Radiant vortex
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, portal.h * 0.85);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, theme.portalColor);
      grad.addColorStop(0.7, theme.portalSecondary + '99');
      grad.addColorStop(1, theme.portalSecondary + '00');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, portal.h * 0.85, 0, Math.PI * 2);
      ctx.fill();

      // Inner spinning ring
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(cx, cy, 14 + Math.sin(time * 5) * 3, time * 2.5, time * 2.5 + Math.PI * 1.3);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, portal.w * 0.44, portal.h * 0.43, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOCKED', cx, cy + 4);
    }
    ctx.restore();
  }

  _drawEnemy(ctx, e, theme, time) {
    ctx.save();
    if (e.type === 'slime') {
      const squish = Math.sin(time * 8 + e.phase) * 2;
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#fb7185';
      ctx.beginPath();
      ctx.moveTo(e.x, e.y + e.h);
      ctx.quadraticCurveTo(e.x + e.w * 0.5, e.y - 6 + squish, e.x + e.w, e.y + e.h);
      ctx.closePath();
      ctx.fill();

      // Glow highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(e.x + e.w * 0.35, e.y + e.h * 0.45, 5, 3, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      const eyeOffset = e.dir * 3;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(e.x + 12 + eyeOffset, e.y + 16, 2.6, 0, Math.PI * 2);
      ctx.arc(e.x + 22 + eyeOffset, e.y + 16, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Crystal Bat
      const flap = Math.sin(time * 16 + e.phase) * 9;
      const cx = e.x + e.w * 0.5;
      const cy = e.y + e.h * 0.5;

      ctx.fillStyle = '#a855f7';
      // Left wing
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy);
      ctx.lineTo(cx - 22, cy - 8 + flap);
      ctx.lineTo(cx - 14, cy + 8);
      ctx.closePath();
      ctx.fill();
      // Right wing
      ctx.beginPath();
      ctx.moveTo(cx + 4, cy);
      ctx.lineTo(cx + 22, cy - 8 + flap);
      ctx.lineTo(cx + 14, cy + 8);
      ctx.closePath();
      ctx.fill();

      // Body
      ctx.fillStyle = '#581c87';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 9, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing eyes
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(cx - 3, cy - 1, 2, 0, Math.PI * 2);
      ctx.arc(cx + 3, cy - 1, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawPlayer(ctx, p, theme, time) {
    // Dash trail
    for (const t of p.trail) {
      ctx.globalAlpha = t.alpha * 0.45;
      ctx.fillStyle = theme.crystalGlow;
      ctx.beginPath();
      ctx.roundRect(t.x, t.y, p.w, p.h, 8);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Blink during invulnerability
    if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const cx = p.x + p.w * 0.5;
    const by = p.y + p.h;
    const isMoving = Math.abs(p.vx) > 20;
    const idleBob = !isMoving && p.onGround ? Math.sin(time * 3.5) * 1.2 : 0;
    const lean = isMoving ? 0.08 : 0;

    ctx.save();
    ctx.translate(cx, by);
    ctx.scale(p.facing * p.scaleX, p.scaleY);
    ctx.rotate(lean);

    // Subtle lantern aura
    const aura = ctx.createRadialGradient(12, -20 + idleBob, 2, 12, -20 + idleBob, 52);
    aura.addColorStop(0, theme.crystalGlow + '44');
    aura.addColorStop(1, theme.crystalGlow + '00');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(12, -20 + idleBob, 52, 0, Math.PI * 2);
    ctx.fill();

    // Cape
    const capeSway = Math.sin(time * 10 + p.runPhase) * (isMoving ? 6 : 2);
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.moveTo(-4, -26 + idleBob);
    ctx.lineTo(-17 - capeSway, -6);
    ctx.lineTo(-2, -8);
    ctx.closePath();
    ctx.fill();

    // Body / Tunic
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(-10, -28 + idleBob, 20, 22, 6);
    ctx.fill();

    // Belt & satchel accent
    ctx.fillStyle = '#7c3aed';
    ctx.fillRect(-10, -14 + idleBob, 20, 4);

    // Boots (tuck slightly while airborne)
    const step = isMoving && p.onGround ? Math.sin(p.runPhase * 2) * 4 : 0;
    const airTuck = !p.onGround ? 3 : 0;
    ctx.fillStyle = '#334155';
    ctx.fillRect(-8 + step, -7 - airTuck, 6, 7);
    ctx.fillRect(2 - step, -7 - airTuck * 0.5, 6, 7);

    // Glowing Crystal Lantern
    const lanternY = -18 + idleBob + Math.sin(time * 5) * 1.5;
    ctx.fillStyle = '#64748b';
    ctx.fillRect(8, -21 + idleBob, 6, 3);
    ctx.fillStyle = theme.crystalCore;
    ctx.beginPath();
    ctx.arc(13, lanternY, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = theme.crystalGlow;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Hood / Head
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, -32 + idleBob, 10, 0, Math.PI * 2);
    ctx.fill();

    // Face visor
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-3, -36 + idleBob, 11, 7, 3);
    ctx.fill();

    // Glowing eye
    ctx.fillStyle = '#a5f3fc';
    ctx.beginPath();
    ctx.arc(4, -32.5 + idleBob, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.globalAlpha = 1;
  }
};
