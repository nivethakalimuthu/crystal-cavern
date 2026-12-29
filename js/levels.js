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
    worldWidth: 1680,
    worldHeight: 540,
    spawn: { x: 64, y: 390 },
    platforms: [
      // Ground sections
      { x: 0, y: 460, w: 460, h: 100 },
      { x: 540, y: 460, w: 360, h: 100 },
      { x: 990, y: 460, w: 690, h: 100 },
      // Elevated ledges
      { x: 180, y: 370, w: 120, h: 24 },
      { x: 350, y: 295, w: 130, h: 24 },
      { x: 580, y: 340, w: 140, h: 24 },
      { x: 770, y: 265, w: 130, h: 24 },
      // Moving platform across chasm
      { x: 930, y: 330, w: 105, h: 22, moving: { axis: 'y', range: 70, speed: 1.4, phase: 0 } },
      // Upper cavern path
      { x: 1110, y: 350, w: 150, h: 24 },
      { x: 1280, y: 270, w: 140, h: 24 },
      { x: 1460, y: 345, w: 170, h: 24 },
    ],
    spikes: [
      { x: 460, y: 500, w: 80, h: 20, hiddenInPit: true },
      { x: 675, y: 442, w: 60, h: 18 },
      { x: 1140, y: 442, w: 84, h: 18 },
      { x: 1350, y: 442, w: 60, h: 18 },
    ],
    crystals: [
      { x: 240, y: 330 },
      { x: 415, y: 255 },
      { x: 650, y: 300 },
      { x: 835, y: 225 },
      { x: 982, y: 240 },
      { x: 1185, y: 310 },
      { x: 1350, y: 230 },
      { x: 1525, y: 410 },
    ],
    enemies: [
      { type: 'slime', x: 300, y: 432, minX: 190, maxX: 420, speed: 65 },
      { type: 'slime', x: 790, y: 432, minX: 745, maxX: 865, speed: 75 },
      { type: 'slime', x: 1250, y: 432, minX: 1230, maxX: 1330, speed: 80 },
      { type: 'bat', x: 1090, y: 210, rangeX: 110, rangeY: 32, speed: 1.8 },
    ],
    portal: { x: 1565, y: 270, w: 48, h: 72 },
  },
  {
    id: 2,
    name: 'Amethyst Spire',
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
      // Stepping stones
      { x: 330, y: 410, w: 110, h: 22 },
      { x: 490, y: 345, w: 115, h: 22 },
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
    crystals: [
      { x: 385, y: 370 },
      { x: 545, y: 305 },
      { x: 740, y: 255 },
      { x: 990, y: 225 },
      { x: 990, y: 325 },
      { x: 1190, y: 170 },
      { x: 1365, y: 180 },
      { x: 1490, y: 375 },
      { x: 1645, y: 285 },
      { x: 1850, y: 230 },
    ],
    enemies: [
      { type: 'bat', x: 540, y: 215, rangeX: 115, rangeY: 36, speed: 2.1 },
      { type: 'slime', x: 1015, y: 352, minX: 1000, maxX: 1070, speed: 85 },
      { type: 'bat', x: 1290, y: 140, rangeX: 120, rangeY: 28, speed: 2.3 },
      { type: 'slime', x: 1465, y: 392, minX: 1445, maxX: 1510, speed: 92 },
      { type: 'bat', x: 1660, y: 210, rangeX: 105, rangeY: 40, speed: 2.2 },
    ],
    portal: { x: 1890, y: 206, w: 48, h: 72 },
  },
];
