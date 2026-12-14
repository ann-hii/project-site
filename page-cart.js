(function () {
  'use strict';

  var root = document.getElementById('cartRoot');

  function cartItemHTML(item) {
    var p = item.product;
    var stockNote = '';
    if (p.stock > 0 && item.qty >= p.stock) stockNote = '<div class="cart-meta" style="color:var(--gold-700)">Доступно максимум ' + p.stock + ' шт.</div>';
    else if (p.stock <= 0 && p.madeToOrder) stockNote = '<div class="cart-meta" style="color:var(--gold-700)">Изготовление под заказ — ' + App.esc(p.production || 'по согласованию') + '</div>';
    return '<div class="cart-item" data-id="' + p.id + '">' +
      '<a class="cart-thumb" href="product.html?slug=' + encodeURIComponent(p.slug) + '"><img src="' + App.esc(Art.get(p, 0)) + '" alt="' + App.esc(p.name) + '" width="108" height="108"></a>' +
      '<div class="cart-info">' +
        '<span class="cart-cat">' + App.esc(p.categoryName || '') + '</span>' +
        '<div class="cart-name"><a href="product.html?slug=' + encodeURIComponent(p.slug) + '">' + App.esc(p.name) + '</a></div>' +
        '<div class="cart-meta">Артикул: ' + App.esc(p.article) + ' · ' + App.esc(p.material || '') + ' · ' + App.esc(p.color || '') + '</div>' +
        stockNote +
      '</div>' +
      '<div class="cart-item-right">' +
        '<div class="qty">' +
          '<button type="button" data-qty="' + p.id + '" data-dir="-1" aria-label="Уменьшить количество">' + App.icon('minus') + '</button>' +
          '<input type="number" data-qty-input="' + p.id + '" value="' + item.qty + '" min="1" max="' + (p.stock > 0 ? p.stock : 50) + '" aria-label="Количество">' +
          '<button type="button" data-qty="' + p.id + '" data-dir="1" aria-label="Увеличить количество">' + App.icon('plus') + '</button>' +
        '</div>' +
        '<div class="cart-line-total">' + App.money(item.total) + '<small> · ' + App.money(p.price) + '/шт.</small></div>' +
        '<button class="cart-remove" type="button" data-remove="' + p.id + '">' + App.icon('trash') + 'Удалить</button>' +
      '</div>' +
    '</div>';
  }

  function recommendationsHTML(items) {
    if (!items.length) return '';
    return '<section class="cart-extra">' +
      '<div class="section-head"><div class="head-text"><span class="eyebrow">Может пригодиться</span><h2 class="display-3">Добавить к заказу</h2></div>' +
      '<a class="section-link" href="catalog.html">Весь каталог ' + App.icon('arrow-right') + '</a></div>' +
      '<div class="products-grid">' + items.map(function (p) { return App.productCard(p); }).join('') + '</div>' +
    '</section>';
  }

  function paint(html, animate) {
    root.classList.remove('cart-enter');
    root.innerHTML = html;
    if (animate) {
      void root.offsetWidth;
      root.classList.add('cart-enter');
    }
  }

  function render(animate) {
    var items = Store.cart();
    var user = Store.currentUser ? Store.currentUser() : null;

    if (!items.length) {
      var rec = (Store.searchProducts({ sort: 'popular', perPage: 4 }).items || []);
      paint('<div class="empty-state">' +
        '<div class="empty-icon">' + App.icon('cart') + '</div>' +
        '<h3>Корзина пуста</h3>' +
        '<p>Выберите понравившиеся изделия в каталоге — картины, текстиль, сувениры и многое другое.</p>' +
        '<div class="empty-actions"><a class="btn btn-primary" href="catalog.html">Перейти в каталог</a><a class="btn btn-outline" href="custom-order.html">Индивидуальный заказ</a></div>' +
      '</div>' + recommendationsHTML(rec), animate);
      App.updateCounts();
      return;
    }

    var subtotal = Store.cartSubtotal();
    var count = Store.cartCount();
    var freeLeft = Math.max(0, 250 - subtotal);
    var inCart = items.map(function (i) { return i.product.id; });
    var rec2 = (Store.searchProducts({ sort: 'popular', perPage: 8 }).items || []).filter(function (p) { return inCart.indexOf(p.id) === -1; }).slice(0, 4);

    var inlineTotal = '<div class="cart-inline-total"><span>Итого (' + count + ' шт.)</span><strong>' + App.money(subtotal) + '</strong></div>';

    paint('<div class="cart-layout"><div>' +
      inlineTotal +
      '<div class="cart-list">' + items.map(cartItemHTML).join('') + '</div>' +
      '<div class="hero-actions" style="margin-top:20px"><a class="btn btn-ghost" href="catalog.html">' + App.icon('arrow-left') + 'Продолжить покупки</a></div>' +
    '</div>' +
    '<aside class="cart-summary">' +
      '<h2>Итого</h2>' +
      '<div class="summary-rows">' +
        '<div class="summary-row"><span>Товары (' + count + ')</span><strong>' + App.money(subtotal) + '</strong></div>' +
        '<div class="summary-row"><span>Доставка</span><strong>Рассчитывается при оформлении</strong></div>' +
        (subtotal >= 250 ? '<div class="summary-row"><span>Доставка по Беларуси</span><strong>Бесплатно</strong></div>' : '') +
      '</div>' +
      '<div class="summary-total"><span>К оплате</span><strong>' + App.money(subtotal) + '</strong></div>' +
      '<a class="btn btn-primary btn-block" href="' + (user ? 'checkout.html' : 'login.html?redirect=checkout.html') + '">Оформить заказ ' + App.icon('arrow-right') + '</a>' +
      '<a class="btn btn-outline btn-block" href="catalog.html">Продолжить покупки</a>' +
      '<p class="summary-note">' + (freeLeft > 0 ? 'До бесплатной доставки по Беларуси осталось ' + App.money(freeLeft) + '.' : 'Доставка по Беларуси бесплатна — заказ от 250 BYN.') + '<br>Оплата при получении или по согласованию.</p>' +
      (!user ? '<div class="cart-auth-cta"><div class="cart-auth-cta-head">' + App.icon('user') + '<span>Для оформления заказа войдите или создайте аккаунт.</span></div>' +
        '<div class="cart-auth-cta-actions"><a class="btn btn-outline btn-sm" href="login.html?redirect=checkout.html">Войти</a><a class="btn btn-primary btn-sm" href="login.html?tab=register&redirect=checkout.html">Регистрация</a></div></div>' : '') +
    '</aside></div>' + recommendationsHTML(rec2), animate);

    App.updateCounts();
  }

  function init() {
    if (!root) return;
    document.querySelectorAll('[data-icon]').forEach(function (el) { el.innerHTML = App.icon(el.dataset.icon); });
    render(true);

    root.addEventListener('click', function (e) {
      var qtyBtn = e.target.closest('[data-qty]');
      if (qtyBtn) {
        var id = qtyBtn.dataset.qty;
        var item = Store.cart().find(function (i) { return String(i.product.id) === String(id); });
        if (!item) return;
        Store.setCartQty(id, item.qty + Number(qtyBtn.dataset.dir));
        render();
        return;
      }
      var rm = e.target.closest('[data-remove]');
      if (rm) {
        var p = Store.productById(rm.dataset.remove);
        Store.removeFromCart(rm.dataset.remove);
        App.toast((p ? '«' + p.name + '» удалён' : 'Товар удалён') + ' из корзины', 'info');
        render();
      }
    });

    root.addEventListener('change', function (e) {
      var input = e.target.closest('[data-qty-input]');
      if (!input) return;
      Store.setCartQty(input.dataset.qtyInput, Number(input.value) || 1);
      render();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
