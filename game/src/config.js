// Twin Lanterns — level definitions, palettes and the catalogue of differences.
// Panel space is 100 x 75 units; every difference lives at a fixed spot in the
// village scene, so a click on either panel maps to the same catalogue entry.

export const VIEW = { width: 1280, height: 800 };
export const PANEL = { w: 100, h: 75, leftX: 28, rightX: 652, y: 148, px: 600, py: 450 };
export const HUD = { top: 0, height: 132, bottomY: 622 };

// id -> where it sits in panel units, how generous the click radius is, and
// the words shown in the "found!" toast so a find teaches the eye.
export const DIFFERENCES = {
  flag:    { x: 50, y: 10.5, r: 5.2, label: 'Tower flag changed colour' },
  birds:   { x: 78, y: 12,   r: 6.0, label: 'A gull went missing' },
  cloud:   { x: 20, y: 13,   r: 6.4, label: 'The cloud grew a puff' },
  kite:    { x: 88, y: 24,   r: 5.4, label: 'Kite tail lost a bow' },
  clock:   { x: 50, y: 24,   r: 5.0, label: 'Clock hands moved' },
  smoke:   { x: 33, y: 27,   r: 5.2, label: 'Chimney smoke curled away' },
  window:  { x: 63, y: 38,   r: 4.8, label: 'A window went dark' },
  cat:     { x: 24, y: 34.5, r: 5.2, label: 'The roof cat slipped off' },
  awning:  { x: 74, y: 44,   r: 6.2, label: 'Market awning swapped stripes' },
  door:    { x: 40, y: 48,   r: 5.0, label: 'Bakery door repainted' },
  sign:    { x: 57, y: 46,   r: 5.0, label: 'Hanging sign changed shape' },
  apples:  { x: 10, y: 42,   r: 6.0, label: 'Apples ripened overnight' },
  lantern: { x: 90.5, y: 49.5,   r: 5.2, label: 'Lantern glow changed colour' },
  flowers: { x: 31, y: 56,   r: 5.4, label: 'A flower pot lost its blooms' },
  sail:    { x: 20, y: 63,   r: 6.4, label: 'Sail emblem vanished' },
  hull:    { x: 78, y: 66,   r: 6.4, label: 'Boat hull stripe repainted' },
  duck:    { x: 52, y: 69,   r: 5.4, label: 'The duck paddled away' },
  lamp:    { x: 66, y: 51,   r: 5.0, label: 'Bridge lamp switched off' },
};

export const LEVELS = [
  {
    name: 'Harbour Morning',
    tagline: 'Seven changes before breakfast',
    seconds: 150,
    hints: 3,
    diffs: ['flag', 'birds', 'cat', 'door', 'apples', 'sail', 'duck'],
    palette: {
      skyTop: '#7ec8e3', skyBottom: '#fdf0d5', hillFar: '#8fc1a9', hillNear: '#5da271',
      waterTop: '#3d9db5', waterBottom: '#1d6f8a', sun: '#ffd94d', sunGlow: 'rgba(255,217,77,.35)',
      roofA: '#c65d3b', roofB: '#a44a2e', wallA: '#fff3dd', wallB: '#ffe3c2', wallC: '#f7d9b0',
      ink: '#274156', night: false,
    },
  },
  {
    name: 'Market Midday',
    tagline: 'Nine changes in the bustle',
    seconds: 150,
    hints: 3,
    diffs: ['cloud', 'kite', 'clock', 'smoke', 'window', 'awning', 'sign', 'flowers', 'hull'],
    palette: {
      skyTop: '#4aa8e0', skyBottom: '#d8f3ff', hillFar: '#7ab648', hillNear: '#4e8c3a',
      waterTop: '#2fa8c9', waterBottom: '#146b8c', sun: '#fff3a3', sunGlow: 'rgba(255,243,163,.4)',
      roofA: '#b84a39', roofB: '#8f3a4d', wallA: '#fff8e7', wallB: '#ffe9c9', wallC: '#ffd9a8',
      ink: '#1f3a4d', night: false,
    },
  },
  {
    name: 'Lantern Night',
    tagline: 'Eleven changes by lamplight',
    seconds: 180,
    hints: 2,
    diffs: ['flag', 'birds', 'clock', 'window', 'cat', 'sign', 'apples', 'lantern', 'sail', 'duck', 'lamp'],
    palette: {
      skyTop: '#1b2450', skyBottom: '#4a3a72', hillFar: '#2e3d5c', hillNear: '#22334a',
      waterTop: '#274b73', waterBottom: '#142c4a', sun: '#f4ecd8', sunGlow: 'rgba(244,236,216,.28)',
      roofA: '#6e3b4e', roofB: '#53304a', wallA: '#e8d9c0', wallB: '#dcc7a8', wallC: '#cdb294',
      ink: '#10182e', night: true,
    },
  },
];

export const SCORE = { find: 100, streakBonus: 25, wrongSeconds: 5, wrongPoints: 30, hintPoints: 60 };
