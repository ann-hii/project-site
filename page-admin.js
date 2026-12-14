(function () {
  'use strict';

  const ALL_TABS = [
    { id: 'dashboard', label: 'Обзор', icon: 'chart' },
    { id: 'orders', label: 'Заказы', icon: 'package' },
    { id: 'requests', label: 'Заявки', icon: 'sparkles' },
    { id: 'products', label: 'Товары', icon: 'box' },
    { id: 'content', label: 'Контент', icon: 'menu_book' },
    { id: 'users', label: 'Пользователи', icon: 'users' },
    { id: 'events', label: 'Журнал', icon: 'file' }
  ];

  const ROLE_LABELS = { buyer: 'Покупатель', admin: 'Администратор', manager: 'Менеджер' };
  const side = document.getElementById('adminSide');
  const main = document.getElementById('adminMain');
  const nf = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });

  let user = null;
  let activeTab = 'dashboard';
  let orderSearch = '';
  let orderStatus = '';
  let requestSearch = '';
  let requestStatus = '';
  let productSearch = '';
  let productCategory = '';
  let productStock = '';
  let userSearch = '';
  let eventSearch = '';

  function tabs() {
    return ALL_TABS.filter(function (t) { return t.id !== 'users' || Store.isSuperAdmin(); });
  }

  function moneyShort(n) {
    return nf.format(Number(n) || 0);
  }

  function orderMeta(status) {
    return DATA.ORDER_STATUS_META[status] || { cls: 'st-new', hint: '' };
  }

  function requestMeta(status) {
    return DATA.REQUEST_STATUS_META[status] || { cls: 'st-new', hint: '' };
  }

  function statusPill(status, request) {
    const meta = request ? requestMeta(status) : orderMeta(status);
    return `<span class="status-pill ${meta.cls}">${App.esc(status)}</span>`;
  }

  function categoryName(id) {
    const c = Store.categoryById(id);
    return c ? c.name : id;
  }

  function deliveryName(id) {
    const m = DATA.DELIVERY_METHODS.find(function (x) { return x.id === id; });
    return m ? m.name : id;
  }

  function paymentName(id) {
    const m = DATA.PAYMENT_METHODS.find(function (x) { return x.id === id; });
    return m ? m.name : id;
  }

  function counts() {
    return {
      orders: Store.stats().newOrders,
      requests: Store.stats().newRequests
    };
  }

  function renderSide() {
    const c = counts();
    const name = ((user.name || '') + ' ' + (user.surname || '')).trim() || 'Администратор';
    const initial = (name[0] || 'A').toUpperCase();
    side.innerHTML = `
      <div class="admin-brand-panel">
        <div class="admin-brand-mark">${App.esc(initial)}</div>
        <div class="admin-brand-copy">
          <strong class="admin-brand-subtitle">Управление магазином и контентом</strong>
        </div>
      </div>
      <div class="admin-side-meta">
        <span class="admin-side-role">${App.icon('shield')}${App.esc(ROLE_LABELS[user.role] || user.role || 'Администратор')}</span>
        <span class="admin-side-mail">${App.esc(user.email || '')}</span>
      </div>
      <nav class="admin-nav" aria-label="Разделы админ-панели">
        ${tabs().map(function (t) {
          const n = c[t.id] || 0;
          return `<button type="button" data-admin-tab="${t.id}" class="${t.id === activeTab ? 'is-active' : ''}">${App.icon(t.icon)}<span>${t.label}</span>${n ? '<span class="badge-mini">' + n + '</span>' : ''}</button>`;
        }).join('')}
      </nav>
      <div class="admin-side-actions">
        <a class="btn btn-outline btn-sm admin-side-link" href="account.html">${App.icon('user')}Мой кабинет</a>
        <button class="btn btn-logout" type="button" data-logout>${App.icon('logout')}Выйти</button>
      </div>`;
  }

  function revenue7() {
    const orders = Store.allOrders().filter(function (o) { return o.status !== 'Отменён'; });
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      const value = orders.filter(function (o) {
        const at = new Date(o.createdAt);
        return at >= d && at < next;
      }).reduce(function (s, o) { return s + o.total; }, 0);
      days.push({ date: d, value: Math.round(value * 100) / 100 });
    }
    return days;
  }

  function chartSVG() {
    const days = revenue7();
    const W = 600;
    const H = 230;
    const left = 44;
    const right = 12;
    const top = 20;
    const base = 192;
    const plotW = W - left - right;
    const max = Math.max(1, Math.max.apply(null, days.map(function (d) { return d.value; })));
    const step = plotW / days.length;
    const barW = Math.min(40, step * 0.56);
    const bars = days.map(function (d, i) {
      const h = Math.max(0, (d.value / max) * (base - top));
      const x = left + step * i + (step - barW) / 2;
      const y = base - h;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="url(#admBarGrad)"><title>${App.esc(d.date.toLocaleDateString('ru-RU'))}: ${moneyShort(d.value)} BYN</title></rect>
        ${d.value ? '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" font-size="9" fill="#6c736d">' + moneyShort(d.value) + '</text>' : ''}
        <text x="${(x + barW / 2).toFixed(1)}" y="214" text-anchor="middle" font-size="9.5" fill="#7c837d">${d.date.getDate()}.${String(d.date.getMonth() + 1).padStart(2, '0')}</text>`;
    }).join('');
    const grid = [0, 0.5, 1].map(function (k) {
      const y = base - k * (base - top);
      return `<line x1="${left}" y1="${y}" x2="${W - right}" y2="${y}" stroke="#e6decf" stroke-width="1" stroke-dasharray="${k === 0 ? '0' : '3 4'}"/>
        <text x="${left - 8}" y="${y + 3}" text-anchor="end" font-size="9" fill="#8b918b">${moneyShort(max * k)}</text>`;
    }).join('');
    return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Выручка за последние 7 дней">
      <defs><linearGradient id="admBarGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c39a46"/><stop offset="1" stop-color="#1f4a34"/></linearGradient></defs>
      ${grid}${bars}
    </svg>`;
  }

  function categoryReport() {
    const totals = {};
    Store.allOrders().filter(function (o) { return o.status !== 'Отменён'; }).forEach(function (o) {
      o.items.forEach(function (i) {
        const p = Store.productById(i.productId);
        const key = p ? p.category : 'other';
        totals[key] = (totals[key] || 0) + i.qty * i.price;
      });
    });
    const list = Object.keys(totals).map(function (k) {
      return { name: k === 'other' ? 'Прочее' : categoryName(k), value: totals[k] };
    }).sort(function (a, b) { return b.value - a.value; });
    const max = Math.max(1, Math.max.apply(null, list.map(function (x) { return x.value; })));
    if (!list.length) return '<div class="admin-empty">Недостаточно данных для отчёта.</div>';
    return '<div class="report-bars">' + list.map(function (x) {
      return `<div class="report-bar-row"><span>${App.esc(x.name)}</span><div class="report-bar-track"><div class="report-bar-fill" style="width:${Math.max(2, x.value / max * 100).toFixed(1)}%"></div></div><strong>${moneyShort(x.value)}</strong></div>`;
    }).join('') + '</div>';
  }

  function lowStockCard() {
    const low = Store.state().products.filter(function (p) { return p.stock > 0 && p.stock <= 5; })
      .sort(function (a, b) { return a.stock - b.stock; }).slice(0, 6);
    if (!low.length) return '<div class="admin-empty">Все позиции обеспечены запасом.</div>';
    return '<div class="detail-list">' + low.map(function (p) {
      return `<div class="row"><span>${App.esc(p.name)}</span><span style="display:flex;align-items:center;gap:8px"><span class="pill-status ${p.stock <= 2 ? 'pill-red' : 'pill-gold'}">${p.stock} шт.</span><button class="icon-btn" type="button" data-edit-product="${p.id}" title="Редактировать">${App.icon('edit')}</button></span></div>`;
    }).join('') + '</div>';
  }

  function dashboardPanel() {
    const s = Store.stats();
    const events = Store.allEvents().slice(0, 6);
    return `<div class="admin-panel-head"><div><h1>Обзор</h1><p>Ключевые показатели фабрики на ${App.date(new Date().toISOString())}.</p></div><a class="btn btn-outline btn-sm" href="catalog.html" target="_blank" rel="noopener">${App.icon('external')}Открыть сайт</a></div>
      <div class="admin-stats">
        <div class="stat-card"><span class="stat-label">Заказы</span><div class="stat-value">${s.orders}</div><div class="stat-note">${s.newOrders} новых ожидают обработки</div><span class="stat-icon">${App.icon('package')}</span></div>
        <div class="stat-card gold"><span class="stat-label">Выручка</span><div class="stat-value">${moneyShort(s.revenue)}<small> BYN</small></div><div class="stat-note">Без учёта отменённых заказов</div><span class="stat-icon">${App.icon('chart')}</span></div>
        <div class="stat-card"><span class="stat-label">Заявки</span><div class="stat-value">${s.requests}</div><div class="stat-note">${s.newRequests} новых индивидуальных заявок</div><span class="stat-icon">${App.icon('sparkles')}</span></div>
        <div class="stat-card gold"><span class="stat-label">Товары</span><div class="stat-value">${s.products}</div><div class="stat-note">${s.lowStock} позиций с низким остатком</div><span class="stat-icon">${App.icon('box')}</span></div>
      </div>
      <div class="admin-grid">
        <div class="admin-card"><h2>Выручка за 7 дней</h2><p class="card-sub">Сумма оформленных заказов по дням</p><div class="chart-wrap">${chartSVG()}</div></div>
        <div class="admin-card"><h2>Последние события</h2><p class="card-sub">Действия пользователей и системы</p>
          <div class="activity-list">${events.length ? events.map(function (e) {
            return `<div class="activity-item"><span class="activity-dot"></span><div class="a-main"><div class="a-action">${App.esc(e.action)}</div><div class="a-meta">${App.esc(e.details || '')} · ${App.esc(e.user)} · ${App.date(e.at, true)}</div></div></div>`;
          }).join('') : '<div class="admin-empty">Событий пока нет.</div>'}</div>
        </div>
      </div>
      <div class="admin-grid">
        <div class="admin-card"><h2>Низкий остаток</h2><p class="card-sub">Позиции, которые скоро закончатся</p>${lowStockCard()}</div>
        <div class="admin-card"><h2>Выручка по категориям</h2><p class="card-sub">Структура продаж за всё время</p>${categoryReport()}</div>
      </div>`;
  }

  function renderPanel() {
    const map = {
      dashboard: dashboardPanel,
      orders: ordersPanel,
      requests: requestsPanel,
      products: productsPanel,
      content: contentPanel,
      users: usersPanel,
      events: eventsPanel
    };
    main.innerHTML = (map[activeTab] || dashboardPanel)();
    const tab = ALL_TABS.find(function (t) { return t.id === activeTab; }) || ALL_TABS[0];
    document.title = tab.label + ' — Админ-панель — Крыніца Палесся';
    bindFilters();
  }

  function ordersPanel() {
    return `<div class="admin-panel-head"><div><h1>Заказы</h1><p>Обработка заказов, изменение статусов и выгрузка данных.</p></div><button class="btn btn-gold btn-sm" type="button" data-export-orders>${App.icon('download')}Экспорт CSV</button></div>
      <div class="table-toolbar">
        <div class="search-inline">${App.icon('search')}<input type="search" id="admOrderSearch" value="${App.esc(orderSearch)}" placeholder="Номер, покупатель, телефон…" aria-label="Поиск заказов"></div>
        <select id="admOrderStatus" aria-label="Фильтр по статусу"><option value="">Все статусы</option>${DATA.ORDER_STATUSES.map(function (s) { return '<option value="' + App.esc(s) + '"' + (s === orderStatus ? ' selected' : '') + '>' + App.esc(s) + '</option>'; }).join('')}</select>
        <span class="card-sub" id="admOrderCount"></span>
      </div>
      <div id="admOrdersTable"></div>`;
  }

  function filteredOrders() {
    const q = orderSearch.toLowerCase().replace(/ё/g, 'е');
    return Store.allOrders().filter(function (o) {
      if (orderStatus && o.status !== orderStatus) return false;
      if (!q) return true;
      return [o.number, o.customerName, o.email, o.phone].join(' ').toLowerCase().replace(/ё/g, 'е').indexOf(q) !== -1;
    });
  }

  function renderOrdersTable() {
    const box = document.getElementById('admOrdersTable');
    if (!box) return;
    const list = filteredOrders();
    const count = document.getElementById('admOrderCount');
    if (count) count.textContent = 'Найдено: ' + list.length;
    if (!list.length) {
      box.innerHTML = '<div class="data-table-wrap"><div class="admin-empty">Заказы по заданным условиям не найдены.</div></div>';
      return;
    }
    box.innerHTML = `<div class="data-table-wrap"><table class="data-table">
      <thead><tr><th>Номер</th><th>Дата</th><th>Покупатель</th><th>Статус</th><th>Сумма</th><th></th></tr></thead>
      <tbody>${list.map(function (o) {
        return `<tr>
          <td><strong>${App.esc(o.number)}</strong><div style="font-size:10px;color:var(--muted);margin-top:2px">${o.items.reduce(function (s, i) { return s + i.qty; }, 0)} шт. · ${o.items.length} поз.</div></td>
          <td>${App.date(o.createdAt, true)}</td>
          <td><strong>${App.esc(o.customerName)}</strong><div style="font-size:10px;color:var(--muted);margin-top:2px">${App.esc(o.email)}</div></td>
          <td>${statusPill(o.status)}</td>
          <td><strong>${App.money(o.total)}</strong></td>
          <td><div class="table-actions"><button class="icon-btn" type="button" data-view-order="${App.esc(o.number)}" title="Открыть заказ">${App.icon('eye')}</button></div></td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>`;
  }

  function requestsPanel() {
    return `<div class="admin-panel-head"><div><h1>Индивидуальные заявки</h1><p>Сметы, статусы и согласование работ по эскизам.</p></div></div>
      <div class="table-toolbar">
        <div class="search-inline">${App.icon('search')}<input type="search" id="admRequestSearch" value="${App.esc(requestSearch)}" placeholder="Номер, клиент, изделие…" aria-label="Поиск заявок"></div>
        <select id="admRequestStatus" aria-label="Фильтр по статусу"><option value="">Все статусы</option>${DATA.REQUEST_STATUSES.map(function (s) { return '<option value="' + App.esc(s) + '"' + (s === requestStatus ? ' selected' : '') + '>' + App.esc(s) + '</option>'; }).join('')}</select>
        <span class="card-sub" id="admRequestCount"></span>
      </div>
      <div id="admRequestsTable"></div>`;
  }

  function filteredRequests() {
    const q = requestSearch.toLowerCase().replace(/ё/g, 'е');
    return Store.allRequests().filter(function (r) {
      if (requestStatus && r.status !== requestStatus) return false;
      if (!q) return true;
      return [r.number, r.customerName, r.email, r.phone, r.type, r.purpose].join(' ').toLowerCase().replace(/ё/g, 'е').indexOf(q) !== -1;
    });
  }

  function renderRequestsTable() {
    const box = document.getElementById('admRequestsTable');
    if (!box) return;
    const list = filteredRequests();
    const count = document.getElementById('admRequestCount');
    if (count) count.textContent = 'Найдено: ' + list.length;
    if (!list.length) {
      box.innerHTML = '<div class="data-table-wrap"><div class="admin-empty">Заявки по заданным условиям не найдены.</div></div>';
      return;
    }
    box.innerHTML = `<div class="data-table-wrap"><table class="data-table">
      <thead><tr><th>Номер</th><th>Дата</th><th>Клиент</th><th>Изделие</th><th>Статус</th><th>Смета</th><th></th></tr></thead>
      <tbody>${list.map(function (r) {
        const price = r.finalPrice != null ? r.finalPrice : r.estimate;
        return `<tr>
          <td><strong>${App.esc(r.number)}</strong></td>
          <td>${App.date(r.createdAt, true)}</td>
          <td><strong>${App.esc(r.customerName)}</strong><div style="font-size:10px;color:var(--muted);margin-top:2px">${App.esc(r.phone)}</div></td>
          <td><span style="font-weight:700">${App.esc(r.type)}</span><div style="font-size:10px;color:var(--muted);margin-top:2px">${r.tirage} шт. · ${App.esc(r.complexity)}</div></td>
          <td>${statusPill(r.status, true)}</td>
          <td><strong>${App.money(price)}</strong>${r.finalPrice != null ? '<div style="font-size:10px;color:var(--green-600);margin-top:2px">итоговая</div>' : ''}</td>
          <td><div class="table-actions"><button class="icon-btn" type="button" data-view-request="${App.esc(r.number)}" title="Открыть заявку">${App.icon('eye')}</button></div></td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>`;
  }

  function setTab(tab, updateUrl) {
    if (!tabs().some(function (t) { return t.id === tab; })) tab = 'dashboard';
    activeTab = tab;
    renderSide();
    renderPanel();
    if (updateUrl !== false) {
      const url = new URL(location.href);
      url.searchParams.set('tab', tab);
      history.replaceState(null, '', url.pathname + '?' + url.searchParams.toString());
    }
  }

  function productsPanel() {
    return `<div class="admin-panel-head"><div><h1>Товары</h1><p>Управление каталогом: цены, остатки и описания изделий.</p></div><button class="btn btn-primary btn-sm" type="button" data-add-product>${App.icon('plus')}Добавить товар</button></div>
      <div class="table-toolbar">
        <div class="search-inline">${App.icon('search')}<input type="search" id="admProductSearch" value="${App.esc(productSearch)}" placeholder="Название или артикул…" aria-label="Поиск товаров"></div>
        <select id="admProductCategory" aria-label="Категория"><option value="">Все категории</option>${DATA.CATEGORIES.map(function (c) { return '<option value="' + App.esc(c.id) + '"' + (c.id === productCategory ? ' selected' : '') + '>' + App.esc(c.name) + '</option>'; }).join('')}</select>
        <select id="admProductStock" aria-label="Наличие">
          <option value="">Все остатки</option>
          <option value="in"${productStock === 'in' ? ' selected' : ''}>В наличии</option>
          <option value="low"${productStock === 'low' ? ' selected' : ''}>Низкий остаток</option>
          <option value="order"${productStock === 'order' ? ' selected' : ''}>Под заказ</option>
          <option value="out"${productStock === 'out' ? ' selected' : ''}>Нет в наличии</option>
        </select>
        <span class="card-sub" id="admProductCount"></span>
      </div>
      <div id="admProductsTable"></div>`;
  }

  function filteredProducts() {
    const q = productSearch.toLowerCase().replace(/ё/g, 'е');
    return Store.state().products.filter(function (p) {
      if (productCategory && p.category !== productCategory) return false;
      if (productStock === 'in' && p.stock <= 0) return false;
      if (productStock === 'low' && !(p.stock > 0 && p.stock <= 5)) return false;
      if (productStock === 'order' && !p.madeToOrder) return false;
      if (productStock === 'out' && p.stock > 0) return false;
      if (!q) return true;
      return [p.name, p.article, p.category, p.material, p.color].join(' ').toLowerCase().replace(/ё/g, 'е').indexOf(q) !== -1;
    });
  }

  function stockPill(p) {
    if (p.stock > 0) return `<span class="pill-status ${p.stock <= 5 ? 'pill-gold' : 'pill-green'}">${p.stock} шт.</span>`;
    if (p.madeToOrder) return '<span class="pill-status pill-gold">Под заказ</span>';
    return '<span class="pill-status pill-red">Нет</span>';
  }

  function renderProductsTable() {
    const box = document.getElementById('admProductsTable');
    if (!box) return;
    const list = filteredProducts();
    const count = document.getElementById('admProductCount');
    if (count) count.textContent = 'Найдено: ' + list.length;
    if (!list.length) {
      box.innerHTML = '<div class="data-table-wrap"><div class="admin-empty">Товары по заданным условиям не найдены.</div></div>';
      return;
    }
    box.innerHTML = `<div class="data-table-wrap"><table class="data-table">
      <thead><tr><th>Товар</th><th>Категория</th><th>Цена</th><th>Остаток</th><th>Статус</th><th></th></tr></thead>
      <tbody>${list.map(function (p) {
        return `<tr>
          <td><div class="table-product"><img src="${Art.get(p, 0)}" alt="" width="40" height="40"><div><div class="tp-name">${App.esc(p.name)}</div><div class="tp-art">${App.esc(p.article)}</div></div></div></td>
          <td>${App.esc(categoryName(p.category))}<div style="font-size:10px;color:var(--muted);margin-top:2px">${App.esc(Store.subcategoryName(p.category, p.subcategory) || '—')}</div></td>
          <td><strong>${App.money(p.price)}</strong><div style="font-size:10px;color:var(--muted);margin-top:2px">за ${App.esc(p.unit)}</div></td>
          <td>${stockPill(p)}</td>
          <td>${p.available ? '<span class="pill-status pill-green">Опубликован</span>' : '<span class="pill-status pill-gray">Скрыт</span>'}</td>
          <td><div class="table-actions">
            <button class="icon-btn" type="button" data-edit-product="${p.id}" title="Редактировать">${App.icon('edit')}</button>
            <button class="icon-btn danger" type="button" data-delete-product="${p.id}" title="Удалить">${App.icon('trash')}</button>
          </div></td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>`;
  }

  function usersPanel() {
    return `<div class="admin-panel-head"><div><h1>Пользователи</h1><p>Зарегистрированные покупатели и сотрудники фабрики.</p></div></div>
      <div class="table-toolbar">
        <div class="search-inline">${App.icon('search')}<input type="search" id="admUserSearch" value="${App.esc(userSearch)}" placeholder="Имя или e-mail…" aria-label="Поиск пользователей"></div>
        <span class="card-sub" id="admUserCount"></span>
      </div>
      <div id="admUsersTable"></div>`;
  }

  function renderUsersTable() {
    const box = document.getElementById('admUsersTable');
    if (!box) return;
    const q = userSearch.toLowerCase().replace(/ё/g, 'е');
    const roleOrder = { admin: 0, manager: 1, buyer: 2 };
    const list = Store.allUsers().filter(function (u) {
      if (!q) return true;
      return [u.name, u.surname, u.patronymic, u.email, u.phone].join(' ').toLowerCase().replace(/ё/g, 'е').indexOf(q) !== -1;
    }).sort(function (a, b) { return (roleOrder[a.role] || 9) - (roleOrder[b.role] || 9) || String(a.surname).localeCompare(String(b.surname), 'ru'); });
    const count = document.getElementById('admUserCount');
    if (count) count.textContent = 'Всего: ' + list.length;
    box.innerHTML = `<div class="data-table-wrap"><table class="data-table">
      <thead><tr><th>Пользователь</th><th>E-mail</th><th>Телефон</th><th>Роль</th><th>Регистрация</th><th>Последний вход</th></tr></thead>
      <tbody>${list.map(function (u) {
        const roleCls = u.role === 'admin' ? 'pill-green' : (u.role === 'manager' ? 'pill-gold' : 'pill-blue');
        return `<tr>
          <td><strong>${App.esc([u.surname, u.name, u.patronymic].filter(Boolean).join(' '))}</strong>${u.email === user.email ? '<div style="font-size:10px;color:var(--gold-700);margin-top:2px">это вы</div>' : ''}</td>
          <td>${App.esc(u.email)}</td>
          <td>${App.esc(u.phone || '—')}</td>
          <td><span class="pill-status ${roleCls}">${App.esc(ROLE_LABELS[u.role] || u.role)}</span></td>
          <td>${App.date(u.createdAt)}</td>
          <td>${App.date(u.lastLogin, true)}</td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>`;
  }

  function eventsPanel() {
    return `<div class="admin-panel-head"><div><h1>Журнал событий</h1><p>Последние действия покупателей, менеджеров и администраторов.</p></div></div>
      <div class="table-toolbar">
        <div class="search-inline">${App.icon('search')}<input type="search" id="admEventSearch" value="${App.esc(eventSearch)}" placeholder="Действие или пользователь…" aria-label="Поиск событий"></div>
        <span class="card-sub" id="admEventCount"></span>
      </div>
      <div id="admEventsTable"></div>`;
  }

  function renderEventsTable() {
    const box = document.getElementById('admEventsTable');
    if (!box) return;
    const q = eventSearch.toLowerCase().replace(/ё/g, 'е');
    const list = Store.allEvents().filter(function (e) {
      if (!q) return true;
      return [e.action, e.details, e.user].join(' ').toLowerCase().replace(/ё/g, 'е').indexOf(q) !== -1;
    });
    const count = document.getElementById('admEventCount');
    if (count) count.textContent = 'Записей: ' + list.length;
    if (!list.length) {
      box.innerHTML = '<div class="data-table-wrap"><div class="admin-empty">События не найдены.</div></div>';
      return;
    }
    box.innerHTML = `<div class="data-table-wrap"><table class="data-table">
      <thead><tr><th>Дата</th><th>Пользователь</th><th>Действие</th><th>Детали</th></tr></thead>
      <tbody>${list.map(function (e) {
        return `<tr><td style="white-space:nowrap">${App.date(e.at, true)}</td><td>${App.esc(e.user)}</td><td><strong>${App.esc(e.action)}</strong></td><td>${App.esc(e.details || '—')}</td></tr>`;
      }).join('')}</tbody>
    </table></div>`;
  }

  function orderItemsHtml(order) {
    return order.items.map(function (i) {
      return `<div style="display:flex;justify-content:space-between;gap:14px;padding:8px 0;border-bottom:1px solid var(--line);font-size:12px">
        <div><strong>${App.esc(i.name)}</strong><div style="font-size:10px;color:var(--muted);margin-top:2px">${App.esc(i.article)} · ${i.qty} × ${App.money(i.price)}</div></div>
        <strong style="white-space:nowrap">${App.money(i.qty * i.price)}</strong>
      </div>`;
    }).join('');
  }

  function historyHtml(history) {
    return '<div class="timeline">' + history.map(function (h) {
      return `<div class="timeline-item"><span class="timeline-dot"></span><div class="t-main"><strong>${App.esc(h.status)}</strong><div class="t-meta">${App.date(h.at, true)} · ${App.esc(h.author || 'Система')}</div>${h.comment ? '<div style="font-size:11px;color:var(--muted);margin-top:3px">' + App.esc(h.comment) + '</div>' : ''}</div></div>`;
    }).join('') + '</div>';
  }

  function openOrder(number) {
    const o = Store.getOrder(number);
    if (!o) { App.toast('Заказ не найден.', 'error'); return; }
    const m = App.modal({
      wide: true,
      title: 'Заказ ' + o.number,
      subtitle: App.date(o.createdAt, true) + ' · ' + o.status,
      body: `<div class="detail-list">
          <div class="row"><span>Покупатель</span><strong>${App.esc(o.customerName)}</strong></div>
          <div class="row"><span>Телефон</span><strong>${App.esc(o.phone)}</strong></div>
          <div class="row"><span>E-mail</span><strong>${App.esc(o.email)}</strong></div>
          <div class="row"><span>Доставка</span><strong>${App.esc(deliveryName(o.delivery))}</strong></div>
          <div class="row"><span>Адрес</span><strong>${App.esc(o.address || '—')}</strong></div>
          <div class="row"><span>Оплата</span><strong>${App.esc(paymentName(o.payment))}</strong></div>
          <div class="row"><span>Комментарий</span><strong>${App.esc(o.comment || '—')}</strong></div>
        </div>
        <h3 style="font-size:14px;margin:20px 0 4px">Состав заказа</h3>
        ${orderItemsHtml(o)}
        <div class="detail-list">
          <div class="row"><span>Товары</span><strong>${App.money(o.subtotal)}</strong></div>
          <div class="row"><span>Доставка</span><strong>${o.deliveryCost ? App.money(o.deliveryCost) : 'Бесплатно'}</strong></div>
          <div class="row"><span>Итого</span><strong>${App.money(o.total)}</strong></div>
        </div>
        <h3 style="font-size:14px;margin:20px 0 4px">История</h3>
        ${historyHtml(o.history)}
        <h3 style="font-size:14px;margin:20px 0 4px">Обработка заказа</h3>
        <div class="form-grid" style="margin-top:8px">
          <div class="field"><label for="admOrderNewStatus">Новый статус <span class="req">*</span></label>
            <select id="admOrderNewStatus"><option value="">Выберите статус</option>${DATA.ORDER_STATUSES.map(function (s) { return '<option value="' + App.esc(s) + '">' + App.esc(s) + '</option>'; }).join('')}</select>
            <span class="hint">Текущий статус: ${App.esc(o.status)}</span>
          </div>
          <div class="field"><label for="admOrderComment">Комментарий <span class="opt">необязательно</span></label><textarea id="admOrderComment" rows="2" maxlength="300" placeholder="Комментарий для истории заказа"></textarea></div>
          <p class="form-error span-2" id="admOrderError" hidden></p>
        </div>`,
      actions: [
        { label: 'Закрыть', class: 'btn-outline' },
        { label: 'Применить', class: 'btn-primary', onClick: function (wrap) {
          const status = wrap.querySelector('#admOrderNewStatus').value;
          const comment = wrap.querySelector('#admOrderComment').value.trim();
          const err = wrap.querySelector('#admOrderError');
          err.hidden = true;
          if (!status) { err.textContent = 'Выберите новый статус заказа.'; err.hidden = false; return false; }
          if (status === o.status) { err.textContent = 'Выберите статус, отличный от текущего.'; err.hidden = false; return false; }
          const res = status === 'Отменён' ? Store.cancelOrder(o.number) : Store.updateOrderStatus(o.number, status, comment);
          if (!res.ok) { err.textContent = res.error; err.hidden = false; return false; }
          App.toast('Статус заказа обновлён.', 'success');
          setTimeout(function () { renderSide(); renderPanel(); }, 0);
        } }
      ]
    });
    return m;
  }

  function openRequest(number) {
    const r = Store.getRequest(number);
    if (!r) { App.toast('Заявка не найдена.', 'error'); return; }
    const dims = [r.length, r.width, r.height].filter(function (x) { return x != null && x !== ''; }).join(' × ');
    const file = r.file ? App.esc(r.file.name) + ' · ' + Math.max(1, Math.round(r.file.size / 1024)) + ' КБ' : 'Не прикреплён';
    App.modal({
      wide: true,
      title: 'Заявка ' + r.number,
      subtitle: App.date(r.createdAt, true) + ' · ' + r.status,
      body: `<div class="detail-list">
          <div class="row"><span>Клиент</span><strong>${App.esc(r.customerName)}</strong></div>
          <div class="row"><span>Телефон</span><strong>${App.esc(r.phone)}</strong></div>
          <div class="row"><span>E-mail</span><strong>${App.esc(r.email)}</strong></div>
          <div class="row"><span>Изделие</span><strong>${App.esc(r.type)}</strong></div>
          <div class="row"><span>Назначение</span><strong>${App.esc(r.purpose)}</strong></div>
          <div class="row"><span>Материал / цвет</span><strong>${App.esc(r.material)} · ${App.esc(r.color)}</strong></div>
          <div class="row"><span>Размеры</span><strong>${App.esc(dims || '—')} см</strong></div>
          <div class="row"><span>Сложность</span><strong>${App.esc(r.complexity)}</strong></div>
          <div class="row"><span>Персонализация</span><strong>${App.esc(r.personalization || '—')}</strong></div>
          <div class="row"><span>Способ передачи</span><strong>${App.esc(r.method)}</strong></div>
          <div class="row"><span>Тираж</span><strong>${r.tirage} шт.</strong></div>
          <div class="row"><span>Желаемая дата</span><strong>${App.date(r.desiredDate)}</strong></div>
          <div class="row"><span>Файл</span><strong>${file}</strong></div>
          <div class="row"><span>Предварительная смета</span><strong>${App.money(r.estimate)}</strong></div>
          <div class="row"><span>Итоговая стоимость</span><strong>${r.finalPrice != null ? App.money(r.finalPrice) : 'Не согласована'}</strong></div>
          <div class="row"><span>Комментарий менеджера</span><strong>${App.esc(r.managerComment || '—')}</strong></div>
        </div>
        <h3 style="font-size:14px;margin:20px 0 4px">История заявки</h3>
        ${historyHtml(r.history)}
        <h3 style="font-size:14px;margin:20px 0 4px">Обработка заявки</h3>
        <div class="form-grid" style="margin-top:8px">
          <div class="field"><label for="admRequestNewStatus">Статус <span class="req">*</span></label>
            <select id="admRequestNewStatus">${DATA.REQUEST_STATUSES.map(function (s) { return '<option value="' + App.esc(s) + '"' + (s === r.status ? ' selected' : '') + '>' + App.esc(s) + '</option>'; }).join('')}</select>
          </div>
          <div class="field"><label for="admRequestPrice">Итоговая стоимость, BYN <span class="opt">необязательно</span></label><input type="number" id="admRequestPrice" min="0" step="0.01" value="${r.finalPrice != null ? r.finalPrice : ''}" placeholder="${r.estimate}"></div>
          <div class="field span-2"><label for="admRequestComment">Комментарий менеджера</label><textarea id="admRequestComment" rows="3" maxlength="500" placeholder="Условия, сроки, предоплата">${App.esc(r.managerComment || '')}</textarea></div>
          <p class="form-error span-2" id="admRequestError" hidden></p>
        </div>`,
      actions: [
        { label: 'Закрыть', class: 'btn-outline' },
        { label: 'Сохранить', class: 'btn-primary', onClick: function (wrap) {
          const status = wrap.querySelector('#admRequestNewStatus').value;
          const priceRaw = wrap.querySelector('#admRequestPrice').value.trim();
          const comment = wrap.querySelector('#admRequestComment').value.trim();
          const err = wrap.querySelector('#admRequestError');
          err.hidden = true;
          if (!status) { err.textContent = 'Выберите статус заявки.'; err.hidden = false; return false; }
          if (priceRaw !== '' && (!isFinite(Number(priceRaw)) || Number(priceRaw) < 0)) { err.textContent = 'Укажите корректную стоимость.'; err.hidden = false; return false; }
          const res = Store.updateRequest(r.number, status, comment, priceRaw);
          if (!res.ok) { err.textContent = res.error; err.hidden = false; return false; }
          App.toast('Заявка обновлена.', 'success');
          setTimeout(function () { renderSide(); renderPanel(); }, 0);
        } }
      ]
    });
  }

  const TRANSLIT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };

  function makeSlug(value) {
    return String(value || '').toLowerCase().split('').map(function (ch) { return TRANSLIT[ch] != null ? TRANSLIT[ch] : ch; }).join('')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || ('product-' + Date.now());
  }

  function subcatOptions(catId, selected) {
    const cat = Store.categoryById(catId);
    return (cat ? cat.subs : []).map(function (s) {
      return '<option value="' + App.esc(s.id) + '"' + (s.id === selected ? ' selected' : '') + '>' + App.esc(s.name) + '</option>';
    }).join('');
  }

  function openProductEditor(id) {
    const p = id ? Store.productById(id) : null;
    if (id && !p) { App.toast('Товар не найден.', 'error'); return; }
    const category = p ? p.category : DATA.CATEGORIES[0].id;
    const sub = p ? p.subcategory : DATA.CATEGORIES[0].subs[0].id;
    const art = p ? p.art : DATA.CATEGORIES[0].art;
    const badges = (p && p.badges) || [];
    const available = !p || p.available !== false;
    const m = App.modal({
      wide: true,
      title: p ? 'Редактирование товара' : 'Новый товар',
      subtitle: p ? p.article + ' · ' + p.name : 'Заполните карточку изделия',
      body: `<div class="form-grid" style="margin-top:4px">
          <div class="field span-2"><label for="apName">Название <span class="req">*</span></label><input id="apName" maxlength="120" value="${App.esc(p ? p.name : '')}" placeholder="Например, Корзина «Лясная»"></div>
          <div class="field"><label for="apArticle">Артикул <span class="req">*</span></label><input id="apArticle" maxlength="40" value="${App.esc(p ? p.article : '')}" placeholder="KP-KOR-007"></div>
          <div class="field"><label for="apSlug">Slug <span class="opt">для URL</span></label><input id="apSlug" maxlength="80" value="${App.esc(p ? p.slug : '')}" placeholder="korzina-lyasnaya"></div>
          <div class="field"><label for="apCategory">Категория <span class="req">*</span></label><select id="apCategory">${DATA.CATEGORIES.map(function (c) { return '<option value="' + c.id + '"' + (c.id === category ? ' selected' : '') + '>' + App.esc(c.name) + '</option>'; }).join('')}</select></div>
          <div class="field"><label for="apSubcategory">Подкатегория</label><select id="apSubcategory">${subcatOptions(category, sub)}</select></div>
          <div class="field"><label for="apArt">Тип изображения</label><select id="apArt">${Object.keys(DATA.ART_LABELS).map(function (k) { return '<option value="' + App.esc(k) + '"' + (k === art ? ' selected' : '') + '>' + App.esc(DATA.ART_LABELS[k]) + '</option>'; }).join('')}</select></div>
          <div class="field"><label for="apMaterial">Материал</label><select id="apMaterial">${DATA.MATERIALS.map(function (x) { return '<option value="' + App.esc(x) + '"' + (p && p.material === x ? ' selected' : '') + '>' + App.esc(x) + '</option>'; }).join('')}</select></div>
          <div class="field"><label for="apColor">Цвет</label><select id="apColor">${DATA.COLORS.map(function (c) { return '<option value="' + App.esc(c.name) + '"' + (p && p.color === c.name ? ' selected' : '') + '>' + App.esc(c.name) + '</option>'; }).join('')}</select></div>
          <div class="field"><label for="apUnit">Единица</label><input id="apUnit" maxlength="16" value="${App.esc(p ? p.unit : 'шт.')}"></div>
          <div class="field"><label for="apPrice">Цена, BYN <span class="req">*</span></label><input type="number" id="apPrice" min="0" step="0.01" value="${p ? p.price : ''}" placeholder="0.00"></div>
          <div class="field"><label for="apStock">Остаток, шт.</label><input type="number" id="apStock" min="0" step="1" value="${p ? p.stock : 0}"></div>
          <div class="field"><label for="apDimensions">Размеры</label><input id="apDimensions" maxlength="80" value="${App.esc(p ? p.dimensions : '')}" placeholder="30 × 20 × 15 см"></div>
          <div class="field"><label for="apWeight">Вес</label><input id="apWeight" maxlength="40" value="${App.esc(p ? p.weight : '')}" placeholder="450 г"></div>
          <div class="field"><label for="apProduction">Срок изготовления</label><input id="apProduction" maxlength="60" value="${App.esc(p ? p.production : '7 дней')}"></div>
          <div class="field"><label for="apShort">Краткое описание</label><textarea id="apShort" rows="2" maxlength="240" placeholder="Одна-две фразы для карточки">${App.esc(p ? p.short : '')}</textarea></div>
          <div class="field span-2"><label for="apDescription">Полное описание</label><textarea id="apDescription" rows="4" placeholder="История, техника, особенности изделия">${App.esc(p ? p.description : '')}</textarea></div>
          <div class="field"><label for="apComposition">Состав</label><input id="apComposition" maxlength="160" value="${App.esc(p ? p.composition : '')}"></div>
          <div class="field"><label for="apCare">Уход</label><input id="apCare" maxlength="160" value="${App.esc(p ? p.care : '')}"></div>
          <div class="field span-2" style="gap:10px">
            <label class="check-row"><input type="checkbox" id="apAvailable"${available ? ' checked' : ''}><span class="check-box">${App.icon('check')}</span><span>Опубликован в каталоге</span></label>
            <label class="check-row"><input type="checkbox" id="apMadeToOrder"${p && p.madeToOrder ? ' checked' : ''}><span class="check-box">${App.icon('check')}</span><span>Доступен под заказ</span></label>
            <label class="check-row"><input type="checkbox" id="apHit"${badges.indexOf('hit') !== -1 ? ' checked' : ''}><span class="check-box">${App.icon('check')}</span><span>Хит продаж</span></label>
            <label class="check-row"><input type="checkbox" id="apNew"${badges.indexOf('new') !== -1 ? ' checked' : ''}><span class="check-box">${App.icon('check')}</span><span>Новинка</span></label>
          </div>
          <p class="form-error span-2" id="apError" hidden></p>
        </div>`,
      actions: [
        { label: 'Отмена', class: 'btn-outline' },
        { label: p ? 'Сохранить' : 'Добавить', class: 'btn-primary', onClick: function (wrap) {
          const get = function (sel) { return wrap.querySelector(sel).value.trim(); };
          const err = wrap.querySelector('#apError');
          err.hidden = true;
          const name = get('#apName');
          const article = get('#apArticle');
          if (!name || !article) { err.textContent = 'Заполните название и артикул.'; err.hidden = false; return false; }
          const priceRaw = get('#apPrice');
          if (priceRaw === '' || !isFinite(Number(priceRaw)) || Number(priceRaw) < 0) { err.textContent = 'Укажите корректную цену.'; err.hidden = false; return false; }
          const badgeList = [];
          if (wrap.querySelector('#apHit').checked) badgeList.push('hit');
          if (wrap.querySelector('#apNew').checked) badgeList.push('new');
          const data = {
            id: p ? p.id : 0,
            name: name,
            article: article,
            slug: get('#apSlug') || makeSlug(name),
            category: get('#apCategory'),
            subcategory: get('#apSubcategory'),
            art: get('#apArt'),
            material: get('#apMaterial'),
            color: get('#apColor'),
            unit: get('#apUnit') || 'шт.',
            price: Number(priceRaw),
            stock: get('#apStock'),
            dimensions: get('#apDimensions'),
            weight: get('#apWeight'),
            production: get('#apProduction'),
            short: get('#apShort'),
            description: get('#apDescription'),
            composition: get('#apComposition'),
            care: get('#apCare'),
            madeToOrder: wrap.querySelector('#apMadeToOrder').checked,
            available: wrap.querySelector('#apAvailable').checked,
            badges: badgeList
          };
          const res = Store.saveProduct(data);
          if (!res.ok) { err.textContent = res.error; err.hidden = false; return false; }
          App.toast(p ? 'Товар обновлён.' : 'Товар добавлен.', 'success');
          setTimeout(function () { renderSide(); renderPanel(); }, 0);
        } }
      ]
    });
    const catSel = m.el.querySelector('#apCategory');
    const subSel = m.el.querySelector('#apSubcategory');
    catSel.addEventListener('change', function () {
      subSel.innerHTML = subcatOptions(catSel.value, '');
    });
  }

  function deleteProduct(id) {
    const p = Store.productById(id);
    if (!p) return;
    App.confirm('Удалить товар «' + p.name + '» (' + p.article + ')? Действие нельзя отменить.', function () {
      const res = Store.deleteProduct(id);
      if (!res.ok) { App.toast(res.error, 'error'); return; }
      App.toast('Товар удалён.', 'success');
      setTimeout(function () { renderSide(); renderPanel(); }, 0);
    }, { danger: true, ok: 'Удалить', title: 'Удаление товара' });
  }

  function contentPanel() {
    return `<div class="admin-panel-head"><div><h1>Контент</h1><p>Страницы сайта и новостная лента: заголовки, описания, публикация и черновики.</p></div><button class="btn btn-primary btn-sm" type="button" data-add-news>${App.icon('plus')}Добавить новость</button></div>
      <div class="admin-grid content-grid">
        <div class="admin-card"><h2>Страницы</h2><p class="card-sub">Шесть основных страниц сайта. Заголовок и описание используются в title и meta description.</p><div class="content-list" id="admPagesList"></div></div>
        <div class="admin-card"><h2>Новости</h2><p class="card-sub">Все публикации, включая черновики. Черновики не показываются на сайте.</p><div class="content-list" id="admNewsList"></div></div>
      </div>`;
  }

  function renderPagesList() {
    const box = document.getElementById('admPagesList');
    if (!box) return;
    box.innerHTML = Store.pages().map(function (p) {
      const draft = p.status === 'draft';
      return `<div class="content-row">
        <span class="content-row-icon">${App.icon('file')}</span>
        <div class="content-row-main">
          <div class="content-row-title">${App.esc(p.title)}</div>
          <div class="content-row-meta">${App.esc(p.path)} · ${draft ? 'Черновик' : 'Опубликовано'}</div>
        </div>
        <div class="content-row-actions">
          <a class="icon-btn" href="${App.esc(p.path)}" target="_blank" rel="noopener" title="Открыть страницу">${App.icon('eye')}</a>
          <button class="icon-btn" type="button" data-edit-page="${App.esc(p.id)}" title="Редактировать страницу">${App.icon('edit')}</button>
        </div>
      </div>`;
    }).join('');
  }

  function renderNewsList() {
    const box = document.getElementById('admNewsList');
    if (!box) return;
    const list = Store.news();
    if (!list.length) {
      box.innerHTML = '<div class="admin-empty">Новостей пока нет. Добавьте первую публикацию.</div>';
      return;
    }
    box.innerHTML = list.map(function (n) {
      const draft = n.status === 'draft';
      return `<div class="content-row">
        <span class="content-row-thumb"><img src="${Art.forNews(n)}" alt="" width="44" height="44"></span>
        <div class="content-row-main">
          <div class="content-row-title">${App.esc(n.title)}</div>
          <div class="content-row-meta">${App.date(n.date)} · ${App.esc(n.category)} · ${draft ? 'Черновик' : 'Опубликовано'}</div>
        </div>
        <div class="content-row-actions">
          <button class="icon-btn" type="button" data-preview-news="${App.esc(n.id)}" title="Предпросмотр">${App.icon('eye')}</button>
          <button class="icon-btn" type="button" data-edit-news="${App.esc(n.id)}" title="Редактировать">${App.icon('edit')}</button>
          <button class="icon-btn danger" type="button" data-delete-news="${App.esc(n.id)}" title="Удалить">${App.icon('trash')}</button>
        </div>
      </div>`;
    }).join('');
  }

  function openNewsPreview(id) {
    const n = Store.news().find(function (x) { return String(x.id) === String(id); });
    if (!n) { App.toast('Новость не найдена.', 'error'); return; }
    App.modal({
      wide: true,
      title: n.title,
      subtitle: App.date(n.date) + ' · ' + n.category + (n.status === 'draft' ? ' · Черновик' : ''),
      body: `<img src="${Art.forNews(n)}" alt="${App.esc(n.title)}" style="width:100%;border-radius:14px;margin-bottom:18px">
        <p style="font-size:13px;color:var(--muted);margin-bottom:12px">${App.esc(n.excerpt)}</p>
        <div class="article-text" style="font-size:14px;line-height:1.8;color:var(--ink-soft)">${n.body}</div>`,
      actions: [{ label: 'Закрыть', class: 'btn-outline' }]
    });
  }

  function openNewsEditor(id) {
    const n = id ? Store.news().find(function (x) { return String(x.id) === String(id); }) : null;
    if (id && !n) { App.toast('Новость не найдена.', 'error'); return; }
    const date = n ? n.date : new Date().toISOString().slice(0, 10);
    const category = n ? n.category : DATA.NEWS_CATEGORIES[0];
    const art = n ? n.art : 'panel';
    const draft = n && n.status === 'draft';
    const m = App.modal({
      wide: true,
      title: n ? 'Редактирование новости' : 'Новая новость',
      subtitle: n ? 'Обновление публикации от ' + App.date(n.date) : 'Заполните поля и опубликуйте материал',
      body: `<div class="form-grid" style="margin-top:4px">
          <div class="field span-2"><label for="anTitle">Заголовок <span class="req">*</span></label><input id="anTitle" maxlength="140" value="${App.esc(n ? n.title : '')}" placeholder="О чём новость"></div>
          <div class="field"><label for="anSlug">Slug <span class="opt">для URL</span></label><input id="anSlug" maxlength="90" value="${App.esc(n ? n.slug : '')}" placeholder="novaya-kollekciya"></div>
          <div class="field"><label for="anDate">Дата публикации <span class="req">*</span></label><input type="date" id="anDate" value="${App.esc(date)}"></div>
          <div class="field"><label for="anCategory">Категория <span class="req">*</span></label><select id="anCategory">${DATA.NEWS_CATEGORIES.map(function (c) { return '<option value="' + App.esc(c) + '"' + (c === category ? ' selected' : '') + '>' + App.esc(c) + '</option>'; }).join('')}</select></div>
          <div class="field"><label for="anArt">Изображение</label><select id="anArt">${Object.keys(DATA.ART_LABELS).map(function (k) { return '<option value="' + App.esc(k) + '"' + (k === art ? ' selected' : '') + '>' + App.esc(DATA.ART_LABELS[k]) + '</option>'; }).join('')}</select></div>
          <div class="field"><label for="anStatus">Статус</label><select id="anStatus"><option value="published"${!draft ? ' selected' : ''}>Опубликовано</option><option value="draft"${draft ? ' selected' : ''}>Черновик</option></select></div>
          <div class="field span-2"><label for="anExcerpt">Анонс <span class="req">*</span></label><textarea id="anExcerpt" rows="3" maxlength="260" placeholder="Краткий текст для карточки">${App.esc(n ? n.excerpt : '')}</textarea></div>
          <div class="field span-2"><label for="anBody">Текст новости <span class="req">*</span></label><textarea id="anBody" rows="8" placeholder="Можно использовать HTML: p, strong, em, ul, li, a">${App.esc(n ? n.body : '')}</textarea><span class="hint">Поддерживается простая HTML-разметка: &lt;p&gt;, &lt;strong&gt;, &lt;em&gt;, &lt;ul&gt;, &lt;li&gt;, &lt;a&gt;.</span></div>
          <div class="field span-2"><label>Предпросмотр</label><div class="news-preview"><div class="preview-date" id="anPreviewDate"></div><h3 id="anPreviewTitle"></h3><p id="anPreviewExcerpt"></p><div class="preview-body" id="anPreviewBody"></div></div></div>
          <p class="form-error span-2" id="anError" hidden></p>
        </div>`,
      actions: [
        { label: 'Отмена', class: 'btn-outline' },
        { label: n ? 'Сохранить' : 'Опубликовать', class: 'btn-primary', onClick: function (wrap) {
          const get = function (sel) { return wrap.querySelector(sel).value.trim(); };
          const err = wrap.querySelector('#anError');
          err.hidden = true;
          const res = Store.saveNews({
            id: n ? n.id : 0,
            title: get('#anTitle'),
            slug: get('#anSlug'),
            date: get('#anDate'),
            category: get('#anCategory'),
            art: get('#anArt'),
            status: get('#anStatus'),
            excerpt: get('#anExcerpt'),
            body: get('#anBody')
          });
          if (!res.ok) { err.textContent = res.error; err.hidden = false; return false; }
          App.toast(n ? 'Новость обновлена.' : 'Новость добавлена.', 'success');
          setTimeout(function () { renderSide(); renderPanel(); }, 0);
        } }
      ]
    });
    const title = m.el.querySelector('#anTitle');
    const excerpt = m.el.querySelector('#anExcerpt');
    const body = m.el.querySelector('#anBody');
    function paintPreview() {
      m.el.querySelector('#anPreviewDate').textContent = App.date(m.el.querySelector('#anDate').value) + ' · ' + m.el.querySelector('#anCategory').value;
      m.el.querySelector('#anPreviewTitle').textContent = title.value || 'Заголовок новости';
      m.el.querySelector('#anPreviewExcerpt').textContent = excerpt.value || 'Краткий анонс появится здесь.';
      m.el.querySelector('#anPreviewBody').innerHTML = body.value || '<p>Текст новости появится здесь.</p>';
    }
    [title, excerpt, body, m.el.querySelector('#anDate'), m.el.querySelector('#anCategory')].forEach(function (el) {
      el.addEventListener('input', paintPreview);
      el.addEventListener('change', paintPreview);
    });
    paintPreview();
  }

  function openPageEditor(id) {
    const p = Store.pageById(id);
    if (!p) { App.toast('Страница не найдена.', 'error'); return; }
    const draft = p.status === 'draft';
    const m = App.modal({
      title: 'Редактирование страницы',
      subtitle: p.path,
      body: `<div class="form-grid" style="margin-top:4px">
          <div class="field span-2"><label for="apgTitle">Заголовок страницы <span class="req">*</span></label><input id="apgTitle" maxlength="120" value="${App.esc(p.title)}"></div>
          <div class="field span-2"><label for="apgDescription">Описание для поиска</label><textarea id="apgDescription" rows="3" maxlength="220" placeholder="Краткое описание страницы">${App.esc(p.description)}</textarea><span class="hint">Используется в meta description и не должно превышать 160–180 символов.</span></div>
          <div class="field"><label for="apgStatus">Статус</label><select id="apgStatus"><option value="published"${!draft ? ' selected' : ''}>Опубликовано</option><option value="draft"${draft ? ' selected' : ''}>Черновик</option></select></div>
          <p class="form-error span-2" id="apgError" hidden></p>
        </div>`,
      actions: [
        { label: 'Отмена', class: 'btn-outline' },
        { label: 'Сохранить', class: 'btn-primary', onClick: function (wrap) {
          const err = wrap.querySelector('#apgError');
          err.hidden = true;
          const res = Store.savePage(p.id, {
            title: wrap.querySelector('#apgTitle').value.trim(),
            description: wrap.querySelector('#apgDescription').value.trim(),
            status: wrap.querySelector('#apgStatus').value
          });
          if (!res.ok) { err.textContent = res.error; err.hidden = false; return false; }
          App.toast('Страница обновлена.', 'success');
          setTimeout(function () { renderSide(); renderPanel(); }, 0);
        } }
      ]
    });
  }

  function deleteNews(id) {
    const n = Store.news().find(function (x) { return String(x.id) === String(id); });
    if (!n) return;
    App.confirm('Удалить новость «' + n.title + '»? Действие нельзя отменить.', function () {
      const res = Store.deleteNews(id);
      if (!res.ok) { App.toast(res.error, 'error'); return; }
      App.toast('Новость удалена.', 'success');
      setTimeout(function () { renderSide(); renderPanel(); }, 0);
    }, { danger: true, ok: 'Удалить', title: 'Удаление новости' });
  }

  function exportOrders() {
    const blob = new Blob([Store.ordersToCsv()], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zakazy-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    App.toast('Файл CSV сформирован.', 'success');
  }

  function bindFilters() {
    const orderSearchEl = document.getElementById('admOrderSearch');
    if (orderSearchEl) {
      orderSearchEl.addEventListener('input', function () { orderSearch = this.value; renderOrdersTable(); });
      const statusEl = document.getElementById('admOrderStatus');
      statusEl.addEventListener('change', function () { orderStatus = this.value; renderOrdersTable(); });
      renderOrdersTable();
    }
    const requestSearchEl = document.getElementById('admRequestSearch');
    if (requestSearchEl) {
      requestSearchEl.addEventListener('input', function () { requestSearch = this.value; renderRequestsTable(); });
      const statusEl = document.getElementById('admRequestStatus');
      statusEl.addEventListener('change', function () { requestStatus = this.value; renderRequestsTable(); });
      renderRequestsTable();
    }
    const productSearchEl = document.getElementById('admProductSearch');
    if (productSearchEl) {
      productSearchEl.addEventListener('input', function () { productSearch = this.value; renderProductsTable(); });
      document.getElementById('admProductCategory').addEventListener('change', function () { productCategory = this.value; renderProductsTable(); });
      document.getElementById('admProductStock').addEventListener('change', function () { productStock = this.value; renderProductsTable(); });
      renderProductsTable();
    }
    const pagesListEl = document.getElementById('admPagesList');
    if (pagesListEl) renderPagesList();
    const newsListEl = document.getElementById('admNewsList');
    if (newsListEl) renderNewsList();
    const userSearchEl = document.getElementById('admUserSearch');
    if (userSearchEl) {
      userSearchEl.addEventListener('input', function () { userSearch = this.value; renderUsersTable(); });
      renderUsersTable();
    }
    const eventSearchEl = document.getElementById('admEventSearch');
    if (eventSearchEl) {
      eventSearchEl.addEventListener('input', function () { eventSearch = this.value; renderEventsTable(); });
      renderEventsTable();
    }
  }

  function bindGlobal() {
    side.addEventListener('click', function (e) {
      const tab = e.target.closest('[data-admin-tab]');
      if (tab) setTab(tab.dataset.adminTab);
    });
    main.addEventListener('click', function (e) {
      const order = e.target.closest('[data-view-order]');
      if (order) { openOrder(order.dataset.viewOrder); return; }
      const request = e.target.closest('[data-view-request]');
      if (request) { openRequest(request.dataset.viewRequest); return; }
      const edit = e.target.closest('[data-edit-product]');
      if (edit) { openProductEditor(edit.dataset.editProduct); return; }
      const del = e.target.closest('[data-delete-product]');
      if (del) { deleteProduct(del.dataset.deleteProduct); return; }
      if (e.target.closest('[data-add-product]')) { openProductEditor(); return; }
      const editNews = e.target.closest('[data-edit-news]');
      if (editNews) { openNewsEditor(editNews.dataset.editNews); return; }
      const previewNews = e.target.closest('[data-preview-news]');
      if (previewNews) { openNewsPreview(previewNews.dataset.previewNews); return; }
      const delNews = e.target.closest('[data-delete-news]');
      if (delNews) { deleteNews(delNews.dataset.deleteNews); return; }
      if (e.target.closest('[data-add-news]')) { openNewsEditor(); return; }
      const editPage = e.target.closest('[data-edit-page]');
      if (editPage) { openPageEditor(editPage.dataset.editPage); return; }
      if (e.target.closest('[data-export-orders]')) { exportOrders(); }
    });
  }

  function init() {
    user = Store.currentUser();
    if (!user) {
      location.replace('login.html?redirect=' + encodeURIComponent('admin.html'));
      return;
    }
    if (!Store.isAdmin()) {
      side.innerHTML = '';
      main.innerHTML = `<div class="account-empty"><div class="empty-icon">${App.icon('lock')}</div><h3>403 — Доступ запрещён</h3><p>У вашего аккаунта нет прав для просмотра административной панели.</p><div class="hero-actions" style="justify-content:center;margin-top:18px"><a class="btn btn-primary" href="account.html">В личный кабинет</a><a class="btn btn-outline" href="index.html">На главную</a></div></div>`;
      document.title = 'Доступ запрещён — Крыніца Палесся';
      return;
    }
    const params = new URLSearchParams(location.search);
    activeTab = params.get('tab') || 'dashboard';
    if (!tabs().some(function (t) { return t.id === activeTab; })) {
      activeTab = 'dashboard';
      const url = new URL(location.href);
      url.searchParams.set('tab', activeTab);
      history.replaceState(null, '', url.pathname + '?' + url.searchParams.toString());
    }
    renderSide();
    renderPanel();
    bindGlobal();
    App.updateCounts();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
