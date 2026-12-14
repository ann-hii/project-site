(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  }

  function isImagePath(v) {
    return typeof v === 'string' && /\.(jpe?g|png|webp|gif|svg)(\?.*)?$/i.test(v);
  }

  function pick() {
    for (var i = 0; i < arguments.length; i++) {
      var v = arguments[i];
      if (Array.isArray(v)) {
        for (var j = 0; j < v.length; j++) if (isImagePath(v[j])) return v[j];
      } else if (isImagePath(v)) {
        return v;
      }
    }
    return '';
  }

  function placeholder(label, w, h, a, b) {
    w = w || 800; h = h || 600; a = a || '#e7dcc5'; b = b || '#d5c7ac';
    var text = esc(label || 'Изделие');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>' +
      '<rect width="100%" height="100%" fill="url(#g)"/>' +
      '<g fill="#2f5c42" opacity="0.12"><circle cx="' + (w*0.82) + '" cy="' + (h*0.18) + '" r="' + Math.min(w,h)*0.22 + '"/><circle cx="' + (w*0.18) + '" cy="' + (h*0.84) + '" r="' + Math.min(w,h)*0.18 + '"/></g>' +
      '<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Georgia, serif" font-size="' + Math.max(20, Math.round(w/18)) + '" fill="#234532">' + text + '</text>' +
    '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function get(item, index) {
    index = index || 0;
    if (!item) return placeholder('');
    var img = pick(item.image, item.photo, item.img, item.src, item.cover, item.images && item.images[index], item.images && item.images[0], item.gallery && item.gallery[index], item.gallery && item.gallery[0]);
    if (img) return img;
    if (window.DATA && DATA.CATEGORIES && item.category) {
      var cat = DATA.CATEGORIES.find(function (c) { return c.id === item.category; });
      if (cat) return pick(cat.image) || placeholder(item.name || cat.name);
    }
    return placeholder(item.name || item.title || 'Изделие');
  }

  function gallery(item) {
    if (!item) return [placeholder('')];
    var imgs = [];
    function add(v) {
      if (Array.isArray(v)) v.forEach(add);
      else if (isImagePath(v) && imgs.indexOf(v) === -1) imgs.push(v);
    }
    add(item.images); add(item.gallery); add(item.photos);
    add(item.image); add(item.photo); add(item.img); add(item.src); add(item.cover);
    if (imgs.length) return imgs;
    return [get(item, 0)];
  }

  function forCategory(cat) {
    if (!cat) return placeholder('Категория');
    return pick(cat.image, cat.photo, cat.img, cat.cover) || placeholder(cat.name || 'Категория');
  }

  function forNews(item) {
    if (!item) return placeholder('Новость', 800, 450, '#e2ece3', '#d5c7ac');
    return pick(item.image, item.photo, item.img, item.cover) || placeholder(item.title || 'Новость', 800, 450, '#e2ece3', '#d5c7ac');
  }

  window.Art = { get: get, gallery: gallery, forCategory: forCategory, forNews: forNews, placeholder: placeholder };
})();
