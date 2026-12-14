(function () {
  'use strict';

  var root = document.getElementById('checkoutRoot');
  var COMPANY = DATA.COMPANY;

  function deliveryOptions(selected) {
    return (DATA.DELIVERY_METHODS || []).map(function (m) {
      return '<label class="radio-card">' +
        '<input type="radio" name="delivery" value="' + m.id + '" ' + (m.id === selected ? 'checked' : '') + '>' +
        '<span class="radio-dot"></span>' +
        '<span class="radio-text">' +
          '<span class="radio-title">' + App.esc(m.name) + '<span>' + (m.cost === 0 ? 'Бесплатно' : App.money(m.cost)) + '</span></span>' +
          '<span class="radio-sub">' + App.esc(m.desc) + ' · ' + App.esc(m.days) + '</span>' +
        '</span></label>';
    }).join('');
  }

  function paymentOptions(selected) {
    return (DATA.PAYMENT_METHODS || []).map(function (m) {
      return '<label class="radio-card">' +
        '<input type="radio" name="payment" value="' + m.id + '" ' + (m.id === selected ? 'checked' : '') + '>' +
        '<span class="radio-dot"></span>' +
        '<span class="radio-text">' +
          '<span class="radio-title">' + App.esc(m.name) + '</span>' +
          '<span class="radio-sub">' + App.esc(m.desc) + '</span>' +
        '</span></label>';
    }).join('');
  }

  function summaryHTML() {
    var items = Store.cart();
    var subtotal = Store.cartSubtotal();
    var checked = root ? root.querySelector('input[name="delivery"]:checked') : null;
    var method = checked ? checked.value : 'pickup';
    var dCost = Store.deliveryCost(method, subtotal);
    return '<h2>Ваш заказ</h2>' +
      '<div class="checkout-items">' + items.map(function (i) {
        return '<div class="checkout-item">' +
          '<img src="' + App.esc(Art.get(i.product, 0)) + '" alt="" width="48" height="48">' +
          '<div class="checkout-item-info"><div class="checkout-item-name">' + App.esc(i.product.name) + '</div><div class="checkout-item-qty">' + i.qty + ' × ' + App.money(i.product.price) + '</div></div>' +
          '<div class="checkout-item-price">' + App.money(i.total) + '</div>' +
        '</div>';
      }).join('') + '</div>' +
      '<div class="summary-rows">' +
        '<div class="summary-row"><span>Товары (' + Store.cartCount() + ')</span><strong>' + App.money(subtotal) + '</strong></div>' +
        '<div class="summary-row"><span>Доставка</span><strong>' + (dCost === 0 ? 'Бесплатно' : App.money(dCost)) + '</strong></div>' +
      '</div>' +
      '<div class="summary-total"><span>Итого</span><strong>' + App.money(subtotal + dCost) + '</strong></div>' +
      '<p class="summary-note">Стоимость доставки уточняется менеджером при подтверждении заказа.</p>';
  }

  function updateSummary() {
    var box = document.getElementById('checkoutSummary');
    if (box) box.innerHTML = summaryHTML();
  }

  function renderSuccess(order) {
    var method = (DATA.DELIVERY_METHODS || []).find(function (m) { return m.id === order.delivery; });
    var payment = (DATA.PAYMENT_METHODS || []).find(function (m) { return m.id === order.payment; });
    root.innerHTML = '<div class="order-success">' +
      '<div class="success-icon">' + App.icon('check-circle') + '</div>' +
      '<span class="eyebrow">Заказ оформлен</span>' +
      '<h1>Спасибо, заказ принят</h1>' +
      '<div class="order-number">' + App.esc(order.number) + '</div>' +
      '<p>Мы свяжемся с вами по телефону <strong>' + App.esc(order.phone) + '</strong> для подтверждения деталей заказа.</p>' +
      '<div class="btn-row"><a class="btn btn-primary" href="account.html?tab=orders">Мои заказы</a><a class="btn btn-outline" href="catalog.html">Вернуться в каталог</a></div>' +
      '<div class="success-details"><dl>' +
        '<dt>Дата заказа</dt><dd>' + App.date(order.createdAt, true) + '</dd>' +
        '<dt>Способ доставки</dt><dd>' + App.esc(method ? method.name : order.delivery) + '</dd>' +
        '<dt>Адрес</dt><dd>' + App.esc(order.address) + '</dd>' +
        '<dt>Способ оплаты</dt><dd>' + App.esc(payment ? payment.name : order.payment) + '</dd>' +
        '<dt>Товаров</dt><dd>' + (order.items || []).reduce(function (s, i) { return s + i.qty; }, 0) + ' шт.</dd>' +
        '<dt>Стоимость доставки</dt><dd>' + (order.deliveryCost === 0 ? 'Бесплатно' : App.money(order.deliveryCost)) + '</dd>' +
        '<dt>Итого</dt><dd>' + App.money(order.total) + '</dd>' +
      '</dl></div></div>';
    var bc = document.querySelector('.breadcrumbs');
    if (bc) bc.innerHTML = '<a href="index.html">Главная</a><span class="sep">/</span><a href="account.html">Личный кабинет</a><span class="sep">/</span><span class="current">Заказ оформлен</span>';
    document.title = 'Заказ ' + order.number + ' оформлен — Крыніца Палесся';
    App.updateCounts();
  }

  function renderEmpty(message) {
    root.innerHTML = '<div class="empty-state">' +
      '<div class="empty-icon">' + App.icon('cart') + '</div>' +
      '<h3>' + App.esc(message) + '</h3>' +
      '<p>Добавьте товары в корзину, чтобы оформить заказ.</p>' +
      '<div class="empty-actions"><a class="btn btn-primary" href="catalog.html">Перейти в каталог</a></div>' +
    '</div>';
  }

  function renderForm(user) {
    var bc = document.querySelector('.breadcrumbs');
    if (bc) bc.innerHTML = '<a href="index.html">Главная</a><span class="sep">/</span><a href="cart.html">Корзина</a><span class="sep">/</span><span class="current">Оформление заказа</span>';

    root.innerHTML = '<div class="checkout-layout">' +
      '<form id="checkoutForm" novalidate>' +
        '<div class="form-card"><h2>Контактные данные</h2><p class="form-sub">Проверьте ваши контактные данные.</p>' +
          '<div class="form-grid">' +
            '<div class="field"><label for="coName">Имя и фамилия</label><input id="coName" value="' + App.esc([user.surname, user.name, user.patronymic].filter(Boolean).join(' ')) + '" readonly></div>' +
            '<div class="field"><label for="coEmail">Email</label><input id="coEmail" type="email" value="' + App.esc(user.email) + '" readonly></div>' +
            '<div class="field span-2"><label for="coPhone">Телефон <span class="req">*</span></label><input id="coPhone" type="tel" name="phone" value="' + App.esc(user.phone || '') + '" placeholder="+375291234567" autocomplete="tel" required><span class="hint">Формат: +375XXXXXXXXX</span><span class="error" id="errPhone"></span></div>' +
          '</div></div>' +
        '<div class="form-card"><h2>Доставка</h2><p class="form-sub">Выберите удобный способ получения заказа.</p>' +
          '<div class="delivery-options">' + deliveryOptions('pickup') + '</div>' +
          '<div class="form-grid"><div class="field span-2"><label for="coAddress" id="addressLabel">Адрес самовывоза <span class="req">*</span></label><input id="coAddress" name="address" value="' + App.esc(COMPANY.address) + '" readonly required><span class="error" id="errAddress"></span></div></div>' +
        '</div>' +
        '<div class="form-card"><h2>Оплата и комментарий</h2><p class="form-sub">Оплата производится после подтверждения заказа менеджером.</p>' +
          '<div class="delivery-options">' + paymentOptions('card') + '</div>' +
          '<div class="form-grid"><div class="field span-2"><label for="coComment">Комментарий к заказу <span class="opt">необязательно</span></label><textarea id="coComment" name="comment" maxlength="500" placeholder="Пожелания по упаковке, удобное время связи и другие детали"></textarea><span class="char-count" id="commentCount">0 / 500</span></div></div>' +
          '<label class="checkbox-field" style="margin-top:18px"><input type="checkbox" id="coConsent"><span class="check-box">' + App.icon('check') + '</span><span>Согласен на обработку персональных данных и условия оформления заказа.</span></label>' +
          '<span class="error" id="errConsent" style="display:none;margin-top:6px"></span>' +
          '<div class="form-error" id="checkoutError" style="display:none;margin-top:14px"></div>' +
          '<button class="btn btn-primary btn-lg btn-block" type="submit" id="submitOrder" style="margin-top:18px">Подтвердить заказ ' + App.icon('arrow-right') + '</button>' +
          '<p class="summary-note">Нажимая кнопку, вы подтверждаете заказ. Оплата — после согласования с менеджером.</p>' +
        '</div>' +
      '</form>' +
      '<aside class="checkout-summary" id="checkoutSummary">' + summaryHTML() + '</aside>' +
    '</div>';

    bindForm(user);
  }

  function fieldError(input, errEl, message) {
    if (!errEl) return;
    if (message) {
      if (input) input.classList.add('is-invalid');
      errEl.textContent = message;
      errEl.classList.add('is-visible');
    } else {
      if (input) input.classList.remove('is-invalid');
      errEl.textContent = '';
      errEl.classList.remove('is-visible');
    }
  }

  function bindForm(user) {
    var form = document.getElementById('checkoutForm');
    if (!form) return;
    var phone = document.getElementById('coPhone');
    var address = document.getElementById('coAddress');
    var addressLabel = document.getElementById('addressLabel');
    var comment = document.getElementById('coComment');
    var count = document.getElementById('commentCount');
    var errorBox = document.getElementById('checkoutError');
    var lastAddress = user.address || '';

    address.addEventListener('input', function () { if (!address.readOnly) lastAddress = address.value; });

    root.querySelectorAll('input[name="delivery"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        var m = (DATA.DELIVERY_METHODS || []).find(function (x) { return x.id === radio.value; });
        if (!m) return;
        if (m.id === 'pickup') {
          address.value = COMPANY.address;
          address.readOnly = true;
          addressLabel.innerHTML = 'Адрес самовывоза <span class="req">*</span>';
        } else {
          address.readOnly = false;
          address.value = lastAddress || '';
          var label = 'Адрес доставки';
          if (m.id === 'courier-pinsk') label = 'Адрес доставки в Пинске';
          if (m.id === 'pickup-point') label = 'Адрес пункта выдачи';
          addressLabel.innerHTML = label + ' <span class="req">*</span>';
        }
        fieldError(address, document.getElementById('errAddress'), '');
        updateSummary();
      });
    });

    if (comment) comment.addEventListener('input', function () {
      var len = comment.value.length;
      if (count) { count.textContent = len + ' / 500'; count.classList.toggle('is-near', len > 440 && len < 500); count.classList.toggle('is-over', len >= 500); }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var consent = document.getElementById('coConsent');
      var phoneVal = (phone.value || '').trim();
      var addressVal = (address.value || '').trim();
      var firstBad = null;
      errorBox.style.display = 'none';

      if (!/^\+375(25|29|33|44)\d{7}$/.test(phoneVal)) {
        fieldError(phone, document.getElementById('errPhone'), 'Укажите телефон в формате +375XXXXXXXXX.');
        firstBad = firstBad || phone;
      } else fieldError(phone, document.getElementById('errPhone'), '');

      if (addressVal.length < 5) {
        fieldError(address, document.getElementById('errAddress'), address.readOnly ? 'Адрес самовывоза не указан.' : 'Укажите адрес доставки (минимум 5 символов).');
        firstBad = firstBad || address;
      } else fieldError(address, document.getElementById('errAddress'), '');

      var errConsent = document.getElementById('errConsent');
      if (!consent.checked) {
        errConsent.textContent = 'Подтвердите согласие на обработку персональных данных.';
        errConsent.style.display = 'block';
        firstBad = firstBad || consent;
      } else {
        errConsent.style.display = 'none';
      }

      if (firstBad) { firstBad.focus(); return; }

      var delivery = form.querySelector('input[name="delivery"]:checked');
      var payment = form.querySelector('input[name="payment"]:checked');
      var btn = document.getElementById('submitOrder');
      btn.disabled = true;
      btn.innerHTML = 'Оформляем заказ…';

      var res = Store.createOrder({
        phone: phoneVal,
        delivery: delivery ? delivery.value : '',
        payment: payment ? payment.value : '',
        address: addressVal,
        comment: comment.value.trim()
      });

      if (!res.ok) {
        btn.disabled = false;
        btn.innerHTML = 'Подтвердить заказ ' + App.icon('arrow-right');
        errorBox.textContent = res.error || 'Не удалось оформить заказ.';
        errorBox.style.display = 'block';
        errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      location.href = 'checkout.html?order=' + encodeURIComponent(res.order.number);
    });
  }

  function init() {
    if (!root) return;
    document.querySelectorAll('[data-icon]').forEach(function (el) { el.innerHTML = App.icon(el.dataset.icon); });
    var user = Store.currentUser ? Store.currentUser() : null;
    var params = new URLSearchParams(location.search);
    var orderNumber = params.get('order');

    if (orderNumber) {
      var order = Store.getOrder ? Store.getOrder(orderNumber) : null;
      if (order && user && (order.email === user.email || user.role === 'admin' || user.role === 'manager')) {
        renderSuccess(order);
        return;
      }
    }

    if (!user) { location.replace('login.html?redirect=checkout.html'); return; }
    if (!Store.cartCount()) { renderEmpty('Корзина пуста'); return; }

    renderForm(user);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
