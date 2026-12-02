// Sunpatch Garden — entry point. Wires the canvas, input and the frame
// loop together. With ?shot=<name> the game renders one frozen staged
// state (see shots.js) instead of running, so screenshots are exact.
var SG = globalThis.SG || (globalThis.SG = {});

SG.boot = function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var params = new URLSearchParams(globalThis.location.search);
  var shotName = params.get('shot');
  var status = document.getElementById('status');

  if (shotName && SG.SHOTS[shotName]) {
    var staged = SG.SHOTS[shotName]();
    SG.drawScene(ctx, staged, 1000);
    if (status) status.textContent = 'Sunpatch Garden screenshot state: ' + shotName;
    return;
  }

  var seedParam = parseInt(params.get('seed') || '20261202', 10);
  var g = SG.newGame(isNaN(seedParam) ? 20261202 : seedParam);
  SG.setToast(g, 'Welcome to Sunpatch Garden — plant, water, end the day.', 0);
  g.toast.until = 6000;
  SG.attachInput(canvas, g, function () { return performance.now(); });
  if (status) status.textContent = 'Sunpatch Garden ready. Plant seeds, water them, end the day to grow.';

  var frame = function (t) {
    if (g.watering && t > (g.wateringUntil || 0)) g.watering = false;
    SG.drawScene(ctx, g, t);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', SG.boot);
  else SG.boot();
}
