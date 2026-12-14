(function () {
  'use strict';

  var DELIVERY_ICONS = { pickup: 'pin', 'courier-pinsk': 'truck', mail: 'mail', 'pickup-point': 'box' };
  var PAYMENT_ICONS = { card: 'card', erip: 'refresh', cash: 'pin', invoice: 'file' };

  function init() {
    var delivery = document.getElementById('deliveryMethods');
    if (delivery) {
      delivery.innerHTML = (DATA.DELIVERY_METHODS || []).map(function (m) {
        return '<article class="delivery-card">' +
          '<div class="dc-icon">' + App.icon(DELIVERY_ICONS[m.id] || 'truck') + '</div>' +
          '<h3>' + App.esc(m.name) + '</h3>' +
          '<p>' + App.esc(m.desc) + '</p>' +
          '<div class="price-tag">' + (m.cost ? App.money(m.cost) : 'По согласованию') + '</div>' +
          '<p style="margin-top:4px;font-size:11.5px">Срок: ' + App.esc(m.days) + '</p>' +
        '</article>';
      }).join('');
    }

    var payment = document.getElementById('paymentMethods');
    if (payment) {
      payment.innerHTML = (DATA.PAYMENT_METHODS || []).map(function (m) {
        return '<article class="payment-card">' +
          App.icon(PAYMENT_ICONS[m.id] || 'card') +
          '<div><h3>' + App.esc(m.name) + '</h3><p>' + App.esc(m.desc) + '</p></div>' +
        '</article>';
      }).join('');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
