// Sunpatch Garden — synthesized sound effects. No audio files: every
// sound is a few WebAudio oscillators or a noise burst, created on the
// first user gesture so the page stays silent until played.
var SG = globalThis.SG || (globalThis.SG = {});

SG.audioCtx = null;

SG.ensureAudio = function () {
  if (SG.audioCtx) return SG.audioCtx;
  try {
    var AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (AC) SG.audioCtx = new AC();
  } catch (e) { SG.audioCtx = null; }
  return SG.audioCtx;
};

SG.tone = function (freq, dur, type, gain, slideTo) {
  var ctx = SG.ensureAudio();
  if (!ctx) return;
  var osc = ctx.createOscillator();
  var g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  g.gain.setValueAtTime(gain || 0.12, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
};

SG.noiseBurst = function (dur, freq) {
  var ctx = SG.ensureAudio();
  if (!ctx) return;
  var len = Math.floor(ctx.sampleRate * dur);
  var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  var data = buffer.getChannelData(0);
  for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  var src = ctx.createBufferSource();
  src.buffer = buffer;
  var filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq || 900;
  var g = ctx.createGain();
  g.gain.value = 0.14;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start();
};

SG.soundPlant = function () { SG.tone(320, 0.12, 'triangle', 0.1, 180); };
SG.soundWater = function () { SG.noiseBurst(0.35, 700); SG.tone(500, 0.2, 'sine', 0.04, 300); };
SG.soundHarvest = function () { SG.tone(660, 0.12, 'triangle', 0.1); setTimeout(function () { SG.tone(880, 0.16, 'triangle', 0.09); }, 70); };
SG.soundCoin = function () { SG.tone(990, 0.09, 'square', 0.05); setTimeout(function () { SG.tone(1320, 0.14, 'square', 0.045); }, 60); };
SG.soundDay = function () { SG.tone(392, 0.25, 'sine', 0.08); setTimeout(function () { SG.tone(523, 0.3, 'sine', 0.07); }, 120); };
SG.soundFail = function () { SG.tone(180, 0.16, 'sawtooth', 0.05, 120); };
