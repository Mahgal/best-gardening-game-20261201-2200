// Sunpatch Garden — drawing the garden: sky, grass, the twelve beds as
// the hero of the screen, a plant for every growth stage of every crop,
// and the gardener standing at the selected bed with the tool in hand —
// the watering can drawn in hand whenever watering is the active tool.
var SG = globalThis.SG || (globalThis.SG = {});

SG.LAYOUT = {
  bedsX: 24, bedsY: 134, bedW: 198, bedH: 156, gapX: 12, gapY: 12,
  panelX: 872, panelW: 384,
};

SG.bedRect = function (i) {
  var L = SG.LAYOUT;
  var col = i % SG.BED_COLS;
  var row = Math.floor(i / SG.BED_COLS);
  return {
    x: L.bedsX + col * (L.bedW + L.gapX),
    y: L.bedsY + row * (L.bedH + L.gapY),
    w: L.bedW, h: L.bedH,
  };
};

SG.roundRect = function (ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

SG.soilColor = function (moisture) {
  var t = moisture / 100;
  var r = Math.round(176 + (96 - 176) * t);
  var g = Math.round(137 + (64 - 137) * t);
  var b = Math.round(104 + (42 - 104) * t);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
};

SG.drawBackdrop = function (ctx, g) {
  var season = SG.seasonOf(g.day);
  var sky = ctx.createLinearGradient(0, 0, 0, 130);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(1, '#eef7e8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SG.W, 130);
  var grass = ctx.createLinearGradient(0, 120, 0, SG.H);
  grass.addColorStop(0, season.id === 'winter' ? '#cfe0d8' : '#86b364');
  grass.addColorStop(1, season.id === 'winter' ? '#b9cfc4' : '#679a4e');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 120, SG.W, SG.H - 120);
  // Mown stripes so the ground reads as a tended plot, not a flat fill.
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (var i = 0; i < 8; i++) if (i % 2 === 0) ctx.fillRect(i * 160, 120, 160, SG.H - 120);
  // Sun or cloud by weather.
  if (g.weather === 'sunny') {
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(1218, 44, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,210,63,0.3)';
    ctx.beginPath(); ctx.arc(1218, 44, 36, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = g.weather === 'rain' || g.weather === 'snow' ? '#9db3c4' : '#ffffff';
    SG.cloud(ctx, 1180, 40, 1);
    SG.cloud(ctx, 1120, 58, 0.7);
    if (g.weather === 'rain') {
      ctx.strokeStyle = 'rgba(70,120,180,0.7)';
      ctx.lineWidth = 2;
      for (var d = 0; d < 7; d++) {
        ctx.beginPath();
        ctx.moveTo(1140 + d * 14, 66);
        ctx.lineTo(1134 + d * 14, 80);
        ctx.stroke();
      }
    }
    if (g.weather === 'snow') {
      ctx.fillStyle = '#ffffff';
      for (var s = 0; s < 7; s++) { ctx.beginPath(); ctx.arc(1142 + s * 14, 72 + (s % 3) * 4, 2.4, 0, Math.PI * 2); ctx.fill(); }
    }
  }
};

SG.cloud = function (ctx, x, y, s) {
  ctx.beginPath();
  ctx.arc(x, y, 16 * s, 0, Math.PI * 2);
  ctx.arc(x + 18 * s, y + 3 * s, 12 * s, 0, Math.PI * 2);
  ctx.arc(x - 18 * s, y + 4 * s, 11 * s, 0, Math.PI * 2);
  ctx.fill();
};

SG.drawBed = function (ctx, g, i, t) {
  var bed = g.beds[i];
  var r = SG.bedRect(i);
  var winter = SG.seasonOf(g.day).id === 'winter';
  // Wooden frame.
  ctx.fillStyle = '#7c4f2c';
  SG.roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
  ctx.fill();
  ctx.fillStyle = '#96683d';
  SG.roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, 10, 5);
  ctx.fill();
  if (winter) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    SG.roundRect(ctx, r.x - 4, r.y - 7, r.w + 8, 8, 4);
    ctx.fill();
  }
  // Soil, darker as moisture rises.
  ctx.fillStyle = SG.soilColor(bed.moisture);
  SG.roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(60,38,20,0.35)';
  ctx.lineWidth = 3;
  for (var f = 0; f < 3; f++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 14, r.y + 34 + f * 40);
    ctx.lineTo(r.x + r.w - 14, r.y + 34 + f * 40);
    ctx.stroke();
  }
  // Moisture sheen when well watered.
  if (bed.moisture >= 60) {
    ctx.fillStyle = 'rgba(140,190,235,0.18)';
    SG.roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
  }
  if (bed.crop) SG.drawPlant(ctx, bed, r, t);
  else {
    ctx.fillStyle = 'rgba(255,248,231,0.75)';
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h / 2 + 5);
  }
  // Moisture bar and fertility dots along the bed's foot.
  var barY = r.y + r.h - 16;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  SG.roundRect(ctx, r.x + 10, barY, r.w - 20, 8, 4);
  ctx.fill();
  ctx.fillStyle = bed.moisture >= 45 ? '#5aa9e6' : (bed.moisture >= 25 ? '#e0a458' : '#d9534f');
  SG.roundRect(ctx, r.x + 10, barY, Math.max(6, (r.w - 20) * bed.moisture / 100), 8, 4);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  for (var d2 = 0; d2 < bed.fertility; d2++) {
    ctx.beginPath();
    ctx.arc(r.x + r.w - 14 - d2 * 12, r.y + 14, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Selected bed outline.
  if (g.cursor === i) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    SG.roundRect(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 14);
    ctx.stroke();
    ctx.setLineDash([]);
  }
};

SG.leaf = function (ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  ctx.fill();
  ctx.restore();
};

SG.drawPlant = function (ctx, bed, r, t) {
  var crop = SG.cropById(bed.crop);
  var stage = SG.stageOf(bed);
  var cx = r.x + r.w / 2;
  var groundY = r.y + r.h - 34;
  var pop = 1;
  if (t && bed.plantedAt) {
    var age = (t - bed.plantedAt) / 300;
    if (age < 1) pop = 0.4 + 0.6 * age;
  }
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(pop, pop);
  if (stage === 0) {
    // Seed: a small mound with pale seeds showing.
    ctx.fillStyle = '#5d3d24';
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f7f3e3';
    [[-12, -3], [0, -5], [12, -3]].forEach(function (p) {
      ctx.beginPath(); ctx.ellipse(p[0], p[1], 4.5, 3, 0.4, 0, Math.PI * 2); ctx.fill();
    });
  } else {
    var size = [0, 0.55, 0.8, 1.05, 1.2][stage];
    // Soft shadow so the plant sits in the soil.
    ctx.fillStyle = 'rgba(40,26,12,0.25)';
    ctx.beginPath(); ctx.ellipse(0, 2, 30 * size, 7, 0, 0, Math.PI * 2); ctx.fill();
    // Stem.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3, -34 * size, 0, -58 * size);
    ctx.stroke();
    // Leaves by stage — fuller as the plant grows.
    var leaves = stage === 1 ? 2 : (stage === 2 ? 6 : 8);
    for (var i = 0; i < leaves; i++) {
      var a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.5;
      var ly = -16 * size - (i % 3) * 13 * size;
      SG.leaf(ctx, 0, ly, (34 + (i % 3) * 9) * size, a + (i % 2 ? 0.5 : -0.5) * 0.6, crop.leaf);
    }
    if (stage === 3) {
      // Buds: small accent-coloured nubs among the leaves.
      ctx.fillStyle = crop.accent;
      [[-16, -46], [14, -54], [0, -66]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0] * size, p[1] * size, 6 * size, 0, Math.PI * 2); ctx.fill();
      });
    }
    if (stage === 4) SG.drawFruit(ctx, crop, size);
  }
  ctx.restore();
  // Stage label under the plant.
  ctx.fillStyle = 'rgba(255,248,231,0.92)';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(crop.name + ' · ' + SG.STAGE_LABELS[stage], cx, r.y + 25);
  if (stage === 4) {
    ctx.fillStyle = '#ffd23f';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText('ready!', cx, r.y + 43);
  }
};

SG.drawFruit = function (ctx, crop, size) {
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'carrot') {
    // Orange shoulders peeking from the soil.
    [[-14, -2], [0, 0], [14, -2]].forEach(function (p) {
      ctx.beginPath(); ctx.ellipse(p[0] * size, p[1], 8 * size, 5 * size, 0, 0, Math.PI * 2); ctx.fill();
    });
  } else if (crop.id === 'turnip') {
    ctx.beginPath(); ctx.ellipse(0, -4, 13 * size, 10 * size, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.accent;
    ctx.beginPath(); ctx.ellipse(0, -10 * size, 9 * size, 5 * size, 0, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'melon') {
    ctx.beginPath(); ctx.ellipse(-20 * size, -6, 17 * size, 12 * size, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(18 * size, -4, 14 * size, 10 * size, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-20 * size, -6, 17 * size, 12 * size, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (crop.id === 'kale') {
    ctx.fillStyle = crop.fruit;
    for (var i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(Math.cos(i * 1.26) * 12 * size, -34 * size + Math.sin(i * 1.26) * 8 * size, 9 * size, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Berries and peppers hang among the leaves.
    [[-18, -38], [16, -46], [-4, -58], [20, -30]].forEach(function (p) {
      ctx.beginPath(); ctx.arc(p[0] * size, p[1] * size, (crop.id === 'pepper' ? 7 : 6) * size, 0, Math.PI * 2); ctx.fill();
    });
  }
  // Mature sparkle.
  ctx.fillStyle = 'rgba(255,230,120,0.9)';
  [[-26, -64], [24, -70]].forEach(function (p) {
    ctx.save();
    ctx.translate(p[0] * size, p[1] * size);
    ctx.beginPath();
    ctx.moveTo(0, -7); ctx.lineTo(2, -2); ctx.lineTo(7, 0); ctx.lineTo(2, 2);
    ctx.lineTo(0, 7); ctx.lineTo(-2, 2); ctx.lineTo(-7, 0); ctx.lineTo(-2, -2);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  });
};

// The gardener stands at the selected bed. The watering can is in hand
// whenever the water tool is active (tilted, pouring, when watering);
// the seed pouch shows for planting, the basket for harvesting.
SG.drawGardener = function (ctx, g, t) {
  var r = SG.bedRect(g.cursor);
  var x = r.x + r.w - 26;
  var y = r.y + r.h - 6;
  var bob = t ? Math.sin(t / 420) * 2 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 2, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Legs and boots.
  ctx.fillStyle = '#4a5d8f';
  ctx.fillRect(-11, -34, 9, 30);
  ctx.fillRect(3, -34, 9, 30);
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(-13, -6, 12, 6);
  ctx.fillRect(2, -6, 12, 6);
  // Overalls and shirt.
  ctx.fillStyle = '#5b7db1';
  SG.roundRect(ctx, -14, -62, 28, 32, 6); ctx.fill();
  ctx.fillStyle = '#e8b04b';
  SG.roundRect(ctx, -14, -78, 28, 20, 6); ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(0, -88, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(0, -96, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  SG.roundRect(ctx, -11, -106, 22, 11, 5); ctx.fill();
  // Arms reaching toward the bed (to the left).
  ctx.strokeStyle = '#e8b04b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-12, -70); ctx.lineTo(-30, -54); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -70); ctx.lineTo(-18, -48); ctx.stroke();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(-30, -54, 5, 0, Math.PI * 2); ctx.fill();
  // Tool in hand.
  if (g.tool === 'water') SG.drawWateringCan(ctx, -38, -52, g.watering ? 0.5 : 0.12);
  else if (g.tool === 'plant') {
    ctx.fillStyle = '#8a5a3b';
    SG.roundRect(ctx, -44, -58, 20, 16, 4); ctx.fill();
    ctx.fillStyle = '#f7f3e3';
    ctx.beginPath(); ctx.arc(-34, -52, 3, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#b07d4f';
    ctx.beginPath();
    ctx.moveTo(-46, -56); ctx.lineTo(-22, -56); ctx.lineTo(-26, -40); ctx.lineTo(-42, -40);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5a3b';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-34, -56, 9, Math.PI, 0); ctx.stroke();
  }
  ctx.restore();
  if (g.tool === 'water' && g.watering) SG.drawWaterStream(ctx, r, t);
};

SG.drawWateringCan = function (ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-tilt);
  ctx.fillStyle = '#4f86c6';
  SG.roundRect(ctx, -12, -10, 24, 20, 5); ctx.fill();
  ctx.fillStyle = '#3a6ea5';
  SG.roundRect(ctx, -12, -10, 24, 6, 3); ctx.fill();
  // Spout toward the bed.
  ctx.strokeStyle = '#4f86c6';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-11, -4); ctx.lineTo(-26, -12); ctx.stroke();
  ctx.fillStyle = '#3a6ea5';
  ctx.beginPath(); ctx.ellipse(-28, -13, 5, 4, -0.5, 0, Math.PI * 2); ctx.fill();
  // Handle.
  ctx.strokeStyle = '#3a6ea5';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(8, -12, 8, Math.PI * 0.9, Math.PI * 2.05); ctx.stroke();
  ctx.restore();
};

SG.drawWaterStream = function (ctx, r, t) {
  var sx = r.x + r.w - 92;
  var sy = r.y + r.h - 66;
  ctx.fillStyle = 'rgba(110,180,240,0.9)';
  for (var i = 0; i < 14; i++) {
    var ph = ((t || 0) / 90 + i * 0.37) % 1;
    var dx = sx - ph * 46 + (i % 4) * 3;
    var dy = sy + ph * ph * 52;
    ctx.beginPath();
    ctx.ellipse(dx, dy, 2.2, 3.6, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
};

SG.drawParticles = function (ctx, g, t) {
  g.particles = g.particles.filter(function (p) { return t - p.born < p.life; });
  g.particles.forEach(function (p) {
    var age = (t - p.born) / p.life;
    ctx.globalAlpha = 1 - age;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age * 40, p.y + p.vy * age * 40 - age * 18, p.size * (1 - age * 0.4), 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  g.floats = g.floats.filter(function (f) { return t - f.born < 1200; });
  g.floats.forEach(function (f) {
    var age = (t - f.born) / 1200;
    ctx.globalAlpha = 1 - age;
    ctx.fillStyle = '#fff8e7';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y - age * 34);
  });
  ctx.globalAlpha = 1;
};

SG.burst = function (g, x, y, color, now, n) {
  for (var i = 0; i < (n || 10); i++) {
    g.particles.push({
      x: x, y: y, born: now, life: 550 + (i % 5) * 90,
      vx: Math.cos(i * 2.4) * (0.4 + (i % 3) * 0.25),
      vy: Math.sin(i * 2.4) * 0.4,
      size: 3 + (i % 3), color: color,
    });
  }
};
