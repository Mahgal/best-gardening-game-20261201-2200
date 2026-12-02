// Sunpatch Garden — the interface around the beds: title bar with coins
// and weather, the four-season calendar strip, tool buttons, the seed
// and harvest inventories, the current order, and the End Day button.
// Every clickable region registers a hit box for input.js to dispatch.
var SG = globalThis.SG || (globalThis.SG = {});

SG.HITS = [];

SG.hit = function (x, y, w, h, action, data) {
  SG.HITS.push({ x: x, y: y, w: w, h: h, action: action, data: data });
};

SG.panel = function (ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(255,248,231,0.96)';
  SG.roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineWidth = 2;
  ctx.stroke();
};

SG.button = function (ctx, x, y, w, h, label, active, action, data) {
  ctx.fillStyle = active ? '#e8b04b' : '#fff3d6';
  SG.roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = active ? '#b57f1e' : '#c9a86a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#4a3419';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
  ctx.textAlign = 'left';
  if (action) SG.hit(x, y, w, h, action, data);
};

SG.drawTopBar = function (ctx, g) {
  ctx.fillStyle = '#3d2c14';
  ctx.font = '800 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Sunpatch Garden', 24, 42);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillStyle = '#5d4a26';
  ctx.fillText('Grow · water · harvest · fulfil orders', 26, 64);
  // Coins.
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.arc(430, 34, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#4a3419';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText(g.coins + ' coins', 452, 42);
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillStyle = '#5d4a26';
  ctx.fillText('goal ' + SG.WIN_COINS, 452, 62);
  // Day and weather.
  ctx.fillStyle = '#3d2c14';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText(SG.dayLabel(g.day), 620, 42);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillStyle = '#5d4a26';
  ctx.fillText('Today: ' + SG.WEATHER_LABELS[g.weather] + ' · Tomorrow: ' + SG.WEATHER_LABELS[SG.weatherFor(g.seedBase, g.day + 1)], 620, 64);
};

SG.drawCalendar = function (ctx, g) {
  var x0 = 24, y0 = 76, w = 832, h = 40;
  SG.panel(ctx, x0, y0, w, h);
  var seasonW = w / 4;
  for (var s = 0; s < 4; s++) {
    var season = SG.SEASONS[s];
    var sx = x0 + s * seasonW;
    var isCurrent = SG.seasonOf(g.day).id === season.id;
    ctx.fillStyle = isCurrent ? season.tint : 'rgba(0,0,0,0.05)';
    SG.roundRect(ctx, sx + 4, y0 + 4, seasonW - 8, h - 8, 8);
    ctx.fill();
    ctx.fillStyle = '#3d2c14';
    ctx.font = '800 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(season.label, sx + 12, y0 + 19);
    // Day ticks.
    for (var d = 0; d < SG.DAYS_PER_SEASON; d++) {
      var tx = sx + 12 + d * 26;
      var dayIndex = s * SG.DAYS_PER_SEASON + d + Math.floor(g.day / 28) * 28;
      var isToday = dayIndex === g.day;
      ctx.fillStyle = isToday ? '#c0392b' : (dayIndex < g.day ? '#8a5a3b' : 'rgba(255,255,255,0.75)');
      ctx.beginPath();
      ctx.arc(tx + 8, y0 + 31, isToday ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      if (isToday) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }
};

SG.cropIcon = function (ctx, crop, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  SG.leaf(ctx, 0, 2, 14, -2.4, crop.leaf);
  SG.leaf(ctx, 0, 2, 14, -0.7, crop.leaf);
  ctx.fillStyle = crop.fruit;
  ctx.beginPath(); ctx.arc(0, -2, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

SG.drawSidePanel = function (ctx, g) {
  var L = SG.LAYOUT;
  var x = L.panelX, w = L.panelW;
  SG.panel(ctx, x, 76, w, 628);
  var y = 92;
  ctx.fillStyle = '#3d2c14';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Tools', x + 16, y + 14);
  y += 24;
  var tools = [
    { id: 'plant', label: 'Plant (1)' },
    { id: 'water', label: 'Water (2)' },
    { id: 'harvest', label: 'Harvest (3)' },
  ];
  tools.forEach(function (tool, i) {
    SG.button(ctx, x + 16 + i * 120, y, 112, 38, tool.label, g.tool === tool.id, 'tool', tool.id);
  });
  y += 52;
  ctx.fillStyle = '#3d2c14';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText('Seed inventory', x + 16, y + 14);
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillStyle = '#7a5c2e';
  ctx.textAlign = 'right';
  ctx.fillText('click a row to select · Buy = 3 seeds', x + w - 16, y + 14);
  ctx.textAlign = 'left';
  y += 22;
  SG.CROPS.forEach(function (crop) {
    var selected = g.seedSel === crop.id;
    ctx.fillStyle = selected ? '#fdeec9' : 'rgba(0,0,0,0.03)';
    SG.roundRect(ctx, x + 12, y, w - 24, 34, 8);
    ctx.fill();
    if (selected) { ctx.strokeStyle = '#b57f1e'; ctx.lineWidth = 2; ctx.stroke(); }
    SG.cropIcon(ctx, crop, x + 30, y + 17, 0.9);
    ctx.fillStyle = '#3d2c14';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(crop.name, x + 52, y + 15);
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillStyle = '#7a5c2e';
    ctx.fillText(crop.days + 'd · loves ' + crop.bonus + ' · sells ' + crop.sell, x + 52, y + 29);
    ctx.fillStyle = '#3d2c14';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('×' + g.seeds[crop.id], x + w - 84, y + 22);
    ctx.textAlign = 'left';
    SG.hit(x + 12, y, w - 110, 34, 'seed', crop.id);
    SG.button(ctx, x + w - 76, y + 4, 60, 26, 'Buy ' + crop.seed * 3, false, 'buy', crop.id);
    y += 38;
  });
  y += 6;
  ctx.fillStyle = '#3d2c14';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText('Harvest basket', x + 16, y + 14);
  SG.button(ctx, x + w - 140, y - 4, 124, 30, 'Sell all · ' + SG.harvestValue(g), false, 'sell', null);
  y += 22;
  SG.CROPS.forEach(function (crop) {
    SG.cropIcon(ctx, crop, x + 28, y + 10, 0.85);
    ctx.fillStyle = '#3d2c14';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText(crop.name, x + 46, y + 15);
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('×' + g.harvest[crop.id], x + w - 16, y + 15);
    ctx.textAlign = 'left';
    y += 21;
  });
  y += 8;
  // Order card.
  var orderCrop = SG.cropById(g.order.crop);
  ctx.fillStyle = SG.orderReady(g) ? '#e4f3d8' : '#fdf3da';
  SG.roundRect(ctx, x + 12, y, w - 24, 58, 10);
  ctx.fill();
  ctx.strokeStyle = SG.orderReady(g) ? '#5da85f' : '#c9a86a';
  ctx.lineWidth = 2;
  ctx.stroke();
  SG.cropIcon(ctx, orderCrop, x + 34, y + 29, 1.2);
  ctx.fillStyle = '#3d2c14';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('Order: ' + g.order.qty + ' × ' + orderCrop.name, x + 58, y + 24);
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillStyle = '#7a5c2e';
  ctx.fillText('pays ' + g.order.reward + ' coins · you have ' + g.harvest[orderCrop.id], x + 58, y + 43);
  SG.button(ctx, x + w - 116, y + 14, 96, 32, 'Fulfil (F)', SG.orderReady(g), 'fulfil', null);
  y += 70;
  SG.button(ctx, x + 16, y, w - 32, 46, 'End day — sleep (N)', false, 'endday', null);
};

SG.drawHintBar = function (ctx, g) {
  SG.panel(ctx, 24, 630, 832, 74);
  ctx.fillStyle = '#3d2c14';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Click a bed or use arrow keys + Space.  1/2/3 tools · Q/E seeds · N end day · S sell · F fulfil · H help', 40, 658);
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillStyle = '#7a5c2e';
  var bed = g.beds[g.cursor];
  var line = bed.crop
    ? 'Bed ' + (g.cursor + 1) + ': ' + SG.cropById(bed.crop).name + ', ' + SG.STAGE_LABELS[SG.stageOf(bed)] + ', soil ' + Math.round(bed.moisture) + '% wet.'
    : 'Bed ' + (g.cursor + 1) + ': empty, soil ' + Math.round(bed.moisture) + '% wet. Plant ' + SG.cropById(g.seedSel).name + ' seeds here.';
  ctx.fillText(line, 40, 682);
};

SG.drawToast = function (ctx, g, t) {
  if (!g.toast || t > g.toast.until) return;
  ctx.font = '700 15px system-ui, sans-serif';
  var w = Math.min(760, ctx.measureText(g.toast.text).width + 44);
  var x = (SG.W - w) / 2;
  ctx.fillStyle = 'rgba(61,44,20,0.92)';
  SG.roundRect(ctx, x, 116, w, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.textAlign = 'center';
  ctx.fillText(g.toast.text, SG.W / 2, 135);
};

SG.drawSummary = function (ctx, g) {
  if (!g.summary) return;
  ctx.fillStyle = 'rgba(32,48,28,0.55)';
  ctx.fillRect(0, 0, SG.W, SG.H);
  var w = 560, h = 300, x = (SG.W - w) / 2, y = (SG.H - h) / 2;
  SG.panel(ctx, x, y, w, h);
  ctx.fillStyle = '#3d2c14';
  ctx.font = '800 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(g.summary.title, SG.W / 2, y + 48);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  g.summary.lines.forEach(function (line, i) {
    ctx.fillText('· ' + line, x + 40, y + 96 + i * 30);
  });
  SG.button(ctx, SG.W / 2 - 110, y + h - 62, 220, 42, 'Start the day', true, 'closesummary', null);
};

SG.drawHelp = function (ctx, g) {
  if (!g.help) return;
  ctx.fillStyle = 'rgba(32,48,28,0.6)';
  ctx.fillRect(0, 0, SG.W, SG.H);
  var w = 620, h = 430, x = (SG.W - w) / 2, y = (SG.H - h) / 2;
  SG.panel(ctx, x, y, w, h);
  ctx.fillStyle = '#3d2c14';
  ctx.font = '800 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('How to garden', SG.W / 2, y + 46);
  var lines = [
    'Pick a seed row, choose Plant, click a bed to sow.',
    'Water keeps soil wet — the blue bar under each bed.',
    'End the day to let crops grow. Wet soil grows fast;',
    'dry crops stall, then wither after two dry nights.',
    'Each crop loves one season and grows quicker then.',
    'Harvest mature crops, sell the basket, fulfil orders.',
    'Soil fertility fades after a harvest and recovers',
    'while a bed rests. Reach ' + SG.WIN_COINS + ' coins to win.',
    '',
    'Keys: arrows move · Space use tool · 1/2/3 tools',
    'Q/E change seed · N end day · S sell · F fulfil order',
  ];
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  lines.forEach(function (line, i) { ctx.fillText(line, x + 48, y + 92 + i * 27); });
  SG.button(ctx, SG.W / 2 - 90, y + h - 60, 180, 40, 'Back to the garden', true, 'closehelp', null);
};

SG.drawScene = function (ctx, g, t) {
  SG.HITS = [];
  SG.drawBackdrop(ctx, g);
  SG.drawTopBar(ctx, g);
  SG.drawCalendar(ctx, g);
  for (var i = 0; i < g.beds.length; i++) SG.drawBed(ctx, g, i, t);
  SG.drawGardener(ctx, g, t);
  SG.drawSidePanel(ctx, g);
  SG.drawHintBar(ctx, g);
  SG.drawParticles(ctx, g, t);
  SG.drawToast(ctx, g, t);
  SG.drawSummary(ctx, g);
  SG.drawHelp(ctx, g);
};
