(function () {
  'use strict';
  var product = null, images = [], currentImage = 0;

  function stockPill(p) {
    if (p.stock > 0) return '<span class="stock-pill stock-in">В наличии — ' + p.stock + ' ' + App.esc(p.unit || 'шт.') + '</span>';
    if (p.madeToOrder) return '<span class="stock-pill stock-order">Под заказ — ' + App.esc(p.production || 'по согласованию') + '</span>';
    return '<span class="stock-pill stock-out">Нет в наличии</span>';
  }

  function renderMissing() {
    var crumbs = document.getElementById('productCrumbs');
    if (crumbs) crumbs.innerHTML = '<a href="index.html">Главная</a><span class="sep">/</span><a href="catalog.html">Каталог</a><span class="sep">/</span><span class="current">Товар не найден</span>';
    var root = document.getElementById('productRoot');
    if (root) root.innerHTML = '<div class="empty-state"><div class="empty-icon">' + App.icon('search') + '</div><h3>Товар не найден</h3><p>Возможно, ссылка устарела или товар снят с производства.</p><div class="empty-actions"><a class="btn btn-primary" href="catalog.html">Перейти в каталог</a></div></div>';
    document.title = 'Товар не найден — Крыніца Палесся';
  }

  function render() {
    var cat = Store.categoryById(product.category);
    var sub = Store.subcategoryName ? Store.subcategoryName(product.category, product.subcategory) : '';
    var crumbs = document.getElementById('productCrumbs');
    if (crumbs) {
      crumbs.innerHTML = '<a href="index.html">Главная</a><span class="sep">/</span><a href="catalog.html">Каталог</a><span class="sep">/</span>' +
        (cat ? '<a href="catalog.html?category=' + product.category + '">' + App.esc(cat.name) + '</a><span class="sep">/</span>' : '') +
        '<span class="current">' + App.esc(product.name) + '</span>';
    }

    var thumbs = images.map(function (src, i) {
      return '<button class="gallery-thumb' + (i === 0 ? ' is-active' : '') + '" type="button" data-gallery="' + i + '" aria-label="Изображение ' + (i + 1) + '"><img src="' + App.esc(src) + '" alt=""></button>';
    }).join('');

    var gallery = '<div class="product-gallery"><div class="gallery-thumbs">' + thumbs + '</div><div><div class="gallery-main" id="galleryMain" tabindex="0" role="button" aria-label="Открыть изображение"><img src="' + App.esc(images[0]) + '" alt="' + App.esc(product.name) + '" id="galleryMainImg"><span class="gallery-caption">1 / ' + images.length + '</span></div></div></div>';

    var info = '<div class="product-info">' +
      '<span class="p-cat">' + App.esc(cat ? cat.name : '') + (sub ? ' · ' + App.esc(sub) : '') + '</span>' +
      '<h1 class="product-title">' + App.esc(product.name) + '</h1>' +
      '<div class="product-article">Артикул: ' + App.esc(product.article) + '</div>' +
      '<div class="product-badges">' + App.badges(product) + '</div>' +
      '<div class="product-price-row"><div class="product-price">' + App.money(product.price) + '<small> / ' + App.esc(product.unit || 'шт.') + '</small></div>' + stockPill(product) + '</div>' +
      '<p class="product-short">' + App.esc(product.short || '') + '</p>' +
      '<dl class="product-attrs">' +
        '<div class="attr"><dt>Материал</dt><dd>' + App.esc(product.material || '—') + '</dd></div>' +
        '<div class="attr"><dt>Цвет</dt><dd>' + App.esc(product.color || '—') + '</dd></div>' +
        '<div class="attr"><dt>Размеры</dt><dd>' + App.esc(product.dimensions || '—') + '</dd></div>' +
        '<div class="attr"><dt>Вес</dt><dd>' + App.esc(product.weight || '—') + '</dd></div>' +
        '<div class="attr"><dt>Срок изготовления</dt><dd>' + App.esc(product.production || '—') + '</dd></div>' +
      '</dl>' +
      '<div class="buy-row">' +
        '<div class="qty"><button type="button" id="qtyMinus" aria-label="Уменьшить">' + App.icon('minus') + '</button><input type="number" id="qtyInput" value="1" min="1" max="' + (product.stock > 0 ? product.stock : 50) + '" aria-label="Количество"><button type="button" id="qtyPlus" aria-label="Увеличить">' + App.icon('plus') + '</button></div>' +
        '<button class="btn btn-primary btn-lg" type="button" id="addToCart" ' + (product.available ? '' : 'disabled') + '>' + App.icon('cart') + (product.available ? (product.stock > 0 ? 'В корзину' : 'Заказать') : 'Нет в наличии') + '</button>' +
      '</div>' +
      '<div class="product-secondary-actions"><button class="btn btn-outline" type="button" id="productFav">' + App.icon('heart') + (Store.isFavorite(product.id) ? ' В избранном' : ' В избранное') + '</button></div>' +
      '<div class="product-notes"><span class="product-note">' + App.icon('truck') + 'Доставка по Беларуси и самовывоз в Пинске</span><span class="product-note">' + App.icon('shield') + 'Продукция собственного производства</span></div>' +
    '</div>';

    var tabs = '<div class="product-tabs"><div class="tabs-nav" role="tablist">' +
      '<button class="tab-btn is-active" type="button" data-tab="desc">Описание</button>' +
      '<button class="tab-btn" type="button" data-tab="chars">Характеристики</button>' +
      '<button class="tab-btn" type="button" data-tab="care">Состав и уход</button>' +
      '</div>' +
      '<div class="tab-panel is-active" id="tab-desc"><h3>О товаре</h3><p>' + App.esc(product.description || product.short || '') + '</p>' + (product.composition ? '<p><strong>Состав:</strong> ' + App.esc(product.composition) + '</p>' : '') + '</div>' +
      '<div class="tab-panel" id="tab-chars"><h3>Характеристики</h3><dl class="product-attrs">' +
        '<div class="attr"><dt>Артикул</dt><dd>' + App.esc(product.article) + '</dd></div>' +
        '<div class="attr"><dt>Категория</dt><dd>' + App.esc(cat ? cat.name : '') + '</dd></div>' +
        (sub ? '<div class="attr"><dt>Подкатегория</dt><dd>' + App.esc(sub) + '</dd></div>' : '') +
        '<div class="attr"><dt>Материал</dt><dd>' + App.esc(product.material || '—') + '</dd></div>' +
        '<div class="attr"><dt>Размеры</dt><dd>' + App.esc(product.dimensions || '—') + '</dd></div>' +
        '<div class="attr"><dt>Вес</dt><dd>' + App.esc(product.weight || '—') + '</dd></div>' +
        '<div class="attr"><dt>Срок изготовления</dt><dd>' + App.esc(product.production || '—') + '</dd></div>' +
      '</dl></div>' +
      '<div class="tab-panel" id="tab-care"><h3>Состав и уход</h3>' +
        (product.composition ? '<p><strong>Состав:</strong> ' + App.esc(product.composition) + '</p>' : '') +
        '<p><strong>Уход:</strong> ' + App.esc(product.care || 'Рекомендации по уходу уточняйте у менеджера.') + '</p>' +
        '<p>По вопросам заказа, сроков изготовления и доставки обращайтесь в отдел маркетинга: ' + App.esc(DATA.COMPANY.marketingPhone) + '.</p>' +
      '</div></div>';

    var root = document.getElementById('productRoot');
    if (root) root.innerHTML = '<div class="product-top">' + gallery + info + '</div>' + tabs + '<div id="relatedBox"></div>';

    document.title = product.name + ' — Крыніца Палесся';
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = product.short || product.name;

    bindGallery();
    bindInfo();
    renderRelated();
  }

  function renderRelated() {
    var related = Store.searchProducts({ category: product.category, perPage: 8 }).items.filter(function (p) { return p.id !== product.id; }).slice(0, 4);
    if (!related.length) return;
    var box = document.getElementById('relatedBox');
    if (!box) return;
    box.innerHTML = '<section class="related"><div class="section-head"><div class="head-text"><span class="eyebrow">В этой категории</span><h2 class="display-2">Похожие изделия</h2></div><a class="section-link" href="catalog.html?category=' + product.category + '">Смотреть все ' + App.icon('arrow-right') + '</a></div><div class="products-grid">' + related.map(function (p) { return App.productCard(p); }).join('') + '</div></section>';
  }

  function setImage(i) {
    if (!images.length) return;
    currentImage = (i + images.length) % images.length;
    var img = document.getElementById('galleryMainImg');
    if (img) img.src = images[currentImage];
    document.querySelectorAll('[data-gallery]').forEach(function (b) { b.classList.toggle('is-active', Number(b.dataset.gallery) === currentImage); });
    var cap = document.querySelector('.gallery-caption');
    if (cap) cap.textContent = (currentImage + 1) + ' / ' + images.length;
    var lb = document.getElementById('lightbox');
    if (lb && lb.classList.contains('is-open')) {
      var lbImg = document.getElementById('lightboxImg');
      if (lbImg) lbImg.src = images[currentImage];
      var lbCap = document.getElementById('lightboxCaption');
      if (lbCap) lbCap.textContent = product.name + ' — ' + (currentImage + 1) + ' / ' + images.length;
    }
  }

  function openLightbox(i) {
    setImage(i);
    var lb = document.getElementById('lightbox');
    if (!lb) return;
    var lbImg = document.getElementById('lightboxImg');
    if (lbImg) { lbImg.src = images[currentImage]; lbImg.alt = product.name; }
    var lbCap = document.getElementById('lightboxCaption');
    if (lbCap) lbCap.textContent = product.name + ' — ' + (currentImage + 1) + ' / ' + images.length;
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  function closeLightbox() {
    var lb = document.getElementById('lightbox');
    if (!lb) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal.is-open') && !document.querySelector('.mobile-drawer.is-open')) document.body.classList.remove('no-scroll');
  }

  function bindGallery() {
    document.querySelectorAll('[data-gallery]').forEach(function (btn) {
      btn.addEventListener('click', function () { setImage(Number(btn.dataset.gallery)); });
    });
    var main = document.getElementById('galleryMain');
    if (main) {
      main.addEventListener('click', function () { openLightbox(currentImage); });
      main.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(currentImage); } });
    }
  }

  function bindInfo() {
    var input = document.getElementById('qtyInput');
    var max = product.stock > 0 ? product.stock : 50;
    function setQty(n) { if (input) input.value = Math.max(1, Math.min(max, n)); }
    var minus = document.getElementById('qtyMinus'), plus = document.getElementById('qtyPlus');
    if (minus) minus.addEventListener('click', function () { setQty(Number(input.value) - 1); });
    if (plus) plus.addEventListener('click', function () { setQty(Number(input.value) + 1); });
    if (input) input.addEventListener('change', function () { setQty(Number(input.value) || 1); });

    var add = document.getElementById('addToCart');
    if (add) add.addEventListener('click', function () {
      var res = Store.addToCart(product.id, qty);
      if (!res.ok) {
        if (res.authRequired) {
          App.toast(res.error || 'Войдите, чтобы добавить товар в корзину.', 'info');
          var redirect = location.pathname.split('/').pop() + (location.search || '');
          setTimeout(function(){ location.href = 'login.html?redirect=' + encodeURIComponent(redirect || 'index.html'); }, 500);
          return;
        }
        App.toast(res.error, 'error');
        return;
      }
      App.toast('Товар добавлен в корзину', 'success');
      App.updateCounts();
    });;

    var fav = document.getElementById('productFav');
    if (fav) fav.addEventListener('click', function () {
      var res = Store.toggleFavorite(product.id);
      fav.innerHTML = App.icon('heart') + (res.added ? ' В избранном' : ' В избранное');
      App.toast(res.added ? 'Добавлено в избранное' : 'Удалено из избранного', res.added ? 'success' : 'info');
      App.updateCounts();
    });

    document.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.remove('is-active'); });
        document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.remove('is-active'); });
        btn.classList.add('is-active');
        var panel = document.getElementById('tab-' + btn.dataset.tab);
        if (panel) panel.classList.add('is-active');
      });
    });
  }

  function init() {
    document.querySelectorAll('[data-icon]').forEach(function (el) { el.innerHTML = App.icon(el.dataset.icon); });
    var slug = new URLSearchParams(location.search).get('slug');
    product = slug ? Store.productBySlug(slug) : null;
    if (!product) { renderMissing(); return; }
    if (product.available === false) { location.replace('unavailable.html'); return; }
    images = (Art.gallery ? Art.gallery(product) : [Art.get(product, 0)]);
    if (!images || !images.length) images = [Art.get(product, 0)];
    render();

    var lbClose = document.getElementById('lightboxClose'), lbPrev = document.getElementById('lightboxPrev'), lbNext = document.getElementById('lightboxNext'), lb = document.getElementById('lightbox');
    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function () { setImage(currentImage - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { setImage(currentImage + 1); });
    if (lb) lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
    document.addEventListener('keydown', function (e) {
      if (!lb || !lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') setImage(currentImage - 1);
      if (e.key === 'ArrowRight') setImage(currentImage + 1);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
