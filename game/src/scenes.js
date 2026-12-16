// The village scene, drawn entirely with canvas shapes — no image assets.
// The same scene is painted twice; the right-hand panel quietly applies the
// level's differences. `changed(id)` is true only where the panels disagree.

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rect(ctx, x, y, w, h, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

function drawSky(ctx, p, t, changed) {
  const sky = ctx.createLinearGradient(0, 0, 0, 54);
  sky.addColorStop(0, p.skyTop); sky.addColorStop(1, p.skyBottom);
  rect(ctx, 0, 0, 100, 75, sky);
  if (p.night) {
    const stars = [[6, 5], [16, 9], [30, 4], [42, 8], [60, 5], [70, 10], [84, 4], [94, 9], [36, 14], [66, 16], [8, 18], [95, 18]];
    for (const [x, y] of stars) circle(ctx, x, y, 0.32, 'rgba(255,248,220,.9)');
  }
  // Sun by day, moon by night, top-left with a soft halo.
  circle(ctx, 9, 9.5, 6.4, p.sunGlow);
  circle(ctx, 9, 9.5, 3.6, p.sun);
  if (p.night) { circle(ctx, 10.6, 8.4, 3.1, p.skyTop); }
  else {
    ctx.strokeStyle = p.sun; ctx.lineWidth = 0.7; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      ctx.beginPath();
      ctx.moveTo(9 + Math.cos(a) * 4.4, 9.5 + Math.sin(a) * 4.4);
      ctx.lineTo(9 + Math.cos(a) * 5.6, 9.5 + Math.sin(a) * 5.6);
      ctx.stroke();
    }
  }
  // Clouds drift together in both panels; one may grow a puff.
  const drift = Math.sin(t * 0.12) * 0.7;
  drawCloud(ctx, 21 + drift, 13, 1, p, changed('cloud'));
  drawCloud(ctx, 64 - drift, 8.5, 0.72, p, false);
  drawCloud(ctx, 92 + drift * 0.6, 15, 0.55, p, false);
  // Gulls: three, unless one slipped away.
  const gulls = changed('birds') ? [[72, 11], [84, 14.5]] : [[72, 11], [78, 9.5], [84, 14.5]];
  ctx.strokeStyle = p.night ? '#cdd8f2' : '#33566b'; ctx.lineWidth = 0.45; ctx.lineCap = 'round';
  for (const [x, y] of gulls) {
    const flap = Math.sin(t * 3 + x) * 0.5;
    ctx.beginPath();
    ctx.moveTo(x - 1.8, y + flap); ctx.quadraticCurveTo(x - 0.6, y - 1, x, y);
    ctx.quadraticCurveTo(x + 0.6, y - 1, x + 1.8, y + flap);
    ctx.stroke();
  }
  // Kite over the market rooftops, tail bows and all.
  drawKite(ctx, 88, 23, t, changed('kite'), p);
}

function drawCloud(ctx, x, y, s, p, extraPuff) {
  const fill = p.night ? 'rgba(90,100,150,.75)' : 'rgba(255,255,255,.94)';
  ellipse(ctx, x, y, 5.2 * s, 2.1 * s, fill);
  circle(ctx, x - 2.6 * s, y - 0.8 * s, 2.1 * s, fill);
  circle(ctx, x + 0.4 * s, y - 1.7 * s, 2.7 * s, fill);
  circle(ctx, x + 3.2 * s, y - 0.6 * s, 1.9 * s, fill);
  if (extraPuff) circle(ctx, x + 5.6 * s, y - 1.9 * s, 2.2 * s, fill);
}

function drawKite(ctx, x, y, t, lostBow, p) {
  const sway = Math.sin(t * 0.9) * 0.8;
  poly(ctx, [[x + sway, y - 3.4], [x + 2.6 + sway, y], [x + sway, y + 3.8], [x - 2.6 + sway, y]], '#e4572e');
  poly(ctx, [[x + sway, y - 3.4], [x + 2.6 + sway, y], [x + sway, y]], '#f2a03d');
  line(ctx, x + sway, y + 3.8, x - 2.2, y + 10.5, p.night ? '#aab6d8' : 'rgba(40,60,80,.55)', 0.22);
  const bows = lostBow ? 2 : 3;
  for (let i = 0; i < bows; i++) {
    const bx = x + sway - (i + 1) * 0.62, by = y + 5.4 + i * 1.9;
    poly(ctx, [[bx, by], [bx - 1.15, by - 0.55], [bx - 1.15, by + 0.55]], '#2a9d8f');
    poly(ctx, [[bx, by], [bx + 1.15, by - 0.55], [bx + 1.15, by + 0.55]], '#e9c46a');
  }
}

function drawHills(ctx, p) {
  poly(ctx, [[0, 40], [14, 31], [30, 37], [46, 30], [62, 36], [80, 30], [100, 38], [100, 54], [0, 54]], p.hillFar);
  poly(ctx, [[0, 47], [18, 40], [38, 45], [58, 40], [78, 45], [100, 41], [100, 54], [0, 54]], p.hillNear);
  const pine = p.night ? '#1a2c40' : '#2f6b46';
  for (const [x, y, s] of [[5, 38, 1], [13, 35.5, 0.8], [86, 36, 0.9], [94, 39, 1.1], [68, 34.5, 0.7]]) {
    poly(ctx, [[x, y - 4.4 * s], [x + 1.7 * s, y], [x - 1.7 * s, y]], pine);
    poly(ctx, [[x, y - 6 * s], [x + 1.25 * s, y - 2.2 * s], [x - 1.25 * s, y - 2.2 * s]], pine);
    rect(ctx, x - 0.28 * s, y, 0.56 * s, 1.4 * s, '#5b4030');
  }
}

function drawWindow(ctx, x, y, lit, p) {
  roundRect(ctx, x - 1.5, y - 1.9, 3, 3.8, 0.5, lit ? '#ffd166' : (p.night ? '#31456b' : '#9fc6d8'));
  ctx.strokeStyle = 'rgba(39,65,86,.65)'; ctx.lineWidth = 0.28;
  ctx.beginPath(); ctx.roundRect(x - 1.5, y - 1.9, 3, 3.8, 0.5); ctx.stroke();
  line(ctx, x, y - 1.9, x, y + 1.9, 'rgba(39,65,86,.5)', 0.22);
  line(ctx, x - 1.5, y, x + 1.5, y, 'rgba(39,65,86,.5)', 0.22);
  if (lit && p.night) circle(ctx, x, y, 3.4, 'rgba(255,209,102,.16)');
}

function drawHouse(ctx, x, w, wall, roof, p, windows) {
  rect(ctx, x, 38, w, 16, wall);
  poly(ctx, [[x - 1.6, 38.6], [x + w / 2, 31.5], [x + w + 1.6, 38.6]], roof);
  poly(ctx, [[x - 1.6, 38.6], [x + w / 2, 31.5], [x + w / 2, 38.6]], 'rgba(255,255,255,.13)');
  for (const [wx, wy, lit] of windows) drawWindow(ctx, x + wx, wy, lit, p);
}

function drawTower(ctx, p, t, changed) {
  rect(ctx, 45.5, 20, 9, 34, p.wallB);
  rect(ctx, 45.5, 20, 2.2, 34, 'rgba(255,255,255,.18)');
  poly(ctx, [[44.2, 20.6], [50, 14.6], [55.8, 20.6]], p.roofB);
  line(ctx, 50, 14.6, 50, 9.6, p.ink, 0.4);
  const wave = Math.sin(t * 4) * 0.35;
  poly(ctx, [[50, 9.6], [54.6, 10.7 + wave], [50, 12.1]], changed('flag') ? '#2a9d8f' : '#e4572e');
  // Clock face; the hands are the tell.
  circle(ctx, 50, 24.5, 3.1, '#fff8e7');
  ctx.strokeStyle = p.ink; ctx.lineWidth = 0.4;
  ctx.beginPath(); ctx.arc(50, 24.5, 3.1, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 50 + Math.cos(a) * 2.55, 24.5 + Math.sin(a) * 2.55, 0.16, p.ink);
  }
  if (changed('clock')) {
    line(ctx, 50, 24.5, 52, 24.5, p.ink, 0.5);
    line(ctx, 50, 24.5, 50, 26.6, p.ink, 0.38);
  } else {
    line(ctx, 50, 24.5, 48.1, 24.5, p.ink, 0.5);
    line(ctx, 50, 24.5, 50, 22.4, p.ink, 0.38);
  }
  circle(ctx, 50, 24.5, 0.42, '#e4572e');
  drawWindow(ctx, 50, 33, true, p);
  roundRect(ctx, 47.9, 46, 4.2, 8, 1.8, '#6b4a35');
  circle(ctx, 51.2, 50.2, 0.34, '#ffd166');
}

function drawCat(ctx, x, y, p) {
  const fur = p.night ? '#3a3550' : '#4a4e69';
  ellipse(ctx, x, y, 2.1, 1.25, fur);
  circle(ctx, x + 1.9, y - 0.9, 1.05, fur);
  poly(ctx, [[x + 1.25, y - 1.7], [x + 1.5, y - 2.7], [x + 2, y - 1.85]], fur);
  poly(ctx, [[x + 2.2, y - 1.85], [x + 2.75, y - 2.6], [x + 2.85, y - 1.5]], fur);
  ctx.strokeStyle = fur; ctx.lineWidth = 0.55; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 2, y - 0.2);
  ctx.quadraticCurveTo(x - 3.4, y - 1.6, x - 2.9, y - 3); ctx.stroke();
  circle(ctx, x + 2.25, y - 1, 0.16, '#ffd166');
}

function drawTree(ctx, p, changed) {
  rect(ctx, 9.3, 47, 1.4, 7, '#6b4a35');
  const leaf = p.night ? '#2c5a44' : '#3e9b4f';
  circle(ctx, 10, 40.5, 5.4, leaf);
  circle(ctx, 6.2, 43.5, 3.8, leaf);
  circle(ctx, 13.8, 43.5, 3.8, leaf);
  circle(ctx, 8.4, 38, 3.4, p.night ? '#357052' : '#57b368');
  const fruit = changed('apples') ? '#e63946' : '#a7c957';
  for (const [x, y] of [[6.8, 41], [10.5, 38.6], [13.4, 42], [8.6, 44.6], [12.2, 45.6], [10, 42.4]]) {
    circle(ctx, x, y, 0.78, fruit);
    circle(ctx, x - 0.24, y - 0.24, 0.22, 'rgba(255,255,255,.75)');
  }
}

function drawMarket(ctx, p, changed) {
  rect(ctx, 69, 46, 15, 8, p.wallC);
  // Striped awning over the stall.
  const stripe = changed('awning') ? '#2a9d8f' : '#e4572e';
  for (let i = 0; i < 6; i++) {
    poly(ctx, [[68.4 + i * 2.7, 46.4], [69.6 + i * 2.7, 42.4], [72.3 + i * 2.7, 42.4], [71.1 + i * 2.7, 46.4]],
      i % 2 ? '#fff6e5' : stripe);
  }
  rect(ctx, 68.4, 46.2, 16.2, 0.7, 'rgba(39,65,86,.35)');
  // Crates of produce under the awning.
  const goods = ['#e63946', '#f2a03d', '#7ab648', '#e9c46a'];
  for (let c = 0; c < 4; c++) {
    rect(ctx, 69.8 + c * 3.6, 50.6, 3.2, 2.6, '#9a6b45');
    for (let i = 0; i < 3; i++) circle(ctx, 70.6 + c * 3.6 + i * 0.95, 50.5, 0.52, goods[(c + i) % 4]);
  }
  line(ctx, 69.4, 46.4, 69.4, 54, '#6b4a35', 0.5);
  line(ctx, 83.6, 46.4, 83.6, 54, '#6b4a35', 0.5);
}

function drawSign(ctx, p, changed) {
  line(ctx, 55.4, 43, 59.4, 43, p.ink, 0.35);
  line(ctx, 57.4, 43, 57.4, 44.4, p.ink, 0.25);
  if (changed('sign')) {
    // A golden star where the fish used to hang.
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 1.05 : 2.3;
      const x = 57.4 + Math.cos(a) * r, y = 46.6 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = '#e9c46a'; ctx.fill();
    ctx.strokeStyle = '#9a6b1e'; ctx.lineWidth = 0.25; ctx.stroke();
  } else {
    ellipse(ctx, 57.2, 46.6, 2.3, 1.25, '#2a9d8f');
    poly(ctx, [[59.2, 46.6], [60.7, 45.5], [60.7, 47.7]], '#21867a');
    circle(ctx, 55.9, 46.3, 0.3, '#fff');
    circle(ctx, 55.9, 46.3, 0.15, p.ink);
  }
}

function drawVillage(ctx, p, t, changed) {
  drawHouse(ctx, 3, 24, p.wallA, p.roofA, p, [[7, 43, true], [18, 43, p.night], [12.5, 49.5, true]]);
  drawHouse(ctx, 29, 15.5, p.wallC, p.roofB, p, [[4, 43, true], [11.5, 43, true]]);
  drawHouse(ctx, 55.5, 13.5, p.wallA, p.roofA, p, [[7.5, 38.5, !changed('window')], [3.5, 49.5, true], [10.5, 49.5, p.night]]);
  drawTower(ctx, p, t, changed);
  // Bakery chimney and its smoke curls.
  rect(ctx, 32.2, 30.5, 2.2, 4.4, '#8a5a44');
  rect(ctx, 31.8, 29.9, 3, 0.9, '#6e4634');
  const puffs = changed('smoke') ? [[33.4, 27.6, 0.9]] : [[33.4, 27.8, 1], [34.6, 25.6, 1.35], [36.2, 23.2, 1.7]];
  for (const [x, y, r] of puffs) circle(ctx, x, y, r, p.night ? 'rgba(190,200,230,.55)' : 'rgba(255,255,255,.85)');
  // Bakery door, repainted in the twin.
  roundRect(ctx, 37.8, 45.4, 4.4, 8.6, 1.6, changed('door') ? '#7b2d8b' : '#1d7874');
  circle(ctx, 40, 48.4, 1.05, '#ffd166');
  circle(ctx, 41.5, 50.2, 0.32, '#ffd166');
  // Bunting from tower to market.
  ctx.strokeStyle = 'rgba(39,65,86,.6)'; ctx.lineWidth = 0.22;
  ctx.beginPath(); ctx.moveTo(55, 30); ctx.quadraticCurveTo(63, 34.5, 71, 31); ctx.stroke();
  const bunt = ['#e4572e', '#e9c46a', '#2a9d8f', '#e63946', '#4aa8e0'];
  for (let i = 0; i < 7; i++) {
    const u = (i + 0.5) / 7;
    const x = 55 + 16 * u, y = 30 + 3.4 * Math.sin(u * Math.PI) + u;
    poly(ctx, [[x - 0.85, y], [x + 0.85, y], [x, y + 1.7]], bunt[i % bunt.length]);
  }
  if (!changed('cat')) drawCat(ctx, 23.5, 34.8, p);
  drawTree(ctx, p, changed);
  drawMarket(ctx, p, changed);
  drawSign(ctx, p, changed);
  // Bushes and a fence along the fronts.
  for (const x of [16, 27, 47, 66, 86]) {
    circle(ctx, x, 53.4, 1.7, p.night ? '#2c5a44' : '#4e9b57');
    circle(ctx, x + 1.6, 53.9, 1.25, p.night ? '#357052' : '#63b06b');
  }
}

function drawQuay(ctx, p, t, changed) {
  rect(ctx, 0, 54, 100, 4.6, p.night ? '#4a4258' : '#c9a87c');
  rect(ctx, 0, 54, 100, 0.7, p.night ? '#5c5470' : '#e0c193');
  ctx.strokeStyle = 'rgba(60,45,30,.28)'; ctx.lineWidth = 0.22;
  for (let x = 4; x < 100; x += 7) { ctx.beginPath(); ctx.moveTo(x, 54.8); ctx.lineTo(x - 1, 58.4); ctx.stroke(); }
  // Flower pots on the quay; one may lose its blooms.
  for (const [x, blooms] of [[31, !changed('flowers')], [45, true], [88, true]]) {
    poly(ctx, [[x - 1.7, 56.2], [x + 1.7, 56.2], [x + 1.25, 58.6], [x - 1.25, 58.6]], '#b5542f');
    if (blooms) {
      circle(ctx, x, 54.9, 1.35, p.night ? '#2c5a44' : '#4e9b57');
      for (const [dx, dy, c] of [[-0.9, -0.4, '#e63946'], [0.7, -0.7, '#f2a03d'], [0.1, 0.3, '#ff8fab'], [-0.3, -1.1, '#e9c46a']]) {
        circle(ctx, x + dx, 54.9 + dy, 0.45, c);
      }
    } else {
      line(ctx, x - 0.7, 56.2, x - 1.1, 54.9, '#4e7a4a', 0.3);
      line(ctx, x + 0.5, 56.2, x + 0.9, 55.1, '#4e7a4a', 0.3);
    }
  }
  // Bridge lamp and the tall harbour lantern.
  drawLampPost(ctx, 66, 58.6, !changed('lamp'), '#ffd166', p, t);
  const lanternColour = changed('lantern') ? '#4dd8e6' : '#ffb703';
  drawLampPost(ctx, 90.5, 58.6, true, lanternColour, p, t, true);
  // Barrels and crates waiting for a boat.
  for (const x of [5.5, 8.2]) {
    roundRect(ctx, x - 1.15, 55.2, 2.3, 3.4, 0.7, '#9a6b45');
    line(ctx, x - 1.15, 56.2, x + 1.15, 56.2, '#6e4a2f', 0.3);
    line(ctx, x - 1.15, 57.7, x + 1.15, 57.7, '#6e4a2f', 0.3);
  }
  rect(ctx, 93.6, 55.6, 3, 3, '#a87c50');
  ctx.strokeStyle = '#6e4a2f'; ctx.lineWidth = 0.28; ctx.strokeRect(93.6, 55.6, 3, 3);
}

function drawLampPost(ctx, x, baseY, lit, colour, p, t, big = false) {
  const h = big ? 8.6 : 6.4;
  line(ctx, x, baseY, x, baseY - h, p.ink, 0.55);
  if (lit) {
    const flicker = 1 + Math.sin(t * 6 + x) * 0.08;
    circle(ctx, x, baseY - h - 0.9, (big ? 3.6 : 2.7) * flicker, colour + '33');
    circle(ctx, x, baseY - h - 0.9, big ? 1.35 : 1.05, colour);
  } else {
    circle(ctx, x, baseY - h - 0.9, 1.05, p.night ? '#39466b' : '#b9cdd6');
  }
  poly(ctx, [[x - 1.5, baseY - h - 1.7], [x, baseY - h - 3], [x + 1.5, baseY - h - 1.7]], p.ink);
}

function drawWater(ctx, p, t, changed) {
  const water = ctx.createLinearGradient(0, 58.6, 0, 75);
  water.addColorStop(0, p.waterTop); water.addColorStop(1, p.waterBottom);
  rect(ctx, 0, 58.6, 100, 16.4, water);
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 0.32; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = (i * 37.7 + Math.sin(t * 1.4 + i) * 1.6) % 100;
    const y = 60.4 + (i % 6) * 2.3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2.4 + (i % 3), y); ctx.stroke();
  }
  if (p.night) {
    ctx.strokeStyle = 'rgba(255,209,102,.5)';
    for (let i = 0; i < 8; i++) {
      const y = 60 + i * 1.8;
      ctx.beginPath(); ctx.moveTo(7 + Math.sin(t * 2 + i) * 1.2, y); ctx.lineTo(11.5, y); ctx.stroke();
    }
  }
  drawSailboat(ctx, 20, 66.5, t, changed('sail'), p);
  drawFishingBoat(ctx, 78, 68, t, changed('hull'), p);
  if (!changed('duck')) drawDuck(ctx, 52, 69.5 + Math.sin(t * 2.2) * 0.28);
  ellipse(ctx, 52, 71.6, 3.4, 0.55, 'rgba(255,255,255,.28)');
}

function drawSailboat(ctx, x, y, t, emblemGone, p) {
  const bob = Math.sin(t * 1.6) * 0.3;
  line(ctx, x, y - 11 + bob, x, y + bob, '#6b4a35', 0.55);
  poly(ctx, [[x + 0.5, y - 10.6 + bob], [x + 0.5, y - 1.6 + bob], [x + 6.4, y - 1.6 + bob]], '#fff6e5');
  poly(ctx, [[x - 0.5, y - 9.4 + bob], [x - 0.5, y - 1.6 + bob], [x - 4.6, y - 1.6 + bob]], '#f7d9b0');
  if (!emblemGone) {
    circle(ctx, x + 2.5, y - 5.4 + bob, 1.55, '#f2a03d');
    circle(ctx, x + 2.5, y - 5.4 + bob, 0.8, '#e4572e');
  }
  poly(ctx, [[x - 5.6, y + bob], [x + 6.8, y + bob], [x + 4.6, y + 2.7 + bob], [x - 3.8, y + 2.7 + bob]], '#8a4b2f');
  rect(ctx, x - 5.6, y + bob, 12.4, 0.8, '#e9c46a');
  ellipse(ctx, x + 0.5, y + 3.6, 7.4, 0.6, 'rgba(255,255,255,.3)');
}

function drawFishingBoat(ctx, x, y, t, stripeChanged, p) {
  const bob = Math.cos(t * 1.4) * 0.3;
  roundRect(ctx, x - 2.6, y - 5.6 + bob, 5.2, 4.4, 0.6, '#fff3dd');
  drawWindow(ctx, x, y - 3.6 + bob, true, p);
  poly(ctx, [[x - 3.4, y - 5.6 + bob], [x, y - 7.6 + bob], [x + 3.4, y - 5.6 + bob]], '#a44a2e');
  line(ctx, x + 4.4, y - 1 + bob, x + 4.4, y - 8.6 + bob, '#6b4a35', 0.45);
  poly(ctx, [[x + 4.4, y - 8.6 + bob], [x + 7.4, y - 7.7 + bob], [x + 4.4, y - 6.8 + bob]], '#2a9d8f');
  poly(ctx, [[x - 8.4, y - 1.2 + bob], [x + 8.4, y - 1.2 + bob], [x + 6.2, y + 2.4 + bob], [x - 6.2, y + 2.4 + bob]], '#274156');
  rect(ctx, x - 8.1, y - 0.5 + bob, 16.2, 1.05, stripeChanged ? '#ffd166' : '#e63946');
  for (const dx of [-5.4, 0, 5.4]) circle(ctx, x + dx, y + 1.35 + bob, 0.62, '#ffd166');
  ellipse(ctx, x, y + 3.3, 9.2, 0.65, 'rgba(255,255,255,.3)');
}

function drawDuck(ctx, x, y) {
  ellipse(ctx, x, y, 2.5, 1.45, '#fff8e7');
  poly(ctx, [[x - 2.2, y - 0.4], [x - 3.6, y - 1.7], [x - 1.6, y - 1.2]], '#f0e2c4');
  circle(ctx, x + 2.1, y - 1.5, 1.15, '#fff8e7');
  poly(ctx, [[x + 3.05, y - 1.7], [x + 4.5, y - 1.25], [x + 3.05, y - 0.85]], '#f2a03d');
  circle(ctx, x + 2.4, y - 1.8, 0.2, '#274156');
  ellipse(ctx, x - 0.2, y - 0.15, 1.45, 0.8, '#f0e2c4');
}

// Paint one panel. `variant` 0 is the original, 1 is its near-twin.
export function drawScene(ctx, level, variant, t) {
  const p = level.palette;
  const diffSet = new Set(level.diffs);
  const changed = (id) => variant === 1 && diffSet.has(id);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 100, 75); ctx.clip();
  drawSky(ctx, p, t, changed);
  drawHills(ctx, p);
  drawVillage(ctx, p, t, changed);
  drawQuay(ctx, p, t, changed);
  drawWater(ctx, p, t, changed);
  ctx.restore();
}
