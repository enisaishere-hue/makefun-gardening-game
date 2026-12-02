/* render.js — everything the garden canvas shows. One job: draw the beds,
   the crops at each growth stage, soil moisture, the gardener holding the
   watering can, and the transient effects (droplets, floating text, the
   day banner). It never changes game state; it only reads it. */

var LAYOUT = {
  width: 880,
  height: 560,
  cols: 4,
  rows: 3,
  plotW: 190,
  plotH: 128,
  gapX: 16,
  gapY: 18,
  originX: 28,
  originY: 46
};

var PALETTE = {
  grass: '#dcebb6',
  grassDark: '#c4dc9a',
  path: '#e8d5a4',
  soilDry: '#b98a5e',
  soilWet: '#7d5233',
  soilEdge: '#8a5a3b',
  bedLabel: '#6b4a2f',
  banner: '#3f7d3a'
};

function plotRect(index) {
  var col = index % LAYOUT.cols;
  var row = Math.floor(index / LAYOUT.cols);
  return {
    x: LAYOUT.originX + col * (LAYOUT.plotW + LAYOUT.gapX),
    y: LAYOUT.originY + row * (LAYOUT.plotH + LAYOUT.gapY),
    w: LAYOUT.plotW,
    h: LAYOUT.plotH
  };
}

function plotAt(x, y) {
  for (var i = 0; i < PLOT_COUNT; i++) {
    var r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* One crop plant, drawn at the centre (x, y) of its plot, scaled by size.
   Each crop is recognisable at every stage: seed dots, sprout leaves,
   growing plant, ripe plant with its own fruit or flower. */
function drawCrop(ctx, crop, growth, x, y) {
  var stage = stageOf(crop, growth);
  var base = y + 34;
  ctx.strokeStyle = '#4a7a35';
  ctx.fillStyle = crop.leaf;
  if (stage === 0) {
    ctx.fillStyle = '#5d3f27';
    for (var d = -1; d <= 1; d++) {
      ctx.beginPath();
      ctx.arc(x + d * 14, base - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.lineTo(x, base - 26 - stage * 8);
  ctx.stroke();
  drawLeaf(ctx, x - 8, base - 16, 16 + stage * 5, crop.leaf, -0.7);
  drawLeaf(ctx, x + 8, base - 20, 16 + stage * 5, crop.leaf, 0.7);
  if (stage === 1) return;
  drawLeaf(ctx, x - 12, base - 30, 18, crop.leaf, -1.0);
  drawLeaf(ctx, x + 12, base - 32, 18, crop.leaf, 1.0);
  if (stage === 2) {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x, base - 44, 6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  /* Ripe: each crop shows its own harvest. */
  var top = base - 48;
  if (crop.id === 'bayam') {
    ctx.fillStyle = crop.color;
    for (var b = 0; b < 5; b++) {
      var bx = x - 24 + b * 12;
      ctx.beginPath();
      ctx.ellipse(bx, base - 14 - (b % 2) * 8, 9, 16, (b - 2) * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'wortel') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.moveTo(x - 12, base - 6);
    ctx.lineTo(x + 12, base - 6);
    ctx.lineTo(x, base + 30);
    ctx.closePath();
    ctx.fill();
    drawLeaf(ctx, x - 6, base - 34, 20, crop.leaf, -0.5);
    drawLeaf(ctx, x + 6, base - 34, 20, crop.leaf, 0.5);
  } else if (crop.id === 'tomat') {
    ctx.fillStyle = crop.color;
    var spots = [[-14, -40], [10, -48], [0, -30]];
    for (var t = 0; t < spots.length; t++) {
      ctx.beginPath();
      ctx.arc(x + spots[t][0], base + spots[t][1], 10, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'matahari') {
    ctx.fillStyle = crop.color;
    for (var p = 0; p < 8; p++) {
      var a = (p / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 16, top + Math.sin(a) * 16, 8, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(x, top, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'labu') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.ellipse(x, base + 8, 30, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c47a1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 12, base - 10);
    ctx.quadraticCurveTo(x - 16, base + 10, x - 10, base + 28);
    ctx.moveTo(x + 12, base - 10);
    ctx.quadraticCurveTo(x + 16, base + 10, x + 10, base + 28);
    ctx.stroke();
  }
  /* Ripe sparkle so a ready crop reads at a glance. */
  ctx.fillStyle = '#fff6c9';
  ctx.beginPath();
  ctx.arc(x - 34, top - 14, 3, 0, Math.PI * 2);
  ctx.arc(x + 34, top - 8, 3, 0, Math.PI * 2);
  ctx.fill();
}

/* The gardener, bottom-left of the garden, holding the watering can: the
   can in hand is part of the scene in every screenshot. */
function drawGardener(ctx) {
  var x = 84;
  var y = 520;
  ctx.fillStyle = '#7a9cc4';
  roundRect(ctx, x - 26, y - 46, 52, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x, y - 58, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c33c';
  ctx.beginPath();
  ctx.arc(x, y - 64, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 22, y - 66, 44, 5);
  drawWateringCan(ctx, x + 34, y - 30, 1);
  ctx.fillStyle = '#5b4632';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Si Kebun', x, y + 22);
}

function drawWateringCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5aa9e6';
  roundRect(ctx, -16, -12, 30, 24, 5);
  ctx.fill();
  ctx.strokeStyle = '#3d7fb8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(30, -18);
  ctx.moveTo(-16, -8);
  ctx.quadraticCurveTo(-28, -16, -24, -2);
  ctx.stroke();
  ctx.fillStyle = '#7cc4f2';
  ctx.beginPath();
  ctx.arc(31, -19, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGarden(ctx, state, fx) {
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
  ctx.fillStyle = PALETTE.grassDark;
  for (var g = 0; g < 14; g++) {
    ctx.beginPath();
    ctx.arc(40 + g * 62, 18, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.bedLabel;
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Kebun Musim — petak ' + (state.seasonOver ? 'musim selesai' : 'hari ' + state.day + ' / ' + state.seasonLength), 28, 30);

  for (var i = 0; i < state.plots.length; i++) {
    var plot = state.plots[i];
    var r = plotRect(i);
    var wet = plot.moisture / 100;
    ctx.fillStyle = PALETTE.soilEdge;
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
    ctx.fill();
    var soil = 'rgb(' + Math.round(185 - wet * 62) + ',' + Math.round(138 - wet * 55) + ',' + Math.round(94 - wet * 43) + ')';
    ctx.fillStyle = soil;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    for (var row = 0; row < 3; row++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, r.y + 30 + row * 36);
      ctx.lineTo(r.x + r.w - 10, r.y + 30 + row * 36);
      ctx.stroke();
    }
    if (plot.crop) {
      drawCrop(ctx, cropById(plot.crop), plot.growth, r.x + r.w / 2, r.y + 18);
      var crop = cropById(plot.crop);
      ctx.fillStyle = '#fff8e6';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      if (isRipe(crop, plot.growth)) {
        ctx.fillStyle = '#2e7d32';
        ctx.fillText('PANEN!', r.x + r.w / 2, r.y + 18);
      } else {
        ctx.fillStyle = 'rgba(255,248,230,0.9)';
        ctx.fillText(crop.name + ' ' + plot.growth + '/' + crop.days + ' hari', r.x + r.w / 2, r.y + 18);
      }
    } else {
      ctx.fillStyle = 'rgba(255,248,230,0.55)';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('petak kosong', r.x + r.w / 2, r.y + r.h / 2 + 5);
    }
    /* Moisture bar: soil that carries between days, visible per plot. */
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(r.x + 10, r.y + r.h - 12, r.w - 20, 5);
    ctx.fillStyle = '#5aa9e6';
    ctx.fillRect(r.x + 10, r.y + r.h - 12, (r.w - 20) * wet, 5);
    if (fx.hover === i) {
      ctx.strokeStyle = '#fff6c9';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
      ctx.stroke();
    }
  }

  drawGardener(ctx);

  /* Watering droplets falling on the plot just watered. */
  ctx.fillStyle = '#5aa9e6';
  for (var d = 0; d < fx.droplets.length; d++) {
    var drop = fx.droplets[d];
    ctx.beginPath();
    ctx.arc(drop.x, drop.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  /* Floating "+..." texts from harvests and sales. */
  ctx.textAlign = 'center';
  for (var f = 0; f < fx.floats.length; f++) {
    var fl = fx.floats[f];
    ctx.globalAlpha = Math.max(0, fl.life);
    ctx.fillStyle = '#2e7d32';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(fl.text, fl.x, fl.y);
  }
  ctx.globalAlpha = 1;

  /* Watering can following the cursor while the water tool is active. */
  if (state.tool === 'water' && fx.mouse.x >= 0) {
    drawWateringCan(ctx, fx.mouse.x + 26, fx.mouse.y - 8, 0.9);
  }

  if (fx.banner) {
    ctx.fillStyle = 'rgba(63,125,58,0.92)';
    roundRect(ctx, LAYOUT.width / 2 - 170, 210, 340, 64, 12);
    ctx.fill();
    ctx.fillStyle = '#fff8e6';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(fx.banner, LAYOUT.width / 2, 250);
  }
}
