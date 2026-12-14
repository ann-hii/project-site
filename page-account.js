(function () {
  'use strict';

  var TABS = [
    { id: 'orders', label: 'Мои заказы', icon: 'package' },
    { id: 'requests', label: 'Индивидуальные заявки', icon: 'sparkles' },
    { id: 'favorites', label: 'Избранное', icon: 'heart' },
    { id: 'notifications', label: 'Уведомления', icon: 'bell' },
    { id: 'profile', label: 'Профиль', icon: 'user' },
    { id: 'security', label: 'Безопасность', icon: 'lock' }
  ];

  var ROLE_LABELS = { buyer: 'Покупатель', admin: 'Администратор', manager: 'Менеджер' };
  var side = document.getElementById('accountSide');
  var main = document.getElementById('accountMain');
  var user = null;
  var activeTab = 'orders';

  function deliveryName(id) { var m = (DATA.DELIVERY_METHODS || []).find(function (x) { return x.id === id; }); return m ? m.name : (id || '—'); }
  function paymentName(id) { var m = (DATA.PAYMENT_METHODS || []).find(function (x) { return x.id === id; }); return m ? m.name : (id || '—'); }
  function orderMeta(status) { return (DATA.ORDER_STATUS_META || {})[status] || { cls: 'pill-gray', hint: '' }; }
  function requestMeta(status) { return (DATA.REQUEST_STATUS_META || {})[status] || { cls: 'pill-gray', hint: '' }; }

  function counts() {
    return {
      orders: (Store.ordersFor ? Store.ordersFor(user.email) : []).length,
      requests: (Store.requestsFor ? Store.requestsFor(user.email) : []).length,
      favorites: (Store.favorites ? Store.favorites() : []).length,
      notifications: (Store.unreadCount ? Store.unreadCount() : 0)
    };
  }

  function renderSide(animate) {
    var c = counts();
    side.classList.remove('account-enter');
    side.innerHTML = '<div class="account-user">' +
      '<div class="avatar">' + App.esc(App.initials(user)) + '</div>' +
      '<div><div class="au-name">' + App.esc((user.name || '') + ' ' + (user.surname || '')) + '</div>' +
      '<div class="au-role">' + App.esc(ROLE_LABELS[user.role] || user.role || '') + ' · ' + App.esc(user.email) + '</div></div>' +
    '</div>' +
    '<nav class="account-nav" aria-label="Разделы кабинета">' + TABS.map(function (t) {
      var n = c[t.id] || 0;
      return '<button type="button" data-tab="' + t.id + '" class="' + (t.id === activeTab ? 'is-active' : '') + '">' + App.icon(t.icon) + '<span>' + t.label + '</span>' + (n ? '<span class="count">' + n + '</span>' : '') + '</button>';
    }).join('') + '</nav>' +
    ((Store.isAdmin && Store.isAdmin()) ? '<a class="btn btn-outline btn-sm" href="admin.html" style="width:100%;margin-top:12px">' + App.icon('settings') + 'Админ-панель</a>' : '') +
    '<button class="btn btn-ghost logout-btn" type="button" data-logout>' + App.icon('logout') + 'Выйти из аккаунта</button>';
    if (animate) {
      void side.offsetWidth;
      side.classList.add('account-enter');
    }
  }

  function setTab(tab, updateUrl) {
    if (!TABS.some(function (t) { return t.id === tab; })) tab = 'orders';
    activeTab = tab;
    renderSide();
    renderPanel(true);
    if (updateUrl !== false) {
      var url = new URL(location.href);
      url.searchParams.set('tab', tab);
      history.replaceState(null, '', url.pathname + '?' + url.searchParams.toString());
    }
  }

  function emptyBox(icon, title, text, actions) {
    return '<div class="account-empty"><div class="empty-icon">' + App.icon(icon) + '</div><h3>' + App.esc(title) + '</h3><p>' + App.esc(text) + '</p>' + (actions ? '<div class="hero-actions" style="justify-content:center;margin-top:18px">' + actions + '</div>' : '') + '</div>';
  }

  function ordersPanel() {
    var orders = Store.ordersFor ? Store.ordersFor(user.email) : [];
    if (!orders.length) {
      return '<div class="panel-head"><div><h1>Мои заказы</h1><p>История ваших заказов.</p></div></div>' +
        emptyBox('package', 'Заказов пока нет', 'Выберите изделия в каталоге и оформите первый заказ.', '<a class="btn btn-primary" href="catalog.html">Перейти в каталог</a>');
    }
    return '<div class="panel-head"><div><h1>Мои заказы</h1><p>Всего заказов: ' + orders.length + '.</p></div><a class="btn btn-outline btn-sm" href="catalog.html">' + App.icon('plus') + 'Новый заказ</a></div>' +
      '<div class="orders-list">' + orders.map(function (o) {
        var meta = orderMeta(o.status);
        var cancelled = o.status === 'Отменён' || o.status === 'Отменен';
        var items = (o.items || []).map(function (i) {
          var p = Store.productById ? Store.productById(i.productId) : null;
          return '<div class="order-item">' + (p ? '<img src="' + App.esc(Art.get(p, 0)) + '" alt="" width="42" height="42">' : '') +
            '<span class="oi-name">' + App.esc(i.name) + '</span><span class="oi-qty">' + i.qty + ' × ' + App.money(i.price) + '</span><span class="oi-price">' + App.money(i.qty * i.price) + '</span></div>';
        }).join('');
        return '<article class="order-card" data-order-card="' + App.esc(o.number) + '">' +
          '<div class="order-head" data-order-toggle="' + App.esc(o.number) + '" role="button" tabindex="0" aria-expanded="false">' +
            '<span class="order-num">' + App.esc(o.number) + '</span><span class="order-date">' + App.date(o.createdAt, true) + '</span>' +
            '<span class="status-pill ' + meta.cls + '">' + App.esc(o.status) + '</span><span class="order-sum">' + App.money(o.total) + '</span>' +
          '</div>' +
          '<div class="order-body">' +
            '<div class="order-items">' + items + '</div>' +
            '<div class="order-foot"><span>Доставка: <strong>' + App.esc(deliveryName(o.delivery)) + '</strong> · ' + App.esc(o.address || '') + '</span><span>Оплата: <strong>' + App.esc(paymentName(o.payment)) + '</strong></span></div>' +
            '<div class="order-foot" style="border-top:0;padding-top:0;margin-top:4px"><span>' + App.esc(meta.hint || '') + '</span><span>Итого: <strong>' + App.money(o.total) + '</strong></span></div>' +
            '<div class="order-actions">' +
              '<button class="btn btn-outline btn-sm" type="button" data-repeat="' + App.esc(o.number) + '">' + App.icon('refresh') + 'Повторить заказ</button>' +
              (!cancelled ? '<button class="btn btn-ghost btn-sm" type="button" data-cancel-order="' + App.esc(o.number) + '">' + App.icon('close') + 'Отменить</button>' : '') +
              '<a class="btn btn-ghost btn-sm" href="contacts.html">' + App.icon('phone') + 'Связаться с нами</a>' +
            '</div>' +
          '</div></article>';
      }).join('') + '</div>';
  }

  function requestsPanel() {
    var requests = Store.requestsFor ? Store.requestsFor(user.email) : [];
    var head = '<div class="panel-head"><div><h1>Индивидуальные заявки</h1><p>Заявки на изготовление изделий по вашим параметрам.</p></div><a class="btn btn-primary btn-sm" href="custom-order.html">' + App.icon('sparkles') + 'Новая заявка</a></div>';
    if (!requests.length) return head + emptyBox('sparkles', 'Заявок пока нет', 'Оформите индивидуальный заказ — мы рассчитаем стоимость и свяжемся с вами.', '<a class="btn btn-primary" href="custom-order.html">Создать заявку</a>');
    return head + '<div class="orders-list">' + requests.map(function (r) {
      var meta = requestMeta(r.status);
      var price = r.finalPrice != null ? r.finalPrice : r.estimate;
      return '<article class="request-card"><div class="request-top">' +
        '<span class="request-num">' + App.esc(r.number) + '</span><span class="request-title">' + App.esc(r.type) + ' · ' + App.esc(r.purpose || '') + '</span>' +
        '<span class="status-pill ' + meta.cls + '">' + App.esc(r.status) + '</span><span class="request-price">' + App.money(price) + '</span>' +
      '</div><div class="request-body"><dl>' +
        '<div><dt>Дата заявки</dt><dd>' + App.date(r.createdAt) + '</dd></div>' +
        '<div><dt>Тираж</dt><dd>' + (r.tirage || 1) + ' шт.</dd></div>' +
        '<div><dt>Размеры</dt><dd>' + (r.length || '-') + ' × ' + (r.width || '-') + ' × ' + (r.height || '-') + ' см</dd></div>' +
        '<div><dt>Сложность</dt><dd>' + App.esc(r.complexity || '—') + '</dd></div>' +
        '<div><dt>Желаемая дата</dt><dd>' + (r.desiredDate ? App.date(r.desiredDate) : 'Не указана') + '</dd></div>' +
      '</dl><div class="request-comment">' + App.esc(meta.hint || '') + (r.managerComment ? '<br><strong>Комментарий менеджера:</strong> ' + App.esc(r.managerComment) : '') + '</div></div></article>';
    }).join('') + '</div>';
  }

  function favoritesPanel() {
    var items = Store.favorites ? Store.favorites() : [];
    var head = '<div class="panel-head"><div><h1>Избранное</h1><p>Изделия, которые вы сохранили.</p></div></div>';
    if (!items.length) return head + emptyBox('heart', 'В избранном пусто', 'Нажмите на сердечко в карточке товара, чтобы сохранить его здесь.', '<a class="btn btn-primary" href="catalog.html">Перейти в каталог</a>');
    return head + '<div class="fav-grid products-grid">' + items.map(function (p) { return App.productCard(p); }).join('') + '</div>';
  }

  function notificationsPanel() {
    var list = Store.notificationsFor ? Store.notificationsFor(user.email) : [];
    var unread = Store.unreadCount ? Store.unreadCount() : 0;
    var head = '<div class="panel-head"><div><h1>Уведомления</h1><p>' + (unread ? 'Непрочитанных: ' + unread : 'Все уведомления прочитаны') + '.</p></div>' + (unread ? '<button class="btn btn-outline btn-sm" type="button" data-mark-all>' + App.icon('check') + 'Отметить все</button>' : '') + '</div>';
    if (!list.length) return head + emptyBox('bell', 'Уведомлений нет', 'Здесь будут сообщения о статусах заказов и заявок.');
    return head + '<div class="notif-list">' + list.map(function (n) {
      var icon = n.type === 'order' ? 'package' : (n.type === 'request' ? 'sparkles' : 'info');
      return '<div class="notif-item' + (n.read ? '' : ' is-unread') + '" data-notif="' + App.esc(n.id) + '"' + (n.link ? ' role="button" tabindex="0"' : '') + '>' +
        '<div class="notif-icon">' + App.icon(icon) + '</div>' +
        '<div class="notif-main"><div class="notif-title">' + App.esc(n.title || '') + '</div><div class="notif-text">' + App.esc(n.text || '') + '</div><div class="notif-date">' + App.date(n.at, true) + '</div></div>' +
        (n.read ? '' : '<span class="notif-dot" aria-label="Не прочитано"></span>') +
      '</div>';
    }).join('') + '</div>';
  }

  function profilePanel() {
    return '<div class="panel-head"><div><h1>Профиль</h1><p>Контактные данные для заказов и заявок.</p></div></div>' +
      '<div class="profile-card"><h2>Личные данные</h2><p class="form-sub">E-mail используется для входа и не изменяется.</p>' +
      '<form id="profileForm" novalidate><div class="form-grid">' +
        '<div class="field"><label for="pfSurname">Фамилия <span class="req">*</span></label><input id="pfSurname" name="surname" value="' + App.esc(user.surname || '') + '" autocomplete="family-name"></div>' +
        '<div class="field"><label for="pfName">Имя <span class="req">*</span></label><input id="pfName" name="name" value="' + App.esc(user.name || '') + '" autocomplete="given-name"></div>' +
        '<div class="field"><label for="pfPatronymic">Отчество</label><input id="pfPatronymic" name="patronymic" value="' + App.esc(user.patronymic || '') + '" autocomplete="additional-name"></div>' +
        '<div class="field"><label for="pfPhone">Телефон</label><input id="pfPhone" name="phone" type="tel" value="' + App.esc(user.phone || '') + '" placeholder="+375291234567" autocomplete="tel"></div>' +
        '<div class="field span-2"><label for="pfEmail">E-mail</label><input id="pfEmail" value="' + App.esc(user.email) + '" readonly></div>' +
        '<div class="field span-2"><label for="pfAddress">Адрес доставки</label><input id="pfAddress" name="address" value="' + App.esc(user.address || '') + '" autocomplete="street-address"></div>' +
      '</div>' +
      '<div class="form-error" id="profileError" style="display:none;margin-top:14px"></div>' +
      '<div class="summary-rows" style="margin-top:20px">' +
        '<div class="summary-row"><span>Роль</span><strong>' + App.esc(ROLE_LABELS[user.role] || user.role || '') + '</strong></div>' +
        (user.createdAt ? '<div class="summary-row"><span>Дата регистрации</span><strong>' + App.date(user.createdAt) + '</strong></div>' : '') +
        (user.lastLogin ? '<div class="summary-row"><span>Последний вход</span><strong>' + App.date(user.lastLogin, true) + '</strong></div>' : '') +
      '</div>' +
      '<button class="btn btn-primary" type="submit" style="margin-top:18px">' + App.icon('check') + 'Сохранить изменения</button>' +
      '</form></div>';
  }

  function securityPanel() {
    return '<div class="panel-head"><div><h1>Безопасность</h1><p>Смена пароля, защита входа и управление аккаунтом.</p></div></div>' +
      '<div class="profile-card"><h2>Изменить пароль</h2><p class="form-sub">Используйте пароль не менее 8 символов.</p>' +
      '<form id="securityForm" novalidate><div class="form-grid">' +
        '<div class="field span-2"><label for="secCurrent">Текущий пароль <span class="req">*</span></label><input id="secCurrent" name="current" type="password" autocomplete="current-password"></div>' +
        '<div class="field"><label for="secNew">Новый пароль <span class="req">*</span></label><input id="secNew" name="next" type="password" autocomplete="new-password"></div>' +
        '<div class="field"><label for="secRepeat">Повторите новый пароль <span class="req">*</span></label><input id="secRepeat" name="repeat" type="password" autocomplete="new-password"></div>' +
      '</div>' +
      '<div class="form-error" id="securityError" style="display:none;margin-top:14px"></div>' +
      '<button class="btn btn-primary" type="submit" style="margin-top:18px">' + App.icon('lock') + 'Обновить пароль</button>' +
      '</form></div>' +
      '<div class="profile-card" style="margin-top:18px;border-color:#f0d6d2"><h2 style="color:#a63a2b">Удаление аккаунта</h2>' +
      '<p class="form-sub">Аккаунт и связанные данные (профиль, корзина, избранное, заказы, заявки, уведомления) будут удалены с этого устройства. Действие необратимо.</p>' +
      '<form id="deleteAccountForm" novalidate><div class="form-grid">' +
        '<div class="field span-2"><label for="delPassword">Введите пароль для подтверждения <span class="req">*</span></label><input id="delPassword" name="password" type="password" autocomplete="current-password"></div>' +
      '</div>' +
      '<div class="form-error" id="deleteAccountError" style="display:none;margin-top:14px"></div>' +
      '<button class="btn" type="submit" style="margin-top:18px;background:#a63a2b;color:#fff;border-color:#a63a2b">' + App.icon('trash') + 'Удалить аккаунт</button>' +
      '</form></div>';
  }

  function renderPanel(animate) {
    var map = { orders: ordersPanel, requests: requestsPanel, favorites: favoritesPanel, notifications: notificationsPanel, profile: profilePanel, security: securityPanel };
    main.classList.remove('account-panel-enter');
    main.innerHTML = (map[activeTab] || ordersPanel)();
    if (animate) {
      void main.offsetWidth;
      main.classList.add('account-panel-enter');
    }
    var tabObj = TABS.find(function (t) { return t.id === activeTab; }) || TABS[0];
    document.title = tabObj.label + ' — Личный кабинет — Крыніца Палесся';
  }

  function renderAuthGate() {
    var layout = document.querySelector('.account-layout');
    if (layout) layout.classList.add('account-layout-gate');
    if (side && side.parentNode) side.parentNode.removeChild(side);
    var redirect = encodeURIComponent('account.html' + location.search);
    main.innerHTML = '<div class="account-gate"><div class="account-gate-card">' +
      '<div class="empty-icon">' + App.icon('user') + '</div>' +
      '<h1>Личный кабинет</h1>' +
      '<p>Войдите или создайте аккаунт, чтобы видеть заказы, избранное и уведомления.</p>' +
      '<div class="hero-actions" style="justify-content:center;margin-top:22px">' +
        '<a class="btn btn-primary" href="login.html?tab=register&redirect=' + redirect + '">Регистрация</a>' +
        '<a class="btn btn-outline" href="login.html?redirect=' + redirect + '">Войти</a>' +
      '</div>' +
    '</div></div>';
    main.classList.add('account-panel-enter');
  }

  function showFormError(id, message) {
    var box = document.getElementById(id);
    if (!box) return;
    if (!message) { box.style.display = 'none'; box.textContent = ''; return; }
    box.textContent = message;
    box.style.display = 'block';
  }

  function repeatOrder(number) {
    var order = Store.getOrder ? Store.getOrder(number) : null;
    if (!order) { App.toast('Заказ не найден', 'error'); return; }
    var added = 0, skipped = 0;
    (order.items || []).forEach(function (item) {
      var res = Store.addToCart(item.productId, item.qty);
      if (res && res.ok) added++; else skipped++;
    });
    App.updateCounts();
    if (!added) { App.toast('Товары из этого заказа недоступны', 'error'); return; }
    App.toast('Товары добавлены в корзину' + (skipped ? ', часть недоступна' : ''), 'success');
    setTimeout(function () { location.href = 'cart.html'; }, 500);
  }

  function bindEvents() {
    side.addEventListener('click', function (e) {
      var tab = e.target.closest('[data-tab]');
      if (tab) { setTab(tab.dataset.tab); return; }
      var logout = e.target.closest('[data-logout]');
      if (logout) { if (Store.logout) Store.logout(); location.href = 'index.html'; }
    });

    main.addEventListener('click', function (e) {
      var toggle = e.target.closest('[data-order-toggle]');
      if (toggle) {
        var card = toggle.closest('.order-card');
        if (card) { var open = card.classList.toggle('is-open'); toggle.setAttribute('aria-expanded', open ? 'true' : 'false'); }
        return;
      }
      var repeat = e.target.closest('[data-repeat]');
      if (repeat) { repeatOrder(repeat.dataset.repeat); return; }
      var cancel = e.target.closest('[data-cancel-order]');
      if (cancel) {
        var number = cancel.dataset.cancelOrder;
        App.modal({
          title: 'Отменить заказ ' + number + '?',
          body: '<p>После отмены восстановить заказ будет невозможно.</p>',
          actions: [
            { label: 'Назад', class: 'btn-outline' },
            { label: 'Отменить заказ', class: 'btn-primary', onClick: function () {
                var res = Store.cancelOrder(number);
                if (!res.ok) { App.toast(res.error || 'Не удалось отменить заказ', 'error'); return; }
                App.toast('Заказ ' + number + ' отменён', 'info');
                renderSide(); renderPanel(true);
              }
            }
          ]
        });
        return;
      }
      var markAll = e.target.closest('[data-mark-all]');
      if (markAll) { if (Store.markAllRead) Store.markAllRead(); renderSide(); renderPanel(true); return; }
      var notif = e.target.closest('[data-notif]');
      if (notif) {
        var id = notif.dataset.notif;
        var list = Store.notificationsFor ? Store.notificationsFor(user.email) : [];
        var n = list.find(function (x) { return x.id === id; });
        if (Store.markRead) Store.markRead(id);
        renderSide();
        if (n && n.link) {
          if (n.link.indexOf('account.html') === 0) {
            var q = new URLSearchParams(n.link.split('?')[1] || '');
            setTab(q.get('tab') || 'orders');
          } else { location.href = n.link; }
        } else { renderPanel(true); }
      }
    });

    main.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var toggle = e.target.closest('[data-order-toggle]');
      var notif = e.target.closest('[data-notif]');
      if (toggle || notif) { e.preventDefault(); (toggle || notif).click(); }
    });

    main.addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target;
      if (form.id === 'profileForm') {
        var data = {};
        new FormData(form).forEach(function (v, k) { data[k] = String(v || '').trim(); });
        if (!data.surname || !data.name) { showFormError('profileError', 'Укажите фамилию и имя.'); return; }
        if (data.phone && !/^\+375(25|29|33|44)\d{7}$/.test(data.phone)) { showFormError('profileError', 'Телефон в формате +375XXXXXXXXX.'); return; }
        var res = Store.updateProfile(data);
        if (!res.ok) { showFormError('profileError', res.error || 'Не удалось сохранить профиль.'); return; }
        user = Store.currentUser();
        renderSide(); renderPanel(true);
        App.toast('Профиль обновлён', 'success');
      }
      if (form.id === 'securityForm') {
        var current = document.getElementById('secCurrent').value;
        var next = document.getElementById('secNew').value;
        var repeat = document.getElementById('secRepeat').value;
        if (!current || !next || !repeat) { showFormError('securityError', 'Заполните все поля.'); return; }
        if (next !== repeat) { showFormError('securityError', 'Новые пароли не совпадают.'); return; }
        var res2 = Store.changePassword(current, next, repeat);
        if (!res2.ok) { showFormError('securityError', res2.error || 'Не удалось сменить пароль.'); return; }
        form.reset();
        showFormError('securityError', '');
        App.toast('Пароль изменён', 'success');
      }
      if (form.id === 'deleteAccountForm') {
        var pwd = ((document.getElementById('delPassword') || {}).value || '').trim();
        if (!pwd) { showFormError('deleteAccountError', 'Введите пароль для подтверждения.'); return; }
        var ok = window.confirm('Удалить аккаунт без возможности восстановления?');
        if (!ok) return;
        var resDel = Store.deleteAccount ? Store.deleteAccount(pwd) : { ok: false, error: 'Функция недоступна.' };
        if (!resDel.ok) { showFormError('deleteAccountError', resDel.error || 'Не удалось удалить аккаунт.'); return; }
        App.toast('Аккаунт удалён', 'success');
        setTimeout(function () { location.href = 'index.html'; }, 400);
      }
    });

    main.addEventListener('input', function (e) {
      if (e.target.closest('#profileForm')) showFormError('profileError', '');
      if (e.target.closest('#securityForm')) showFormError('securityError', '');
      if (e.target.closest('#deleteAccountForm')) showFormError('deleteAccountError', '');
    });

    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-fav]') && activeTab === 'favorites') {
        setTimeout(function () { renderSide(); renderPanel(true); }, 30);
      }
    });
  }

  function init() {
    if (!side || !main) return;
    user = Store.currentUser ? Store.currentUser() : null;
    if (!user) {
      renderAuthGate();
      App.updateCounts();
      return;
    }
    var params = new URLSearchParams(location.search);
    activeTab = params.get('tab') || 'orders';
    if (!TABS.some(function (t) { return t.id === activeTab; })) activeTab = 'orders';
    renderSide(true);
    renderPanel(true);
    bindEvents();
    App.updateCounts();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
