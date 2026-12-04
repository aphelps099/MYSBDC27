// Training library: topic chips show or hide tiles in the library.
(function () {
  var chips = document.querySelectorAll('.rw-chip');
  var tiles = document.querySelectorAll('.rw-grid .rw-tile, .rw-grid .rb-cell');
  if (!chips.length) return;
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var topic = chip.getAttribute('data-topic');
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      tiles.forEach(function (t) { t.hidden = topic !== 'all' && t.getAttribute('data-topic') !== topic && t.getAttribute('data-topic') !== 'live'; });
      var sheet = document.querySelector('.rb-sheet');
      if (sheet) sheet.classList.toggle('is-filtered', topic !== 'all');
    });
  });
})();
