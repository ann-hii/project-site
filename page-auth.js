(function () {
  'use strict';

  var params = new URLSearchParams(location.search);

  function safeRedirect() {
    var raw = params.get('redirect') || '';
    if (!raw) return '';
    if (!/^[a-z0-9-]+\.html(\?[\w=&%.:-]*)?$/i.test(raw)) return '';
    return raw;
  }

  function destination(user) {
    var redirect = safeRedirect();
    if (redirect) return redirect;
    return (user && (user.role === 'admin' || user.role === 'manager')) ? 'admin.html' : 'account.html';
  }

  function showError(id, message) {
    var box = document.getElementById(id);
    if (!box) return;
    if (!message) { box.style.display = 'none'; box.textContent = ''; return; }
    box.textContent = message;
    box.style.display = 'block';
  }

  function switchTab(name, updateUrl) {
    var login = name === 'login';
    document.querySelectorAll('[data-auth-tab]').forEach(function (tab) {
      var active = tab.dataset.authTab === name;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    var lf = document.getElementById('loginForm');
    var rf = document.getElementById('registerForm');
    if (lf) lf.classList.toggle('is-active', login);
    if (rf) rf.classList.toggle('is-active', !login);
    if (updateUrl !== false) {
      var url = new URL(location.href);
      if (login) url.searchParams.delete('tab'); else url.searchParams.set('tab', 'register');
      history.replaceState(null, '', url.pathname + (url.search || ''));
    }
  }

  function initPasswordToggles() {
    document.querySelectorAll('[data-password-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-password-toggle');
        var input = id ? document.getElementById(id) : btn.parentNode.querySelector('input');
        if (!input) return;
        var show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.setAttribute('aria-pressed', show ? 'true' : 'false');
        btn.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
        var icon = btn.querySelector('[data-icon]');
        if (icon) {
          icon.dataset.icon = show ? 'eye-off' : 'eye';
          icon.innerHTML = App.icon(icon.dataset.icon);
        }
      });
    });
  }

  function init() {
    document.querySelectorAll('[data-icon]').forEach(function (el) { el.innerHTML = App.icon(el.dataset.icon); });
    document.querySelectorAll('[data-logo]').forEach(function (el) { el.innerHTML = App.logo(Number(el.dataset.logo) || 48); });
    initPasswordToggles();

    var existing = Store.currentUser ? Store.currentUser() : null;
    if (existing) { location.replace(destination(existing)); return; }

    if (params.get('tab') === 'register') switchTab('register', false); else switchTab('login', false);

    document.querySelectorAll('[data-auth-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () { switchTab(tab.dataset.authTab); });
    });
    document.querySelectorAll('[data-auth-switch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.dataset.authSwitch);
        var target = btn.dataset.authSwitch === 'register' ? 'regSurname' : 'loginEmail';
        var el = document.getElementById(target);
        if (el) setTimeout(function () { el.focus(); }, 80);
      });
    });


    var loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      showError('loginError', '');
      var email = (document.getElementById('loginEmail').value || '').trim();
      var password = document.getElementById('loginPassword').value || '';
      if (!email || !password) { showError('loginError', 'Укажите e-mail и пароль.'); return; }
      var btn = document.getElementById('loginSubmit'); if (btn) btn.disabled = true;
      var res = Store.login(email, password);
      if (!res.ok) { if (btn) btn.disabled = false; showError('loginError', res.error || 'Не удалось войти.'); return; }
      App.toast('Добро пожаловать, ' + (res.user.name || 'пользователь') + '!', 'success');
      location.href = destination(res.user);
    });

    var registerForm = document.getElementById('registerForm');
    if (registerForm) registerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      showError('registerError', '');
      var form = e.currentTarget;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = String(v || '').trim(); });
      var consent = document.getElementById('regConsent');
      if (!consent || !consent.checked) { showError('registerError', 'Подтвердите согласие на обработку персональных данных.'); return; }
      if (data.password !== data.password2) { showError('registerError', 'Пароли не совпадают.'); return; }
      var btn = document.getElementById('registerSubmit'); if (btn) btn.disabled = true;
      var res = Store.register(data);
      if (!res.ok) { if (btn) btn.disabled = false; showError('registerError', res.error || 'Не удалось зарегистрироваться.'); return; }
      App.toast('Аккаунт создан. Добро пожаловать!', 'success');
      location.href = destination(res.user);
    });

    ['loginEmail', 'loginPassword'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', function () { showError('loginError', ''); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
