// Sunpatch Garden — deterministic staged states for the screenshots.
// Each state is a real game state built with the game's own data and
// rendered by the game's own drawing code, frozen on one settled frame
// so the capture shows the arranged moment exactly.
var SG = globalThis.SG || (globalThis.SG = {});

SG.setBed = function (g, i, cropId, growth, moisture, fertility) {
  var bed = g.beds[i];
  bed.crop = cropId;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.fertility = fertility === undefined ? 2 : fertility;
  bed.wilt = 0;
  bed.plantedAt = 0;
};

SG.shotCover = function () {
  var g = SG.newGame(20261202);
  g.day = 9; // Summer 3
  g.weather = 'sunny';
  g.coins = 86;
  SG.setBed(g, 0, 'melon', 7, 72, 2);      // mature
  SG.setBed(g, 1, 'pepper', 4.2, 64, 3);   // budding
  SG.setBed(g, 2, 'sunberry', 1.6, 58, 2); // leafy
  SG.setBed(g, 3, 'carrot', 0.8, 66, 3);   // sprout
  SG.setBed(g, 4, 'turnip', 0, 80, 2);     // seed
  SG.setBed(g, 5, 'sunberry', 3, 85, 3);   // mature, being watered
  SG.setBed(g, 6, 'kale', 2.4, 52, 2);     // leafy
  SG.setBed(g, 7, 'melon', 4.8, 61, 1);    // budding
  SG.setBed(g, 8, 'pepper', 1.2, 70, 2);   // sprout
  SG.setBed(g, 9, 'carrot', 4, 74, 3);     // mature
  SG.setBed(g, 10, 'kale', 0, 68, 2);      // seed
  SG.setBed(g, 11, 'turnip', 1.1, 63, 2);  // leafy
  g.seeds = { turnip: 5, sunberry: 3, carrot: 4, kale: 2, pepper: 2, melon: 1 };
  g.harvest = { turnip: 4, sunberry: 3, carrot: 2, kale: 0, pepper: 1, melon: 0 };
  g.order = { crop: 'sunberry', qty: 3, reward: 53 };
  g.tool = 'water';
  g.cursor = 5;
  g.watering = true;
  SG.setToast(g, 'Watered. The soil darkens and drinks it in.', 0);
  g.toast.until = 100000;
  return g;
};

SG.shotPlant = function () {
  var g = SG.newGame(20261202);
  g.day = 0; // Spring 1
  g.weather = 'sunny';
  g.coins = 20;
  SG.setBed(g, 0, 'turnip', 0, 78, 3);
  SG.setBed(g, 1, 'carrot', 0.5, 70, 3);
  SG.setBed(g, 4, 'sunberry', 0, 82, 3);
  g.beds[2].moisture = 60;
  g.beds[5].moisture = 45;
  g.tool = 'plant';
  g.seedSel = 'turnip';
  g.cursor = 4;
  SG.setToast(g, 'Plant seeds, then water them. End the day to grow.', 0);
  g.toast.until = 100000;
  return g;
};

SG.shotHarvest = function () {
  var g = SG.newGame(20261202);
  g.day = 18; // Autumn 5
  g.weather = 'cloudy';
  g.coins = 132;
  SG.setBed(g, 0, 'melon', 7, 66, 2);
  SG.setBed(g, 1, 'carrot', 4, 71, 3);
  SG.setBed(g, 2, 'sunberry', 3, 58, 2);
  SG.setBed(g, 3, 'pepper', 4.4, 62, 2);
  SG.setBed(g, 4, 'turnip', 2, 77, 3);
  SG.setBed(g, 5, 'kale', 2.6, 55, 2);
  SG.setBed(g, 6, 'melon', 5.1, 60, 1);
  SG.setBed(g, 7, 'carrot', 1.5, 69, 3);
  SG.setBed(g, 8, 'sunberry', 2.1, 64, 2);
  SG.setBed(g, 9, 'pepper', 6, 73, 2);
  SG.setBed(g, 10, 'turnip', 0.7, 81, 3);
  SG.setBed(g, 11, 'kale', 5, 67, 2);
  g.seeds = { turnip: 6, sunberry: 2, carrot: 5, kale: 3, pepper: 1, melon: 2 };
  g.harvest = { turnip: 5, sunberry: 4, carrot: 6, kale: 2, pepper: 3, melon: 2 };
  g.order = { crop: 'carrot', qty: 3, reward: 43 };
  g.tool = 'harvest';
  g.cursor = 0;
  SG.setToast(g, 'Harvested Moon Melon (+1 to the basket).', 0);
  g.toast.until = 100000;
  return g;
};

SG.shotSeason = function () {
  var g = SG.newGame(20261202);
  g.day = 22; // Winter 2
  g.weather = 'snow';
  g.coins = 118;
  SG.setBed(g, 0, 'kale', 5, 64, 3);
  SG.setBed(g, 1, 'kale', 2.8, 58, 2);
  SG.setBed(g, 2, 'carrot', 1.8, 52, 2);
  SG.setBed(g, 3, 'turnip', 0.6, 60, 3);
  SG.setBed(g, 4, 'kale', 4.1, 66, 2);
  SG.setBed(g, 5, 'sunberry', 1.2, 48, 1);
  SG.setBed(g, 6, 'kale', 0, 70, 3);
  SG.setBed(g, 7, 'melon', 3.4, 55, 1);
  SG.setBed(g, 8, 'carrot', 4, 62, 2);
  SG.setBed(g, 9, 'kale', 3.5, 61, 3);
  SG.setBed(g, 10, 'pepper', 2.2, 50, 1);
  SG.setBed(g, 11, 'turnip', 2, 68, 2);
  g.seeds = { turnip: 3, sunberry: 1, carrot: 2, kale: 6, pepper: 0, melon: 1 };
  g.harvest = { turnip: 2, sunberry: 0, carrot: 3, kale: 4, pepper: 0, melon: 1 };
  g.order = { crop: 'kale', qty: 3, reward: 58 };
  g.tool = 'water';
  g.cursor = 4;
  g.summary = {
    title: 'Winter 2 · Year 1',
    lines: [
      '9 crops grew overnight.',
      '2 reached maturity — ready to harvest.',
      'Winter has arrived. Only Frost Kale truly thrives now.',
      'Tomorrow looks sunny.',
    ],
  };
  return g;
};

SG.SHOTS = {
  cover: SG.shotCover,
  plant: SG.shotPlant,
  harvest: SG.shotHarvest,
  season: SG.shotSeason,
};
