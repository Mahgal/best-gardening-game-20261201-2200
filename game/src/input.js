// Sunpatch Garden — keyboard and mouse. Mouse clicks dispatch through
// the hit boxes the HUD registered while drawing; beds are hit-tested
// directly. Every action answers at once: a sound, a burst of
// particles, a floating label and a toast line.
var SG = globalThis.SG || (globalThis.SG = {});

SG.feedback = function (g, bedIndex, ok, now) {
  var r = SG.bedRect(bedIndex);
  var cx = r.x + r.w / 2;
  var cy = r.y + r.h / 2;
  if (!ok) { SG.soundFail(); return; }
  if (g.tool === 'plant') {
    SG.soundPlant();
    SG.burst(g, cx, cy, '#a8d08d', now, 8);
    g.floats.push({ text: 'planted', x: cx, y: cy - 30, born: now });
  } else if (g.tool === 'water') {
    SG.soundWater();
    g.watering = true;
    g.wateringUntil = now + 700;
    SG.burst(g, cx, cy, '#7ec3f0', now, 12);
    g.floats.push({ text: 'watered', x: cx, y: cy - 30, born: now });
  } else {
    SG.soundHarvest();
    SG.burst(g, cx, cy, '#ffd23f', now, 12);
    g.floats.push({ text: '+1 harvest', x: cx, y: cy - 30, born: now });
  }
};

SG.useToolOnBed = function (g, i, now) {
  var ok = SG.applyTool(g, i, now);
  SG.feedback(g, i, ok, now);
  return ok;
};

SG.dispatch = function (g, action, data, now) {
  if (action === 'tool') { g.tool = data; SG.tone(440, 0.06, 'triangle', 0.05); }
  else if (action === 'seed') { g.seedSel = data; g.tool = 'plant'; }
  else if (action === 'buy') { if (SG.buySeeds(g, data, now)) SG.soundCoin(); else SG.soundFail(); }
  else if (action === 'sell') { if (SG.sellAll(g, now)) SG.soundCoin(); else SG.soundFail(); }
  else if (action === 'fulfil') { if (SG.fulfilOrder(g, now)) SG.soundCoin(); else SG.soundFail(); }
  else if (action === 'endday') { SG.endDay(g, now); SG.soundDay(); }
  else if (action === 'closesummary') { g.summary = null; }
  else if (action === 'closehelp') { g.help = false; }
};

SG.cycleSeed = function (g, dir) {
  var idx = 0;
  SG.CROPS.forEach(function (c, i) { if (c.id === g.seedSel) idx = i; });
  idx = (idx + dir + SG.CROPS.length) % SG.CROPS.length;
  g.seedSel = SG.CROPS[idx].id;
  g.tool = 'plant';
};

SG.moveCursor = function (g, dx, dy) {
  var col = g.cursor % SG.BED_COLS;
  var row = Math.floor(g.cursor / SG.BED_COLS);
  col = Math.max(0, Math.min(SG.BED_COLS - 1, col + dx));
  row = Math.max(0, Math.min(SG.BED_ROWS - 1, row + dy));
  g.cursor = row * SG.BED_COLS + col;
};

SG.handleKey = function (g, key, now) {
  if (g.summary) {
    if (key === 'Enter' || key === ' ' || key === 'Escape') g.summary = null;
    return;
  }
  if (g.help) {
    if (key === 'Escape' || key === 'h' || key === 'H' || key === 'Enter') g.help = false;
    return;
  }
  if (key === 'ArrowLeft' || key === 'a' || key === 'A') SG.moveCursor(g, -1, 0);
  else if (key === 'ArrowRight' || key === 'd' || key === 'D') SG.moveCursor(g, 1, 0);
  else if (key === 'ArrowUp' || key === 'w' || key === 'W') SG.moveCursor(g, 0, -1);
  else if (key === 'ArrowDown' || key === 's' || key === 'S') {
    if (key === 's' || key === 'S') { if (SG.sellAll(g, now)) SG.soundCoin(); else SG.soundFail(); }
    else SG.moveCursor(g, 0, 1);
  }
  else if (key === '1') g.tool = 'plant';
  else if (key === '2') g.tool = 'water';
  else if (key === '3') g.tool = 'harvest';
  else if (key === 'q' || key === 'Q') SG.cycleSeed(g, -1);
  else if (key === 'e' || key === 'E') SG.cycleSeed(g, 1);
  else if (key === ' ' || key === 'Enter') SG.useToolOnBed(g, g.cursor, now);
  else if (key === 'n' || key === 'N') { SG.endDay(g, now); SG.soundDay(); }
  else if (key === 'f' || key === 'F') { if (SG.fulfilOrder(g, now)) SG.soundCoin(); else SG.soundFail(); }
  else if (key === 'h' || key === 'H') g.help = true;
  else if (key === 'r' || key === 'R') {
    var fresh = SG.newGame(g.seedBase);
    Object.keys(fresh).forEach(function (k) { g[k] = fresh[k]; });
    SG.setToast(g, 'A fresh year begins. Plant your first seeds!', now);
  }
};

SG.handleClick = function (g, x, y, now) {
  if (g.summary || g.help) {
    for (var i = SG.HITS.length - 1; i >= 0; i--) {
      var hit = SG.HITS[i];
      if (x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h) {
        SG.dispatch(g, hit.action, hit.data, now);
        return;
      }
    }
    return;
  }
  for (var j = SG.HITS.length - 1; j >= 0; j--) {
    var h = SG.HITS[j];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      SG.dispatch(g, h.action, h.data, now);
      return;
    }
  }
  for (var b = 0; b < g.beds.length; b++) {
    var r = SG.bedRect(b);
    if (x >= r.x - 4 && x <= r.x + r.w + 4 && y >= r.y - 4 && y <= r.y + r.h + 4) {
      SG.useToolOnBed(g, b, now);
      return;
    }
  }
};

SG.attachInput = function (canvas, g, nowFn) {
  canvas.addEventListener('mousedown', function (ev) {
    SG.ensureAudio();
    var rect = canvas.getBoundingClientRect();
    var x = (ev.clientX - rect.left) * SG.W / rect.width;
    var y = (ev.clientY - rect.top) * SG.H / rect.height;
    SG.handleClick(g, x, y, nowFn());
  });
  globalThis.addEventListener('keydown', function (ev) {
    SG.ensureAudio();
    if (ev.key === ' ' || ev.key.indexOf('Arrow') === 0) ev.preventDefault();
    SG.handleKey(g, ev.key, nowFn());
  });
};
