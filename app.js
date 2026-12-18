(function () {
    'use strict';

    var WA_NUMBER = '201284553537';
    var SUPABASE_URL = 'https://tmedkagiismralxuxfvt.supabase.co';
    var SUPABASE_KEY = 'sb_publishable_tWDf8hJdy72Q1XmlJkTheg_5efqmk4p';
    var PHONES = ['01284553537', '01004969999'];
    var CART_KEY = 'zaman-cart.v1';

    var ITEMS = [
        { id: 'watch', name: 'ساعة ذكية', line: 'ساعة ذكية للاستخدام اليومي. اسأل عن الموديلات المتاحة في المحل.', price: 400, group: 'devices' },
        { id: 'earbuds', name: 'سماعات بلوتوث', line: 'سماعة بلوتوث لاسلكية.', price: 250, group: 'devices' },
        { id: 'sub', name: 'سماعات صب صغيرة', line: 'سماعة صب صغيرة الحجم.', price: 160, group: 'devices' },
        { id: 'ja051', name: 'JA051 كابل سيليكون USB-A إلى USB-C 5A', line: 'كابل سيليكون للشحن السريع 5A.', price: 60, group: 'accessories' },
        { id: 'ja055', name: 'JA055 كابل سيليكون USB إلى Micro 5A', line: 'كابل سيليكون 5A بوصلة Micro.', price: 50, group: 'accessories' },
        { id: 'lightning', name: 'كابل آيفون Lightning', line: 'كابل شحن آيفون بوصلة Lightning.', price: 100, group: 'accessories' },
        { id: 'pro2m', name: '2M Pro كابل USB-A إلى Type-C 120W طول 2 متر', line: 'شحن سريع 120 وات، طوله 2 متر.', price: 100, group: 'accessories' },
        { id: 'cases', name: 'جرابات موبايل', line: 'جرابات موبايل تبدأ من 5 جنيه. الأشكال والمقاسات في المحل.', price: 5, group: 'accessories' }
    ];

    var cart = {};
    try { cart = JSON.parse(window.localStorage.getItem(CART_KEY) || '{}') || {}; } catch (e) { cart = {}; }

    var form = { name: '', phone: '', address: '', notes: '' };
    var errors = {};
    var sentUrl = null;

    function saveCart() {
        try { window.localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
    }
    function money(v) { return v + ' جنيه'; }
    function waUrl(text) { return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text); }
    function lines() {
        return ITEMS.filter(function (item) { return (cart[item.id] || 0) > 0; })
            .map(function (item) { return { item: item, qty: cart[item.id] }; });
    }
    function total() {
        return lines().reduce(function (sum, l) { return sum + l.qty * l.item.price; }, 0);
    }
    function count() {
        return lines().reduce(function (sum, l) { return sum + l.qty; }, 0);
    }
    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function topHtml() {
        return '<header class="zm-top">' +
            '<div class="zm-brandrow">' +
                '<h1 class="zm-brand">ضمان</h1>' +
                '<a class="zm-chip zm-chip--cart" href="#cart">السلة <span class="zm-badge">' + count() + '</span></a>' +
            '</div>' +
            '<p class="zm-tag">أجهزة وموبايلات وعقارات</p>' +
            '<div class="zm-actions">' +
                PHONES.map(function (phone) {
                    return '<a class="zm-chip" href="tel:' + phone + '"><bdi>' + phone + '</bdi></a>';
                }).join('') +
            '</div>' +
        '</header>';
    }

    function footerHtml() {
        return '<footer class="zm-footer">' +
            '<div class="zm-actions">' +
                PHONES.map(function (phone) {
                    return '<a class="zm-chip" href="tel:' + phone + '"><bdi>' + phone + '</bdi></a>';
                }).join('') +
            '</div>' +
            '<p>الدفع كاش عند الاستلام أو عند الاستلام من المحل.</p>' +
            '<p>الأسعار بتتحدث في المحل. لو حاجة مش موجودة على الموقع، اسأل عليها على واتساب.</p>' +
        '</footer>';
    }

    function cardHtml(item) {
        var qty = cart[item.id] || 0;
        return '<article class="zm-card">' +
            '<div class="zm-photo" aria-hidden="true"><span>' + esc(item.name) + '</span></div>' +
            '<div class="zm-body">' +
                '<h3 class="zm-name">' + esc(item.name) + '</h3>' +
                '<p class="zm-line">' + esc(item.line) + '</p>' +
                '<div class="zm-row">' +
                    '<span class="zm-price">' + money(item.price) + '</span>' +
                    '<button type="button" class="' + (qty > 0 ? 'zm-btn zm-btn--on' : 'zm-btn zm-btn--primary') + '" data-add="' + item.id + '">' +
                        (qty > 0 ? 'في السلة (' + qty + ')' : 'أضف للسلة') +
                    '</button>' +
                '</div>' +
            '</div>' +
        '</article>';
    }

    function shopHtml() {
        var devices = ITEMS.filter(function (i) { return i.group === 'devices'; });
        var accessories = ITEMS.filter(function (i) { return i.group === 'accessories'; });
        var n = count();
        var html = '<main>' +
            '<p class="zm-lead">ده كل اللي بنبيعه في المحل: اختار اللي عايزه، ابعت الطلب على واتساب، وتدفع كاش عند الاستلام.</p>' +
            '<section class="zm-section" aria-labelledby="zm-devices">' +
                '<h2 class="zm-h2" id="zm-devices">موبايلات وأجهزة</h2>' +
                '<div class="zm-grid">' + devices.map(cardHtml).join('') + '</div>' +
            '</section>' +
            '<section class="zm-section" aria-labelledby="zm-acc">' +
                '<h2 class="zm-h2" id="zm-acc">إكسسوارات</h2>' +
                '<div class="zm-grid">' + accessories.map(cardHtml).join('') + '</div>' +
            '</section>' +
            '<section class="zm-section" aria-labelledby="zm-rent">' +
                '<h2 class="zm-h2" id="zm-rent">عقارات للإيجار</h2>' +
                '<div class="zm-card zm-card--soon">' +
                    '<div class="zm-photo zm-photo--soon" aria-hidden="true"><span>عقارات للإيجار</span></div>' +
                    '<div class="zm-body">' +
                        '<h3 class="zm-name">قريباً</h3>' +
                        '<p class="zm-line">قسم العقارات بيتجهز. لو بتدور على شقة أو محل للإيجار، ابعتلنا على واتساب وقولنا طالب إيه.</p>' +
                        '<div class="zm-row">' +
                            '<a class="zm-btn" href="' + waUrl('أنا عايز أسأل عن عقار للإيجار') + '" target="_blank" rel="noopener">اسأل على الواتساب</a>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</section>';
        if (n > 0) {
            html += '<div class="zm-cartbar">' +
                '<span>في السلة <bdi>' + n + '</bdi> صنف — الإجمالي <bdi>' + money(total()) + '</bdi></span>' +
                '<a class="zm-btn zm-btn--primary" href="#cart">كمل الطلب</a>' +
            '</div>';
        }
        return html + '</main>';
    }

    function linesHtml() {
        return '<div class="zm-lines">' + lines().map(function (l) {
            return '<div class="zm-line-item">' +
                '<div class="zm-line-main">' +
                    '<span class="zm-name">' + esc(l.item.name) + '</span>' +
                    '<span class="zm-line">' + money(l.item.price) + ' للواحد</span>' +
                '</div>' +
                '<div class="zm-qty">' +
                    '<button type="button" class="zm-step" aria-label="قلل ' + esc(l.item.name) + '" data-step="' + l.item.id + '" data-delta="-1">−</button>' +
                    '<span class="zm-qtyval"><bdi>' + l.qty + '</bdi></span>' +
                    '<button type="button" class="zm-step" aria-label="زود ' + esc(l.item.name) + '" data-step="' + l.item.id + '" data-delta="1">+</button>' +
                '</div>' +
                '<span class="zm-linetotal">' + money(l.qty * l.item.price) + '</span>' +
            '</div>';
        }).join('') + '</div>' +
        '<div class="zm-total"><span>الإجمالي</span><b>' + money(total()) + '</b></div>';
    }

    function field(id, label, value, opts) {
        opts = opts || {};
        var cls = 'zm-input' + (opts.area ? ' zm-input--area' : '') + (errors[opts.key] ? ' zm-input--bad' : '');
        var control = opts.area
            ? '<textarea id="' + id + '" class="' + cls + '" data-field="' + opts.key + '">' + esc(value) + '</textarea>'
            : '<input id="' + id + '" class="' + cls + '" data-field="' + opts.key + '" value="' + esc(value) + '"' +
                (opts.tel ? ' type="tel" inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx" autocomplete="tel"' : '') +
                (opts.key === 'name' ? ' autocomplete="name"' : '') +
                (opts.key === 'address' ? ' autocomplete="street-address"' : '') + '>';
        return '<div class="zm-field">' +
            '<label class="zm-label" for="' + id + '">' + label + '</label>' +
            control +
            '<span class="zm-err" data-err="' + opts.key + '">' + (errors[opts.key] || '') + '</span>' +
        '</div>';
    }

    function cartHtml() {
        if (lines().length === 0) {
            return '<main><section class="zm-section">' +
                '<h2 class="zm-h2">السلة</h2>' +
                '<p class="zm-line">السلة فاضية. اختار من المنتجات وارجع هنا تكمل الطلب.</p>' +
                '<div class="zm-row"><a class="zm-btn zm-btn--primary" href="#">شوف المنتجات</a></div>' +
            '</section></main>';
        }
        return '<main>' +
            '<section class="zm-section" aria-labelledby="zm-cartlines">' +
                '<h2 class="zm-h2" id="zm-cartlines">السلة</h2>' +
                '<div id="zm-lines">' + linesHtml() + '</div>' +
                '<div class="zm-row zm-row--end">' +
                    '<button type="button" class="zm-btn zm-btn--ghost" data-clear="1">امسح السلة</button>' +
                    '<a class="zm-btn" href="#">ضيف حاجة كمان</a>' +
                '</div>' +
            '</section>' +
            '<section class="zm-section" aria-labelledby="zm-form">' +
                '<h2 class="zm-h2" id="zm-form">بيانات الطلب</h2>' +
                '<div class="zm-form">' +
                    field('zm-name', 'الاسم', form.name, { key: 'name' }) +
                    field('zm-phone', 'الموبايل', form.phone, { key: 'phone', tel: true }) +
                    field('zm-address', 'العنوان', form.address, { key: 'address' }) +
                    field('zm-notes', 'ملاحظات (اختياري)', form.notes, { key: 'notes', area: true }) +
                    '<button type="button" class="zm-btn zm-btn--primary zm-btn--wide" data-send="1">ابعت الطلب على واتساب</button>' +
                    '<p class="zm-hint">هنفتح واتساب على <bdi>01284553537</bdi> بالطلب كامل. ابعت الرسالة هناك وطلبك يوصلنا.</p>' +
                    '<div class="zm-sent" id="zm-sent"' + (sentUrl ? '' : ' hidden') + '>' +
                        '<p class="zm-line">لو واتساب مفتحش، اضغط على الرابط ده:</p>' +
                        '<a class="zm-btn" id="zm-sentlink" href="' + (sentUrl || '#') + '" target="_blank" rel="noopener">افتح واتساب بالطلب</a>' +
                    '</div>' +
                '</div>' +
            '</section>' +
        '</main>';
    }

    function route() {
        return window.location.hash.replace(/^#/, '') === 'cart' ? 'cart' : 'shop';
    }

    function render() {
        document.getElementById('app').innerHTML = topHtml() + (route() === 'cart' ? cartHtml() : shopHtml()) + footerHtml();
    }

    function refreshTop() {
        var badge = document.querySelector('.zm-badge');
        if (badge) badge.textContent = count();
    }

    function validate() {
        var next = {};
        if (form.name.trim().length < 2) next.name = 'اكتب اسمك.';
        var digits = form.phone.replace(/[^0-9]/g, '');
        if (!/^01[0-9]{9}$/.test(digits)) next.phone = 'رقم الموبايل لازم 11 رقم ويبدأ بـ 01.';
        if (form.address.trim().length < 5) next.address = 'اكتب العنوان بالتفصيل (الشارع والمنطقة).';
        return next;
    }

    function send() {
        errors = validate();
        ['name', 'phone', 'address'].forEach(function (key) {
            var input = document.querySelector('[data-field="' + key + '"]');
            var err = document.querySelector('[data-err="' + key + '"]');
            if (input) input.classList.toggle('zm-input--bad', !!errors[key]);
            if (err) err.textContent = errors[key] || '';
        });
        var sent = document.getElementById('zm-sent');
        if (Object.keys(errors).length > 0) {
            sentUrl = null;
            if (sent) sent.hidden = true;
            return;
        }
        var parts = [
            'طلب جديد من موقع ضمان',
            '',
            'الاسم: ' + form.name.trim(),
            'الموبايل: ' + form.phone.trim(),
            'العنوان: ' + form.address.trim()
        ];
        if (form.notes.trim()) parts.push('ملاحظات: ' + form.notes.trim());
        parts.push('');
        parts.push('الطلب:');
        lines().forEach(function (l) {
            parts.push('• ' + l.qty + ' × ' + l.item.name + ' — ' + money(l.qty * l.item.price));
        });
        parts.push('');
        parts.push('الإجمالي: ' + money(total()));
        parts.push('الدفع: كاش عند الاستلام');

        var url = waUrl(parts.join('\n'));
        sentUrl = url;

        var order = {
            customer_name: form.name.trim(),
            phone: form.phone.trim(),
            address: form.address.trim(),
            notes: form.notes.trim() || null,
            items: lines().map(function (l) {
                return { id: l.item.id, name: l.item.name, qty: l.qty, price: l.item.price };
            }),
            total: total(),
            status: 'new'
        };
        try {
            fetch(SUPABASE_URL + '/rest/v1/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': SUPABASE_KEY,
                    'Authorization': 'Bearer ' + SUPABASE_KEY,
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify(order)
            }).catch(function () {});
        } catch (e) {}

        var link = document.getElementById('zm-sentlink');
        if (link) link.setAttribute('href', url);
        if (sent) sent.hidden = false;
        window.open(url, '_blank', 'noopener');
    }

    document.getElementById('app').addEventListener('click', function (event) {
        var addBtn = event.target.closest('[data-add]');
        if (addBtn) {
            var id = addBtn.getAttribute('data-add');
            cart[id] = (cart[id] || 0) + 1;
            saveCart();
            render();
            return;
        }
        var stepBtn = event.target.closest('[data-step]');
        if (stepBtn) {
            var sid = stepBtn.getAttribute('data-step');
            var delta = parseInt(stepBtn.getAttribute('data-delta'), 10);
            var qty = (cart[sid] || 0) + delta;
            if (qty <= 0) delete cart[sid]; else cart[sid] = qty;
            saveCart();
            refreshTop();
            var holder = document.getElementById('zm-lines');
            if (holder && lines().length > 0) {
                holder.innerHTML = linesHtml();
            } else {
                render();
            }
            return;
        }
        if (event.target.closest('[data-clear]')) {
            cart = {};
            saveCart();
            sentUrl = null;
            render();
            return;
        }
        if (event.target.closest('[data-send]')) {
            send();
        }
    });

    document.getElementById('app').addEventListener('input', function (event) {
        var el = event.target.closest('[data-field]');
        if (!el) return;
        form[el.getAttribute('data-field')] = el.value;
    });

    document.getElementById('app').addEventListener('keydown', function (event) {
        if (event.key !== 'Enter') return;
        var el = event.target.closest('[data-field]');
        if (!el || el.tagName === 'TEXTAREA') return;
        event.preventDefault();
        send();
    });

    window.addEventListener('hashchange', function () {
        render();
        window.scrollTo(0, 0);
    });

    render();
})();
