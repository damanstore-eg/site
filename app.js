(function () {
  'use strict';

  /* ============================================================
     أسعار الشحن — قيم مؤقتة (PLACEHOLDER)
     دي أرقام مبدئية بس، لازم تتبدل بأسعار شركة الشحن الحقيقية.
     كل محافظة ليها رقم واحد بالجنيه.
     ============================================================ */
  var SHIPPING = {
    'القاهرة': 50,
    'الجيزة': 50,
    'القليوبية': 50,
    'الإسكندرية': 60,
    'الشرقية': 60,
    'الدقهلية': 60,
    'البحيرة': 60,
    'المنوفية': 60,
    'الغربية': 60,
    'كفر الشيخ': 60,
    'دمياط': 60,
    'بورسعيد': 60,
    'الإسماعيلية': 60,
    'السويس': 60,
    'بني سويف': 70,
    'الفيوم': 70,
    'المنيا': 75,
    'أسيوط': 80,
    'سوهاج': 80,
    'قنا': 85,
    'الأقصر': 85,
    'أسوان': 90,
    'البحر الأحمر': 90,
    'مطروح': 90,
    'شمال سيناء': 95,
    'جنوب سيناء': 95,
    'الوادي الجديد': 95
  };

  var GOVS = ['القاهرة', 'الجيزة', 'القليوبية', 'الإسكندرية', 'الشرقية', 'الدقهلية', 'البحيرة',
    'المنوفية', 'الغربية', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'شمال سيناء',
    'جنوب سيناء', 'بني سويف', 'الفيوم', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان',
    'البحر الأحمر', 'الوادي الجديد', 'مطروح'];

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

  var form = { name: '', phone: '', address: '', governorate: '', notes: '' };
  var errors = {};

  function saveCart() {
    try { window.localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function money(v) { return v + ' جنيه'; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function lines() {
    var out = [];
    for (var k = 0; k < products.length; k++) {
      var q = cart[products[k].id] || 0;
      if (q > 0) { out.push({ item: products[k], qty: q }); }
    }
    return out;
  }
  function subtotal() {
    var l = lines(), s = 0;
    for (var k = 0; k < l.length; k++) { s += l[k].qty * l[k].item.price; }
    return s;
  }
  function shippingCost() {
    if (!form.governorate) { return null; }
    var v = SHIPPING[form.governorate];
    return typeof v === 'number' ? v : null;
  }
  function grandTotal() {
    var sh = shippingCost();
    return subtotal() + (sh === null ? 0 : sh);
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
    setText(document.getElementById('zm-badge'), String(count()));

    var bar = document.getElementById('zm-cartbar');
    var barText = document.getElementById('zm-cartbar-text');
    if (bar) {
      if (count() > 0) {
        bar.removeAttribute('hidden');
        setText(barText, 'في السلة ' + count() + ' صنف — إجمالي المنتجات ' + money(subtotal()));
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

  function summaryHtml() {
    var sh = shippingCost();
    var out = [];
    out.push('<div class="zm-summary" id="zm-summary">');
    out.push('<div><span>إجمالي المنتجات</span><b>' + money(subtotal()) + '</b></div>');
    if (sh === null) {
      out.push('<div><span>الشحن</span><b>اختار المحافظة</b></div>');
    } else {
      out.push('<div><span>الشحن (' + esc(form.governorate) + ')</span><b>' + money(sh) + '</b></div>');
    }
    out.push('<div class="zm-summary-total"><span>الإجمالي الكلي</span><b>' + money(grandTotal()) + '</b></div>');
    out.push('</div>');
    return out.join('');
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
    out.push(summaryHtml());
    return out.join('');
  }

  function govOptions() {
    var out = ['<option value="">اختار المحافظة</option>'];
    for (var k = 0; k < GOVS.length; k++) {
      var g = GOVS[k];
      var sel = form.governorate === g ? ' selected' : '';
      out.push('<option value="' + esc(g) + '"' + sel + '>' + esc(g) + '</option>');
    }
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

  function govFieldHtml() {
    var cls = 'zm-select' + (errors.governorate ? ' zm-select--bad' : '');
    return '<div class="zm-field"><label class="zm-label" for="zm-gov">المحافظة</label>' +
      '<select id="zm-gov" class="' + cls + '" data-field="governorate">' + govOptions() + '</select>' +
      '<span class="zm-err" data-err="governorate">' + (errors.governorate || '') + '</span></div>';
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
    out.push(govFieldHtml());
    out.push(fieldHtml('zm-notes', 'ملاحظات (اختياري)', 'notes', form.notes, true, false));
    out.push('<button type="button" class="zm-btn zm-btn--primary zm-btn--wide" data-send="1">ابعت الطلب على واتساب</button>');
    out.push('<p class="zm-hint">هنفتح واتساب على <bdi>01284553537</bdi> بالطلب كامل مع المحافظة والشحن. ابعت الرسالة هناك وطلبك يوصلنا.</p>');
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

  function refreshSummary() {
    var holder = document.getElementById('zm-summary');
    if (!holder) { return; }
    var tmp = document.createElement('div');
    tmp.innerHTML = summaryHtml();
    var fresh = tmp.firstChild;
    if (fresh) { holder.parentNode.replaceChild(fresh, holder); }
  }

  function validate() {
    var next = {};
    if (form.name.replace(/\s/g, '').length < 2) { next.name = 'اكتب اسمك.'; }
    var digits = form.phone.replace(/[^0-9]/g, '');
    if (!/^01[0-9]{9}$/.test(digits)) { next.phone = 'رقم الموبايل لازم 11 رقم ويبدأ بـ 01.'; }
    if (form.address.replace(/\s/g, '').length < 5) { next.address = 'اكتب العنوان بالتفصيل (الشارع والمنطقة).'; }
    if (!form.governorate) { next.governorate = 'اختار المحافظة.'; }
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
    var keys = ['name', 'phone', 'address', 'governorate'];
    for (var k = 0; k < keys.length; k++) {
      var input = document.querySelector('[data-field="' + keys[k] + '"]');
      var err = document.querySelector('[data-err="' + keys[k] + '"]');
      if (input) {
        var badClass = input.tagName === 'SELECT' ? 'zm-select--bad' : 'zm-input--bad';
        if (errors[keys[k]]) {
          if (input.className.indexOf(badClass) < 0) { input.className += ' ' + badClass; }
        } else {
          input.className = input.className.replace(' ' + badClass, '');
        }
      }
      setText(err, errors[keys[k]] || '');
    }
    var sent = document.getElementById('zm-sent');
    if (Object.keys(errors).length > 0) {
      if (sent) { sent.setAttribute('hidden', 'hidden'); }
      return;
    }

    var sh = shippingCost();
    if (sh === null) { sh = 0; }

    var parts = [];
    parts.push('طلب جديد من موقع ضمان');
    parts.push('');
    parts.push('الاسم: ' + form.name);
    parts.push('الموبايل: ' + form.phone);
    parts.push('العنوان: ' + form.address);
    parts.push('المحافظة: ' + form.governorate);
    if (form.notes) { parts.push('ملاحظات: ' + form.notes); }
    parts.push('');
    parts.push('الطلب:');
    var l = lines();
    for (var j = 0; j < l.length; j++) {
      parts.push('• ' + l[j].qty + ' × ' + l[j].item.name + ' — ' + money(l[j].qty * l[j].item.price));
    }
    parts.push('');
    parts.push('إجمالي المنتجات: ' + money(subtotal()));
    parts.push('الشحن (' + form.governorate + '): ' + money(sh));
    parts.push('الإجمالي الكلي: ' + money(subtotal() + sh));
    parts.push('الدفع: كاش عند الاستلام');

    var items = [];
    for (var m = 0; m < l.length; m++) {
      items.push({ id: l[m].item.id, name: l[m].item.name, qty: l[m].qty, price: l[m].item.price });
    }
    postOrder({
      customer_name: form.name,
      phone: form.phone,
      address: form.address,
      governorate: form.governorate,
      notes: form.notes || null,
      items: items,
      shipping: sh,
      total: subtotal() + sh,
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

  document.onchange = function (ev) {
    var el = ev.target || ev.srcElement;
    if (!el || !el.getAttribute) { return; }
    var key = el.getAttribute('data-field');
    if (key === 'governorate') {
      form.governorate = el.value;
      var err = document.querySelector('[data-err="governorate"]');
      if (el.value) {
        el.className = el.className.replace(' zm-select--bad', '');
        setText(err, '');
      }
      refreshSummary();
    }
  };

  document.onkeydown = function (ev) {
    if (!ev || ev.key !== 'Enter') { return; }
    var el = ev.target || ev.srcElement;
    if (!el || !el.getAttribute || !el.getAttribute('data-field')) { return; }
    if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') { return; }
    ev.preventDefault();
    send();
  };

  window.onhashchange = function () {
    render();
    window.scrollTo(0, 0);
  };

  render();
})();
