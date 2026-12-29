window.CrystalCavern = window.CrystalCavern || {};

/**
 * Two hand-crafted playable levels with distinct visual themes,
 * reachable platform gaps, moving platforms, spikes, enemies,
 * crystals, and an exit portal that unlocks once all crystals are collected.
 */
CrystalCavern.LEVELS = [
  {
    id: 1,
    name: 'Emerald Grotto',
    difficulty: 'Guided Starter',
    maxHealth: 3,
    dashCooldown: 0.85,
    theme: {
      bgTop: '#071422',
      bgBottom: '#0b222a',
      archFar: '#0d2633',
      archNear: '#10313d',
      crystalGlow: '#2dd4bf',
      crystalCore: '#a7f3d0',
      platformFill: '#1a2f3a',
      platformEdge: '#2f6a64',
      platformHighlight: '#5eead4',
      moteColor: 'rgba(94, 234, 212, 0.55)',
      portalColor: '#2dd4bf',
      portalSecondary: '#38bdf8',
    },
    worldWidth: 960,
    worldHeight: 540,
    spawn: { x: 48, y: 400 },
    platforms: [
      // Main cavern floor (split by a small, easy-to-jump pit)
      { x: 0, y: 468, w: 360, h: 90 },
      { x: 440, y: 468, w: 520, h: 90 },
      // Left starter ledges (stable)
      { x: 130, y: 390, w: 120, h: 22 },
      { x: 265, y: 320, w: 130, h: 22, unstable: true },
      // Center unstable moving formation (vertical elevator)
      { x: 425, y: 300, w: 110, h: 22, moving: { axis: 'y', range: 52, speed: 1.25, phase: 0 } },
      // Right elevated ledges leading to the portal
      { x: 575, y: 350, w: 125, h: 22, unstable: true },
      { x: 675, y: 265, w: 115, h: 22 },
      // Portal altar
      { x: 810, y: 215, w: 150, h: 26 },
    ],
    spikes: [
      { x: 360, y: 500, w: 80, h: 20, hiddenInPit: true },
      { x: 585, y: 450, w: 56, h: 18 },
    ],
    stalactites: [
      { x: 525, y: 0, w: 22, h: 42 },
      { x: 790, y: 0, w: 22, h: 42 },
    ],
    crystals: [
      { x: 190, y: 352, type: 'cyan' },
      { x: 330, y: 282, type: 'blue' },
      { x: 480, y: 215, type: 'purple' },
      { x: 635, y: 312, type: 'cyan' },
      { x: 732, y: 225, type: 'blue' },
      { x: 760, y: 425, type: 'purple' },
    ],
    enemies: [
      { type: 'slime', x: 210, y: 440, minX: 140, maxX: 330, speed: 55 },
      { type: 'slime', x: 700, y: 440, minX: 660, maxX: 840, speed: 65 },
    ],
    portal: { x: 865, y: 142, w: 48, h: 72 },
  },
  {
    id: 2,
    name: 'Amethyst Spire',
    difficulty: 'Hard • Strict Limits',
    maxHealth: 2,
    dashCooldown: 1.45,
    maxDashes: 6,
    theme: {
      bgTop: '#130924',
      bgBottom: '#230d2f',
      archFar: '#1f1038',
      archNear: '#2d154a',
      crystalGlow: '#c084fc',
      crystalCore: '#f3e8ff',
      platformFill: '#241738',
      platformEdge: '#6d3b9e',
      platformHighlight: '#d8b4fe',
      moteColor: 'rgba(216, 180, 254, 0.58)',
      portalColor: '#c084fc',
      portalSecondary: '#f472b6',
    },
    worldWidth: 1960,
    worldHeight: 540,
    spawn: { x: 60, y: 390 },
    platforms: [
      // Starting ledge
      { x: 0, y: 460, w: 280, h: 100 },
      // Connected unstable stepping stones (chain collapse!)
      { x: 330, y: 410, w: 110, h: 22, unstable: true, chainGroup: 'bridge_a', warnDuration: 0.6 },
      { x: 490, y: 345, w: 115, h: 22, unstable: true, chainGroup: 'bridge_a', warnDuration: 0.6 },
      // Horizontal moving bridge
      { x: 650, y: 320, w: 100, h: 22, moving: { axis: 'x', range: 90, speed: 1.7, phase: 0 } },
      // Mid sanctuary
      { x: 880, y: 380, w: 220, h: 180 },
      { x: 930, y: 265, w: 120, h: 22 },
      // Vertical elevator
      { x: 1140, y: 310, w: 100, h: 22, moving: { axis: 'y', range: 95, speed: 1.85, phase: 1.2 } },
      // High spire platforms
      { x: 1290, y: 220, w: 150, h: 22 },
      { x: 1320, y: 420, w: 220, h: 140 },
      // Moving chasm bridge
      { x: 1560, y: 350, w: 96, h: 22, moving: { axis: 'x', range: 85, speed: 2.0, phase: 0.7 } },
      // Final altar
      { x: 1740, y: 280, w: 220, h: 280 },
    ],
    spikes: [
      { x: 935, y: 362, w: 60, h: 18 },
      { x: 1365, y: 402, w: 72, h: 18 },
      { x: 1785, y: 262, w: 54, h: 18 },
    ],
    stalactites: [
      { x: 430, y: 0, w: 24, h: 46 },
      { x: 1030, y: 0, w: 24, h: 46 },
      { x: 1470, y: 0, w: 24, h: 46 },
    ],
    crystals: [
      { x: 385, y: 370, type: 'cyan' },
      { x: 545, y: 305, type: 'blue' },
      { x: 740, y: 255, type: 'purple' },
      { x: 990, y: 225, type: 'blue' },
      { x: 990, y: 325, type: 'cyan' },
      { x: 1190, y: 170, type: 'purple' },
      { x: 1365, y: 180, type: 'blue' },
      { x: 1490, y: 375, type: 'cyan' },
      { x: 1645, y: 285, type: 'blue' },
      { x: 1850, y: 230, type: 'purple' },
    ],
    enemies: [
      { type: 'bat', x: 540, y: 215, rangeX: 115, rangeY: 36, speed: 2.1 },
      { type: 'slime', x: 1015, y: 352, minX: 1000, maxX: 1070, speed: 85 },
      { type: 'bat', x: 1290, y: 140, rangeX: 120, rangeY: 28, speed: 2.3 },
      { type: 'slime', x: 1465, y: 392, minX: 1445, maxX: 1510, speed: 92 },
      { type: 'bat', x: 1660, y: 210, rangeX: 105, rangeY: 40, speed: 2.2 },
    ],
    switches: [
      { id: 'spire_gate', order: 1, x: 970, y: 247, w: 30, h: 18, gateX: 1716, gateY: 160, gateW: 20, gateH: 140 },
      { id: 'spike_disarm', order: 2, requiresId: 'spire_gate', x: 1320, y: 202, w: 30, h: 18, action: 'disableSpikes', spikeIndex: 1 },
    ],
    portal: { x: 1890, y: 206, w: 48, h: 72 },
  },
];
