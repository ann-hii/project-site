(function () {
  'use strict';

  function init() {
    var C = DATA.COMPANY;
    var cards = document.getElementById('contactCards');
    if (cards) {
      cards.innerHTML =
        '<div class="contact-card"><div class="cc-icon">' + App.icon('pin') + '</div><div><h3>Адрес</h3><p>' + App.esc(C.address) + '</p><p>Почтовый адрес: ' + App.esc(C.postalAddress) + '</p><a href="' + C.mapUrl + '" target="_blank" rel="noopener">Открыть на карте</a></div></div>' +
        '<div class="contact-card"><div class="cc-icon">' + App.icon('phone') + '</div><div><h3>Телефоны</h3>' +
          '<p><a href="tel:' + C.phoneHref + '">' + App.esc(C.phone) + '</a> — приёмная</p>' +
          '<p><a href="tel:' + C.marketingPhoneHref + '">' + App.esc(C.marketingPhone) + '</a> — отдел маркетинга</p>' +
          '<p><a href="tel:' + C.marketingMobileHref + '">' + App.esc(C.marketingMobile) + '</a> — мобильный, Viber</p>' +
          '<p><a href="tel:' + C.tradePhoneHref + '">' + App.esc(C.tradePhone) + '</a> — фирменная торговля</p>' +
        '</div></div>' +
        '<div class="contact-card"><div class="cc-icon">' + App.icon('mail') + '</div><div><h3>Электронная почта</h3>' +
          '<p><a href="mailto:' + C.email + '">' + App.esc(C.email) + '</a> — отдел маркетинга</p>' +
          '<p><a href="mailto:' + C.emailReception + '">' + App.esc(C.emailReception) + '</a> — приёмная</p>' +
          '<p><a href="mailto:' + C.emailTrade + '">' + App.esc(C.emailTrade) + '</a> — фирменная торговля</p>' +
        '</div></div>' +
        '<div class="contact-card"><div class="cc-icon">' + App.icon('clock') + '</div><div><h3>Режим работы</h3><p>' + App.esc(C.hours) + '</p><p>' + App.esc(C.lunch) + '</p></div></div>';
    }

    var subject = document.getElementById('contactSubject');
    if (subject) {
      subject.innerHTML = '<option value="">Выберите тему</option>' + (DATA.FEEDBACK_SUBJECTS || []).map(function (s) {
        return '<option value="' + App.esc(s) + '">' + App.esc(s) + '</option>';
      }).join('');
    }

    var map = document.getElementById('contactMap');
    var link = document.getElementById('mapLink');
    if (map && C.coords) {
      var d = 0.008;
      var bbox = [C.coords.lon - d, C.coords.lat - d / 2, C.coords.lon + d, C.coords.lat + d / 2].map(function (n) { return n.toFixed(5); }).join('%2C');
      map.src = 'https://www.openstreetmap.org/export/embed.html?bbox=' + bbox + '&layer=mapnik&marker=' + C.coords.lat + '%2C' + C.coords.lon;
      map.title = 'Карта: ' + C.address;
    }
    if (link) { link.href = C.routeUrl || C.mapUrl; link.textContent = 'Построить маршрут'; }

    var form = document.getElementById('contactForm');
    if (!form) return;
    var success = document.getElementById('contactSuccess');
    var fields = ['contactName', 'contactEmail', 'contactPhone', 'contactSubject', 'contactMessage', 'contactConsent'];

    function setError(id, message) {
      var input = document.getElementById(id);
      var err = document.querySelector('[data-error-for="' + id + '"]');
      if (input) input.classList.toggle('is-invalid', !!message);
      if (err) { err.textContent = message || ''; err.classList.toggle('is-visible', !!message); }
    }
    function clearErrors() {
      fields.forEach(function (id) { setError(id, ''); });
      var err = document.getElementById('contactError');
      if (err) err.hidden = true;
      if (success) success.hidden = true;
    }
    fields.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', function () { setError(id, ''); });
      el.addEventListener('change', function () { setError(id, ''); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();
      var name = document.getElementById('contactName').value.trim();
      var email = document.getElementById('contactEmail').value.trim();
      var phone = document.getElementById('contactPhone').value.trim();
      var topic = document.getElementById('contactSubject').value;
      var message = document.getElementById('contactMessage').value.trim();
      var consent = document.getElementById('contactConsent').checked;
      var firstInvalid = null;
      function fail(id, text) { setError(id, text); if (!firstInvalid) firstInvalid = document.getElementById(id); }
      if (name.length < 2) fail('contactName', 'Укажите имя (минимум 2 символа).');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fail('contactEmail', 'Укажите корректный e-mail.');
      if (phone && !/^\+?[\d\s()\-]{7,20}$/.test(phone)) fail('contactPhone', 'Проверьте формат телефона.');
      if (!topic) fail('contactSubject', 'Выберите тему обращения.');
      if (message.length < 10) fail('contactMessage', 'Сообщение должно содержать не менее 10 символов.');
      if (!consent) fail('contactConsent', 'Необходимо согласие на обработку данных.');
      if (firstInvalid) { firstInvalid.focus(); return; }
      if (success) success.hidden = false;
      App.toast('Сообщение отправлено. Мы свяжемся с вами в ближайшее время.', 'success');
      form.reset();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
