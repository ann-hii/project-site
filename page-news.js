(function () {
  'use strict';

  function init() {
    var list = document.getElementById('newsList');
    var modal = document.getElementById('articleModal');
    var img = document.getElementById('articleImage');
    var dateEl = document.getElementById('articleDate');
    var titleEl = document.getElementById('articleTitle');
    var bodyEl = document.getElementById('articleBody');
    var lastFocus = null;

    var news = (Store.publishedNews ? Store.publishedNews() : (DATA.NEWS || []));

    if (list) {
      list.innerHTML = news.map(function (n) {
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
    }

    function openNews(slug) {
      var n = (Store.newsBySlug ? Store.newsBySlug(slug) : null) || news.find(function (x) { return String(x.slug) === String(slug) || String(x.id) === String(slug); });
      if (!n || !modal) return;
      lastFocus = document.activeElement;
      if (img) { img.src = Art.forNews(n); img.alt = n.title; }
      if (dateEl) dateEl.textContent = App.date(n.date) + ' · ' + (n.category || '');
      if (titleEl) titleEl.textContent = n.title;
      if (bodyEl) bodyEl.innerHTML = n.body || '';
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      var close = modal.querySelector('.article-close');
      if (close) close.focus();
      var url = new URL(location.href);
      url.searchParams.set('news', n.slug || n.id);
      history.replaceState(null, '', url.pathname + '?' + url.searchParams.toString());
    }

    function closeNews() {
      if (!modal) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      if (!document.querySelector('.modal.is-open') && !document.querySelector('.mobile-drawer.is-open')) document.body.classList.remove('no-scroll');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
      var url = new URL(location.href);
      url.searchParams.delete('news');
      history.replaceState(null, '', url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : ''));
    }

    if (list) {
      list.addEventListener('click', function (e) { var card = e.target.closest('[data-news]'); if (card) openNews(card.dataset.news); });
      list.addEventListener('keydown', function (e) {
        var card = e.target.closest('[data-news]');
        if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openNews(card.dataset.news); }
      });
    }
    if (modal) {
      modal.addEventListener('click', function (e) { if (e.target.closest('[data-close-article]')) closeNews(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeNews(); });
    }

    var initial = new URLSearchParams(location.search).get('news');
    if (initial) openNews(initial);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
