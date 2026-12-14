(function () {
  'use strict';

  const KEY = 'krynitsa_state_v4';
  const VERSION = 4;

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function utf8(str) {
    const bytes = new TextEncoder().encode(String(str));
    let out = '';
    for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
    return out;
  }

  function sha256(input) {
    const ascii = utf8(input);
    const mathPow = Math.pow, maxWord = mathPow(2, 32);
    let i, j, result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;
    let hash = sha256.h = sha256.h || [];
    const k = sha256.k = sha256.k || [];
    let primeCounter = k.length;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 313; i += candidate) isComposite[i] = 1;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    let text = ascii + '\x80';
    while (text.length % 64 - 56) text += '\x00';
    for (i = 0; i < text.length; i++) {
      j = text.charCodeAt(i);
      if (j >> 8) return '';
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (j = 0; j < words.length;) {
      const w = words.slice(j, j += 16);
      const oldHash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (
            w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
            w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }

    function defaultState() {
    return {
      version: VERSION,
      products: clone(DATA.PRODUCTS),
      users: [],
      orders: [],
      requests: [],
      events: [],
      news: clone(DATA.NEWS).map(function (n) { n.status = 'published'; return n; }),
      pages: {},
      notifications: [],
      session: null,
      guestCart: [],
      carts: {},
      guestFavorites: [],
      favorites: {},
      counters: { order: 1, request: 1, event: 1, notification: 1 },
      lastOrder: null
    };
  }

  let state = null;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === VERSION) {
          state = parsed;
          state.products = state.products || clone(DATA.PRODUCTS);
          state.users = state.users || [];
          state.orders = state.orders || [];
          state.requests = state.requests || [];
          state.events = state.events || [];
          if (!state.news) state.news = clone(DATA.NEWS).map(function (n) { n.status = 'published'; return n; });
          state.pages = state.pages || {};
          state.notifications = state.notifications || [];
          state.carts = state.carts || {};
          state.favorites = state.favorites || {};
          state.guestCart = state.guestCart || [];
          state.guestFavorites = state.guestFavorites || [];
          state.counters = state.counters || { order: 5, request: 4, event: 12, notification: 6 };
          if (syncCatalogPrices()) save();
          return;
        }
      }
    } catch (e) {
      console.warn('Не удалось загрузить данные сайта:', e);
    }
    state = defaultState();
    save();
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Не удалось сохранить данные сайта:', e);
    }
  }

  function lower(str) {
    return String(str == null ? '' : str).toLowerCase().replace(/ё/g, 'е').trim();
  }

  function now() { return new Date().toISOString(); }

  function event(action, details, user) {
    state.events.unshift({
      id: 'e' + state.counters.event++, at: now(),
      user: user || (state.session || 'guest'), action: action, details: details || ''
    });
    if (state.events.length > 300) state.events.length = 300;
  }

  function notify(email, title, text, type, link) {
    if (!email) return;
    state.notifications.unshift({
      id: 'nt' + state.counters.notification++, email: lower(email), title: title,
      text: text, at: now(), read: false, type: type || 'info', link: link || ''
    });
  }

  function productById(id) {
    return state.products.find(function (p) { return String(p.id) === String(id); }) || null;
  }

  function productBySlug(slug) {
    const p = state.products.find(function (x) { return x.slug === slug; });
    return p ? normalizeProduct(p) : null;
  }

  function catalogProduct(id, slug) {
    return DATA.PRODUCTS.find(function (x) {
      return (id != null && String(x.id) === String(id)) || (slug && x.slug === slug);
    }) || null;
  }

  function syncCatalogPrices() {
    if (!state || !state.products) return false;
    let changed = false;
    state.products.forEach(function (p) {
      if (Number(p.price) > 0) return;
      const ref = catalogProduct(p.id, p.slug);
      const refPrice = ref ? Number(ref.price) : 0;
      if (refPrice > 0) {
        p.price = refPrice;
        changed = true;
      }
    });
    return changed;
  }

  function categoryById(id) {
    return DATA.CATEGORIES.find(function (c) { return c.id === id; }) || null;
  }

  function subcategoryName(categoryId, subId) {
    const cat = categoryById(categoryId);
    if (!cat) return '';
    const sub = cat.subs.find(function (s) { return s.id === subId; });
    return sub ? sub.name : '';
  }

  function hashSeed(str) {
    var s = String(str || ''), h = 0, i;
    for (i = 0; i < s.length; i++) h = ((h << 5) - h) + s.charCodeAt(i) | 0;
    return Math.abs(h);
  }

  function inferColor(p) {
    var text = lower([p.name, p.short, p.description, p.subcategoryName, p.categoryName].join(' '));
    var rules = [
      ['черно-бел', 'Чёрный'], ['черн', 'Чёрный'], ['бел', 'Белый'], ['молочн', 'Молочный'],
      ['красн', 'Красный'], ['бордов', 'Красный'], ['син', 'Синий'], ['голуб', 'Голубой'],
      ['бирюз', 'Голубой'], ['зелен', 'Зелёный'], ['желт', 'Жёлтый'], ['золот', 'Жёлтый'],
      ['корич', 'Коричневый'], ['беж', 'Бежевый'], ['сер', 'Серый'], ['розов', 'Розовый'],
      ['сирен', 'Розовый'], ['фиолет', 'Розовый'], ['пастел', 'Пастельный'],
      ['натурал', 'Натуральный лён'], ['льнян', 'Натуральный лён']
    ];
    var found = [];
    rules.forEach(function (r) {
      if (text.indexOf(r[0]) !== -1 && found.indexOf(r[1]) === -1) found.push(r[1]);
    });
    if (found.length === 1) return found[0];
    if (found.length > 1) {
      var strong = found.filter(function (c) { return c !== 'Бежевый' && c !== 'Молочный' && c !== 'Натуральный лён' && c !== 'Пастельный'; });
      if (strong.length === 1) return strong[0];
      return 'Многоцветный';
    }

    var palettes = {
      kartiny: ['Многоцветный', 'Пастельный', 'Бежевый'],
      strochevishitie: ['Белый', 'Молочный', 'Бежевый', 'Пастельный'],
      kukly: ['Пастельный', 'Многоцветный', 'Бежевый', 'Молочный'],
      scenicheskie: ['Многоцветный', 'Белый', 'Бежевый'],
      tkanye: ['Натуральный лён', 'Бежевый', 'Молочный', 'Многоцветный', 'Белый'],
      specodezhda: ['Синий', 'Серый', 'Чёрный', 'Зелёный'],
      odezhda: ['Белый', 'Бежевый', 'Чёрный', 'Синий', 'Многоцветный'],
      postel: ['Белый', 'Пастельный', 'Бежевый', 'Голубой', 'Молочный'],
      speczakazy: ['Многоцветный', 'Бежевый', 'Белый', 'Пастельный']
    };
    var palette = palettes[p.category] || ['Многоцветный', 'Бежевый', 'Белый', 'Пастельный'];
    return palette[hashSeed(p.id + '|' + p.slug + '|' + p.name) % palette.length];
  }

  function priceForProduct(p) {
    var ranges = {
      kartiny: [45, 180],
      strochevishitie: [18, 95],
      kukly: [25, 120],
      scenicheskie: [60, 220],
      tkanye: [20, 140],
      specodezhda: [55, 190],
      odezhda: [70, 260],
      postel: [85, 240],
      speczakazy: [90, 320]
    };
    var r = ranges[p.category] || [30, 150];
    var h = hashSeed(p.id + '|' + p.slug + '|' + (p.article || ''));
    var spread = r[1] - r[0];
    var raw = r[0] + (h % (spread + 1));
    // round to nice .00/.50/.90
    var endings = [0, 0.5, 0.9, 0, 0.5];
    var val = Math.floor(raw) + endings[h % endings.length];
    if (val < r[0]) val = r[0];
    if (val > r[1]) val = r[1] - 0.1;
    return Math.round(val * 100) / 100;
  }

  function resolvePrice(p) {
    var own = Number(p.price);
    if (isFinite(own) && own > 0) return own;
    var ref = catalogProduct(p.id, p.slug);
    var refPrice = ref ? Number(ref.price) : 0;
    if (isFinite(refPrice) && refPrice > 0) return refPrice;
    return priceForProduct(p);
  }

  function normalizeProduct(p) {
    const cat = categoryById(p.category);
    const inStock = Number(p.stock) > 0;
    const canOrder = inStock || !!p.madeToOrder;
    const explicit = String(p.color || '').trim();
    const mapped = DATA.COLOR_MAP ? String(DATA.COLOR_MAP[String(p.id)] || '').trim() : '';
    const color = (explicit && explicit !== 'Многоцветный') ? explicit : (mapped || inferColor(Object.assign({}, p, {
      categoryName: cat ? cat.name : '',
      subcategoryName: subcategoryName(p.category, p.subcategory)
    })));
    var price = resolvePrice(p);
    return Object.assign({}, p, {
      price: price,
      color: color,
      categoryName: cat ? cat.name : '',
      subcategoryName: subcategoryName(p.category, p.subcategory),
      categorySlug: p.category,
      inStock: inStock,
      available: p.available === false ? false : canOrder
    });
  }

  function searchProducts(opts) {
    opts = opts || {};
    const q = lower(opts.q);
    let list = state.products.map(normalizeProduct).filter(function (p) { return opts.includeHidden || p.available !== false; });

    if (opts.category && opts.category !== 'all') {
      list = list.filter(function (p) { return p.category === opts.category; });
    }
    var subOpt = opts.subcategory || opts.sub;
    if (subOpt && subOpt !== 'all') {
      list = list.filter(function (p) { return p.subcategory === subOpt; });
    }
    if (opts.material && opts.material !== 'all') {
      list = list.filter(function (p) { return p.material === opts.material; });
    }
    if (opts.color && opts.color !== 'all') {
      list = list.filter(function (p) { return p.color === opts.color; });
    }
    if (opts.availability && opts.availability !== 'all') {
      list = list.filter(function (p) {
        if (opts.availability === 'in-stock') return p.stock > 0;
        if (opts.availability === 'under-order') return p.madeToOrder;
        return p.stock <= 0 && !p.madeToOrder;
      });
    }
    if (opts.min != null && opts.min !== '') {
      list = list.filter(function (p) { return p.price >= Number(opts.min); });
    }
    if (opts.max != null && opts.max !== '') {
      list = list.filter(function (p) { return p.price <= Number(opts.max); });
    }
    if (q) {
      list = list.filter(function (p) {
        return lower([p.name, p.short, p.description, p.article, p.material, p.categoryName, p.subcategoryName].join(' ')).indexOf(q) !== -1;
      });
    }

    const sort = opts.sort || 'popular';
    if (sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
    else if (sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
    else if (sort === 'new') list.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    else if (sort === 'name-asc') list.sort(function (a, b) { return a.name.localeCompare(b.name, 'ru'); });
    else if (sort === 'name-desc') list.sort(function (a, b) { return b.name.localeCompare(a.name, 'ru'); });
    else list.sort(function (a, b) { return (b.views || 0) - (a.views || 0); });

    const total = list.length;
    const perPage = Number(opts.perPage) || 12;
    const pages = Math.max(1, Math.ceil(total / perPage));
    const page = Math.min(Math.max(1, Number(opts.page) || 1), pages);
    const items = list.slice((page - 1) * perPage, page * perPage);
    return { items: items, allItems: list, total: total, page: page, pages: pages, perPage: perPage };
  }

  function currentUser() {
    if (!state.session) return null;
    const user = state.users.find(function (u) { return u.email === state.session; });
    return user ? clone(user) : null;
  }

  function isAdmin() {
    const u = currentUser();
    return !!u && (u.role === 'admin' || u.role === 'manager');
  }

  function isSuperAdmin() {
    const u = currentUser();
    return !!u && u.role === 'admin';
  }

  function mergeGuestData(email) {
    if (state.guestCart.length) {
      const cart = state.carts[email] || (state.carts[email] = []);
      state.guestCart.forEach(function (g) {
        const found = cart.find(function (c) { return c.productId === g.productId; });
        if (found) found.qty += g.qty;
        else cart.push(g);
      });
      state.guestCart = [];
    }
    if (state.guestFavorites.length) {
      const favs = state.favorites[email] || (state.favorites[email] = []);
      state.guestFavorites.forEach(function (id) {
        if (favs.indexOf(id) === -1) favs.push(id);
      });
      state.guestFavorites = [];
    }
  }

  function login(email, password) {
    const em = lower(email);
    const user = state.users.find(function (u) { return u.email === em; });
    if (!user) return { ok: false, error: 'Пользователь с таким e-mail не найден.' };
    if (sha256(password) !== user.passwordHash) return { ok: false, error: 'Неверный пароль. Проверьте раскладку клавиатуры.' };
    state.session = user.email;
    user.lastLogin = now();
    mergeGuestData(user.email);
    event('Вход в систему', 'Успешный вход, роль: ' + user.role, user.email);
    save();
    return { ok: true, user: clone(user) };
  }

  function register(data) {
    const em = lower(data.email);
    if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return { ok: false, error: 'Введите корректный e-mail.' };
    if (state.users.some(function (u) { return u.email === em; })) return { ok: false, error: 'Пользователь с таким e-mail уже зарегистрирован.' };
    if (!data.password || String(data.password).length < 8) return { ok: false, error: 'Пароль должен содержать не менее 8 символов.' };
    if (data.password !== data.password2) return { ok: false, error: 'Пароли не совпадают.' };
    const isFirstUser = !state.users || state.users.length === 0;
    const role = isFirstUser ? 'admin' : 'buyer';
    const user = {
      id: 'u' + Date.now(), email: em, passwordHash: sha256(data.password),
      name: String(data.name || '').trim(), surname: String(data.surname || '').trim(),
      patronymic: String(data.patronymic || '').trim(), phone: String(data.phone || '').trim(),
      address: String(data.address || '').trim(), role: role, createdAt: now(), lastLogin: now()
    };
    if (!user.name || !user.surname) return { ok: false, error: 'Укажите имя и фамилию.' };
    if (!/^\+375(25|29|33|44)\d{7}$/.test(user.phone)) return { ok: false, error: 'Телефон в формате +375XXXXXXXXX.' };
    state.users.push(user);
    state.session = user.email;
    mergeGuestData(user.email);
    event('Регистрация', isFirstUser ? 'Создан первый аккаунт (администратор).' : 'Создан новый аккаунт покупателя.', user.email);
    if (isFirstUser) {
      notify(user.email, 'Аккаунт администратора создан', 'Вы зарегистрировались первым — вам назначена роль администратора.', 'info', 'admin.html');
    } else {
      notify(user.email, 'Добро пожаловать!', 'Аккаунт создан. Теперь вы можете отслеживать заказы и заявки.', 'info', 'account.html');
    }
    save();
    return { ok: true, user: clone(user) };
  }

  function logout() {
    const email = state.session;
    if (email) event('Выход из системы', 'Сеанс завершён.', email);
    state.session = null;
    save();
  }

  function updateProfile(data) {
    const user = state.users.find(function (u) { return u.email === state.session; });
    if (!user) return { ok: false, error: 'Требуется вход в аккаунт.' };
    if (data.phone && !/^\+375(25|29|33|44)\d{7}$/.test(data.phone)) return { ok: false, error: 'Телефон в формате +375XXXXXXXXX.' };
    ['name', 'surname', 'patronymic', 'phone', 'address'].forEach(function (key) {
      if (data[key] != null) user[key] = String(data[key]).trim();
    });
    event('Изменение профиля', 'Обновлены контактные данные.', user.email);
    save();
    return { ok: true, user: clone(user) };
  }

  function changePassword(current, next, repeat) {
    const user = state.users.find(function (u) { return u.email === state.session; });
    if (!user) return { ok: false, error: 'Требуется вход в аккаунт.' };
    if (sha256(current) !== user.passwordHash) return { ok: false, error: 'Текущий пароль указан неверно.' };
    if (!next || String(next).length < 8) return { ok: false, error: 'Новый пароль должен содержать не менее 8 символов.' };
    if (next !== repeat) return { ok: false, error: 'Новые пароли не совпадают.' };
    user.passwordHash = sha256(next);
    event('Смена пароля', 'Пароль обновлён.', user.email);
    save();
    return { ok: true };
  }

  function deleteAccount(password) {
    const user = state.users.find(function (u) { return u.email === state.session; });
    if (!user) return { ok: false, error: 'Требуется вход в аккаунт.' };
    if (!password || sha256(password) !== user.passwordHash) return { ok: false, error: 'Пароль указан неверно.' };
    const email = user.email;
    const uid = user.id;
    state.users = (state.users || []).filter(function (u) { return u.email !== email; });
    delete state.carts[email];
    delete state.favorites[email];
    state.orders = (state.orders || []).filter(function (o) { return o.email !== email && o.userId !== uid; });
    state.requests = (state.requests || []).filter(function (r) { return r.email !== email && r.userId !== uid; });
    state.notifications = (state.notifications || []).filter(function (n) { return n.email !== email; });
    state.events = (state.events || []).filter(function (e) { return e.userEmail !== email; });
    if (state.lastOrder && (state.lastOrder.email === email || state.lastOrder.userId === uid)) state.lastOrder = null;
    state.session = null;
    save();
    return { ok: true };
  }

  function requestPasswordReset(email) {
    const em = lower(email);
    if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return { ok: false, error: 'Укажите корректный e-mail.' };
    const user = state.users.find(function (u) { return u.email === em; });
    if (!user) return { ok: false, error: 'Пользователь с таким e-mail не найден.' };
    const tempPassword = 'Kp-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    user.passwordHash = sha256(tempPassword);
    notify(user.email, 'Восстановление пароля', 'Выдан временный пароль. Смените его в личном кабинете после входа.', 'info', 'account.html?tab=security');
    event('Восстановление пароля', 'Выдан временный пароль.', user.email);
    save();
    return { ok: true, tempPassword: tempPassword };
  }

  function cart() {
    if (state.session) return state.carts[state.session] || (state.carts[state.session] = []);
    return state.guestCart;
  }

  function favorites() {
    if (state.session) return state.favorites[state.session] || (state.favorites[state.session] = []);
    return state.guestFavorites;
  }

  function addToCart(productId, qty) {
    if (!state.session) return { ok: false, error: 'Войдите или зарегистрируйтесь, чтобы добавить товар в корзину.', authRequired: true };
    const p = productById(productId);
    if (!p) return { ok: false, error: 'Товар не найден.' };
    if (p.available === false) return { ok: false, error: 'Товар временно недоступен.' };
    if (p.stock <= 0 && !p.madeToOrder) return { ok: false, error: 'Товар временно закончился.' };
    const n = Math.max(1, Math.min(50, Number(qty) || 1));
    const list = cart();
    const found = list.find(function (c) { return String(c.productId) === String(p.id); });
    const limit = p.stock > 0 ? p.stock : 50;
    if (found) {
      found.qty = Math.min(limit, found.qty + n);
    } else {
      list.push({ productId: p.id, qty: Math.min(limit, n) });
    }
    event('Добавление в корзину', p.article + ' ? ' + n, state.session || 'guest');
    save();
    return { ok: true };
  }

  function setCartQty(productId, qty) {
    const list = cart();
    const item = list.find(function (c) { return String(c.productId) === String(productId); });
    if (!item) return { ok: false, error: 'Товара нет в корзине.' };
    const p = productById(productId);
    const n = Math.max(0, Math.min(p && p.stock > 0 ? p.stock : 50, Number(qty) || 0));
    if (n === 0) {
      const idx = list.indexOf(item);
      list.splice(idx, 1);
    } else {
      item.qty = n;
    }
    save();
    return { ok: true };
  }

  function removeFromCart(productId) {
    const list = cart();
    const idx = list.findIndex(function (c) { return String(c.productId) === String(productId); });
    if (idx !== -1) list.splice(idx, 1);
    save();
  }

  function clearCart() {
    if (state.session) state.carts[state.session] = [];
    else state.guestCart = [];
    save();
  }

  function cartItems() {
    return cart().map(function (item) {
      const p = productById(item.productId);
      if (!p) return null;
      const product = normalizeProduct(p);
      const qty = Math.max(1, Number(item.qty) || 1);
      return { product: product, qty: qty, total: Math.round(product.price * qty * 100) / 100 };
    }).filter(Boolean);
  }

  function cartCount() {
    return cart().reduce(function (sum, item) { return sum + (Number(item.qty) || 0); }, 0);
  }

  function cartSubtotal() {
    return Math.round(cartItems().reduce(function (sum, item) { return sum + item.total; }, 0) * 100) / 100;
  }

  function deliveryCost(methodId, subtotal) {
    const method = DATA.DELIVERY_METHODS.find(function (m) { return m.id === methodId; });
    if (!method) return 0;
    if (methodId !== 'pickup' && subtotal >= 250) return 0;
    return method.cost;
  }

  function toggleFavorite(productId) {
    const list = favorites();
    const idx = list.findIndex(function (id) { return String(id) === String(productId); });
    let added;
    if (idx === -1) { list.push(productById(productId) ? productById(productId).id : productId); added = true; }
    else { list.splice(idx, 1); added = false; }
    save();
    return { ok: true, added: added, count: list.length };
  }

  function isFavorite(productId) {
    return favorites().some(function (id) { return String(id) === String(productId); });
  }

  function favoriteProducts() {
    return favorites().map(productById).filter(Boolean).map(normalizeProduct);
  }

  function createOrder(data) {
    const user = currentUser();
    if (!user) return { ok: false, error: 'Для оформления заказа необходимо войти в аккаунт.' };
    const items = cartItems();
    if (!items.length) return { ok: false, error: 'Корзина пуста.' };
    if (!data.delivery) return { ok: false, error: 'Выберите способ доставки.' };
    if (!data.payment) return { ok: false, error: 'Выберите способ оплаты.' };
    if (!/^\+375(25|29|33|44)\d{7}$/.test(data.phone || '')) return { ok: false, error: 'Телефон в формате +375XXXXXXXXX.' };
    if (!data.address || String(data.address).trim().length < 5) return { ok: false, error: 'Укажите адрес доставки или самовывоза.' };
    if (data.comment && String(data.comment).length > 500) return { ok: false, error: 'Комментарий не должен превышать 500 символов.' };

    const subtotal = cartSubtotal();
    const dCost = deliveryCost(data.delivery, subtotal);
    const number = 'ЗК-' + new Date().getFullYear() + '-' + String(state.counters.order++).padStart(4, '0');
    const order = {
      id: 'o' + Date.now(), number: number, createdAt: now(), status: 'Новый',
      email: user.email, customerName: [user.surname, user.name, user.patronymic].filter(Boolean).join(' '),
      phone: data.phone, delivery: data.delivery, address: String(data.address).trim(),
      payment: data.payment, comment: String(data.comment || '').trim(),
      items: items.map(function (i) {
        return { productId: i.product.id, name: i.product.name, article: i.product.article, price: i.product.price, qty: i.qty };
      }),
      subtotal: subtotal, deliveryCost: dCost, total: Math.round((subtotal + dCost) * 100) / 100,
      history: [{ status: 'Новый', at: now(), author: 'Система', comment: 'Заказ оформлен на сайте.' }]
    };
    order.items.forEach(function (i) {
      const p = productById(i.productId);
      if (p && p.stock > 0) p.stock = Math.max(0, p.stock - i.qty);
    });
    state.orders.unshift(order);
    state.lastOrder = order.number;
    notify(user.email, 'Заказ оформлен', 'Заказ ' + number + ' на сумму ' + order.total.toFixed(2).replace('.', ',') + ' BYN принят.', 'order', 'account.html?tab=orders');
    state.users.filter(function (u) { return u.role === 'admin' || u.role === 'manager'; }).forEach(function (u) {
      notify(u.email, 'Новый заказ', 'Поступил заказ ' + number + ' на сумму ' + order.total.toFixed(2).replace('.', ',') + ' BYN.', 'order', 'admin.html?tab=orders');
    });
    event('Новый заказ', number + ' на сумму ' + order.total.toFixed(2) + ' BYN', user.email);
    clearCart();
    save();
    return { ok: true, order: clone(order) };
  }

  function getOrder(number) {
    return state.orders.find(function (o) { return o.number === number || o.id === number; }) || null;
  }

  function ordersFor(email) {
    const em = lower(email || state.session);
    return state.orders.filter(function (o) { return o.email === em; })
      .sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  }

  function allOrders() {
    return state.orders.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  }

  function updateOrderStatus(number, status, comment) {
    if (!isAdmin()) return { ok: false, error: 'Недостаточно прав.' };
    const order = getOrder(number);
    if (!order) return { ok: false, error: 'Заказ не найден.' };
    if (DATA.ORDER_STATUSES.indexOf(status) === -1) return { ok: false, error: 'Неизвестный статус.' };
    if (order.status === status) return { ok: false, error: 'Статус уже установлен.' };
    order.status = status;
    order.history.push({ status: status, at: now(), author: currentUser() ? (currentUser().surname + ' ' + currentUser().name) : 'Менеджер', comment: String(comment || '').trim() });
    notify(order.email, 'Статус заказа изменён', 'Заказ ' + order.number + ': ' + status + '.', 'order', 'account.html?tab=orders');
    event('Изменение статуса заказа', order.number + ': ' + status, state.session || 'admin');
    save();
    return { ok: true, order: clone(order) };
  }

  function cancelOrder(number) {
    const order = getOrder(number);
    if (!order) return { ok: false, error: 'Заказ не найден.' };
    const user = currentUser();
    if (!user || (order.email !== user.email && !isAdmin())) return { ok: false, error: 'Нет доступа к заказу.' };
    if (order.status === 'Выполнен' || order.status === 'Отменён') return { ok: false, error: 'Заказ нельзя отменить.' };
    order.status = 'Отменён';
    order.history.push({
      status: 'Отменён', at: now(),
      author: isAdmin() ? (user.surname + ' ' + user.name).trim() : 'Покупатель',
      comment: isAdmin() ? 'Отменён сотрудником фабрики.' : 'Отменён по просьбе покупателя.'
    });
    order.items.forEach(function (i) {
      const p = productById(i.productId);
      if (p) p.stock += i.qty;
    });
    notify(order.email, 'Заказ отменён', 'Заказ ' + order.number + ' отменён.', 'order', 'account.html?tab=orders');
    event('Отмена заказа', order.number, user.email);
    save();
    return { ok: true };
  }

  function estimateRequest(data) {
    const base = {
      'Соломоплетение': 42, 'Лозоплетение': 52, 'Керамика': 58,
      'Ткачество': 68, 'Вышивка': 82, 'Изделия из дерева': 62, 'Сувениры': 32
    }[data.type] || 50;
    const complexity = { 'Низкая': 0.8, 'Средняя': 1, 'Высокая': 1.35 }[data.complexity] || 1;
    const l = Math.max(1, Number(data.length) || 1);
    const w = Math.max(1, Number(data.width) || 1);
    const h = Math.max(1, Number(data.height) || 1);
    const volume = Math.max(0.2, (l * w * h) / 1000);
    const personalization = data.personalization ? 12 : 0;
    const perItem = (base + volume * 2.4 + personalization) * complexity;
    const tirage = Math.max(1, Math.min(50, Number(data.tirage) || 1));
    const discount = (DATA.TIRAGE_DISCOUNTS.find(function (d) { return tirage >= d.min && tirage <= d.max; }) || { percent: 0 }).percent;
    const subtotal = perItem * tirage;
    const estimate = subtotal * (1 - discount / 100);
    return {
      perItem: Math.round(perItem * 100) / 100,
      tirage: tirage, discount: discount,
      estimate: Math.round(estimate * 100) / 100
    };
  }

  function createRequest(data) {
    const user = currentUser();
    if (!user) return { ok: false, error: 'Для отправки заявки необходимо войти в аккаунт.' };
    if (!data.type) return { ok: false, error: 'Выберите вид изделия.' };
    if (!data.purpose) return { ok: false, error: 'Укажите назначение заказа.' };
    if (!/^\+375(25|29|33|44)\d{7}$/.test(data.phone || '')) return { ok: false, error: 'Телефон в формате +375XXXXXXXXX.' };
    if (!data.tirage || Number(data.tirage) < 1 || Number(data.tirage) > 50) return { ok: false, error: 'Тираж — от 1 до 50 изделий.' };
    if (data.comment && String(data.comment).length > 500) return { ok: false, error: 'Комментарий не должен превышать 500 символов.' };
    if (data.file && data.file.size > 10 * 1024 * 1024) return { ok: false, error: 'Файл больше 10 МБ.' };

    const calc = estimateRequest(data);
    const number = 'ИЗ-' + new Date().getFullYear() + '-' + String(state.counters.request++).padStart(4, '0');
    const request = {
      id: 'r' + Date.now(), number: number, createdAt: now(), status: 'Новая',
      email: user.email, customerName: [user.surname, user.name, user.patronymic].filter(Boolean).join(' '),
      phone: data.phone, type: data.type, purpose: data.purpose, material: data.material || '',
      color: data.color || '', length: Number(data.length) || 0, width: Number(data.width) || 0,
      height: Number(data.height) || 0, complexity: data.complexity || 'Средняя',
      personalization: String(data.personalization || '').trim(), method: data.method || '',
      tirage: calc.tirage, desiredDate: data.desiredDate || '', comment: String(data.comment || '').trim(),
      estimate: calc.estimate, finalPrice: null, managerComment: '', discount: calc.discount,
      file: data.file ? { name: data.file.name, size: data.file.size } : null,
      history: [{ status: 'Новая', at: now(), author: 'Система', comment: 'Заявка получена.' }]
    };
    state.requests.unshift(request);
    notify(user.email, 'Заявка отправлена', 'Заявка ' + number + ' принята. Смета: ' + calc.estimate.toFixed(2).replace('.', ',') + ' BYN.', 'request', 'account.html?tab=requests');
    state.users.filter(function (u) { return u.role === 'admin' || u.role === 'manager'; }).forEach(function (u) {
      notify(u.email, 'Новая индивидуальная заявка', 'Заявка ' + number + ' от ' + request.customerName + '.', 'request', 'admin.html?tab=requests');
    });
    event('Новая заявка', number + ', тираж ' + request.tirage + ' шт.', user.email);
    save();
    return { ok: true, request: clone(request), calc: calc };
  }

  function requestsFor(email) {
    const em = lower(email || state.session);
    return state.requests.filter(function (r) { return r.email === em; })
      .sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  }

  function allRequests() {
    return state.requests.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  }

  function getRequest(number) {
    return state.requests.find(function (r) { return r.number === number || r.id === number; }) || null;
  }

  function updateRequest(number, status, managerComment, finalPrice) {
    if (!isAdmin()) return { ok: false, error: 'Недостаточно прав.' };
    const req = getRequest(number);
    if (!req) return { ok: false, error: 'Заявка не найдена.' };
    if (DATA.REQUEST_STATUSES.indexOf(status) === -1) return { ok: false, error: 'Неизвестный статус.' };
    req.status = status;
    if (managerComment != null) req.managerComment = String(managerComment).trim();
    if (finalPrice != null && finalPrice !== '') req.finalPrice = Math.max(0, Number(finalPrice) || 0);
    req.history.push({ status: status, at: now(), author: currentUser() ? (currentUser().surname + ' ' + currentUser().name) : 'Менеджер', comment: String(managerComment || '').trim() });
    notify(req.email, 'Статус заявки изменён', 'Заявка ' + req.number + ': ' + status + '.', 'request', 'account.html?tab=requests');
    event('Изменение статуса заявки', req.number + ': ' + status, state.session || 'manager');
    save();
    return { ok: true, request: clone(req) };
  }

  function notificationsFor(email) {
    const em = lower(email || state.session);
    return state.notifications.filter(function (n) { return n.email === em; })
      .sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
  }

  function unreadCount() {
    if (!state.session) return 0;
    return notificationsFor(state.session).filter(function (n) { return !n.read; }).length;
  }

  function markRead(id) {
    const n = state.notifications.find(function (x) { return x.id === id; });
    if (n && n.email === state.session) { n.read = true; save(); }
  }

  function markAllRead() {
    state.notifications.forEach(function (n) { if (n.email === state.session) n.read = true; });
    save();
  }

  function allUsers() {
    return state.users.map(function (u) {
      const c = clone(u);
      delete c.passwordHash;
      return c;
    });
  }

  function saveProduct(data) {
    if (!isAdmin()) return { ok: false, error: 'Недостаточно прав.' };
    if (!data.name || !data.article || !data.category) return { ok: false, error: 'Заполните название, артикул и категорию.' };
    let p;
    if (data.id) {
      p = productById(data.id);
      if (!p) return { ok: false, error: 'Товар не найден.' };
      ['name', 'article', 'slug', 'category', 'subcategory', 'art', 'material', 'color', 'unit', 'short', 'description',
        'dimensions', 'weight', 'composition', 'care', 'production'].forEach(function (key) {
        if (data[key] != null) p[key] = String(data[key]).trim();
      });
      p.price = Math.max(0, Number(data.price) || 0);
      p.stock = Math.max(0, parseInt(data.stock, 10) || 0);
      p.madeToOrder = !!data.madeToOrder;
      if (data.available != null) p.available = !!data.available;
      if (data.badges != null) p.badges = data.badges;
      event('Изменение товара', p.article + ' — ' + p.name, state.session);
    } else {
      const id = state.products.reduce(function (m, x) { return Math.max(m, Number(x.id) || 0); }, 0) + 1;
      p = {
        id: id, article: String(data.article).trim(), slug: String(data.slug || ('product-' + id)).trim(),
        name: String(data.name).trim(), category: data.category, subcategory: data.subcategory || '', art: data.art || 'panel',
        material: data.material || '', color: data.color || 'Натуральный', price: Math.max(0, Number(data.price) || 0),
        unit: data.unit || 'шт.', stock: Math.max(0, parseInt(data.stock, 10) || 0), madeToOrder: !!data.madeToOrder,
        available: data.available == null ? true : !!data.available,
        badges: data.badges || [], createdAt: now().slice(0, 10), views: 0,
        dimensions: data.dimensions || '', weight: data.weight || '', production: data.production || '7 дней',
        short: data.short || '', description: data.description || '', composition: data.composition || '', care: data.care || ''
      };
      state.products.push(p);
      event('Добавление товара', p.article + ' — ' + p.name, state.session);
    }
    save();
    return { ok: true, product: clone(p) };
  }

  function deleteProduct(id) {
    if (!isAdmin()) return { ok: false, error: 'Недостаточно прав.' };
    const p = productById(id);
    if (!p) return { ok: false, error: 'Товар не найден.' };
    state.products = state.products.filter(function (x) { return String(x.id) !== String(id); });
    event('Удаление товара', p.article + ' — ' + p.name, state.session);
    save();
    return { ok: true };
  }

  function news() {
    return state.news.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  }

  function publishedNews() {
    return news().filter(function (n) { return n.status !== 'draft'; });
  }

  function newsBySlug(slug) {
    const key = lower(slug);
    return state.news.find(function (n) { return lower(n.slug) === key || lower(n.id) === key; }) || null;
  }

  function slugify(str) {
    const map = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
    return String(str || '').toLowerCase().split('').map(function (ch) { return map[ch] != null ? map[ch] : ch; }).join('')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  }

  function saveNews(data) {
    if (!isAdmin()) return { ok: false, error: 'Недостаточно прав.' };
    const title = String(data.title || '').trim();
    const date = String(data.date || '').trim();
    const category = String(data.category || '').trim();
    const excerpt = String(data.excerpt || '').trim();
    const body = String(data.body || '').trim();
    if (!title) return { ok: false, error: 'Укажите заголовок новости.' };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: 'Укажите корректную дату публикации.' };
    if (!category) return { ok: false, error: 'Выберите категорию новости.' };
    if (!excerpt) return { ok: false, error: 'Добавьте краткий анонс новости.' };
    if (!body) return { ok: false, error: 'Добавьте текст новости.' };
    let item;
    let isNew = false;
    if (data.id) {
      item = state.news.find(function (n) { return String(n.id) === String(data.id); });
      if (!item) return { ok: false, error: 'Новость не найдена.' };
    } else {
      const max = state.news.reduce(function (m, n) { const num = Number(String(n.id).replace(/\D/g, '')); return Math.max(m, isFinite(num) ? num : 0); }, 0);
      item = { id: 'n' + (max + 1), createdAt: now() };
      state.news.push(item);
      isNew = true;
    }
    let slug = String(data.slug || '').trim() || slugify(title);
    if (!slug) slug = 'news-' + item.id;
    const base = slug;
    let i = 2;
    while (state.news.some(function (n) { return String(n.id) !== String(item.id) && lower(n.slug) === lower(slug); })) {
      slug = base + '-' + i;
      i += 1;
    }
    item.title = title;
    item.slug = slug;
    item.date = date;
    item.category = category;
    item.excerpt = excerpt;
    item.body = body;
    item.art = data.art || item.art || 'panel';
    item.status = data.status === 'draft' ? 'draft' : 'published';
    item.updatedAt = now();
    event(isNew ? 'Добавление новости' : 'Изменение новости', item.title, state.session);
    save();
    return { ok: true, news: clone(item) };
  }

  function deleteNews(id) {
    if (!isAdmin()) return { ok: false, error: 'Недостаточно прав.' };
    const item = state.news.find(function (n) { return String(n.id) === String(id); });
    if (!item) return { ok: false, error: 'Новость не найдена.' };
    state.news = state.news.filter(function (n) { return String(n.id) !== String(id); });
    event('Удаление новости', item.title, state.session);
    save();
    return { ok: true };
  }

  function pages() {
    return DATA.PAGES.map(function (p) {
      const override = state.pages[p.id] || {};
      return Object.assign({}, p, override, { overridden: !!state.pages[p.id] });
    });
  }

  function pageById(id) {
    return pages().find(function (p) { return p.id === id; }) || null;
  }

  function savePage(id, data) {
    if (!isAdmin()) return { ok: false, error: 'Недостаточно прав.' };
    const base = DATA.PAGES.find(function (p) { return p.id === id; });
    if (!base) return { ok: false, error: 'Страница не найдена.' };
    const title = String(data.title || '').trim();
    if (!title) return { ok: false, error: 'Укажите заголовок страницы.' };
    const description = String(data.description || '').trim();
    state.pages[id] = {
      title: title,
      description: description,
      status: data.status === 'draft' ? 'draft' : 'published',
      updatedAt: now()
    };
    event('Изменение страницы', base.path, state.session);
    save();
    return { ok: true, page: clone(pageById(id)) };
  }

  function allEvents() {
    return state.events.slice();
  }

  function stats() {
    const orders = state.orders;
    const requests = state.requests;
    const revenue = orders.filter(function (o) { return o.status !== 'Отменён'; })
      .reduce(function (s, o) { return s + o.total; }, 0);
    return {
      orders: orders.length,
      newOrders: orders.filter(function (o) { return o.status === 'Новый'; }).length,
      revenue: Math.round(revenue * 100) / 100,
      requests: requests.length,
      newRequests: requests.filter(function (r) { return r.status === 'Новая'; }).length,
      products: state.products.length,
      lowStock: state.products.filter(function (p) { return p.stock > 0 && p.stock <= 5; }).length,
      users: state.users.length
    };
  }

  function ordersToCsv() {
    const rows = [['Номер', 'Дата', 'Статус', 'Покупатель', 'E-mail', 'Телефон', 'Доставка', 'Оплата', 'Сумма']];
    allOrders().forEach(function (o) {
      const dm = DATA.DELIVERY_METHODS.find(function (d) { return d.id === o.delivery; });
      const pm = DATA.PAYMENT_METHODS.find(function (p) { return p.id === o.payment; });
      rows.push([o.number, new Date(o.createdAt).toLocaleString('ru-RU'), o.status, o.customerName, o.email, o.phone,
        dm ? dm.name : o.delivery, pm ? pm.name : o.payment, o.total.toFixed(2).replace('.', ',')]);
    });
    return '\ufeff' + rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(';');
    }).join('\r\n');
  }

  function reset() {
    state = defaultState();
    save();
  }

  window.addEventListener('storage', function (e) {
    if (e.key === KEY) load();
  });

  load();

  window.Store = {
    sha256: sha256,
    reload: load,
    reset: reset,
    state: function () { return state; },
    currentUser: currentUser,
    isAdmin: isAdmin,
    isSuperAdmin: isSuperAdmin,
    login: login,
    register: register,
    logout: logout,
    updateProfile: updateProfile,
    changePassword: changePassword,
    deleteAccount: deleteAccount,
    requestPasswordReset: requestPasswordReset,
    searchProducts: searchProducts,
    productById: productById,
    productBySlug: productBySlug,
    categoryById: categoryById,
    subcategoryName: subcategoryName,
    addToCart: addToCart,
    setCartQty: setCartQty,
    removeFromCart: removeFromCart,
    clearCart: clearCart,
    cart: cartItems,
    cartCount: cartCount,
    cartSubtotal: cartSubtotal,
    deliveryCost: deliveryCost,
    toggleFavorite: toggleFavorite,
    isFavorite: isFavorite,
    favorites: favoriteProducts,
    createOrder: createOrder,
    getOrder: getOrder,
    ordersFor: ordersFor,
    allOrders: allOrders,
    updateOrderStatus: updateOrderStatus,
    cancelOrder: cancelOrder,
    estimateRequest: estimateRequest,
    createRequest: createRequest,
    requestsFor: requestsFor,
    allRequests: allRequests,
    getRequest: getRequest,
    updateRequest: updateRequest,
    notificationsFor: notificationsFor,
    unreadCount: unreadCount,
    markRead: markRead,
    markAllRead: markAllRead,
    allUsers: allUsers,
    saveProduct: saveProduct,
    deleteProduct: deleteProduct,
    news: news,
    publishedNews: publishedNews,
    newsBySlug: newsBySlug,
    saveNews: saveNews,
    deleteNews: deleteNews,
    pages: pages,
    pageById: pageById,
    savePage: savePage,
    allEvents: allEvents,
    stats: stats,
    ordersToCsv: ordersToCsv
  };
})();
