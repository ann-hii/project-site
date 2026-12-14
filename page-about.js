(function () {
  'use strict';

  function init() {
    var main = document.getElementById('aboutMainImage');
    if (main) main.innerHTML = '<img src="assets/images/history-1.jpg" alt="История фабрики «Крыніца Палесся»" width="800" height="1000">';

    var side = document.getElementById('aboutSideImage');
    if (side) side.innerHTML = '<img src="assets/images/history-2.jpg" alt="Традиции производства" width="600" height="600">';

    var weave = document.getElementById('aboutWeaveImage');
    if (weave) weave.innerHTML = '<img src="assets/images/cat-tkanye.jpg" alt="Тканые изделия фабрики" width="800" height="900">';

    var crafts = document.getElementById('aboutCrafts');
    if (crafts) {
      crafts.innerHTML = DATA.CATEGORIES.map(function (cat, i) {
        return '<article class="craft-card">' +
          '<div class="craft-num">' + String(i + 1).padStart(2, '0') + '</div>' +
          '<h3>' + App.esc(cat.name) + '</h3>' +
          '<p>' + App.esc(cat.desc) + '</p>' +
        '</article>';
      }).join('');
    }

    var gallery = document.getElementById('historyGallery');
    if (gallery) {
      var imgs = ['history-1.jpg','history-2.jpg','history-3.jpg','history-4.jpg','history-5.jpg','history-6.jpg'];
      gallery.innerHTML = imgs.map(function (f, i) {
        return '<div class="history-photo"><img src="assets/images/' + f + '" alt="Архивное фото фабрики ' + (i + 1) + '" loading="lazy"></div>';
      }).join('');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
