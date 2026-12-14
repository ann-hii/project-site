(function () {
  'use strict';
  function init() {
    var list = document.getElementById('faqList');
    if (!list) return;
    var empty = document.getElementById('faqEmpty');
    var search = document.getElementById('faqSearch');

    list.innerHTML = (DATA.FAQ || []).map(function (item, i) {
      return '<article class="faq-item" data-faq-index="' + i + '">' +
        '<button class="faq-q" type="button" aria-expanded="false" aria-controls="faqAnswer' + i + '">' +
          '<span>' + App.esc(item.q) + '</span>' +
          '<span style="display:flex;align-items:center;gap:10px;flex:none"><span class="pill-status pill-gray">' + App.esc(item.cat || '') + '</span>' + App.icon('plus') + '</span>' +
        '</button>' +
        '<div class="faq-a" id="faqAnswer' + i + '"><p>' + App.esc(item.a) + '</p></div>' +
      '</article>';
    }).join('');

    list.addEventListener('click', function (e) {
      var btn = e.target.closest('.faq-q');
      if (!btn) return;
      var item = btn.closest('.faq-item');
      var open = item.classList.contains('is-open');
      list.querySelectorAll('.faq-item.is-open').forEach(function (el) {
        el.classList.remove('is-open');
        var b = el.querySelector('.faq-q');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (!open) { item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    });

    if (search) search.addEventListener('input', function () {
      var q = this.value.trim().toLowerCase().replace(/ё/g, 'е');
      var visible = 0;
      list.querySelectorAll('.faq-item').forEach(function (item, i) {
        var data = DATA.FAQ[i];
        var text = [data.q, data.a, data.cat].join(' ').toLowerCase().replace(/ё/g, 'е');
        var match = !q || text.indexOf(q) !== -1;
        item.hidden = !match;
        if (match) visible++;
      });
      if (empty) empty.hidden = visible !== 0;
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
