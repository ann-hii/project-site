(function () {
  'use strict';

  var box = document.getElementById('servicePage');
  if (!box) return;

  var code = document.body.dataset.service || '404';
  var user = Store.currentUser ? Store.currentUser() : null;
  var configs = {
    '404': {
      icon: 'search', code: '404',
      title: 'Страница не найдена',
      text: 'Возможно, страница была перемещена или ссылка указана неверно. Проверьте адрес или вернитесь в каталог.',
      actions: [
        { label: 'Перейти в каталог', href: 'catalog.html', cls: 'btn-primary' },
        { label: 'На главную', href: 'index.html', cls: 'btn-outline' }
      ],
      hint: 'Также вы можете перейти в разделы <a href="catalog.html">каталога</a> или <a href="contacts.html">контактов</a>.'
    },
    '403': {
      icon: 'lock', code: '403',
      title: 'Доступ ограничен',
      text: 'У вас нет прав для просмотра этой страницы. Войдите в аккаунт с нужными правами или вернитесь на главную.',
      actions: user
        ? [{ label: 'В личный кабинет', href: 'account.html', cls: 'btn-primary' }, { label: 'На главную', href: 'index.html', cls: 'btn-outline' }]
        : [{ label: 'Войти в аккаунт', href: 'login.html', cls: 'btn-primary' }, { label: 'На главную', href: 'index.html', cls: 'btn-outline' }],
      hint: 'Если вы считаете, что это ошибка, <a href="contacts.html">свяжитесь с нами</a>.'
    },
    '500': {
      icon: 'alert', code: '500',
      title: 'Ошибка на сервере',
      text: 'Произошла внутренняя ошибка. Мы уже работаем над её устранением — попробуйте обновить страницу чуть позже.',
      actions: [
        { label: 'Обновить страницу', action: 'retry', cls: 'btn-primary' },
        { label: 'На главную', href: 'index.html', cls: 'btn-outline' }
      ],
      hint: 'Если ошибка повторяется, <a href="contacts.html">сообщите нам</a> о проблеме.'
    },
    'unavailable': {
      icon: 'box', code: '',
      title: 'Товар временно недоступен',
      text: 'Этот товар сейчас недоступен для заказа. Загляните в каталог — возможно, вас заинтересуют похожие изделия.',
      actions: [
        { label: 'Перейти в каталог', href: 'catalog.html', cls: 'btn-primary' },
        { label: 'Индивидуальный заказ', href: 'custom-order.html', cls: 'btn-outline' }
      ],
      hint: 'Вы также можете ознакомиться с <a href="catalog.html">ассортиментом</a> или оформить <a href="custom-order.html">индивидуальный заказ</a>.'
    }
  };

  var config = configs[code] || configs['404'];
  document.title = config.title + ' — Крыніца Палесся';
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', config.text);

  box.innerHTML = '<div class="service-icon">' + App.icon(config.icon) + '</div>' +
    (config.code ? '<div class="service-code">' + App.esc(config.code) + '</div>' : '') +
    '<h1>' + App.esc(config.title) + '</h1>' +
    '<p class="service-text">' + App.esc(config.text) + '</p>' +
    '<div class="service-actions">' + config.actions.map(function (a) {
      if (a.href) return '<a class="btn ' + a.cls + '" href="' + a.href + '">' + App.esc(a.label) + '</a>';
      return '<button class="btn ' + a.cls + '" type="button" data-service-action="' + a.action + '">' + App.esc(a.label) + '</button>';
    }).join('') + '</div>' +
    '<p class="service-hint">' + config.hint + '</p>';

  var retry = box.querySelector('[data-service-action="retry"]');
  if (retry) retry.addEventListener('click', function () { location.reload(); });
})();
