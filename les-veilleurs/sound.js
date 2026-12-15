/* The forest is synthesized locally. No audio files or network requests. */
(function () {
  'use strict';

  let ctx, white, waves, out, strings, scoreLevel, pulse, effects, woods, stream, flame, breeze;
  let music = true, sfx = true, paused = false, timer = null, sleep = null;
  let dark = 0, water = 0, fire = 0, danger = 0, lastMix = [];
  let bar = 0, nextBar = 0, nextBird = 0, nextWind = 0, nextPulse = 0;
  let nextEmber = 0, nextDrop = 0, nextCricket = 0;
  const last = Object.create(null);
  const rand = (low, high) => low + Math.random() * (high - low);
  const pos = n => Math.min(1, Math.max(0, +n || 0));
  const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);

  function gain(dest, volume) {
    const g = ctx.createGain();
    g.gain.value = volume;
    g.connect(dest);
    return g;
  }
  function filter(dest, type, frequency, q) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = frequency;
    f.Q.value = q;
    f.connect(dest);
    return f;
  }
  function panTo(dest, position) {
    if (!position || !ctx.createStereoPanner) return dest;
    const p = ctx.createStereoPanner();
    p.pan.value = position;
    p.connect(dest);
    return p;
  }
  function envelope(dest, t, volume, duration, attack, hold, pan) {
    const env = gain(panTo(dest, pan), 0);
    const v = env.gain;
    v.setValueAtTime(0, t);
    v.linearRampToValueAtTime(volume, t + attack);
    if (hold) v.linearRampToValueAtTime(volume * .84, t + hold);
    v.exponentialRampToValueAtTime(.00003, t + duration);
    return env;
  }
  // Both the pitched and the unpitched transients use the audio clock.
  function note(dest, t, freq, volume, duration, type = 'sine',
                end = freq, attack = .005, pan = 0, hold = 0) {
    const osc = ctx.createOscillator();
    if (waves[type]) osc.setPeriodicWave(waves[type]);
    else osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (end !== freq) osc.frequency.exponentialRampToValueAtTime(end, t + duration * .8);
    osc.connect(envelope(dest, t, volume, duration, attack, hold, pan));
    osc.start(t);
    osc.stop(t + duration);
  }
  function noise(dest, t, freq, volume, duration, type = 'bandpass',
                 q = .9, attack = .003, end = freq, pan = 0, hold = 0) {
    const env = envelope(dest, t, volume, duration, attack, hold, pan);
    const tone = filter(env, type, freq, q);
    if (end !== freq) {
      tone.frequency.setValueAtTime(freq, t);
      tone.frequency.exponentialRampToValueAtTime(end, t + duration * .87);
    }
    const src = ctx.createBufferSource();
    src.buffer = white;
    src.connect(tone);
    src.start(t, rand(0, 1.2));
    src.stop(t + duration);
  }
  function rustle(type, freq, q, pan, rate) {
    const level = gain(panTo(woods, pan), 0);
    const shaped = filter(level, type, freq, q);
    const loop = ctx.createBufferSource();
    loop.buffer = white;
    loop.loop = true;
    loop.playbackRate.value = rate;
    loop.connect(shaped);
    loop.start(0, rand(0, 2));
    return { level: level.gain, freq: shaped.frequency };
  }
  function prepare() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.knee.value = 12;
    limiter.ratio.value = 5;
    limiter.attack.value = .003;
    limiter.release.value = .18;
    limiter.connect(ctx.destination);
    out = gain(limiter, 0);
    effects = gain(out, sfx ? 1 : 0);
    woods = gain(effects, .88);
    pulse = gain(out, 0);
    scoreLevel = gain(filter(out, 'lowpass', 3850, .6), 0);
    strings = gain(scoreLevel, 1);
    // Warm, uneven reflections, kept away from immediate control sounds.
    const echo = ctx.createDelay(1);
    echo.delayTime.value = .382;
    const tail = filter(panTo(scoreLevel, -.31), 'lowpass', 1450, .7);
    echo.connect(tail);
    tail.connect(gain(echo, .34));
    strings.connect(gain(echo, .21));

    white = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 3.17), ctx.sampleRate);
    const data = white.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const wave = partials => ctx.createPeriodicWave(
      new Float32Array(partials.length), new Float32Array(partials));
    waves = {
      felt: wave([0, 1, .32, .12, .035, .06, .016, .018]),
      bow: wave([0, 1, .18, .24, .12, .028, .04, .009, .013]),
      reed: wave([0, 1, .03, .15, .02, .014])
    };
    breeze = rustle('bandpass', 450, .86, -.17, .81);
    stream = rustle('lowpass', 2550, .52, .26, 1.01);
    flame = rustle('bandpass', 310, .68, -.2, 1.23);
    mix(true);
  }

  // A twelve-beat guitar figure beneath a slowly shifting viola chord.
  // Pairs are [eighth note, MIDI pitch]. The second movement changes the
  // bass and answers the first melody with a much sparser high voice.
  const chords = [
    [40, 47, 55, 62], [36, 43, 52, 59], [43, 50, 59, 64], [38, 45, 54, 64],
    [45, 52, 60, 67], [40, 47, 55, 62], [36, 43, 52, 59], [35, 42, 54, 62],
    [36, 43, 52, 59], [38, 45, 54, 64], [40, 47, 55, 62], [43, 50, 59, 64],
    [33, 40, 55, 60], [36, 43, 52, 59], [38, 45, 54, 62], [40, 47, 55, 59]
  ];
  const air = [
    [0,64, 3,67, 5,71, 8,66], [0,64, 7,62, 9,59],
    [2,59, 4,62, 7,67, 10,69], [0,66, 3,64],
    [0,60, 3,64, 5,67, 8,71], [1,67, 5,66, 7,62],
    [0,64, 4,59, 6,60, 7,64], [0,62, 9,59, 10,62],
    [0,67, 7,64], [2,69, 5,66, 9,62],
    [0,71, 3,67, 5,64], [4,62, 6,64, 7,59],
    [0,60, 3,64, 8,67], [2,64, 5,62, 7,59],
    [0,57, 3,62, 5,64, 9,66], [0,64]
  ];
  function measure(t, index) {
    const c = chords[index % 16], tune = air[index % 16];
    const eighth = .368;
    const sparse = index % 32 >= 16;
    for (let i = 0; i < c.length; i++) {
      const pitch = hz(c[i]);
      note(strings, t + i * .052, pitch, i ? .013 : .023,
        6.36, 'bow', pitch * rand(.995, 1.006), rand(.74, 1.34),
        [.06, -.46, .38, -.2][i], 3.24);
    }
    // A soft low pluck anchors the changing harmony.
    note(strings, t, hz(c[1]), .041, 3.7, 'felt', hz(c[1]), .021, -.26);
    if (index % 4 !== 3) {
      const p = hz(c[2]);
      note(strings, t + eighth * 6, p, .022, 2.85, 'felt', p, .014, -.42);
    }
    for (let i = 0; i < tune.length; i += 2) {
      if (sparse && i % 4 !== 0) continue;
      const at = t + tune[i] * eighth + rand(.005, .029);
      const f = hz(tune[i + 1]);
      const vel = rand(.034, .047) * (i ? .84 : 1);
      const pan = rand(.07, .42);
      note(strings, at, f * 1.005, vel, 3.48, 'felt', f * .998, .013, pan);
      note(strings, at, f * 2.006, vel * .18, 1.3, 'sine', f * 2, .006, pan);
      if (sparse) note(strings, at, f * 2, .009, 4, 'reed', f * 2.004, .57, -.31, 1.65);
    }
  }

  function birdsong(t) {
    const f = rand(1590, 2400), pan = rand(-.88, .88);
    if (dark > .54) {
      const root = f * .22;
      note(woods, t, root, .016, .6, 'reed', root * .85, .09, pan, .18);
      note(woods, t + .69, root * .91, .017, 1.08, 'reed', root * .79, .1, pan, .34);
    } else {
      const n = Math.floor(rand(2, 5));
      for (let i = 0; i < n; i++) {
        const a = i % 2 ? f * 1.13 : f;
        const b = i === n - 1 ? f * .82 : a * rand(1.13, 1.38);
        note(woods, t, a, rand(.005, .011), rand(.105, .21), 'sine', b, .025, pan, .05);
        t += rand(.16, .29);
      }
    }
  }
  function tick() {
    if (!ctx || paused || ctx.state !== 'running') return;
    const now = ctx.currentTime, t = now + .025;
    if (music) {
      if (t + .34 > nextBar) {
        nextBar = Math.max(t, nextBar);
        measure(nextBar, bar++);
        nextBar += .368 * 12;
      }
      if (danger > .055 && t >= nextPulse) {
        const root = hz(chords[(bar + 15) % 16][0]);
        note(pulse, t, root * 1.47, .12, .49, 'bow', root * .75, .018);
        note(pulse, t + .19, root * 1.24, .073, .33, 'felt', root * .76, .014);
        nextPulse = t + 1.55 - .8 * danger;
      }
    }
    if (!sfx) return;
    if (t >= nextBird && danger < .24) {
      birdsong(t + rand(.02, .85));
      nextBird = t + (dark > .54 ? rand(12, 31) : rand(5, 14));
    }
    if (t >= nextWind) {
      breeze.freq.setTargetAtTime(rand(290, 830), now, 1.45);
      breeze.level.setTargetAtTime(rand(.028, .066), now, 1.25);
      nextWind = t + rand(2.5, 6.2);
    }
    if (fire > .075 && t >= nextEmber) {
      const p = rand(-.28, .18);
      const f = rand(1000, 3300);
      noise(woods, t, f, fire * rand(.04, .116), rand(.024, .106),
        'bandpass', 1.7, .001, f * .58, p);
      nextEmber = t + rand(.082, .68);
    }
    if (water > .15 && t >= nextDrop) {
      const f = rand(480, 1080);
      note(woods, t, f, .012 * water, .092, 'sine', f * 1.84, .008, rand(-.48, .76));
      nextDrop = t + rand(.27, 1.39);
    }
    if (dark > .32 && t >= nextCricket) {
      const f = rand(3100, 4200), p = rand(-.9, .9);
      for (let i = 0; i < 5; i++) {
        note(woods, t + i * .064, f, dark * .0035, .054, 'sine', f * 1.02, .017, p);
      }
      nextCricket = t + rand(.72, 3.2);
    }
  }

  function mix(force) {
    if (!ctx) return;
    const params = [scoreLevel.gain, pulse.gain, effects.gain, stream.level, flame.level];
    const levels = [music ? .85 - danger * .57 - dark * .07 : 0, music ? danger : 0,
      sfx ? 1 : 0, water * .128, fire * .10];
    for (let i = 0; i < levels.length; i++) {
      if (force || Math.abs(levels[i] - lastMix[i]) > .0005 || (lastMix[i] && !levels[i])) {
        params[i].setTargetAtTime(levels[i], ctx.currentTime, force ? .024 : .21);
        lastMix[i] = levels[i];
      }
    }
  }
  function scene(n, w, f, d) {
    dark = pos(n); water = pos(w); fire = pos(f); danger = pos(d);
    if (!paused) mix(false);
  }

  function power() {
    if (!ctx) return;
    clearTimeout(sleep);
    if (paused || !(music || sfx)) {
      out.gain.setTargetAtTime(0, ctx.currentTime, .02);
      clearInterval(timer);
      timer = null;
      sleep = setTimeout(() => {
        if (ctx.state === 'running') ctx.suspend().catch(() => {});
      }, 136);
      return;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (timer === null) {
      mix(true);
      out.gain.setTargetAtTime(.93, ctx.currentTime, .048);
      tick();
      timer = setInterval(tick, 149);
    }
  }
  function unlock() {
    if (!ctx) {
      try {
        prepare();
        if (!ctx) return;
        // Start a real buffer inside the gesture, also on iOS Safari.
        const first = ctx.createBufferSource();
        first.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
        first.connect(ctx.destination);
        first.start();
        nextBird = ctx.currentTime + 1.18;
        if (paused || !(music || sfx)) power();
      } catch (_) {
        ctx = null;
        return;
      }
    }
    if (!paused && (music || sfx) && (ctx.state !== 'running' || timer === null)) power();
  }
  function set(m, f) {
    music = !!m; sfx = !!f;
    if (ctx) {
      mix(true);
      power();
    }
  }
  function pause(value) {
    if (paused === !!value) return;
    paused = !!value;
    power();
  }

  function motif(t, pitches, gap, decay, volume) {
    pitches.forEach((p, i) => {
      const pitch = hz(p), at = t + i * gap;
      note(effects, at, pitch, volume, decay, 'felt', pitch, .012);
      note(effects, at, pitch * 2.01, volume * .17, decay * .58, 'sine', pitch * 2, .007);
    });
  }
  function play(name) {
    if (!ctx || paused || !sfx) return;
    const t = ctx.currentTime + .007;
    if (t - last[name] < (name === 'step' || name === 'splash' ? .136 : .048)) return;
    last[name] = t;
    const v = rand(.91, 1.08);
    const blip = (f, vol, dur, end, delay = 0, type = 'sine', attack = .004) =>
      note(effects, t + delay, f * v, vol, dur, type, end * v, attack);
    const grit = (f, vol, dur, delay = 0, end = f, q = .9, attack = .002) =>
      noise(effects, t + delay, f * v, vol, dur, 'bandpass', q, attack, end * v);
    switch (name) {
      case 'tap':
        blip(740, .05, .075, 610);
        blip(495, .046, .105, 480, .023, 'felt');
        break;
      case 'close':
        blip(525, .05, .105, 340, 0, 'felt'); grit(1300, .047, .13);
        break;
      case 'step':
        grit(238, .34, .17, 0, 122, .65, .015);
        grit(rand(1100, 2500), .079, .16, .018, 670, .72, .013);
        break;
      case 'splash':
        grit(760, .235, .29, 0, 2410, .56, .021);
        grit(3480, .08, .27, .05, 1270);
        blip(280, .035, .12, 650, .058);
        break;
      case 'pick':
        grit(2460, .089, .124, 0, 840);
        blip(468, .06, .119, 650, .008, 'felt');
        blip(840, .048, .235, 845, .07);
        break;
      case 'wood':
        grit(1080, .29, .156, 0, 471);
        blip(204, .128, .18, 121, .006, 'bow');
        blip(398, .067, .097, 314);
        grit(2120, .121, .093, .093, 1680);
        break;
      case 'stone':
        grit(1700, .21, .16, 0, 680, .62);
        blip(323, .112, .168, 269, 0, 'felt');
        blip(1473, .044, .419, 1460);
        blip(2031, .025, .276, 2019, .008);
        break;
      case 'eat':
        grit(1857, .17, .19, 0, 760);
        grit(2410, .125, .097, .12, 817);
        blip(299, .055, .185, 143, .18, 'reed', .025);
        break;
      case 'heal':
        grit(1040, .118, .454, 0, 2380, .94, .106);
        motif(t, [64, 71, 76], .089, .69, .053);
        break;
      case 'build':
        [0, .161, .31].forEach((dt, i) => {
          grit(1100 + i * 320, .21, .152, dt, 584);
          blip(195 + i * 54, .093, .159, 146, dt, 'bow');
        });
        motif(t + .412, [59, 64, 67], .072, .81, .052);
        break;
      case 'quest': motif(t, [59, 64, 67, 74], .103, 1.15, .071); break;
      case 'level': motif(t, [52, 59, 64, 67, 71, 76], .084, 1.42, .076); break;
      case 'hurt':
        grit(405, .39, .35, 0, 124, .62);
        blip(145, .16, .362, 58, 0, 'bow');
        blip(215, .069, .28, 99, .029, 'reed', .018);
        break;
      case 'swing':
        grit(640, .194, .235, 0, 2490, .62, .048);
        break;
      case 'hit':
        grit(1130, .265, .17, 0, 286, .69);
        blip(186, .156, .207, 72, .003, 'felt');
        grit(2470, .11, .143, .05, 870);
        break;
      case 'kill':
        grit(790, .212, .65, 0, 213, .6);
        blip(163, .114, .539, 45, .012, 'bow', .018);
        grit(231, .417, .325, .26, 108);
        break;
      case 'roar':
        grit(338, .348, 1.21, 0, 121, .75, .123);
        blip(108, .096, .94, 59, 0, 'bow', .136);
        blip(119, .086, .91, 55, .045, 'bow', .154);
        blip(208, .042, .74, 95, .115, 'reed', .117);
        break;
      case 'dodge':
        grit(1270, .267, .435, 0, 248, .6, .061);
        grit(323, .267, .209, .225, 160);
        break;
      case 'chest':
        grit(1100, .211, .135);
        blip(309, .075, .224, 242, 0, 'bow');
        grit(560, .238, .32, .139, 980);
        motif(t + .175, [64, 71], .094, .87, .059);
        break;
      case 'radio':
        grit(1890, .170, .49, 0, 2130, 1.05, .028);
        grit(2180, .146, .24, .46, 1130);
        blip(775, .045, .293, 768, .184, 'reed');
        blip(1022, .047, .345, 1019, .362, 'reed');
        break;
      case 'death':
        blip(105, .135, 1.73, 42, 0, 'bow', .046);
        motif(t, [64, 59, 55, 52, 47], .236, 1.85, .071);
        break;
      case 'win':
        motif(t, [52, 59, 64, 67, 71, 74, 79], .141, 2.33, .082);
        motif(t + 1.34, [62, 67, 71, 76], .092, 2.9, .073);
        break;
    }
  }
  window.Sound = { unlock, set, pause, scene, play };
})();
