(function () {
  var root = document.documentElement;
  root.classList.add('js');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- clock ---------- */
  var clock = document.getElementById('clock');
  function setClock(swap) {
    if (!clock) return;
    var t = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata'
    }).format(new Date());
    var text = 'Bangalore, ' + t + ' IST';
    if (!swap) { clock.textContent = text; return; }
    clock.classList.add('tick');
    setTimeout(function () { clock.textContent = text; clock.classList.remove('tick'); }, 240);
  }
  setClock(false);
  setInterval(function () { setClock(true); }, 20000);

  /* ---------- hero name ---------- */
  var name = document.querySelector('.name');
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { if (name) name.classList.add('in'); });
  });

  /* ---------- reveal machinery ---------- */
  var ease = function (p) { return 1 - Math.pow(1 - p, 5); };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

  var bars = document.getElementById('bar');
  var fill = document.querySelector('.progress i');
  var plates = [].slice.call(document.querySelectorAll('[data-reveal="plate"],[data-reveal="bleed"]'));
  var specs = [].slice.call(document.querySelectorAll('.spec'));
  var fades = [].slice.call(document.querySelectorAll('.kicker,.lede,.clock,.email'));

  var state = new WeakMap();

  function set(node, key, value, prop) {
    var s = state.get(node) || {};
    if (s[key] === value) return;
    s[key] = value;
    state.set(node, s);
    node.style[prop] = value;
  }

  function paint() {
    var vh = window.innerHeight;
    var y = window.pageYOffset || document.documentElement.scrollTop;

    if (bars) bars.classList.toggle('scrolled', y > 20);

    if (fill) {
      var max = document.documentElement.scrollHeight - vh;
      fill.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max) : 0) + ')';
    }

    plates.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var bleed = el.getAttribute('data-reveal') === 'bleed';
      var start = vh * (bleed ? 0.95 : 0.88);
      var end = vh * (bleed ? 0.25 : 0.45);
      var p = clamp((start - r.top) / (start - end));
      var e = ease(p);
      set(el, 'p', 'inset(0 ' + ((1 - e) * 100).toFixed(2) + '% 0 0)', 'clipPath');
      el.style.transform = 'scale(' + (1.015 - 0.015 * e).toFixed(4) + ')';
      el.style.transformOrigin = '0 50%';
    });

    specs.forEach(function (dl) {
      var row = dl.parentNode;
      var r = row.getBoundingClientRect();
      var start = vh * 0.85;
      var end = vh * 0.35;
      var base = clamp((start - r.top) / (start - end));
      [].slice.call(dl.children).forEach(function (field, i) {
        var p = clamp((base - i * 0.07) / (1 - 4 * 0.07));
        var e = ease(p);
        field.style.opacity = e.toFixed(3);
        field.style.transform = 'translateY(' + ((1 - e) * 10).toFixed(2) + 'px)';
      });
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; paint(); });
  }

  function enable() {
    fades.forEach(function (el) {
      el.classList.add('fade');
      requestAnimationFrame(function () {
        setTimeout(function () { el.style.opacity = '1'; el.style.transform = 'none'; }, 120);
      });
    });
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  function disable() {
    plates.forEach(function (el) { el.style.clipPath = 'none'; el.style.transform = 'none'; });
    specs.forEach(function (dl) {
      [].slice.call(dl.children).forEach(function (f) { f.style.opacity = '1'; f.style.transform = 'none'; });
    });
    if (bars) bars.classList.remove('scrolled');
    window.removeEventListener('scroll', onScroll);
  }

  if (reduce.matches) { disable(); }
  else { enable(); }

  if (reduce.addEventListener) {
    reduce.addEventListener('change', function (e) { e.matches ? disable() : enable(); });
  }
})();
