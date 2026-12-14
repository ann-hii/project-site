(function () {
  'use strict';

  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
  }

  var DEFAULTS = { q: '', category: 'all', sub: 'all', material: 'all', color: 'all', min: '', max: '', availability: 'all', sort: 'popular', page: 1, perPage: 12 };
  var state = Object.assign({}, DEFAULTS);

  function parseURL() {
    var p = new URLSearchParams(location.search);
    state = Object.assign({}, DEFAULTS);
    ['q', 'category', 'sub', 'material', 'color', 'min', 'max', 'availability', 'sort'].forEach(function (k) { if (p.has(k)) state[k] = p.get(k); });
    state.page = Math.max(1, Number(p.get('page')) || 1);
    state.perPage = [12, 24, 48].indexOf(Number(p.get('perPage'))) !== -1 ? Number(p.get('perPage')) : 12;
    if (!DATA.CATEGORIES.some(function (c) { return c.id === state.category; })) state.category = 'all';
    if (state.category === 'all') state.sub = 'all';
    if (DATA.MATERIALS.indexOf(state.material) === -1) state.material = 'all';
    if (!DATA.COLORS.some(function (c) { return c.name === state.color; })) state.color = 'all';
    if (['all', 'in-stock', 'under-order'].indexOf(state.availability) === -1) state.availability = 'all';
    if (['popular', 'new', 'price-asc', 'price-desc', 'name-asc', 'name-desc'].indexOf(state.sort) === -1) state.sort = 'popular';
    state.q = (state.q || '').trim();
  }

  function syncURL() {
    var p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.category !== 'all') p.set('category', state.category);
    if (state.sub !== 'all') p.set('sub', state.sub);
    if (state.material !== 'all') p.set('material', state.material);
    if (state.color !== 'all') p.set('color', state.color);
    if (state.min !== '') p.set('min', state.min);
    if (state.max !== '') p.set('max', state.max);
    if (state.availability !== 'all') p.set('availability', state.availability);
    if (state.sort !== 'popular') p.set('sort', state.sort);
    if (state.page > 1) p.set('page', state.page);
    if (state.perPage !== 12) p.set('perPage', state.perPage);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p.toString() : ''));
  }

  function optionRow(name, value, label, count, checked, cls) {
    return '<label class="check-row ' + (cls || '') + '"><input type="radio" name="' + name + '" value="' + App.esc(value) + '" ' + (checked ? 'checked' : '') + '><span class="check-box">' + App.icon('check') + '</span><span>' + App.esc(label) + '</span>' + (count != null ? '<span class="cnt">' + count + '</span>' : '') + '</label>';
  }

  function facetOptions(key) {
    var base = {
      q: state.q, category: state.category, sub: state.sub, material: state.material,
      color: state.color, min: state.min, max: state.max, availability: state.availability,
      perPage: 1
    };
    base[key] = 'all';
    var items = (Store.searchProducts(base).allItems || []);
    var map = {};
    items.forEach(function (p) {
      var v = String((p && p[key]) || '').trim();
      if (v) map[v] = (map[v] || 0) + 1;
    });
    return Object.keys(map).sort(function (a, b) { return a.localeCompare(b, 'ru'); }).map(function (name) {
      return { name: name, count: map[name] };
    });
  }

  function renderFilters() {
    var totalAll = Store.searchProducts({ perPage: 1 }).total;
    var countsByCat = {};
    var countsBySub = {};
    DATA.CATEGORIES.forEach(function (c) {
      countsByCat[c.id] = Store.searchProducts({ category: c.id, perPage: 1 }).total;
      if (state.category === c.id) {
        (c.subs || []).forEach(function (s) {
          countsBySub[s.id] = Store.searchProducts({ category: c.id, subcategory: s.id, perPage: 1 }).total;
        });
      }
    });

    var categoryEl = document.getElementById('categoryFilters');
    if (categoryEl) {
      categoryEl.innerHTML = optionRow('category', 'all', 'Все категории', totalAll, state.category === 'all') +
        DATA.CATEGORIES.map(function (c) {
          return optionRow('category', c.id, c.name, countsByCat[c.id] || 0, state.category === c.id, 'parent');
        }).join('');
    }

    var subGroup = document.getElementById('subcatGroup');
    if (subGroup) {
      if (state.category !== 'all') {
        var cat = Store.categoryById(state.category);
        subGroup.hidden = !(cat && cat.subs && cat.subs.length);
        var subEl = document.getElementById('subcategoryFilters');
        if (subEl && cat && cat.subs && cat.subs.length) {
          subEl.innerHTML = optionRow('sub', 'all', 'Все подкатегории', countsByCat[state.category] || 0, state.sub === 'all', 'sub') +
            (cat.subs || []).map(function (s) {
              return optionRow('sub', s.id, s.name, countsBySub[s.id] || 0, state.sub === s.id, 'sub');
            }).join('');
        } else if (subEl) {
          subEl.innerHTML = '';
        }
      } else {
        subGroup.hidden = true;
      }
    }

    var materials = facetOptions('material');
    var matEl = document.getElementById('materialFilters');
    if (matEl) {
      if (state.material !== 'all' && !materials.some(function (m) { return m.name === state.material; })) {
        materials.unshift({ name: state.material, count: 0 });
      }
      matEl.innerHTML = optionRow('material', 'all', 'Любой материал', null, state.material === 'all') +
        materials.map(function (m) {
          return optionRow('material', m.name, m.name, m.count, state.material === m.name);
        }).join('');
    }

    var colors = facetOptions('color');
    var colorMeta = {};
    (DATA.COLORS || []).forEach(function (c) { colorMeta[c.name] = c.hex; });
    var colorEl = document.getElementById('colorFilters');
    if (colorEl) {
      if (state.color !== 'all' && !colors.some(function (c) { return c.name === state.color; })) {
        colors.unshift({ name: state.color, count: 0 });
      }
      colorEl.innerHTML = '<button class="color-swatch' + (state.color === 'all' ? ' is-active' : '') + '" type="button" data-color="all" title="Любой цвет" aria-label="Любой цвет" style="background:linear-gradient(135deg,#f8f2e4 48%,#d9c7a3 52%)"><span class="swatch-check">' + App.icon('check') + '</span></button>' +
        colors.map(function (c) {
          var hex = colorMeta[c.name] || '#d8ccb2';
          return '<button class="color-swatch' + (state.color === c.name ? ' is-active' : '') + '" type="button" data-color="' + App.esc(c.name) + '" title="' + App.esc(c.name) + ' (' + c.count + ')" aria-label="' + App.esc(c.name) + '" style="background:' + hex + '"><span class="swatch-check">' + App.icon('check') + '</span></button>';
        }).join('');
      var colorLabel = document.getElementById('colorValue');
      if (colorLabel) colorLabel.value = state.color === 'all' ? '' : state.color;
    }

    var avEl = document.getElementById('availabilityFilters');
    if (avEl) {
      avEl.innerHTML = optionRow('availability', 'all', 'Любая доступность', null, state.availability === 'all') +
        optionRow('availability', 'in-stock', 'В наличии', null, state.availability === 'in-stock') +
        optionRow('availability', 'under-order', 'Под заказ', null, state.availability === 'under-order');
    }

    var pmin = document.getElementById('priceMin'), pmax = document.getElementById('priceMax');
    if (pmin) pmin.value = state.min;
    if (pmax) pmax.value = state.max;
    var sort = document.getElementById('sortSelect'), per = document.getElementById('perPageSelect');
    if (sort) sort.value = state.sort;
    if (per) per.value = String(state.perPage);
  }

  function chip(label, key) {
    return '<span class="chip">' + label + '<button type="button" data-remove="' + key + '" aria-label="Удалить">' + App.icon('close') + '</button></span>';
  }

  function renderChips() {
    var box = document.getElementById('activeChips');
    if (!box) return;
    var items = [];
    if (state.q) items.push(chip('Поиск: ' + App.esc(state.q), 'q'));
    if (state.category !== 'all') {
      var c = Store.categoryById(state.category);
      if (c) items.push(chip(App.esc(c.name), 'category'));
    }
    if (state.sub !== 'all' && state.category !== 'all') {
      var s = Store.subcategoryName(state.category, state.sub);
      if (s) items.push(chip(App.esc(s), 'sub'));
    }
    if (state.material !== 'all') items.push(chip(App.esc(state.material), 'material'));
    if (state.color !== 'all') items.push(chip(App.esc(state.color), 'color'));
    if (state.min !== '' || state.max !== '') items.push(chip('Цена: ' + (state.min !== '' ? state.min : '0') + '-' + (state.max !== '' ? state.max : '…') + ' BYN', 'price'));
    if (state.availability !== 'all') items.push(chip(state.availability === 'in-stock' ? 'В наличии' : 'Под заказ', 'availability'));
    if (items.length) items.push('<button class="chip chip-clear" type="button" data-remove="all">Сбросить все</button>');
    box.innerHTML = items.join('');
  }

  function paginationHTML(page, pages) {
    if (pages <= 1) return '';
    var h = '<button class="page-btn" type="button" data-page="' + (page - 1) + '" ' + (page <= 1 ? 'disabled' : '') + ' aria-label="Предыдущая страница">' + App.icon('chevron-left') + '</button>';
    var lastWasDots = false;
    for (var i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - page) <= 1) {
        h += '<button class="page-btn ' + (i === page ? 'is-active' : '') + '" type="button" data-page="' + i + '">' + i + '</button>';
        lastWasDots = false;
      } else if (!lastWasDots) {
        h += '<span class="page-dots">…</span>';
        lastWasDots = true;
      }
    }
    h += '<button class="page-btn" type="button" data-page="' + (page + 1) + '" ' + (page >= pages ? 'disabled' : '') + ' aria-label="Следующая страница">' + App.icon('chevron-right') + '</button>';
    return h;
  }

  function render() {
    var res = Store.searchProducts(state);
    var grid = document.getElementById('catalogGrid');
    var countEl = document.getElementById('catalogCount');
    var pag = document.getElementById('catalogPagination');
    if (countEl) countEl.innerHTML = '<strong>' + res.total + '</strong> ' + plural(res.total, 'товар', 'товара', 'товаров');

    if (!res.total && grid) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">' + App.icon('search') + '</div><h3>Ничего не найдено</h3><p>Попробуйте изменить фильтры или поисковый запрос.</p><div class="empty-actions"><button class="btn btn-primary" type="button" id="emptyReset">Сбросить фильтры</button></div></div>';
      var er = document.getElementById('emptyReset');
      if (er) er.addEventListener('click', resetAll);
    } else if (grid) {
      grid.innerHTML = res.items.map(function (p) { return App.productCard(p); }).join('');
    }
    if (pag) pag.innerHTML = paginationHTML(res.page, res.pages);

    var cat = state.category !== 'all' ? Store.categoryById(state.category) : null;
    var title = document.getElementById('catalogTitle');
    var sub = document.getElementById('catalogSubtitle');
    var crumb = document.getElementById('crumbCurrent');
    if (state.q) {
      if (title) title.textContent = 'Поиск: «' + state.q + '»';
      if (sub) sub.textContent = res.total ? 'Найдено ' + res.total + ' ' + plural(res.total, 'товар', 'товара', 'товаров') : 'По вашему запросу ничего не найдено.';
      if (crumb) crumb.textContent = 'Поиск';
      document.title = 'Поиск: ' + state.q + ' - Каталог - Крыніца Палесся';
    } else if (cat) {
      if (title) title.textContent = cat.name;
      if (sub) sub.textContent = cat.desc || '';
      if (crumb) crumb.textContent = cat.name;
      document.title = cat.name + ' - Каталог - Крыніца Палесся';
    } else {
      if (title) title.textContent = 'Каталог продукции';
      if (sub) sub.textContent = 'Картины, тканые и строчевышитые изделия, сувенирные куклы, одежда, постельное бельё и изделия по специальным заказам.';
      if (crumb) crumb.textContent = 'Каталог';
      document.title = 'Каталог продукции - Крыніца Палесся';
    }

    syncURL();
    renderChips();
  }

  function apply(resetPage) {
    if (resetPage !== false) state.page = 1;
    renderFilters();
    render();
    closeFilter();
  }

  function resetAll() {
    state = Object.assign({}, DEFAULTS);
    apply();
  }

  function openFilter() {
    var p = document.getElementById('filterPanel'), b = document.getElementById('filterBackdrop');
    if (p) p.classList.add('is-open');
    if (b) b.classList.add('is-open');
    document.body.classList.add('no-scroll');
  }

  function closeFilter() {
    var p = document.getElementById('filterPanel'), b = document.getElementById('filterBackdrop');
    if (p) p.classList.remove('is-open');
    if (b) b.classList.remove('is-open');
    if (!document.querySelector('.modal.is-open') && !document.querySelector('.mobile-drawer.is-open')) document.body.classList.remove('no-scroll');
  }

  function init() {
    parseURL();
    document.querySelectorAll('[data-icon]').forEach(function (el) { el.innerHTML = App.icon(el.dataset.icon); });
    renderFilters();
    render();

    var form = document.getElementById('filterForm');
    if (form) {
      form.addEventListener('change', function (e) {
        var input = e.target;
        if (input.type !== 'radio') return;
        if (input.name === 'category') { state.category = input.value; state.sub = 'all'; }
        else if (input.name === 'sub') state.sub = input.value;
        else if (input.name === 'material') state.material = input.value;
        else if (input.name === 'availability') state.availability = input.value;
        apply();
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var min = document.getElementById('priceMin').value.trim();
        var max = document.getElementById('priceMax').value.trim();
        var pe = document.getElementById('priceError');
        if (min !== '' && max !== '' && Number(min) > Number(max)) { if (pe) pe.classList.add('is-visible'); return; }
        if (pe) pe.classList.remove('is-visible');
        state.min = min === '' ? '' : String(Math.max(0, Number(min)));
        state.max = max === '' ? '' : String(Math.max(0, Number(max)));
        apply();
      });
    }

    var colorF = document.getElementById('colorFilters');
    if (colorF) colorF.addEventListener('click', function (e) {
      var sw = e.target.closest('[data-color]');
      if (!sw) return;
      state.color = sw.dataset.color;
      apply();
    });

    var sort = document.getElementById('sortSelect');
    if (sort) sort.addEventListener('change', function (e) { state.sort = e.target.value; apply(); });
    var per = document.getElementById('perPageSelect');
    if (per) per.addEventListener('change', function (e) { state.perPage = Number(e.target.value); apply(); });
    var reset = document.getElementById('filterReset');
    if (reset) reset.addEventListener('click', resetAll);
    var tog = document.getElementById('filterToggle');
    if (tog) tog.addEventListener('click', openFilter);
    var cls = document.getElementById('filterClose');
    if (cls) cls.addEventListener('click', closeFilter);
    var bd = document.getElementById('filterBackdrop');
    if (bd) bd.addEventListener('click', closeFilter);

    var chips = document.getElementById('activeChips');
    if (chips) chips.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-remove]');
      if (!btn) return;
      var key = btn.dataset.remove;
      if (key === 'all') { resetAll(); return; }
      if (key === 'price') { state.min = ''; state.max = ''; }
      else if (key === 'category') { state.category = 'all'; state.sub = 'all'; }
      else if (key === 'sub') { state.sub = 'all'; }
      else if (key === 'q') { state.q = ''; }
      else { state[key] = 'all'; }
      apply();
    });

    var pagEl = document.getElementById('catalogPagination');
    if (pagEl) pagEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-page]');
      if (!btn || btn.disabled) return;
      state.page = Number(btn.dataset.page);
      render();
      window.scrollTo({ top: 200, behavior: 'smooth' });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
