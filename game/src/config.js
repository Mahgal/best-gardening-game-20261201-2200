// Sunpatch Garden — crop catalogue, seasons and layout constants.
// Every crop is an original invention: its own growth schedule, water
// appetite, price and the season that rewards it, so "plant fast now"
// and "plant what the coming season loves" are genuinely different plays.
var SG = globalThis.SG || (globalThis.SG = {});

SG.W = 1280;
SG.H = 720;
SG.BED_COLS = 4;
SG.BED_ROWS = 3;
SG.DAYS_PER_SEASON = 7;
SG.WIN_COINS = 150;

SG.SEASONS = [
  { id: 'spring', label: 'Spring', tint: '#a8d08d', sky: '#bfe3f2', dry: 20 },
  { id: 'summer', label: 'Summer', tint: '#f2c94c', sky: '#a5dcf5', dry: 30 },
  { id: 'autumn', label: 'Autumn', tint: '#e08e45', sky: '#cfe0ea', dry: 22 },
  { id: 'winter', label: 'Winter', tint: '#bcd6e8', sky: '#d7e6f2', dry: 12 },
];

SG.CROPS = [
  { id: 'turnip',  name: 'Pearl Turnip', days: 2, seed: 2, sell: 5,  need: 30, bonus: 'spring',
    leaf: '#57a773', fruit: '#f7f3e3', accent: '#9b7ede', blurb: 'Fast and forgiving' },
  { id: 'sunberry', name: 'Sunberry',    days: 3, seed: 4, sell: 11, need: 45, bonus: 'summer',
    leaf: '#3e8914', fruit: '#ffd23f', accent: '#f4a259', blurb: 'Sweet summer berries' },
  { id: 'carrot',  name: 'Amber Carrot', days: 4, seed: 3, sell: 9,  need: 40, bonus: 'autumn',
    leaf: '#5da85f', fruit: '#f08c2e', accent: '#c96f1e', blurb: 'Steady autumn roots' },
  { id: 'kale',    name: 'Frost Kale',   days: 5, seed: 4, sell: 12, need: 35, bonus: 'winter',
    leaf: '#2e7d6b', fruit: '#7fc8a9', accent: '#cfe8dd', blurb: 'Thrives in the cold' },
  { id: 'pepper',  name: 'Ember Pepper', days: 6, seed: 6, sell: 18, need: 55, bonus: 'summer',
    leaf: '#2f7d32', fruit: '#e23b3b', accent: '#ff8c42', blurb: 'Thirsty, fiery, dear' },
  { id: 'melon',   name: 'Moon Melon',   days: 7, seed: 8, sell: 26, need: 60, bonus: 'autumn',
    leaf: '#4c956c', fruit: '#8fd0a8', accent: '#dce9b8', blurb: 'Slow, heavy, precious' },
];

SG.cropById = function (id) {
  for (var i = 0; i < SG.CROPS.length; i++) if (SG.CROPS[i].id === id) return SG.CROPS[i];
  return null;
};

SG.seasonOf = function (day) {
  return SG.SEASONS[Math.floor(day / SG.DAYS_PER_SEASON) % 4];
};

SG.dayLabel = function (day) {
  var season = SG.seasonOf(day);
  var inSeason = (day % SG.DAYS_PER_SEASON) + 1;
  var year = Math.floor(day / (SG.DAYS_PER_SEASON * 4)) + 1;
  return season.label + ' ' + inSeason + ' · Year ' + year;
};

// Growth stages: 0 seed, 1 sprout, 2 leafy, 3 budding, 4 mature.
SG.STAGE_LABELS = ['Seed', 'Sprout', 'Leafy', 'Budding', 'Mature'];

SG.stageOf = function (bed) {
  if (!bed.crop) return -1;
  var crop = SG.cropById(bed.crop);
  var f = bed.growth / crop.days;
  if (f >= 1) return 4;
  if (f >= 0.67) return 3;
  if (f >= 0.34) return 2;
  if (f > 0) return 1;
  return 0;
};
