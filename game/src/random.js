// Sunpatch Garden — seeded randomness. Weather and orders derive from
// the day number alone, so a given seed always grows the same year and
// screenshot states render identically on every run.
var SG = globalThis.SG || (globalThis.SG = {});

SG.mulberry32 = function (seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

SG.weatherFor = function (seedBase, day) {
  var rng = SG.mulberry32(seedBase + day * 7919);
  var r = rng();
  var season = SG.seasonOf(day).id;
  if (season === 'winter') return r < 0.3 ? 'snow' : (r < 0.55 ? 'cloudy' : 'sunny');
  if (r < 0.24) return 'rain';
  if (r < 0.45) return 'cloudy';
  return 'sunny';
};

SG.WEATHER_LABELS = { sunny: 'Sunny', cloudy: 'Cloudy', rain: 'Rain', snow: 'Snow' };

SG.orderFor = function (seedBase, orderNo) {
  var rng = SG.mulberry32(seedBase * 31 + orderNo * 104729);
  var crop = SG.CROPS[Math.floor(rng() * SG.CROPS.length)];
  var qty = 2 + Math.floor(rng() * 3);
  var reward = Math.round(crop.sell * qty * 1.6);
  return { crop: crop.id, qty: qty, reward: reward };
};
