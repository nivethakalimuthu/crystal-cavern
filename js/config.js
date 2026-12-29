window.CrystalCavern = window.CrystalCavern || {};

CrystalCavern.CONFIG = {
  VIEW_WIDTH: 960,
  VIEW_HEIGHT: 540,
  GRAVITY: 1580,
  MAX_FALL_SPEED: 760,
  PLAYER: {
    WIDTH: 28,
    HEIGHT: 40,
    SPEED: 255,
    ACCEL: 2100,
    FRICTION: 1850,
    AIR_DRAG: 420,
    JUMP_FORCE: 590,
    COYOTE_TIME: 0.12,
    JUMP_BUFFER: 0.13,
    DASH_SPEED: 560,
    DASH_DURATION: 0.16,
    DASH_COOLDOWN: 0.85,
    MAX_HEALTH: 3,
    INVULN_TIME: 1.25,
  },
  FIXED_DT_MAX: 0.05,
};
