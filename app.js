/* For You — interactions, sky, and a small bossa nova */
(function () {
  'use strict';

  var DEFAULTS = {
    herName: 'Wajan',
    yourName: '',
    togetherSince: '',
    herBirthday: '',
    notes: ['You are loved.'],
    reasons: ['Everything about you.'],
    letter: ['I love you.']
  };
  var C = Object.assign({}, DEFAULTS, window.CONFIG || {});
  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- names ---------- */
  var name = (C.herName || '').trim() || 'Wajan';
  $('herName').textContent = name;
  document.title = 'For ' + name;
  $('letterOpen').textContent = 'For ' + name + ',';

  var yourName = (C.yourName || '').trim();
  $('signature').textContent = yourName ? '— always, ' + yourName : '— always';

  /* ---------- the letter ---------- */
  var letterBox = $('letterText');
  (C.letter && C.letter.length ? C.letter : DEFAULTS.letter).forEach(function (para) {
    var p = document.createElement('p');
    p.textContent = para;
    letterBox.appendChild(p);
  });

  /* ---------- note for today ---------- */
  var notes = (C.notes && C.notes.length) ? C.notes.slice() : DEFAULTS.notes.slice();
  var noteEl = $('dailyNote');
  var dateEl = $('todayDate');

  var now = new Date();
  var dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  var noteIndex = dayOfYear % notes.length;

  dateEl.textContent = now.toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long'
  });

  function showNote(i, animate) {
    noteEl.textContent = notes[i % notes.length];
    if (animate && !reduced) {
      noteEl.classList.remove('swap');
      void noteEl.offsetWidth;
      noteEl.classList.add('swap');
    }
  }
  showNote(noteIndex, false);

  $('anotherNote').addEventListener('click', function () {
    noteIndex = (noteIndex + 1) % notes.length;
    showNote(noteIndex, true);
  });

  /* ---------- reasons ---------- */
  var reasons = (C.reasons && C.reasons.length) ? C.reasons : DEFAULTS.reasons;
  var rIndex = 0;
  var rText = $('reasonText');
  var rNum = $('reasonIndex');
  var dots = $('dots');

  reasons.forEach(function (_, i) {
    var d = document.createElement('i');
    if (i === 0) d.className = 'on';
    dots.appendChild(d);
  });

  function showReason(i, animate) {
    rText.textContent = reasons[i];
    rNum.textContent = ('0' + (i + 1)).slice(-2);
    Array.prototype.forEach.call(dots.children, function (d, k) {
      d.className = k === i ? 'on' : '';
    });
    if (animate && !reduced) {
      rText.classList.remove('swap');
      void rText.offsetWidth;
      rText.classList.add('swap');
    }
  }
  showReason(0, false);

  $('reasonCard').addEventListener('click', function () {
    rIndex = (rIndex + 1) % reasons.length;
    showReason(rIndex, true);
  });

  /* ---------- her day ---------- */
  (function () {
    var bday = (C.herBirthday || '').trim();
    if (!bday) return;
    $('birthday').hidden = false;
    $('bdayDate').textContent = bday;
  })();

  /* ---------- us, so far ---------- */
  (function () {
    var raw = (C.togetherSince || '').trim();
    var start = raw ? new Date(/T/.test(raw) ? raw : raw + 'T00:00:00') : null;
    if (!start || isNaN(start.getTime())) return;
    $('together').hidden = false;

    var daysEl = $('days'), clockEl = $('clock'), labelEl = $('daysLabel');
    function pad(n) { return ('0' + n).slice(-2); }
    function tick() {
      var ms = Date.now() - start.getTime();
      if (ms < 0) {
        daysEl.textContent = '0';
        labelEl.textContent = 'and counting down';
        clockEl.textContent = '';
        return;
      }
      var d = Math.floor(ms / 86400000);
      var h = Math.floor(ms / 3600000) % 24;
      var m = Math.floor(ms / 60000) % 60;
      var s = Math.floor(ms / 1000) % 60;
      daysEl.textContent = d.toLocaleString('en-GB');
      labelEl.textContent = d === 1 ? 'day' : 'days';
      clockEl.textContent = pad(h) + 'h ' + pad(m) + 'm ' + pad(s) + 's';
    }
    tick();
    setInterval(tick, 1000);
  })();

  /* ---------- the moon ---------- */
  var moon = $('moon');
  function toggleMoon() { moon.classList.toggle('open'); }
  moon.addEventListener('click', toggleMoon);
  moon.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleMoon(); }
  });

  /* ---------- envelope ---------- */
  var env = $('envelope');
  env.addEventListener('click', function () {
    var open = env.classList.toggle('open');
    env.setAttribute('aria-expanded', open ? 'true' : 'false');
    $('letterBody').hidden = !open;
    $('envHint').textContent = open ? 'tap to close' : 'tap to open';
    if (open) {
      setTimeout(function () {
        $('letterBody').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      }, 420);
    }
  });

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(reveals, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add('in'); });
  }

  /* ---------- the sky: stars and fireflies ---------- */
  (function () {
    var cv = $('sky');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var stars = [], flies = [];

    function build() {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.floor(w * dpr); cv.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = Math.min(150, Math.round(w * h / 7000));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.1 + 0.25,
          a: Math.random() * 0.5 + 0.15,
          tw: Math.random() * 0.012 + 0.003,
          ph: Math.random() * Math.PI * 2
        });
      }
      flies = [];
      var fCount = Math.min(10, Math.round(w / 42));
      for (var j = 0; j < fCount; j++) {
        flies.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 0.75 + 0.45,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.13,
          ph: Math.random() * Math.PI * 2,
          sp: Math.random() * 0.012 + 0.005
        });
      }
    }

    var t = 0;
    function draw() {
      t += 1;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var a = s.a + Math.sin(t * s.tw + s.ph) * 0.22;
        if (a < 0.04) a = 0.04;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245,230,200,' + a.toFixed(3) + ')';
        ctx.fill();
      }
      for (var j = 0; j < flies.length; j++) {
        var f = flies[j];
        f.x += f.vx; f.y += f.vy;
        if (f.x < -20) f.x = w + 20;
        if (f.x > w + 20) f.x = -20;
        if (f.y < -20) f.y = h + 20;
        if (f.y > h + 20) f.y = -20;
        var glow = 0.11 + Math.sin(t * f.sp + f.ph) * 0.09;
        var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 3.2);
        g.addColorStop(0, 'rgba(240,217,168,' + glow.toFixed(3) + ')');
        g.addColorStop(1, 'rgba(240,217,168,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,246,225,' + Math.min(.85, glow + 0.22).toFixed(3) + ')';
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    var raf = null;
    build();
    if (!reduced) draw();
    else {
      // one static frame
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245,230,200,' + s.a.toFixed(3) + ')'; ctx.fill();
      }
    }

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (raf) cancelAnimationFrame(raf);
        build();
        if (!reduced) draw();
      }, 220);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = null; } }
      else if (!reduced && !raf) draw();
    });
  })();

  /* ---------- a small bossa nova, made in the browser ---------- */
  (function () {
    var btn = $('sound'), label = $('soundLabel');
    var actx = null, master = null, timer = null, next = 0, step = 0, on = false;
    var bpm = 88, beat = 60 / bpm;
    var prog = [
      { bass: 38, chord: [50, 54, 57, 61] }, // Dmaj7
      { bass: 35, chord: [47, 50, 54, 57] }, // Bm7
      { bass: 31, chord: [43, 47, 50, 54] }, // Gmaj7
      { bass: 33, chord: [45, 49, 52, 55] }  // A7
    ];
    var stabs = [0, 3, 5, 7];
    var noise = null;

    function freq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

    function pluck(f, t, dur, vol, type) {
      var o1 = actx.createOscillator(), o2 = actx.createOscillator();
      var g = actx.createGain(), g2 = actx.createGain(), lp = actx.createBiquadFilter();
      o1.type = type || 'triangle'; o2.type = 'sine';
      o1.frequency.value = f; o2.frequency.value = f * 2.005;
      g2.gain.value = 0.22;
      lp.type = 'lowpass'; lp.frequency.value = 2500;
      o1.connect(g); o2.connect(g2); g2.connect(g);
      g.connect(lp); lp.connect(master);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o1.start(t); o2.start(t);
      o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
    }

    function shaker(t, vol) {
      if (!noise) return;
      var src = actx.createBufferSource(), hp = actx.createBiquadFilter(), g = actx.createGain();
      src.buffer = noise;
      hp.type = 'highpass'; hp.frequency.value = 5200;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      src.connect(hp); hp.connect(g); g.connect(master);
      src.start(t); src.stop(t + 0.12);
    }

    function playStep(i, t) {
      var s = i % 8, bar = Math.floor(i / 8) % 4, ch = prog[bar];
      if (s === 0) pluck(freq(ch.bass), t, 1.5, 0.20, 'sine');
      if (s === 4) pluck(freq(ch.bass + 7), t, 1.1, 0.10, 'sine');
      if (stabs.indexOf(s) > -1) {
        for (var k = 0; k < ch.chord.length; k++) {
          pluck(freq(ch.chord[k]), t + k * 0.013, 0.6, 0.062, 'triangle');
        }
      }
      if (s === 6 && bar % 2 === 1) pluck(freq(ch.chord[3] + 12), t, 0.9, 0.05, 'sine');
      shaker(t, s % 2 ? 0.028 : 0.045);
    }

    function scheduler() {
      while (next < actx.currentTime + 0.35) {
        playStep(step, next);
        next += beat / 2;
        step++;
      }
    }

    function start() {
      if (!actx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        actx = new AC();
        master = actx.createGain();
        master.gain.value = 0;
        master.connect(actx.destination);
        var len = Math.floor(actx.sampleRate * 0.4);
        noise = actx.createBuffer(1, len, actx.sampleRate);
        var data = noise.getChannelData(0);
        for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      if (actx.state === 'suspended') actx.resume();
      master.gain.cancelScheduledValues(actx.currentTime);
      master.gain.setValueAtTime(master.gain.value, actx.currentTime);
      master.gain.linearRampToValueAtTime(0.34, actx.currentTime + 1.4);
      next = actx.currentTime + 0.12;
      step = 0;
      scheduler();
      timer = setInterval(scheduler, 90);
    }

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      if (actx && master) {
        master.gain.cancelScheduledValues(actx.currentTime);
        master.gain.setValueAtTime(master.gain.value, actx.currentTime);
        master.gain.linearRampToValueAtTime(0.0001, actx.currentTime + 0.5);
      }
    }

    btn.addEventListener('click', function () {
      on = !on;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      label.textContent = on ? 'pause' : 'bossa';
      if (on) start(); else stop();
    });
  })();

  /* ---------- offline ---------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
