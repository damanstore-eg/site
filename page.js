/* Sub-page script: product page, category page, cart badge. ES5 only. */
(function () {
  'use strict';

  var WA = '201284553537';
  var SUPABASE_URL = 'https://tmedkagiismralxuxfvt.supabase.co';
  var SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRtZWRrYWdpaXNtcmFseHV4ZnZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MjI3MzksImV4cCI6MjExMzE5ODczOX0.G4MZWi0ntEgiHBYo4i43pasRYVex3tSqKvkPp8xrV4U';
  var CART_KEY = 'zaman-cart.v1';
  var CAT_LABEL = { mobiles: 'موبايلات', devices: 'أجهزة', accessories: 'إكسسوارات', property: 'عقارات للإيجار' };
  var SUBS = { mobiles: ['جديد', 'مستعمل'], accessories: ['كابلات', 'سماعات', 'ساعات', 'جرابات'], devices: [], property: [] };
  var SUB_SLUG = { 'جديد': 'jadid', 'مستعمل': 'mosta3mal', 'كابلات': 'kablat', 'سماعات': 'sama3at', 'ساعات': 'sa3at', 'جرابات': 'garabat' };
  var SLUG_SUB = {};
  for (var sk in SUB_SLUG) { if (Object.prototype.hasOwnProperty.call(SUB_SLUG, sk)) { SLUG_SUB[SUB_SLUG[sk]] = sk; } }

  var cart = {};
  try { cart = JSON.parse(window.localStorage.getItem(CART_KEY) || '{}') || {}; } catch (e) { cart = {}; }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function money(v) { return String(v) + ' جنيه'; }
  function waUrl(t) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t); }
  function $(id) { return document.getElementById(id); }

  function count() {
    var n = 0;
    for (var k in cart) { if (Object.prototype.hasOwnProperty.call(cart, k)) { n += cart[k]; } }
    return n;
  }
  function paintBadge() { var b = $('zm-badge'); if (b) { b.innerHTML = String(count()); } }
  function save() {
    try { window.localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
    paintBadge();
  }

  function param(name) {
    var qs = (window.location.search || '').replace(/^\?/, '').split('&');
    for (var i = 0; i < qs.length; i++) {
      var kv = qs[i].split('=');
      if (kv[0] === name) { return decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); }
    }
    return '';
  }

  function get(path, cb) {
    var xhr = new XMLHttpRequest();
    try { xhr.timeout = 4000; } catch (e) {}
    xhr.ontimeout = function () { cb(null); };
    xhr.onerror = function () { cb(null); };
    xhr.open('GET', SUPABASE_URL + '/rest/v1/' + path, true);
    xhr.setRequestHeader('apikey', SUPABASE_KEY);
    xhr.setRequestHeader('Authorization', 'Bearer ' + SUPABASE_KEY);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) { return; }
      if (xhr.status !== 200) { cb(null); return; }
      var rows = null;
      try { rows = JSON.parse(xhr.responseText); } catch (e) { rows = null; }
      cb(rows);
    };
    try { xhr.send(null); } catch (e) { cb(null); }
  }

  /* ---------------- product page ---------------- */
  var pdCard = $('pd-card');
  if (pdCard) {
    var pid = param('id');
    var loading = $('pd-loading');
    var missing = $('pd-missing');

    if (!pid) {
      if (loading) { loading.hidden = true; }
      if (missing) { missing.hidden = false; }
    } else {
      get('products?select=*&id=eq.' + encodeURIComponent(pid), function (rows) {
        if (loading) { loading.hidden = true; }
        if (!rows || !rows.length) {
          if (missing) { missing.hidden = false; }
          return;
        }
        var p = rows[0];
        var price = parseInt(p.price, 10) || 0;
        var label = CAT_LABEL[p.category] || p.category || 'المنتجات';

        if ($('pd-name')) { $('pd-name').innerHTML = esc(p.name); }
        if ($('pd-price')) { $('pd-price').innerHTML = money(price); }
        if ($('pd-desc')) { $('pd-desc').innerHTML = esc(p.description || ''); }
        if ($('pd-title')) { $('pd-title').innerHTML = esc(p.name); }
        if ($('pd-crumb-name')) { $('pd-crumb-name').innerHTML = esc(p.name); }
        if ($('pd-crumb-cat')) {
          $('pd-crumb-cat').innerHTML = esc(label);
          $('pd-crumb-cat').href = '/category/?cat=' + encodeURIComponent(p.category || '');
        }
        if ($('pd-ask')) { $('pd-ask').href = waUrl('أنا عايز أسأل عن ' + p.name); }
        if ($('pd-img')) {
          $('pd-img').alt = p.name;
          if (p.image_url) { $('pd-img').src = imgSrc(p.image_url); }
        }
        var add = $('pd-add');
        if (add) {
          add.setAttribute('data-id', String(p.id));
          add.setAttribute('data-name', p.name);
          add.setAttribute('data-price', String(price));
        }
        pdCard.setAttribute('data-pid', String(p.id));
        pdCard.hidden = false;
        document.title = p.name + ' — ضمان';
      });
    }

    var qty = 1;
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== document && !(t.getAttribute && (t.getAttribute('data-q') || t.id === 'pd-add'))) {
        t = t.parentNode;
      }
      if (!t || !t.getAttribute) { return; }
      var step = t.getAttribute('data-q');
      if (step) {
        qty = qty + parseInt(step, 10);
        if (qty < 1) { qty = 1; }
        if ($('pd-qty')) { $('pd-qty').innerHTML = String(qty); }
        return;
      }
      var id = t.getAttribute('data-id');
      if (!id) { return; }
      cart[id] = (cart[id] || 0) + qty;
      save();
      var done = $('pd-done');
      if (done) {
        done.hidden = false;
        done.innerHTML = 'اتضاف للسلة (' + qty + '). <a href="/#cart">كمل الطلب</a>';
      }
    }, false);
  }

  /* ---------------- category page ---------------- */
  var ctGrid = $('ct-grid');
  if (ctGrid) {
    var cat = param('cat');
    var subSlug = param('sub');
    var sub = subSlug ? (SLUG_SUB[subSlug] || subSlug) : '';

    if (!cat) {
      if ($('ct-title')) { $('ct-title').innerHTML = 'الأقسام'; }
      if ($('ct-empty')) { $('ct-empty').hidden = false; $('ct-empty').innerHTML = 'اختار قسم من فوق.'; }
    } else {
      var label2 = CAT_LABEL[cat] || cat;
      if ($('ct-title')) { $('ct-title').innerHTML = esc(label2) + (sub ? ' · ' + esc(sub) : ''); }
      if ($('ct-crumb')) { $('ct-crumb').innerHTML = esc(label2) + (sub ? ' › ' + esc(sub) : ''); }
      if ($('ct-sub')) { $('ct-sub').innerHTML = 'اختار اللي يناسبك وابعت الطلب على واتساب.'; }
      document.title = label2 + (sub ? ' · ' + sub : '') + ' — ضمان';

      var chips = document.querySelectorAll('[data-cat-chip]');
      for (var c = 0; c < chips.length; c++) {
        if (chips[c].getAttribute('data-cat-chip') === cat) {
          chips[c].className = 'zm-fbtn zm-fbtn--on';
        }
      }

      get('products?select=*&active=eq.true&category=eq.' + encodeURIComponent(cat) + '&order=sort_order.asc,id.asc', function (rows) {
        rows = rows || [];

        /* subcategory chips: known defaults plus whatever the database holds */
        var subs = [];
        var base = SUBS[cat] || [];
        for (var i = 0; i < base.length; i++) { subs.push(base[i]); }
        for (var j = 0; j < rows.length; j++) {
          var s = rows[j].subcategory;
          if (s && subs.indexOf(s) < 0) { subs.push(s); }
        }
        var box = $('ct-subs');
        if (box && subs.length) {
          var out = ['<a class="zm-fbtn' + (sub ? '' : ' zm-fbtn--on') + '" href="/category/?cat=' + encodeURIComponent(cat) + '">الكل</a>'];
          for (var k = 0; k < subs.length; k++) {
            var slug = SUB_SLUG[subs[k]] || encodeURIComponent(subs[k]);
            var on = (subs[k] === sub) ? ' zm-fbtn--on' : '';
            out.push('<a class="zm-fbtn' + on + '" href="/category/?cat=' + encodeURIComponent(cat) + '&sub=' + slug + '">' + esc(subs[k]) + '</a>');
          }
          box.innerHTML = out.join('');
          box.hidden = false;
        }

        /* grid */
        var html = [];
        var seen = {};
        var shown = 0;
        for (var m = 0; m < rows.length; m++) {
          var p = rows[m];
          var ps = p.subcategory || '';
          if (sub && ps !== sub) { continue; }
          html.push(cardHtml(p));
          shown++;
        }
        if (shown) {
          ctGrid.innerHTML = html.join('');
        } else if ($('ct-empty')) {
          $('ct-empty').hidden = false;
        }
      });
    }
  }

  function imgSrc(u) {
    if (!u) { return ''; }
    if (u.indexOf('http') === 0 || u.indexOf('/') === 0) { return u; }
    return '/' + u;
  }

  function cardHtml(p) {
    var price = parseInt(p.price, 10) || 0;
    var url = '/product/?id=' + encodeURIComponent(String(p.id));
    var out = [];
    out.push('<article class="zm-card" data-product data-id="' + esc(String(p.id)) + '" data-name="' + esc(p.name) + '" data-price="' + price + '">');
    out.push('<a class="zm-tile-link" href="' + url + '"><div class="zm-tile zm-tile--photo">');
    if (p.image_url) {
      out.push('<img class="zm-photo" src="' + esc(imgSrc(p.image_url)) + '" alt="' + esc(p.name) + '" width="600" height="600" loading="lazy" decoding="async">');
    }
    out.push('</div></a>');
    out.push('<div class="zm-body">');
    out.push('<h3 class="zm-name"><a href="' + url + '">' + esc(p.name) + '</a></h3>');
    if (p.description) { out.push('<p class="zm-line">' + esc(p.description) + '</p>'); }
    out.push('<div class="zm-row"><span class="zm-price">' + money(price) + '</span>');
    out.push('<a class="zm-btn zm-btn--primary" href="' + url + '">شوف المنتج</a></div>');
    out.push('</div></article>');
    return out.join('');
  }

  paintBadge();
})();
