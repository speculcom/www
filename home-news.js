/* 2026-12-26 — Home news 2.0 interactions: spotlight carousel + category filter.
 * Progressive enhancement: without JS the first slide and all cards stay readable.
 */
(function () {
  'use strict';
  var doc = document;
  function isZh() { return /^zh/i.test(doc.documentElement.lang || 'zh'); }
  function setBilingualLabel(el, zh, en) {
    el.setAttribute('data-ui-aria-label-zh', zh);
    el.setAttribute('data-ui-aria-label-en', en);
    el.setAttribute('aria-label', isZh() ? zh : en);
  }

  var spot = doc.querySelector('[data-hm-spot]');
  if (spot) {
    var slides = Array.prototype.slice.call(spot.querySelectorAll('.hm-spot-slide'));
    var dots = Array.prototype.slice.call(spot.querySelectorAll('[data-hm-spot-to]'));
    var prev = spot.querySelector('[data-hm-spot-prev]');
    var next = spot.querySelector('[data-hm-spot-next]');
    var toggle = spot.querySelector('[data-hm-spot-toggle]');
    var count = spot.querySelector('[data-hm-spot-count]');
    var cur = 0;
    var timer = null;
    var paused = false;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function show(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (slide, j) {
        slide.hidden = j !== cur;
        slide.classList.toggle('is-active', j === cur);
      });
      dots.forEach(function (dot, j) {
        dot.classList.toggle('is-active', j === cur);
        if (j === cur) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (count) count.textContent = (cur + 1) + ' / ' + slides.length;
    }
    function stop() { if (timer) { window.clearInterval(timer); timer = null; } }
    function start() {
      if (reduce || paused || timer || slides.length < 2) return;
      timer = window.setInterval(function () {
        if (!doc.hidden) show(cur + 1);
      }, 6500);
    }
    function restart() { stop(); start(); }
    function setPaused(value) {
      paused = value;
      if (toggle) {
        toggle.textContent = paused ? '▶' : '❚❚';
        setBilingualLabel(toggle, paused ? '播放轮播' : '暂停轮播', paused ? 'Play carousel' : 'Pause carousel');
      }
      if (paused) stop(); else start();
    }

    if (slides.length > 1) {
      spot.setAttribute('data-ready', '');
      show(0);
      if (prev) prev.addEventListener('click', function () { show(cur - 1); restart(); });
      if (next) next.addEventListener('click', function () { show(cur + 1); restart(); });
      dots.forEach(function (dot, j) {
        dot.addEventListener('click', function () { show(j); restart(); });
      });
      if (toggle) toggle.addEventListener('click', function () { setPaused(!paused); });
      spot.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowLeft') { show(cur - 1); restart(); }
        else if (event.key === 'ArrowRight') { show(cur + 1); restart(); }
      });
      spot.addEventListener('mouseenter', stop);
      spot.addEventListener('mouseleave', function () { if (!paused) start(); });
      spot.addEventListener('focusin', stop);
      spot.addEventListener('focusout', function (event) {
        if (!spot.contains(event.relatedTarget) && !paused) start();
      });
      doc.addEventListener('visibilitychange', function () {
        if (doc.hidden) stop(); else if (!paused) start();
      });
      setPaused(reduce);
      start();
    }
  }

  var toolbar = doc.querySelector('.hm-news-toolbar');
  var tabs = Array.prototype.slice.call(doc.querySelectorAll('[data-news-filter]'));
  var cards = Array.prototype.slice.call(doc.querySelectorAll('[data-news-grid] .hm-news-card'));
  if (toolbar && tabs.length && cards.length) {
    toolbar.setAttribute('data-ready', '');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var filter = tab.getAttribute('data-news-filter');
        tabs.forEach(function (other) { other.setAttribute('aria-pressed', other === tab ? 'true' : 'false'); });
        cards.forEach(function (card) {
          card.hidden = !(filter === 'all' || card.getAttribute('data-site') === filter);
        });
      });
    });
  }
})();