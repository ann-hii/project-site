(function () {
  'use strict';

  var root = document.getElementById('customRoot');
  if (!root) return;
  var user = null;

  function renderSuccess(req) {
    var price = req.finalPrice != null ? req.finalPrice : req.estimate;
    root.innerHTML = '<div class="order-success">' +
      '<div class="success-icon">' + App.icon('check-circle') + '</div>' +
      '<span class="eyebrow">Заявка отправлена</span>' +
      '<h1>Спасибо! Мы получили вашу заявку</h1>' +
      '<div class="order-number">' + App.esc(req.number) + '</div>' +
      '<p>Менеджер свяжется с вами по телефону <strong>' + App.esc(req.phone || '') + '</strong> для уточнения деталей. Предварительная стоимость — <strong>' + App.money(price) + '</strong>.</p>' +
      '<div class="btn-row"><a class="btn btn-primary" href="account.html?tab=requests">Мои заявки</a><a class="btn btn-outline" href="catalog.html">Вернуться в каталог</a></div>' +
      '<div class="success-details"><dl>' +
        '<dt>Дата заявки</dt><dd>' + App.date(req.createdAt, true) + '</dd>' +
        '<dt>Тип изделия</dt><dd>' + App.esc(req.type || '—') + '</dd>' +
        '<dt>Назначение</dt><dd>' + App.esc(req.purpose || '—') + '</dd>' +
        '<dt>Тираж</dt><dd>' + (req.tirage || 1) + ' шт.</dd>' +
        '<dt>Размеры</dt><dd>' + (req.length || '-') + ' × ' + (req.width || '-') + ' × ' + (req.height || '-') + ' см</dd>' +
        '<dt>Скидка за тираж</dt><dd>' + (req.discount || 0) + '%</dd>' +
        '<dt>Предварительная стоимость</dt><dd>' + App.money(price) + '</dd>' +
        '<dt>Статус</dt><dd>' + App.esc(req.status || '') + '</dd>' +
      '</dl></div></div>';
    var crumbs = document.getElementById('customCrumbs');
    if (crumbs) crumbs.innerHTML = '<a href="index.html">Главная</a><span class="sep">/</span><a href="account.html">Личный кабинет</a><span class="sep">/</span><span class="current">Заявка отправлена</span>';
    document.title = 'Заявка ' + req.number + ' — Крыніца Палесся';
  }

  function renderForm() {
    var typeOpts = '<option value="">Выберите тип изделия</option>' + (DATA.CATEGORIES || []).map(function (c) { return '<option value="' + App.esc(c.name) + '">' + App.esc(c.name) + '</option>'; }).join('');
    var matOpts = '<option value="">Подберёт менеджер</option>' + (DATA.MATERIALS || []).map(function (m) { return '<option value="' + App.esc(m) + '">' + App.esc(m) + '</option>'; }).join('');
    var colorOpts = '<option value="">Подберёт менеджер</option>' + (DATA.COLORS || []).map(function (c) { return '<option value="' + App.esc(c.name) + '">' + App.esc(c.name) + '</option>'; }).join('');
    var purposes = ['Корпоративный подарок', 'Подарок на праздник', 'Интерьерное изделие', 'Сувенирная продукция', 'Личный заказ', 'Другое'];
    var purpOpts = '<option value="">Выберите назначение</option>' + purposes.map(function (p) { return '<option value="' + App.esc(p) + '">' + App.esc(p) + '</option>'; }).join('');
    var methods = ['Телефон', 'Email', 'Telegram / Viber', 'WhatsApp'];
    var methodOpts = methods.map(function (m) { return '<option value="' + App.esc(m) + '">' + App.esc(m) + '</option>'; }).join('');

    root.innerHTML = '<div class="wizard-shell"><div><form id="customForm" novalidate>' +
      '<div class="form-card"><h2>Параметры изделия</h2><p class="panel-sub">Укажите основные характеристики — это поможет предварительно рассчитать стоимость.</p>' +
        '<div class="form-grid">' +
          '<div class="field"><label for="coType">Тип изделия <span class="req">*</span></label><select id="coType" name="type" required>' + typeOpts + '</select><span class="error" id="errType"></span></div>' +
          '<div class="field"><label for="coPurpose">Назначение <span class="req">*</span></label><select id="coPurpose" name="purpose" required>' + purpOpts + '</select><span class="error" id="errPurpose"></span></div>' +
          '<div class="field"><label for="coMaterial">Материал</label><select id="coMaterial" name="material">' + matOpts + '</select></div>' +
          '<div class="field"><label for="coColor">Цвет</label><select id="coColor" name="color">' + colorOpts + '</select></div>' +
          '<div class="field"><label for="coLength">Длина, см <span class="req">*</span></label><input id="coLength" name="length" type="number" min="1" max="300" value="20" required><span class="error" id="errDims"></span></div>' +
          '<div class="field"><label for="coWidth">Ширина, см <span class="req">*</span></label><input id="coWidth" name="width" type="number" min="1" max="300" value="15" required></div>' +
          '<div class="field"><label for="coHeight">Высота, см <span class="req">*</span></label><input id="coHeight" name="height" type="number" min="1" max="300" value="10" required></div>' +
          '<div class="field"><label for="coTirage">Тираж, шт. <span class="req">*</span></label><input id="coTirage" name="tirage" type="number" min="1" max="50" value="1" required><span class="error" id="errTirage"></span></div>' +
          '<div class="field span-2"><span class="field-label">Сложность исполнения</span><div class="delivery-options" id="complexityBox">' +
            ['Простая','Средняя','Сложная'].map(function (c, i) {
              var desc = c === 'Простая' ? 'Стандартная форма, без сложных деталей' : (c === 'Средняя' ? 'Индивидуальные элементы, доработка эскиза' : 'Сложная форма, авторская работа, детализация');
              return '<label class="radio-card"><input type="radio" name="complexity" value="' + c + '" ' + (i === 1 ? 'checked' : '') + '><span class="radio-dot"></span><span class="radio-text"><span class="radio-title">' + c + '</span><span class="radio-sub">' + desc + '</span></span></label>';
            }).join('') +
          '</div></div>' +
          '<div class="field span-2"><label for="coPersonalization">Персонализация <span class="opt">необязательно</span></label><input id="coPersonalization" name="personalization" placeholder="Надпись, дата, логотип, пожелания"></div>' +
        '</div></div>' +

      '<div class="form-card"><h2>Контакты и детали</h2><p class="panel-sub">Как нам связаться с вами и когда желательно получить заказ.</p>' +
        '<div class="form-grid">' +
          '<div class="field"><label for="coPhone">Телефон <span class="req">*</span></label><input id="coPhone" name="phone" type="tel" value="' + App.esc(user.phone || '') + '" placeholder="+375291234567" autocomplete="tel" required><span class="hint">Формат: +375XXXXXXXXX</span><span class="error" id="errPhone"></span></div>' +
          '<div class="field"><label for="coMethod">Предпочтительный способ связи</label><select id="coMethod" name="method">' + methodOpts + '</select></div>' +
          '<div class="field span-2"><label for="coDate">Желаемая дата готовности</label><input id="coDate" name="desiredDate" type="date" min="' + new Date().toISOString().slice(0,10) + '"></div>' +
          '<div class="field span-2"><label for="coComment">Комментарий <span class="opt">необязательно</span></label><textarea id="coComment" name="comment" maxlength="500" placeholder="Опишите идею, стиль, пожелания по материалам и упаковке"></textarea></div>' +
        '</div>' +
        '<label class="checkbox-field" style="margin-top:16px"><input type="checkbox" id="coConsent"><span class="check-box">' + App.icon('check') + '</span><span>Согласен на обработку персональных данных для обработки заявки.</span></label>' +
        '<span class="error" id="errConsent" style="display:none;margin-top:6px"></span>' +
        '<div class="form-error" id="customError" style="display:none;margin-top:14px"></div>' +
        '<button class="btn btn-primary btn-lg btn-block" type="submit" id="submitRequest" style="margin-top:18px">Отправить заявку ' + App.icon('send') + '</button>' +
      '</div>' +
    '</form></div>' +
    '<aside class="wizard-aside"><div class="price-preview"><h3>Предварительный расчёт</h3>' +
      '<div class="preview-total" id="previewTotal">—</div>' +
      '<div class="preview-breakdown" id="previewBreakdown"><div class="row"><span>Выберите параметры</span><strong>—</strong></div></div>' +
      '<p class="preview-note">Расчёт ориентировочный. Окончательная стоимость и сроки согласовываются с менеджером.</p>' +
    '</div></aside></div>';

    bindForm();
    updateEstimate();
  }

  function getData() {
    var form = document.getElementById('customForm');
    if (!form) return {};
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = typeof v === 'string' ? v.trim() : v; });
    return data;
  }

  function updateEstimate() {
    var d = getData();
    var total = document.getElementById('previewTotal');
    var breakdown = document.getElementById('previewBreakdown');
    if (!total || !breakdown) return;
    if (!d.type) {
      total.textContent = '—';
      breakdown.innerHTML = '<div class="row"><span>Выберите тип изделия</span><strong>—</strong></div>';
      return;
    }
    var c = Store.estimateRequest ? Store.estimateRequest(d) : null;
    if (!c) { total.textContent = '—'; return; }
    total.textContent = App.money(c.estimate);
    breakdown.innerHTML = '<div class="row"><span>За одно изделие</span><strong>' + App.money(c.perItem) + '</strong></div>' +
      '<div class="row"><span>Тираж</span><strong>' + c.tirage + ' шт.</strong></div>' +
      '<div class="row"><span>Скидка за тираж</span><strong>' + c.discount + '%</strong></div>';
  }

  function showErr(id, msg) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('is-visible', !!msg);
    el.style.display = msg ? 'block' : (id === 'errConsent' ? 'none' : '');
  }

  function bindForm() {
    var form = document.getElementById('customForm');
    if (!form) return;
    form.addEventListener('input', function (e) {
      updateEstimate();
      if (e.target.id === 'coType') showErr('errType', '');
      if (e.target.id === 'coPurpose') showErr('errPurpose', '');
      if (e.target.id === 'coPhone') showErr('errPhone', '');
      if (e.target.id === 'coTirage') showErr('errTirage', '');
      if (e.target.id === 'coLength' || e.target.id === 'coWidth' || e.target.id === 'coHeight') showErr('errDims', '');
    });
    form.addEventListener('change', updateEstimate);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = getData();
      var first = null;
      var errBox = document.getElementById('customError');
      if (errBox) errBox.style.display = 'none';

      if (!d.type) { showErr('errType', 'Выберите тип изделия.'); first = first || document.getElementById('coType'); } else showErr('errType', '');
      if (!d.purpose) { showErr('errPurpose', 'Выберите назначение.'); first = first || document.getElementById('coPurpose'); } else showErr('errPurpose', '');
      var dimsOk = [d.length,d.width,d.height].every(function (v) { return Number(v) >= 1 && Number(v) <= 300; });
      if (!dimsOk) { showErr('errDims', 'Укажите размеры от 1 до 300 см.'); first = first || document.getElementById('coLength'); } else showErr('errDims', '');
      var tir = Number(d.tirage);
      if (!(tir >= 1 && tir <= 50)) { showErr('errTirage', 'Тираж от 1 до 50 шт.'); first = first || document.getElementById('coTirage'); } else showErr('errTirage', '');
      if (!/^\+375(25|29|33|44)\d{7}$/.test(d.phone || '')) { showErr('errPhone', 'Телефон в формате +375XXXXXXXXX.'); first = first || document.getElementById('coPhone'); } else showErr('errPhone', '');
      var consent = document.getElementById('coConsent');
      if (!consent || !consent.checked) { showErr('errConsent', 'Подтвердите согласие на обработку данных.'); first = first || consent; } else showErr('errConsent', '');
      if (first) { first.focus(); return; }

      var btn = document.getElementById('submitRequest');
      if (btn) { btn.disabled = true; btn.innerHTML = 'Отправляем заявку…'; }

      var res = Store.createRequest ? Store.createRequest(d) : { ok: false, error: 'Функция недоступна.' };
      if (!res.ok) {
        if (btn) { btn.disabled = false; btn.innerHTML = 'Отправить заявку ' + App.icon('send'); }
        if (errBox) { errBox.textContent = res.error || 'Не удалось отправить заявку.'; errBox.style.display = 'block'; }
        return;
      }
      location.href = 'custom-order.html?request=' + encodeURIComponent(res.request.number);
    });
  }

  function init() {
    document.querySelectorAll('[data-icon]').forEach(function (el) { el.innerHTML = App.icon(el.dataset.icon); });
    user = Store.currentUser ? Store.currentUser() : null;
    if (!user) { location.replace('login.html?redirect=' + encodeURIComponent('custom-order.html')); return; }

    var params = new URLSearchParams(location.search);
    var requestNumber = params.get('request');
    if (requestNumber && Store.getRequest) {
      var req = Store.getRequest(requestNumber);
      if (req && (req.email === user.email || user.role === 'admin' || user.role === 'manager')) {
        renderSuccess(req);
        return;
      }
    }
    renderForm();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
