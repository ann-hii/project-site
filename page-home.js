(function () {
  'use strict';

  function init() {
    document.querySelectorAll('[data-icon]').forEach(function (el) {
      el.innerHTML = App.icon(el.dataset.icon);
    });

    var heroMap = { 'hero-kartina': 'prod-kartina-2.jpg', 'hero-kukla': 'prod-kukla-18.jpg', 'hero-tkan': 'prod-rushnik-tkany.jpg', 'hero-hand': 'history-2.jpg' };
    document.querySelectorAll('[data-hero-img]').forEach(function (img) {
      var key = img.getAttribute('data-hero-img');
      if (heroMap[key]) img.src = 'assets/images/' + heroMap[key];
    });

    var catsEl = document.getElementById('homeCategories');
    if (catsEl) {
      var tiles = DATA.CATEGORIES.slice(0, 8).map(function (c) {
        var count = Store.searchProducts({ category: c.id, perPage: 1 }).total || 0;
        return '<a class="cat-tile" href="catalog.html?category=' + c.id + '">' +
          '<img src="' + App.esc(Art.forCategory(c)) + '" alt="' + App.esc(c.name) + '" loading="lazy" width="800" height="600">' +
          '<div class="cat-tile-info"><h3>' + App.esc(c.name) + '</h3><span>' + count + ' изделий</span></div>' +
          '<span class="cat-arrow">' + App.icon('arrow-right') + '</span>' +
        '</a>';
      }).join('');
      var custom = '<a class="cat-tile" href="custom-order.html">' +
        '<img src="assets/images/cat-speczakazy.jpg" alt="Индивидуальные и специальные заказы" loading="lazy" width="800" height="600">' +
        '<div class="cat-tile-info"><h3>На заказ</h3><span>По вашим эскизам</span></div>' +
        '<span class="cat-arrow">' + App.icon('sparkles') + '</span>' +
      '</a>';
      catsEl.innerHTML = tiles + custom;
    }

    var productsEl = document.getElementById('homeProducts');
    if (productsEl) {
      var popular = Store.searchProducts({ sort: 'popular', perPage: 8 }).items || [];
      productsEl.innerHTML = popular.map(function (p) { return App.productCard(p); }).join('');
    }

    var newsEl = document.getElementById('homeNews');
    if (newsEl) {
      var items = Store.publishedNews ? Store.publishedNews() : (DATA.NEWS || []);
      newsEl.innerHTML = items.slice(0, 3).map(function (n) {
        var slug = n.slug || n.id;
        return '<article class="news-card" data-news="' + App.esc(slug) + '" tabindex="0" role="button" aria-label="Читать новость: ' + App.esc(n.title) + '">' +
          '<div class="news-media"><img src="' + App.esc(Art.forNews(n)) + '" alt="' + App.esc(n.title) + '" loading="lazy" width="800" height="450"></div>' +
          '<div class="news-body">' +
            '<span class="news-date">' + App.date(n.date) + ' · ' + App.esc(n.category) + '</span>' +
            '<h3 class="news-title">' + App.esc(n.title) + '</h3>' +
            '<p class="news-excerpt">' + App.esc(n.excerpt) + '</p>' +
            '<span class="news-more">Читать ' + App.icon('arrow-right') + '</span>' +
          '</div>' +
        '</article>';
      }).join('');

      function openNews(id) {
        var n = (Store.newsBySlug ? Store.newsBySlug(id) : null) || items.find(function (x) { return String(x.slug) === String(id) || String(x.id) === String(id); });
        if (!n) return;
        App.modal({
          title: n.title,
          subtitle: App.date(n.date) + ' · ' + (n.category || ''),
          wide: true,
          body: '<img src="' + App.esc(Art.forNews(n)) + '" alt="' + App.esc(n.title) + '" style="width:100%;border-radius:14px;margin-bottom:18px;max-height:360px;object-fit:cover">' +
            '<div class="article-text" style="font-size:15px;line-height:1.8;color:var(--ink-soft)">' + (n.body || '') + '</div>',
          actions: [{ label: 'Все новости', class: 'btn-primary', onClick: function () { location.href = 'news.html'; } }]
        });
      }

      newsEl.addEventListener('click', function (e) {
        var card = e.target.closest('[data-news]');
        if (card) openNews(card.dataset.news);
      });
      newsEl.addEventListener('keydown', function (e) {
        var card = e.target.closest('[data-news]');
        if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openNews(card.dataset.news); }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
