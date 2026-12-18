(function () {
  'use strict';

  var WA_NUMBER = '201284553537';
  var SUPABASE_URL = 'https://tmedkagiismralxuxfvt.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_tWDf8hJdy72Q1XmlJkTheg_5efqmk4p';
  var CART_KEY = 'zaman-cart.v1';

  var mainEl = document.getElementById('zm-main');
  if (!mainEl) { return; }

  var shopHtml = mainEl.innerHTML;
  var products = [];
  var nodes = mainEl.getElementsByTagName('article');
  for (var i = 0; i < nodes.length; i++) {
    var id = nodes[i].getAttribute('data-id');
    if (!id) { continue; }
    products.push({
      id: id,
      name: nodes[i].getAttribute('data-name') || '',
      price: parseInt(nodes[i].getAttribute('data-price'), 10) || 0
    });
  }

  var cart = {};
  try {
    cart = JSON.parse(window.localStorage.getItem(CART_KEY) || '{}') || {};
  } catch (e) { cart = {}; }

  var form = { name: '', phone: '', address: '', notes: '' };
  var errors = {};

  function saveCart() {
    try { window.localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function money(v) { return v + ' جنيه'; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function productById(id) {
    for (var k = 0; k < products.length; k++) {
      if (products[k].id === id) { return products[k]; }
    }
    return null;
  }
  function lines() {
    var out = [];
    for (var k = 0; k < products.length; k++) {
      var q = cart[products[k].id] || 0;
      if (q > 0) { out.push({ item: products[k], qty: q }); }
    }
    return out;
  }
  function total() {
    var l = lines(), s = 0;
    for (var k = 0; k < l.length; k++) { s += l[k].qty * l[k].item.price; }
    return s;
  }
  function count() {
    var l = lines(), s = 0;
    for (var k = 0; k < l.length; k++) { s += l[k].qty; }
    return s;
  }
  function waUrl(text) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
  }
  function attrUp(el, name, stop) {
    while (el && el !== stop) {
      if (el.getAttribute && el.getAttribute(name) !== null) { return el; }
      el = el.parentNode;
    }
    return null;
  }
  function setText(el, txt) {
    if (!el) { return; }
    if (typeof el.textContent === 'string') { el.textContent = txt; } else { el.innerText = txt; }
  }

  function updateChrome() {
    var badge = document.getElementById('zm-badge');
    setText(badge, String(count()));

    var bar = document.getElementById('zm-cartbar');
    var barText = document.getElementById('zm-cartbar-text');
    if (bar) {
      if (count() > 0) {
        bar.removeAttribute('hidden');
        setText(barText, 'في السلة ' + count() + ' صنف — الإجمالي ' + money(total()));
      } else {
        bar.setAttribute('hidden', 'hidden');
      }
    }

    var buttons = mainEl.getElementsByTagName('button');
    for (var k = 0; k < buttons.length; k++) {
      var pid = buttons[k].getAttribute('data-add');
      if (!pid) { continue; }
      var q = cart[pid] || 0;
      setText(buttons[k], q > 0 ? 'في السلة (' + q + ')' : 'أضف للسلة');
      buttons[k].className = q > 0 ? 'zm-btn zm-btn--on' : 'zm-btn zm-btn--primary';
    }
  }

  function linesHtml() {
    var l = lines(), out = [];
    out.push('<div class="zm-lines">');
    for (var k = 0; k < l.length; k++) {
      var it = l[k].item, q = l[k].qty;
      out.push('<div class="zm-line-item">');
      out.push('<div class="zm-line-main"><span class="zm-name">' + esc(it.name) + '</span><span class="zm-line">' + money(it.price) + ' للواحد</span></div>');
      out.push('<div class="zm-qty">');
      out.push('<button type="button" class="zm-step" aria-label="قلل ' + esc(it.name) + '" data-step="' + it.id + '" data-delta="-1">−</button>');
      out.push('<span class="zm-qtyval">' + q + '</span>');
      out.push('<button type="button" class="zm-step" aria-label="زود ' + esc(it.name) + '" data-step="' + it.id + '" data-delta="1">+</button>');
      out.push('</div>');
      out.push('<span class="zm-linetotal">' + money(q * it.price) + '</span>');
      out.push('</div>');
    }
    out.push('</div>');
    out.push('<div class="zm-total"><span>الإجمالي</span><b>' + money(total()) + '</b></div>');
    return out.join('');
  }

  function fieldHtml(id, label, key, value, area, tel) {
    var cls = 'zm-input' + (area ? ' zm-input--area' : '') + (errors[key] ? ' zm-input--bad' : '');
    var control;
    if (area) {
      control = '<textarea id="' + id + '" class="' + cls + '" data-field="' + key + '">' + esc(value) + '</textarea>';
    } else {
      control = '<input id="' + id + '" class="' + cls + '" data-field="' + key + '" value="' + esc(value) + '"' +
        (tel ? ' type="tel" inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx" autocomplete="tel"' : '') +
        (key === 'name' ? ' autocomplete="name"' : '') +
        (key === 'address' ? ' autocomplete="street-address"' : '') + '>';
    }
    return '<div class="zm-field"><label class="zm-label" for="' + id + '">' + label + '</label>' + control +
      '<span class="zm-err" data-err="' + key + '">' + (errors[key] || '') + '</span></div>';
  }

  function cartHtml() {
    if (lines().length === 0) {
      return '<section class="zm-section"><h2 class="zm-h2">السلة</h2>' +
        '<p class="zm-line">السلة فاضية. اختار من المنتجات وارجع هنا تكمل الطلب.</p>' +
        '<div class="zm-row"><a class="zm-btn zm-btn--primary" href="#">شوف المنتجات</a></div></section>';
    }
    var out = [];
    out.push('<section class="zm-section"><h2 class="zm-h2">السلة</h2>');
    out.push('<div id="zm-lines">' + linesHtml() + '</div>');
    out.push('<div class="zm-row zm-row--end">');
    out.push('<button type="button" class="zm-btn zm-btn--ghost" data-clear="1">امسح السلة</button>');
    out.push('<a class="zm-btn" href="#">ضيف حاجة كمان</a>');
    out.push('</div></section>');
    out.push('<section class="zm-section"><h2 class="zm-h2">بيانات الطلب</h2><div class="zm-form">');
    out.push(fieldHtml('zm-name', 'الاسم', 'name', form.name, false, false));
    out.push(fieldHtml('zm-phone', 'الموبايل', 'phone', form.phone, false, true));
    out.push(fieldHtml('zm-address', 'العنوان', 'address', form.address, false, false));
    out.push(fieldHtml('zm-notes', 'ملاحظات (اختياري)', 'notes', form.notes, true, false));
    out.push('<button type="button" class="zm-btn zm-btn--primary zm-btn--wide" data-send="1">ابعت الطلب على واتساب</button>');
    out.push('<p class="zm-hint">هنفتح واتساب على <bdi>01284553537</bdi> بالطلب كامل. ابعت الرسالة هناك وطلبك يوصلنا.</p>');
    out.push('<div class="zm-sent" id="zm-sent" hidden><p class="zm-line">لو واتساب مفتحش، اضغط على الرابط ده:</p><a class="zm-btn" id="zm-sentlink" href="#" target="_blank" rel="noopener">افتح واتساب بالطلب</a></div>');
    out.push('</div></section>');
    return out.join('');
  }

  function isCartRoute() {
    return window.location.hash.replace(/^#/, '') === 'cart';
  }

  function render() {
    if (isCartRoute()) {
      mainEl.innerHTML = cartHtml();
    } else {
      mainEl.innerHTML = shopHtml;
    }
    updateChrome();
  }

  function validate() {
    var next = {};
    if (form.name.replace(/\s/g, '').length < 2) { next.name = 'اكتب اسمك.'; }
    var digits = form.phone.replace(/[^0-9]/g, '');
    if (!/^01[0-9]{9}$/.test(digits)) { next.phone = 'رقم الموبايل لازم 11 رقم ويبدأ بـ 01.'; }
    if (form.address.replace(/\s/g, '').length < 5) { next.address = 'اكتب العنوان بالتفصيل (الشارع والمنطقة).'; }
    return next;
  }

  function postOrder(payload) {
    try {
      var xhr = new XMLHttpRequest();
      xhr.open('POST', SUPABASE_URL + '/rest/v1/orders', true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('apikey', SUPABASE_KEY);
      xhr.setRequestHeader('Authorization', 'Bearer ' + SUPABASE_KEY);
      xhr.setRequestHeader('Prefer', 'return=minimal');
      xhr.send(JSON.stringify(payload));
    } catch (e) {}
  }

  function send() {
    errors = validate();
    var keys = ['name', 'phone', 'address'];
    for (var k = 0; k < keys.length; k++) {
      var input = document.querySelector('[data-field="' + keys[k] + '"]');
      var err = document.querySelector('[data-err="' + keys[k] + '"]');
      if (input) {
        if (errors[keys[k]]) {
          if (input.className.indexOf('zm-input--bad') < 0) { input.className += ' zm-input--bad'; }
        } else {
          input.className = input.className.replace(' zm-input--bad', '');
        }
      }
      setText(err, errors[keys[k]] || '');
    }
    var sent = document.getElementById('zm-sent');
    if (Object.keys(errors).length > 0) {
      if (sent) { sent.setAttribute('hidden', 'hidden'); }
      return;
    }

    var parts = [];
    parts.push('طلب جديد من موقع ضمان');
    parts.push('');
    parts.push('الاسم: ' + form.name);
    parts.push('الموبايل: ' + form.phone);
    parts.push('العنوان: ' + form.address);
    if (form.notes) { parts.push('ملاحظات: ' + form.notes); }
    parts.push('');
    parts.push('الطلب:');
    var l = lines();
    for (var j = 0; j < l.length; j++) {
      parts.push('• ' + l[j].qty + ' × ' + l[j].item.name + ' — ' + money(l[j].qty * l[j].item.price));
    }
    parts.push('');
    parts.push('الإجمالي: ' + money(total()));
    parts.push('الدفع: كاش عند الاستلام');

    var items = [];
    for (var m = 0; m < l.length; m++) {
      items.push({ id: l[m].item.id, name: l[m].item.name, qty: l[m].qty, price: l[m].item.price });
    }
    postOrder({
      customer_name: form.name,
      phone: form.phone,
      address: form.address,
      notes: form.notes || null,
      items: items,
      total: total(),
      status: 'new'
    });

    var url = waUrl(parts.join('\n'));
    var link = document.getElementById('zm-sentlink');
    if (link) { link.setAttribute('href', url); }
    if (sent) { sent.removeAttribute('hidden'); }
    window.open(url, '_blank');
  }

  document.onclick = function (ev) {
    var target = ev.target || ev.srcElement;

    var addBtn = attrUp(target, 'data-add', null);
    if (addBtn) {
      var id = addBtn.getAttribute('data-add');
      cart[id] = (cart[id] || 0) + 1;
      saveCart();
      updateChrome();
      return;
    }

    var stepBtn = attrUp(target, 'data-step', null);
    if (stepBtn) {
      var sid = stepBtn.getAttribute('data-step');
      var delta = parseInt(stepBtn.getAttribute('data-delta'), 10);
      var q = (cart[sid] || 0) + delta;
      if (q <= 0) { delete cart[sid]; } else { cart[sid] = q; }
      saveCart();
      var holder = document.getElementById('zm-lines');
      if (holder && lines().length > 0) {
        holder.innerHTML = linesHtml();
        updateChrome();
      } else {
        render();
      }
      return;
    }

    if (attrUp(target, 'data-clear', null)) {
      cart = {};
      saveCart();
      render();
      return;
    }

    if (attrUp(target, 'data-send', null)) {
      send();
    }
  };

  document.oninput = function (ev) {
    var el = ev.target || ev.srcElement;
    if (!el || !el.getAttribute) { return; }
    var key = el.getAttribute('data-field');
    if (key) { form[key] = el.value; }
  };

  document.onkeydown = function (ev) {
    if (!ev || ev.key !== 'Enter') { return; }
    var el = ev.target || ev.srcElement;
    if (!el || !el.getAttribute || !el.getAttribute('data-field')) { return; }
    if (el.tagName === 'TEXTAREA') { return; }
    ev.preventDefault();
    send();
  };

  window.onhashchange = function () {
    render();
    window.scrollTo(0, 0);
  };

  render();
})();
