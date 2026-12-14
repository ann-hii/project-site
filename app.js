(function () {
  'use strict';

  var ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4.3-4.3"/>',
    user: '<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="19" cy="20" r="1.5"/><path d="M3 4h2l2.3 11.2a1.5 1.5 0 0 0 1.5 1.2h8.7a1.5 1.5 0 0 0 1.5-1.2L21 7H6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    'chevron-down': '<path d="M6 9l6 6 6-6"/>',
    'chevron-right': '<path d="M9 6l6 6-6 6"/>',
    'chevron-left': '<path d="M15 6l-6 6 6 6"/>',
    'arrow-right': '<path d="M4 12h16M14 6l6 6-6 6"/>',
    'arrow-left': '<path d="M20 12H4M10 6l-6 6 6 6"/>',
    phone: '<path d="M21 16.9v2.6a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 1.1 3.7 2 2 0 0 1 3.1 1.5h2.6a2 2 0 0 1 2 1.7c.1 1 .3 1.9.6 2.8a2 2 0 0 1-.5 2.1l-1 1a16 16 0 0 0 6 6l1-1a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.8.6a2 2 0 0 1 1.7 2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="M8 12l2.7 2.7L16.5 9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"/>',
    filter: '<path d="M4 5h16M7 12h10M10 19h4"/>',
    truck: '<path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="1.6"/><circle cx="18" cy="19" r="1.6"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/><path d="M8.5 12l2.4 2.4 4.6-4.8"/>',
    leaf: '<path d="M20 4c-9 0-15 4-15 11a6 6 0 0 0 6 6c7 0 9-7 9-17z"/><path d="M4 21c2-6 6-9 11-11"/>',
    sparkles: '<path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5zM19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8z"/>',
    box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3.3 8.2L12 13l8.7-4.8M12 13v8"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<path d="M12 3L2 21h20z"/><path d="M12 9v5M12 18h.01"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    package: '<path d="M4 7l8-4 8 4v10l-8 4-8-4z"/><path d="M4 7l8 4 8-4M12 11v10"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v9h14v-9M12 8S9 3 6.8 4.5 9 8 12 8zM12 8s3-5 5.2-3.5S15 8 12 8z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-7"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    eye: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.7"/>',
    'eye-off': '<path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 0 0 2.8 2.8"/><path d="M9.5 5.1A11.4 11.4 0 0 1 12 4.9c6.4 0 10 7.1 10 7.1a15.6 15.6 0 0 1-3.8 4.4M6.2 6.3C2.8 8.2 2 12 2 12s3.6 6 10 6c1.6 0 3-.3 4.2-.8"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    menu_book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'
  };

  function icon(name, cls) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + (ICONS[name] || ICONS.info) + '</svg>';
  }

      function logo() {
    return '<img class="brand-logo-img" src="assets/logo/logo.png" alt="Мир Белорус — Минская фабрика художественных изделий">';
  }

  var moneyFmt = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function money(n) { return moneyFmt.format(Number(n) || 0) + ' BYN'; }

  function date(iso, withTime) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    var opts = { day: 'numeric', month: 'long', year: 'numeric' };
    if (withTime) { opts.hour = '2-digit'; opts.minute = '2-digit'; }
    return d.toLocaleString('ru-RU', opts).replace(' г.', '');
  }

  function esc(str) {
    return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function initials(user) {
    if (!user) return 'КП';
    var n = (user.name || '')[0] || '';
    var s = (user.surname || '')[0] || '';
    return (n + s) || 'КП';
  }

  function badges(p) {
    var out = '';
    if ((p.badges || []).indexOf('hit') !== -1) out += '<span class="badge badge-hit">Хит</span>';
    if ((p.badges || []).indexOf('new') !== -1) out += '<span class="badge badge-new">Новинка</span>';
    if (p.stock <= 0 && p.madeToOrder) out += '<span class="badge badge-order">Под заказ</span>';
    return out;
  }

  function stockInfo(p) {
    if (p.stock > 0) return { label: 'В наличии', cls: '' };
    if (p.madeToOrder) return { label: 'Под заказ', cls: 'under-order' };
    return { label: 'Нет в наличии', cls: 'out' };
  }

  function productCard(p) {
    var st = stockInfo(p);
    var art = Art.get(p, 0);
    var fav = Store.isFavorite ? Store.isFavorite(p.id) : false;
    return '<article class="p-card" data-product="' + p.id + '">' +
      '<a class="p-media" href="product.html?slug=' + encodeURIComponent(p.slug) + '" aria-label="' + esc(p.name) + '">' +
        '<img src="' + esc(art) + '" alt="' + esc(p.name) + '" loading="lazy">' +
      '</a>' +
      '<div class="p-badges">' + badges(p) + '</div>' +
      '<button class="p-fav' + (fav ? ' is-active' : '') + '" type="button" data-fav="' + p.id + '" aria-label="В избранное" aria-pressed="' + fav + '">' + icon('heart') + '</button>' +
      '<div class="p-body">' +
        '<span class="p-cat">' + esc(p.categoryName || '') + '</span>' +
        '<h3 class="p-name"><a href="product.html?slug=' + encodeURIComponent(p.slug) + '">' + esc(p.name) + '</a></h3>' +
        '<p class="p-desc">' + esc(p.short || '') + '</p>' +
        '<div class="p-meta">' +
          '<span class="p-price">' + money(p.price) + '<small>/' + esc(p.unit || 'шт.') + '</small></span>' +
          '<span class="p-stock ' + st.cls + '">' + st.label + '</span>' +
        '</div>' +
        '<button class="p-add" type="button" data-add="' + p.id + '" ' + (p.available ? '' : 'disabled') + '>' + icon('plus') + (p.available ? 'В корзину' : 'Нет в наличии') + '</button>' +
      '</div></article>';
  }

    function headerHTML() {
    var cats = (DATA.CATEGORIES || []).map(function (c) {
      return '<a href="catalog.html?category=' + c.id + '"><span class="dot"></span>' + esc(c.name) + '</a>';
    }).join('');
    var cartCount = Store.cartCount ? Store.cartCount() : 0;
    var favCount = Store.favorites ? Store.favorites().length : 0;
    var user = Store.currentUser ? Store.currentUser() : null;
    var accountHref = user ? 'account.html' : 'login.html';
    var accountLabel = user ? 'Личный кабинет' : 'Войти';
    var favHref = user ? 'account.html?tab=favorites' : 'login.html?tab=register&redirect=' + encodeURIComponent('account.html?tab=favorites');
    return '<div class="site-topbar"><div class="container">' +
      '<div class="topbar-group">' +
        '<span class="topbar-item">' + icon('pin') + '<span>' + esc(DATA.COMPANY.city || 'г. Пинск') + '</span></span>' +
        '<span class="topbar-item">' + icon('phone') + '<a href="tel:' + esc(DATA.COMPANY.phoneHref) + '">' + esc(DATA.COMPANY.phone) + '</a></span>' +
      '</div>' +
      '<div class="topbar-group">' +
        '<span class="topbar-item">' + icon('clock') + '<span>' + esc(DATA.COMPANY.hours) + '</span></span>' +
        '<a class="topbar-badge" href="custom-order.html">Изделие на заказ</a>' +
      '</div>' +
    '</div></div>' +
    '<header class="site-header" id="siteHeader"><div class="container header-main">' +
      '<a class="brand" href="index.html" aria-label="На главную">' + logo() + '</a>' +
      '<nav class="main-nav" aria-label="Главная навигация">' +
        '<a class="nav-link" data-nav="home" href="index.html">Главная</a>' +
        '<div class="has-dropdown"><a class="nav-link" data-nav="catalog" href="catalog.html" aria-haspopup="true" aria-expanded="false">Каталог ' + icon('chevron-down', 'nav-caret') + '</a>' +
          '<div class="nav-dropdown" role="menu">' + cats + '<a class="dd-all" href="catalog.html">Весь каталог ' + icon('arrow-right') + '</a></div></div>' +
        '<a class="nav-link" data-nav="about" href="about.html">О фабрике</a>' +
        '<div class="has-dropdown"><a class="nav-link" data-nav="buyers" href="delivery.html" aria-haspopup="true" aria-expanded="false">Покупателю ' + icon('chevron-down', 'nav-caret') + '</a>' +
          '<div class="nav-dropdown" role="menu">' +
            '<a href="delivery.html"><span class="dot"></span>Доставка и оплата</a>' +
            '<a href="faq.html"><span class="dot"></span>Вопросы и ответы</a>' +
            '<a href="news.html"><span class="dot"></span>Новости</a>' +
            '<a class="dd-all" href="custom-order.html">Индивидуальный заказ ' + icon('arrow-right') + '</a>' +
          '</div></div>' +
        '<a class="nav-link" data-nav="contacts" href="contacts.html">Контакты</a>' +
      '</nav>' +
      '<form class="header-search" data-search-form role="search">' +
        '<label class="sr-only" for="headerSearch">Поиск по каталогу</label>' +
        '<input type="search" id="headerSearch" name="q" placeholder="Поиск по каталогу..." autocomplete="off">' +
        '<button class="search-submit" type="submit" aria-label="Найти">' + icon('search') + '</button>' +
        '<div class="search-suggest" id="searchSuggest" aria-live="polite"></div>' +
      '</form>' +
      '<div class="header-actions">' +
        '<button class="btn btn-icon search-toggle" type="button" data-open-search aria-label="Открыть поиск" aria-expanded="false">' + icon('search') + '</button>' +
        '<a class="btn btn-icon" href="' + accountHref + '" data-account-link aria-label="' + accountLabel + '" title="' + accountLabel + '">' + icon('user') + '</a>' +
        '<a class="btn btn-icon" href="' + favHref + '" data-favorites-link aria-label="Избранное" title="Избранное">' + icon('heart') + '<span class="action-count js-fav-count"' + (favCount ? '' : ' hidden') + '>' + favCount + '</span></a>' +
        '<a class="btn btn-icon" href="cart.html" aria-label="Корзина" title="Корзина">' + icon('cart') + '<span class="action-count js-cart-count"' + (cartCount ? '' : ' hidden') + '>' + cartCount + '</span></a>' +
        '<button class="btn btn-icon mobile-toggle" type="button" data-open-drawer aria-label="Открыть меню" aria-expanded="false" aria-controls="mobileDrawer">' + icon('menu') + '</button>' +
      '</div></div></header>' +
    '<div class="mobile-search" id="mobileSearch">' +
      '<form class="container mobile-search-form" data-search-form role="search">' +
        '<input type="search" name="q" placeholder="Поиск по каталогу..." aria-label="Поиск по каталогу">' +
        '<button class="btn btn-primary" type="submit">Найти</button>' +
      '</form>' +
    '</div>' +
    '<div class="mobile-drawer" id="mobileDrawer" aria-hidden="true">' +
      '<div class="drawer-overlay" data-close-drawer></div>' +
      '<div class="drawer-panel" role="dialog" aria-modal="true" aria-label="Меню">' +
        '<div class="drawer-head">' + logo() +
          '<button class="btn btn-icon" type="button" data-close-drawer aria-label="Закрыть меню">' + icon('close') + '</button>' +
        '</div>' +
        '<form class="drawer-search" data-search-form role="search"><input type="search" name="q" placeholder="Поиск по каталогу..." aria-label="Поиск по каталогу"></form>' +
        '<nav class="drawer-nav" aria-label="Мобильная навигация">' +
          '<a href="index.html">Главная</a>' +
          '<a href="catalog.html">Каталог</a>' +
          cats.replace(/<a href=/g, '<a class="drawer-sub" href=') +
          '<a href="about.html">О фабрике</a>' +
          '<a href="delivery.html">Доставка и оплата</a>' +
          '<a href="news.html">Новости</a>' +
          '<a href="faq.html">Вопросы и ответы</a>' +
          '<a href="custom-order.html">Индивидуальный заказ</a>' +
          '<a href="contacts.html">Контакты</a>' +
        '</nav>' +
        '<div class="drawer-actions"><a class="btn btn-outline" href="' + accountHref + '" data-account-link>' + (user ? 'Кабинет' : 'Войти') + '</a><a class="btn btn-primary" href="cart.html">Корзина</a></div>' +
      '</div>' +
    '</div>';
  }

  function footerHTML() {
    var catLinks = (DATA.CATEGORIES || []).slice(0, 6).map(function (c) {
      return '<a href="catalog.html?category=' + esc(c.id) + '">' + esc(c.name) + '</a>';
    }).join('');
    var year = new Date().getFullYear();
    return '<footer class="site-footer"><div class="container">' +
      '<div class="footer-grid">' +
        '<div class="footer-brand">' +
          '<a class="brand" href="index.html" aria-label="На главную">' + logo() + '</a>' +
          '<p>Минская фабрика художественных изделий «Мир Белорус» с 1946 года. Картины, сувениры, столовый текстиль и ткацкие изделия ручной работы по белорусским традициям.</p>' +
        '</div>' +
        '<div>' +
          '<div class="footer-title">Каталог</div>' +
          '<div class="footer-links">' + catLinks + '<a href="catalog.html">Все товары</a></div>' +
        '</div>' +
        '<div>' +
          '<div class="footer-title">Покупателю</div>' +
          '<div class="footer-links">' +
            '<a href="delivery.html">Доставка и оплата</a>' +
            '<a href="faq.html">Вопросы и ответы</a>' +
            '<a href="news.html">Новости</a>' +
            '<a href="about.html">О фабрике</a>' +
            '<a href="contacts.html">Контакты</a>' +
            '<a href="custom-order.html">Индивидуальный заказ</a>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="footer-title">Контакты</div>' +
          '<div class="footer-contacts">' +
            '<div class="footer-contact">' + icon('pin') + '<span>' + esc(DATA.COMPANY.address) + '</span></div>' +
            '<div class="footer-contact">' + icon('phone') + '<span><a href="tel:' + esc(DATA.COMPANY.phoneHref) + '">' + esc(DATA.COMPANY.phone) + '</a><br><a href="tel:' + esc(DATA.COMPANY.marketingPhoneHref) + '">' + esc(DATA.COMPANY.marketingPhone) + '</a></span></div>' +
            '<div class="footer-contact">' + icon('mail') + '<a href="mailto:' + esc(DATA.COMPANY.email) + '">' + esc(DATA.COMPANY.email) + '</a></div>' +
            '<div class="footer-contact">' + icon('clock') + '<span>' + esc(DATA.COMPANY.hours) + '<br>' + esc(DATA.COMPANY.lunch) + '</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="footer-bottom">' +
        '<span>© ' + year + ' ' + esc(DATA.COMPANY.fullName) + '</span>' +
        '<span class="footer-note">' + icon('leaf') + ' Сделано с заботой о традициях</span>' +
      '</div>' +
    '</div></footer>';
  }

  function toast(message, type) {
    var box = document.querySelector('.toast-container');
    if (!box) { box = document.createElement('div'); box.className = 'toast-container'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var el = document.createElement('div');
    el.className = 'toast' + (type ? ' toast-' + type : '');
    el.innerHTML = icon(type === 'error' ? 'alert' : 'check-circle') + '<span>' + esc(message) + '</span>';
    box.appendChild(el);
    setTimeout(function () { el.classList.add('is-leaving'); setTimeout(function () { el.remove(); }, 260); }, 3400);
  }

  function modal(opts) {
    opts = opts || {};
    var wrap = document.createElement('div');
    wrap.className = 'modal is-open';
    wrap.innerHTML = '<div class="modal-overlay" data-modal-close></div>' +
      '<div class="modal-dialog' + (opts.wide ? ' modal-lg' : '') + '" role="dialog" aria-modal="true">' +
        '<div class="modal-head"><div><h2>' + esc(opts.title || '') + '</h2>' + (opts.subtitle ? '<p>' + esc(opts.subtitle) + '</p>' : '') + '</div>' +
          '<button class="modal-close" type="button" data-modal-close aria-label="Закрыть">' + icon('close') + '</button></div>' +
        '<div class="modal-body">' + (opts.body || '') + '</div>' +
        (opts.actions ? '<div class="modal-actions" id="modalActions"></div>' : '') +
      '</div>';
    document.body.appendChild(wrap);
    document.body.classList.add('no-scroll');
    function close() {
      wrap.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
      setTimeout(function () { wrap.remove(); }, 200);
    }
    wrap.querySelectorAll('[data-modal-close]').forEach(function (btn) { btn.addEventListener('click', close); });
    wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    if (opts.actions) {
      var actions = wrap.querySelector('#modalActions');
      opts.actions.forEach(function (a) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn ' + (a.class || 'btn-outline');
        b.textContent = a.label || 'OK';
        b.addEventListener('click', function () { if (a.onClick) a.onClick(); if (a.close !== false) close(); });
        actions.appendChild(b);
      });
    }
    return { close: close, el: wrap };
  }

  function updateCounts() {
    var cartCount = Store.cartCount ? Store.cartCount() : 0;
    var favCount = Store.favorites ? Store.favorites().length : 0;
    document.querySelectorAll('.js-cart-count').forEach(function (el) {
      el.textContent = cartCount; el.hidden = !cartCount;
    });
    document.querySelectorAll('.js-fav-count').forEach(function (el) {
      el.textContent = favCount; el.hidden = !favCount;
    });
  }

  function initSearch() {
    function renderSuggest(input, box) {
      var q = (input.value || '').trim();
      if (!q) { box.classList.remove('is-open'); box.innerHTML = ''; return; }
      var res = Store.searchProducts({ q: q, perPage: 6 }).items || [];
      if (!res.length) {
        box.innerHTML = '<div class="suggest-empty">Ничего не найдено</div>';
      } else {
        box.innerHTML = res.map(function (p) {
          return '<a class="suggest-item" href="product.html?slug=' + encodeURIComponent(p.slug) + '">' +
            '<span class="suggest-thumb"><img src="' + esc(Art.get(p, 0)) + '" alt=""></span>' +
            '<span class="suggest-info"><span class="suggest-name">' + esc(p.name) + '</span><span class="suggest-meta">' + money(p.price) + '</span></span>' +
          '</a>';
        }).join('');
      }
      box.classList.add('is-open');
    }

    document.querySelectorAll('[data-search-form]').forEach(function (form) {
      var input = form.querySelector('input[name="q"], input[type="search"]');
      var box = form.querySelector('.search-suggest') || document.getElementById('searchSuggest');
      if (!input) return;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var q = (input.value || '').trim();
        if (q) location.href = 'catalog.html?q=' + encodeURIComponent(q);
      });
      if (box) {
        input.addEventListener('input', function () { renderSuggest(input, box); });
        input.addEventListener('focus', function () { if (input.value.trim()) renderSuggest(input, box); });
      }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.header-search')) {
        var box = document.getElementById('searchSuggest');
        if (box) box.classList.remove('is-open');
      }
    });
  }

  function initDrawer() {
    var drawer = document.getElementById('mobileDrawer');
    if (!drawer) return;
    var toggle = document.querySelector('[data-open-drawer]');
    function open() { drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('no-scroll'); if (toggle) toggle.setAttribute('aria-expanded', 'true'); }
    function close() { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); document.body.classList.remove('no-scroll'); if (toggle) toggle.setAttribute('aria-expanded', 'false'); }
    if (toggle) toggle.addEventListener('click', open);
    drawer.querySelectorAll('[data-close-drawer]').forEach(function (b) { b.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    var searchToggle = document.querySelector('[data-open-search]');
    var mobileSearch = document.getElementById('mobileSearch');
    if (searchToggle && mobileSearch) {
      searchToggle.addEventListener('click', function () {
        var openNow = mobileSearch.classList.toggle('is-open');
        searchToggle.setAttribute('aria-expanded', openNow ? 'true' : 'false');
        if (openNow) { var inp = mobileSearch.querySelector('input'); if (inp) inp.focus(); }
      });
      document.addEventListener('click', function (e) {
        if (!mobileSearch.classList.contains('is-open')) return;
        if (mobileSearch.contains(e.target) || searchToggle.contains(e.target)) return;
        mobileSearch.classList.remove('is-open');
        searchToggle.setAttribute('aria-expanded', 'false');
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && mobileSearch.classList.contains('is-open')) {
          mobileSearch.classList.remove('is-open');
          searchToggle.setAttribute('aria-expanded', 'false');
          searchToggle.focus();
        }
      });
    }
  }

  function initHeader() {
    var header = document.getElementById('siteHeader');
    if (!header) return;
    function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    var page = document.body.getAttribute('data-page') || '';
    var navPage = page;
    if (['delivery', 'news', 'faq', 'custom', 'custom-order'].indexOf(page) !== -1) navPage = 'buyers';
    if (page === 'product') navPage = 'catalog';
    document.querySelectorAll('.main-nav .nav-link[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === navPage) a.classList.add('is-active');
    });
  }

  function bindGlobalActions() {
    document.addEventListener('click', function (e) {
      var fav = e.target.closest('[data-fav]');
      if (fav) {
        e.preventDefault();
        var id = fav.getAttribute('data-fav');
        if (Store.toggleFavorite) {
          var res = Store.toggleFavorite(id);
          fav.classList.toggle('is-active', res && res.added);
          fav.setAttribute('aria-pressed', res && res.added ? 'true' : 'false');
          updateCounts();
          toast(res && res.added ? 'Добавлено в избранное' : 'Удалено из избранного', res && res.added ? 'success' : 'info');
        }
        return;
      }
      var add = e.target.closest('[data-add]');
      if (add) {
        e.preventDefault();
        var pid = add.getAttribute('data-add');
                if (Store.addToCart) {
          var r = Store.addToCart(pid, 1);
          if (r && r.ok) { updateCounts(); toast('Товар добавлен в корзину', 'success'); }
          else if (r && r.authRequired) {
            toast(r.error || 'Войдите, чтобы добавить товар в корзину.', 'info');
            var redirect = location.pathname.split('/').pop() + (location.search || '');
            setTimeout(function(){ location.href = 'login.html?redirect=' + encodeURIComponent(redirect || 'index.html'); }, 500);
          }
          else toast(r && r.error ? r.error : 'Не удалось добавить товар в корзину', 'error');
        }
      }
    });
  }

  function hydrateIcons(root) {
    (root || document).querySelectorAll('[data-icon]').forEach(function (el) {
      el.innerHTML = icon(el.getAttribute('data-icon'));
    });
  }

  function initReveal() {
    if (!document.documentElement.classList.contains('js-reveal')) return;

    var main = document.getElementById('main');
    if (!main) return;

    var targets = [];
    var sections = main.querySelectorAll('section');
    Array.prototype.forEach.call(sections, function (section) {
      if (section.classList.contains('hero')) return;
      var container = null;
      Array.prototype.forEach.call(section.children, function (child) {
        if (!container && child.classList && child.classList.contains('container')) container = child;
      });
      if (!container) return;
      Array.prototype.forEach.call(container.children, function (child, index) {
        if (!child || child.nodeType !== 1) return;
        child.style.transitionDelay = Math.min(index, 6) * 80 + 'ms';
        targets.push(child);
      });
    });

    if (!targets.length) return;

    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -14% 0px' });

    targets.forEach(function (el) { observer.observe(el); });
  }

  function init() {
    var headerEl = document.getElementById('site-header');
    var footerEl = document.getElementById('site-footer');
    if (headerEl) headerEl.innerHTML = headerHTML();
    if (footerEl) footerEl.innerHTML = footerHTML();
    hydrateIcons(document);
    initHeader();
    initDrawer();
    initSearch();
    bindGlobalActions();
    updateCounts();
    initReveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.App = {
    icon: icon, logo: logo, money: money, date: date, esc: esc, initials: initials,
    badges: badges, stockInfo: stockInfo, productCard: productCard, toast: toast,
    modal: modal, updateCounts: updateCounts, hydrateIcons: hydrateIcons
  };
})();
