(function () {
  'use strict';
  function initHubFilter() {
    var input = document.querySelector('[data-hub-search]');
    var chips = document.querySelectorAll('[data-hub-cat]');
    var cards = document.querySelectorAll('[data-hub-item]');
    var countEl = document.querySelector('[data-hub-count]');
    if (!cards.length) return;
    var activeCat = 'all';
    function applyFilter() {
      var q = input ? input.value.trim().toLowerCase() : '';
      var visible = 0;
      for (var i = 0; i < cards.length; i++) {
        var el = cards[i];
        var cat = (el.getAttribute('data-cat') || '').toLowerCase();
        var hay = (el.getAttribute('data-search') || el.textContent || '').toLowerCase();
        var matchCat = activeCat === 'all' || cat === activeCat;
        var matchQ = !q || hay.indexOf(q) !== -1;
        var show = matchCat && matchQ;
        el.hidden = !show;
        if (show) visible++;
      }
      if (countEl) countEl.textContent = String(visible);
    }
    if (input) input.addEventListener('input', applyFilter);
    for (var j = 0; j < chips.length; j++) {
      chips[j].addEventListener('click', function (ev) {
        var btn = ev.currentTarget;
        activeCat = (btn.getAttribute('data-hub-cat') || 'all').toLowerCase();
        for (var k = 0; k < chips.length; k++) {
          chips[k].classList.toggle('is-active', chips[k] === btn);
          chips[k].setAttribute('aria-pressed', chips[k] === btn ? 'true' : 'false');
        }
        applyFilter();
      });
    }
  }

  function initCopyButtons() {
    var buttons = document.querySelectorAll('[data-copy-target]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function (ev) {
        var btn = ev.currentTarget;
        var id = btn.getAttribute('data-copy-target');
        var target = id ? document.getElementById(id) : null;
        if (!target) return;
        var text = typeof target.value === 'string' ? target.value : target.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            var prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(function () { btn.textContent = prev; }, 1600);
          });
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initHubFilter();
      initCopyButtons();
    });
  } else {
    initHubFilter();
    initCopyButtons();
  }
})();
