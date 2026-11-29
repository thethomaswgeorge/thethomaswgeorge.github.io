// Draw compass tick marks around the profile photo and keep the footer year current.
(function () {
  var ticks = document.querySelector('.dial__ticks');
  if (ticks) {
    var ns = 'http://www.w3.org/2000/svg';
    for (var deg = 0; deg < 360; deg += 10) {
      if (deg % 90 === 0) continue; // cardinal letters sit here
      var major = deg % 30 === 0;
      var rad = (deg - 90) * Math.PI / 180;
      var r1 = 112, r2 = major ? 100 : 105;
      var line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', 120 + r1 * Math.cos(rad));
      line.setAttribute('y1', 120 + r1 * Math.sin(rad));
      line.setAttribute('x2', 120 + r2 * Math.cos(rad));
      line.setAttribute('y2', 120 + r2 * Math.sin(rad));
      if (major) line.setAttribute('class', 'major');
      ticks.appendChild(line);
    }
  }
  // Light/dark toggle: remembers the visitor's choice; with no choice saved, follows the system setting.
  var root = document.documentElement;
  var toggle = document.querySelector('.theme-toggle');
  function sync() {
    var dark = root.getAttribute('data-theme') === 'dark';
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      sync();
    });
  }
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  var onSystemChange = function (e) {
    var saved = null;
    try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (saved !== 'light' && saved !== 'dark') { root.setAttribute('data-theme', e.matches ? 'dark' : 'light'); sync(); }
  };
  if (mq.addEventListener) mq.addEventListener('change', onSystemChange); else if (mq.addListener) mq.addListener(onSystemChange);
  sync();

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();

/* ------------------------------------------------------------------
   Easter eggs, easiest to hardest. Spoilers below, obviously.
   1. Console: say hello (pilot.help() or the classic darkMode())
   2. Click the compass around the photo
   3. Tap the TG logo five times quickly
   4. Type "cockpit" anywhere for night-flying mode
   5. The Konami code (up up down down left right left right B A)
   6. Type my initials the way a pilot would say them
   ------------------------------------------------------------------ */
(function () {
  var TOTAL = 6;
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function load() { try { return JSON.parse(localStorage.getItem('eggs') || '[]'); } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem('eggs', JSON.stringify(list)); } catch (e) {} }

  var toastEl = document.createElement('div');
  toastEl.className = 'toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('toast--show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('toast--show'); }, 4200);
  }

  function found(id, msg) {
    var list = load();
    var isNew = list.indexOf(id) === -1;
    if (isNew) { list.push(id); save(list); }
    toast(msg + (isNew ? '  (Easter egg ' + list.length + ' of ' + TOTAL + ')' : ''));
    if (isNew && list.length === TOTAL) setTimeout(function () { toast('All ' + TOTAL + ' found. Thanks for flying with me. Say hi: thethomaswgeorge@yahoo.com'); }, 4400);
  }

  // 1. Console
  var big = 'font: 700 20px system-ui; color: #1E6FD9';
  var small = 'font: 14px system-ui; color: #4E5F73';
  console.log('%cTower to visitor: you found the flight deck.', big);
  console.log('%cThere are ' + TOTAL + ' easter eggs on this page, from easy to hard. Type pilot.help() for hints.', small);
  window.pilot = {
    help: function () {
      found('console', 'Console contact established.');
      console.log('%cHints', big);
      console.log('%c1. You are here.\n2. Every pilot checks the compass.\n3. My initials up top respond to persistence.\n4. Night flying happens in the ' + 'c______.\n5. Old gamers know the code.\n6. My initials, the way they sound over the radio.', small);
      return 'Squawk ident.';
    },
    progress: function () { var n = load().length; return n + ' of ' + TOTAL + ' easter eggs found.'; },
    reset: function () { save([]); return 'Logbook cleared.'; }
  };
  // The original site's console command, kept for old times' sake.
  window.darkMode = function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    found('console', 'Classic darkMode() still works.');
    return 'Theme: ' + next;
  };

  // 2. Compass: spin to a random heading
  var dial = document.querySelector('.dial');
  if (dial) {
    dial.setAttribute('aria-hidden', 'false');
    dial.setAttribute('role', 'button');
    dial.setAttribute('tabindex', '0');
    dial.setAttribute('aria-label', 'Compass');
    var turned = 0;
    var spin = function () {
      var heading = (Math.floor(Math.random() * 36) + 1) * 10;
      turned += 720 + heading;
      dial.querySelector('.dial__ring').style.transform = 'rotate(' + (reduceMotion ? heading : turned) + 'deg)';
      found('compass', 'Turning heading ' + ('00' + heading).slice(-3) + '. Cleared direct.');
    };
    dial.addEventListener('click', spin);
    dial.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spin(); } });
  }

  // 3. Logo tapped five times quickly: a plane flies the route line
  var brand = document.querySelector('.brand');
  var taps = [];
  if (brand) {
    brand.addEventListener('click', function () {
      var now = Date.now();
      taps = taps.filter(function (t) { return now - t < 2000; });
      taps.push(now);
      if (taps.length >= 5) {
        taps = [];
        flyPlane();
        found('logo', 'Cleared for takeoff, runway 18.');
      }
    });
  }
  function flyPlane() {
    if (reduceMotion) return;
    var plane = document.createElement('div');
    plane.className = 'plane';
    plane.setAttribute('aria-hidden', 'true');
    plane.innerHTML = '<svg viewBox="0 0 24 24" width="36" height="36"><path fill="currentColor" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';
    document.body.appendChild(plane);
    plane.addEventListener('animationend', function () { plane.remove(); });
  }

  // Keyboard sequences: 4, 5 and 6
  var KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  var keys = [];
  var typed = '';
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
    var k = (e.key || '').toLowerCase();

    keys.push(k); if (keys.length > KONAMI.length) keys.shift();
    if (keys.join() === KONAMI.join()) {
      keys = [];
      if (!reduceMotion) {
        root.classList.remove('barrel-roll'); void root.offsetWidth; root.classList.add('barrel-roll');
        setTimeout(function () { root.classList.remove('barrel-roll'); }, 1400);
      }
      found('konami', 'Do a barrel roll! Konami code accepted.');
    }

    if (k.length !== 1 || !/[a-z]/.test(k)) return;
    typed = (typed + k).slice(-12);
    if (/cockpit$/.test(typed)) {
      var on = root.toggleAttribute('data-cockpit');
      found('cockpit', on ? 'Night flying: instrument lights to red. Type it again to land.' : 'Back on the ground. Cockpit lights off.');
    }
    if (/tangogolf$/.test(typed)) {
      typed = '';
      showLogbook();
      found('phonetic', 'Tango Golf, roger. You cracked the hardest one.');
    }
  });

  // 6. Reward: a pilot's logbook entry with some facts that don't fit on a resume
  function showLogbook() {
    var box = document.getElementById('logbook');
    if (box) { box.hidden = false; box.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); box.focus(); }
  }
  var closeBtn = document.querySelector('#logbook .logbook__close');
  if (closeBtn) closeBtn.addEventListener('click', function () { document.getElementById('logbook').hidden = true; });
})();
