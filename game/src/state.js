// Sunpatch Garden — garden state and the day cycle. This file is pure
// logic (no DOM), so the whole loop can be simulated headlessly: plant,
// water, end the day, and soil moisture and fertility carry over, which
// is what makes yesterday's watering matter.
var SG = globalThis.SG || (globalThis.SG = {});

SG.newBed = function () {
  return { crop: null, growth: 0, moisture: 55, fertility: 2, wilt: 0, plantedAt: 0 };
};

SG.newGame = function (seedBase) {
  var beds = [];
  for (var i = 0; i < SG.BED_COLS * SG.BED_ROWS; i++) beds.push(SG.newBed());
  var seeds = {};
  var harvest = {};
  SG.CROPS.forEach(function (c) { seeds[c.id] = 0; harvest[c.id] = 0; });
  seeds.turnip = 4; seeds.carrot = 3; seeds.sunberry = 2;
  seeds.kale = 2; seeds.pepper = 1; seeds.melon = 1;
  return {
    seedBase: seedBase || 20261202,
    day: 0,
    coins: 20,
    beds: beds,
    seeds: seeds,
    harvest: harvest,
    tool: 'plant',
    seedSel: 'turnip',
    cursor: 0,
    orderNo: 0,
    order: SG.orderFor(seedBase || 20261202, 0),
    weather: SG.weatherFor(seedBase || 20261202, 0),
    toast: null,
    summary: null,
    help: false,
    won: false,
    particles: [],
    floats: [],
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0 },
  };
};

SG.setToast = function (g, text, now) {
  g.toast = { text: text, until: (now || 0) + 2600 };
};

SG.plantBed = function (g, i, now) {
  var bed = g.beds[i];
  if (bed.crop) { SG.setToast(g, 'That bed is already growing.', now); return false; }
  if (g.seeds[g.seedSel] <= 0) { SG.setToast(g, 'No ' + SG.cropById(g.seedSel).name + ' seeds — buy more.', now); return false; }
  g.seeds[g.seedSel]--;
  bed.crop = g.seedSel;
  bed.growth = 0;
  bed.wilt = 0;
  bed.plantedAt = now || 0;
  g.stats.planted++;
  SG.setToast(g, 'Planted ' + SG.cropById(g.seedSel).name + '. Water it to help it grow.', now);
  return true;
};

SG.waterBed = function (g, i, now) {
  var bed = g.beds[i];
  bed.moisture = Math.min(100, bed.moisture + 45);
  g.stats.watered++;
  SG.setToast(g, bed.crop ? 'Watered. The soil darkens and drinks it in.' : 'Watered the empty bed — ready for seeds.', now);
  return true;
};

SG.harvestBed = function (g, i, now) {
  var bed = g.beds[i];
  if (!bed.crop) { SG.setToast(g, 'Nothing to harvest there yet.', now); return false; }
  if (SG.stageOf(bed) < 4) { SG.setToast(g, SG.cropById(bed.crop).name + ' is still ' + SG.STAGE_LABELS[SG.stageOf(bed)].toLowerCase() + '.', now); return false; }
  var crop = SG.cropById(bed.crop);
  g.harvest[crop.id]++;
  g.stats.harvested++;
  bed.crop = null;
  bed.growth = 0;
  bed.wilt = 0;
  bed.fertility = Math.max(0, bed.fertility - 1);
  SG.setToast(g, 'Harvested ' + crop.name + ' (+1 to the basket).', now);
  return true;
};

SG.applyTool = function (g, i, now) {
  g.cursor = i;
  if (g.tool === 'plant') return SG.plantBed(g, i, now);
  if (g.tool === 'water') return SG.waterBed(g, i, now);
  return SG.harvestBed(g, i, now);
};

SG.buySeeds = function (g, cropId, now) {
  var crop = SG.cropById(cropId);
  var pack = 3;
  var cost = crop.seed * pack;
  if (g.coins < cost) { SG.setToast(g, 'Not enough coins for ' + crop.name + ' seeds.', now); return false; }
  g.coins -= cost;
  g.seeds[cropId] += pack;
  g.seedSel = cropId;
  SG.setToast(g, 'Bought ' + pack + ' ' + crop.name + ' seeds for ' + cost + ' coins.', now);
  return true;
};

SG.harvestValue = function (g) {
  var total = 0;
  SG.CROPS.forEach(function (c) { total += g.harvest[c.id] * c.sell; });
  return total;
};

SG.sellAll = function (g, now) {
  var value = SG.harvestValue(g);
  if (value <= 0) { SG.setToast(g, 'The basket is empty — harvest something first.', now); return false; }
  SG.CROPS.forEach(function (c) { g.harvest[c.id] = 0; });
  g.coins += value;
  g.stats.earned += value;
  SG.setToast(g, 'Sold the harvest for ' + value + ' coins.', now);
  SG.checkWin(g, now);
  return true;
};

SG.orderReady = function (g) {
  return g.harvest[g.order.crop] >= g.order.qty;
};

SG.fulfilOrder = function (g, now) {
  if (!SG.orderReady(g)) {
    var c = SG.cropById(g.order.crop);
    SG.setToast(g, 'Order needs ' + g.order.qty + ' ' + c.name + ' — you have ' + g.harvest[c.id] + '.', now);
    return false;
  }
  g.harvest[g.order.crop] -= g.order.qty;
  g.coins += g.order.reward;
  g.stats.earned += g.order.reward;
  SG.setToast(g, 'Order complete: +' + g.order.reward + ' coins.', now);
  g.orderNo++;
  g.order = SG.orderFor(g.seedBase, g.orderNo);
  SG.checkWin(g, now);
  return true;
};

SG.checkWin = function (g, now) {
  if (!g.won && g.coins >= SG.WIN_COINS) {
    g.won = true;
    SG.setToast(g, 'You reached ' + SG.WIN_COINS + ' coins — a thriving garden! Keep growing.', now);
  }
};

// One night passes: weather moves moisture, crops grow by what the soil
// can give them, seasons speed or slow them, empty beds recover.
SG.endDay = function (g, now) {
  var season = SG.seasonOf(g.day);
  var lines = [];
  var matured = 0;
  var grew = 0;
  var withered = 0;
  var weather = SG.weatherFor(g.seedBase, g.day);
  g.beds.forEach(function (bed) {
    if (weather === 'rain') bed.moisture = Math.min(100, bed.moisture + 35);
    if (weather === 'snow') bed.moisture = Math.min(100, bed.moisture + 10);
    bed.moisture = Math.max(0, bed.moisture - season.dry);
    if (!bed.crop) {
      bed.fertility = Math.min(3, bed.fertility + 1);
      return;
    }
    var crop = SG.cropById(bed.crop);
    var gain = 0;
    if (bed.moisture >= crop.need) gain = 1;
    else if (bed.moisture >= crop.need - 20) gain = 0.5;
    if (gain > 0) {
      if (season.id === crop.bonus) gain += 0.5;
      if (season.id === 'winter' && crop.bonus !== 'winter') gain *= 0.5;
      gain *= 0.85 + 0.1 * bed.fertility;
      var wasMature = SG.stageOf(bed) >= 4;
      bed.growth += gain;
      bed.wilt = 0;
      grew++;
      if (!wasMature && SG.stageOf(bed) >= 4) matured++;
    } else {
      bed.wilt++;
      if (bed.wilt >= 2) {
        bed.crop = null;
        bed.growth = 0;
        bed.wilt = 0;
        withered++;
      }
    }
  });
  g.day++;
  g.weather = SG.weatherFor(g.seedBase, g.day);
  var newSeason = SG.seasonOf(g.day);
  lines.push(grew + ' crop' + (grew === 1 ? '' : 's') + ' grew overnight.');
  if (matured > 0) lines.push(matured + ' reached maturity — ready to harvest.');
  if (withered > 0) lines.push(withered + ' withered for want of water.');
  if (weather === 'rain') lines.push('Rain soaked every bed.');
  if (newSeason.id !== season.id) lines.push(newSeason.label + ' has arrived. ' + SG.seasonHint(newSeason.id));
  lines.push('Tomorrow looks ' + SG.WEATHER_LABELS[g.weather].toLowerCase() + '.');
  g.summary = { title: SG.dayLabel(g.day), lines: lines };
  return g.summary;
};

SG.seasonHint = function (seasonId) {
  if (seasonId === 'spring') return 'Pearl Turnips love this season.';
  if (seasonId === 'summer') return 'Sunberries and Ember Peppers race ahead.';
  if (seasonId === 'autumn') return 'Amber Carrots and Moon Melons shine.';
  return 'Only Frost Kale truly thrives now.';
};
