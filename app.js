/* ╔══════════════════════════════════════════════════════════╗
   ║  app.js — واجهة المتجر: عرض المنتجات، السلة، الدفع      ║
   ╚══════════════════════════════════════════════════════════╝ */

/* ════ SVG Icons ════ */
const IC = {
  wa: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.13c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.17-4.94-4.37-.15-.2-1.19-1.58-1.19-3.02s.76-2.14 1.03-2.44c.27-.3.58-.37.78-.37h.56c.18 0 .42-.07.66.5.24.58.83 2.01.9 2.16.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.3.15.47.13.64-.08.17-.2.74-.86.94-1.16.2-.3.4-.25.66-.15.27.1 1.7.8 1.99.95.29.15.48.22.55.35.07.12.07.7-.17 1.38Z"/></svg>`,
  cart: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
};

/* ════ Helpers ════ */
function hexWin(c1, c2, size) {
  size = size || 84;
  var h = Math.round(size * 1.1);
  return '<div style="width:' + size + 'px;height:' + h + 'px;clip-path:polygon(50% 0%,96% 26%,96% 74%,50% 100%,4% 74%,4% 26%);background:linear-gradient(158deg,' + c1 + ',' + c2 + ');flex:none;position:relative"><div style="position:absolute;inset:0;background:radial-gradient(58% 42% at 32% 22%,rgba(255,246,215,.8),transparent 60%)"></div></div>';
}

function pips(body) {
  var out = '';
  for (var i = 1; i <= 5; i++) {
    var bg = i <= body ? 'linear-gradient(160deg,var(--gold),var(--gold-2))' : 'var(--line)';
    out += '<i style="width:11px;height:12px;display:inline-block;clip-path:polygon(50% 0%,96% 26%,96% 74%,50% 100%,4% 74%,4% 26%);background:' + bg + '"></i>';
  }
  return out;
}

function productCard(p) {
  var minPrice = Math.min.apply(null, p.variants.map(function(v) { return v.price; }));
  var maxStock  = Math.max.apply(null, p.variants.map(function(v) { return v.stock || 0; }));
  var avail = p.avail && maxStock > 0;
  var badges = '';
  if (p.fam) badges += '<span class="fam">من فصيلة الطلح</span>';
  if (p.diab) badges += '<span class="diab">مناسب لمرضى السكري *</span>';
  var btn = avail
    ? '<button class="btn btn-wa" style="margin-top:20px;width:100%;cursor:pointer" onclick="Router.show(\'product\',\'' + p.id + '\')">اختر الحجم والكمية</button>'
    : '<a class="btn btn-ghost" style="margin-top:20px;width:100%;text-align:center;display:block;padding:12px" href="https://wa.me/' + STORE.whatsapp + '?text=' + encodeURIComponent('مرحبًا، متى يتوفر ' + p.nameAr + '؟') + '" target="_blank">متى يتوفر؟</a>';
  return '<article class="card' + (avail ? '' : ' out') + '" style="cursor:pointer" onclick="Router.show(\'product\',\'' + p.id + '\')">'
    + '<span class="pill ' + (avail ? 'yes' : 'no') + '"><i></i>' + (avail ? 'متوفر الآن' : 'غير متوفر حاليًا') + '</span>'
    + hexWin(p.c1, p.c2)
    + '<h3>' + p.nameAr + '</h3>'
    + '<p class="origin">من ' + p.tree + '</p>'
    + badges
    + '<p class="taste">' + p.taste + '</p>'
    + '<div class="meta">'
    + '<div class="row"><span>موسم القطاف</span><b>' + p.season + '</b></div>'
    + '<div class="row"><span>القوام</span><span>' + pips(p.body) + '</span></div>'
    + '<div class="row"><span>السعر يبدأ من</span><b style="color:var(--gold-2)">' + fmt(minPrice) + '</b></div>'
    + '</div>' + btn + '</article>';
}

/* ════ SHOP ════ */
Router.register('shop', function() {
  var grid = document.getElementById('shopGrid');
  var sorted = PRODUCTS.slice().sort(function(a, b) { return (b.avail ? 1 : 0) - (a.avail ? 1 : 0); });
  grid.innerHTML = sorted.map(productCard).join('');
});

/* ════ FEATURED ════ */
function renderFeatured() {
  var grid = document.getElementById('featuredGrid');
  if (!grid) return;
  var ready = PRODUCTS.filter(function(p) { return p.avail; });
  grid.innerHTML = ready.map(productCard).join('');
  var rl = document.getElementById('readyNow');
  if (rl) rl.textContent = ready.length
    ? 'المتوفر الآن: ' + ready.map(function(p) { return p.nameAr; }).join(' و')
    : 'لا يوجد متوفر حاليًا — اسأل عن القطفة القادمة';
  var stamp = document.getElementById('stamp');
  if (stamp) stamp.innerHTML = ready.length
    ? 'متوفر الآن · <b>' + ready.map(function(p) { return p.nameAr.replace('عسل ', ''); }).join(' و') + '</b>'
    : 'القطفة القادمة · <b>قريبًا</b>';
}

/* ════ PRODUCT DETAIL ════ */
var _selVariant = null, _qty = 1;

Router.register('product', function(pid) {
  var p = PRODUCTS.filter(function(x) { return x.id === pid; })[0];
  if (!p) { Router.show('shop'); return; }
  _selVariant = p.variants.filter(function(v) { return v.stock > 0; })[0] || p.variants[0];
  _qty = 1;
  renderPD(p);
});

function renderPD(p) {
  var el = document.getElementById('pdContent');
  if (!el || !_selVariant) return;
  var avail = p.avail && _selVariant.stock > 0;
  var badges = '';
  if (p.fam)  badges += '<span class="fam" style="position:static">من فصيلة الطلح</span>';
  if (p.diab) badges += '<span class="diab" style="position:static">مناسب لمرضى السكري *</span>';

  var stockWarn = (avail && _selVariant.stock > 0 && _selVariant.stock <= 5)
    ? '<p style="font-size:12.5px;color:var(--gold-2);margin:-10px 0 14px;font-weight:600">⚠ متبقي ' + _selVariant.stock + ' فقط</p>' : '';

  var qtyBlock = avail
    ? '<div class="qty-wrap"><label>الكمية:</label><div class="qty-field">'
      + '<button type="button" onclick="changeQty(-1)">−</button>'
      + '<input type="number" id="pdQty" value="1" min="1" max="' + _selVariant.stock + '" oninput="_qty=Math.max(1,+this.value)">'
      + '<button type="button" onclick="changeQty(1)">+</button>'
      + '</div></div>'
      + '<button class="btn btn-wa" style="width:100%;cursor:pointer;margin-bottom:12px;font-size:16px;padding:16px" onclick="addToCartPD(\'' + p.id + '\')">'
      + IC.cart + ' أضف للسلة</button>'
    : '<p style="color:#c0392b;font-weight:700;padding:14px 0">هذا المنتج غير متوفر حاليًا</p>';

  var varBtns = p.variants.map(function(v) {
    return '<button class="variant-btn' + (v.id === _selVariant.id ? ' active' : '') + '"'
      + (v.stock < 1 ? ' disabled title="غير متوفر"' : '')
      + ' onclick="selectVariant(\'' + p.id + '\',\'' + v.id + '\')">'
      + v.label + (v.stock < 1 ? ' ✗' : '') + '</button>';
  }).join('');

  el.innerHTML = '<div>'
    + '<div class="pd-img-box" style="background:linear-gradient(158deg,' + p.c1 + ',' + p.c2 + ')">'
    + hexWin(p.c1, p.c2, 180) + '</div></div>'
    + '<div>'
    + '<div class="pd-badges">'
    + '<span class="pill ' + (avail ? 'yes' : 'no') + '" style="position:static"><i></i>' + (avail ? 'متوفر الآن' : 'غير متوفر') + '</span>'
    + badges + '</div>'
    + '<h1 class="pd-name">' + p.nameAr + '</h1>'
    + '<p class="pd-origin">من ' + p.tree + '</p>'
    + '<p class="pd-desc">' + p.taste + '</p>'
    + '<div class="pd-meta-grid">'
    + '<div class="pd-meta-item"><small>موسم القطاف</small><b>' + p.season + '</b></div>'
    + '<div class="pd-meta-item"><small>القوام</small><b>' + pips(p.body) + '</b></div>'
    + '<div class="pd-meta-item"><small>المصدر</small><b>' + p.tree + '</b></div>'
    + '<div class="pd-meta-item"><small>النوع</small><b>عسل طبيعي جبلي</b></div>'
    + '</div>'
    + '<p style="font-size:13.5px;font-weight:600;color:var(--ink-2);margin-bottom:10px">اختر الحجم:</p>'
    + '<div class="variant-grid">' + varBtns + '</div>'
    + '<div class="price-display">' + fmt(_selVariant.price) + ' <small>للعبوة</small></div>'
    + stockWarn
    + qtyBlock
    + '<a class="btn btn-ghost" style="width:100%;text-align:center;display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px"'
    + ' href="https://wa.me/' + STORE.whatsapp + '?text=' + encodeURIComponent('مرحبًا، أرغب بالاستفسار عن ' + p.nameAr + ' (' + _selVariant.label + ').') + '" target="_blank">'
    + IC.wa + ' استفسار واتساب</a>'
    + '</div>';
}

function selectVariant(pid, vid) {
  var p = PRODUCTS.filter(function(x) { return x.id === pid; })[0];
  _selVariant = p.variants.filter(function(v) { return v.id === vid; })[0];
  renderPD(p);
}

function changeQty(d) {
  var inp = document.getElementById('pdQty');
  if (!inp) return;
  _qty = Math.max(1, Math.min(Number(inp.max) || 99, _qty + d));
  inp.value = _qty;
}

function addToCartPD(pid) {
  var inp = document.getElementById('pdQty');
  if (inp) _qty = Math.max(1, Number(inp.value) || 1);
  if (Cart.add(pid, _selVariant.id, _qty)) openCart();
}

/* ════ CART DRAWER ════ */
function openCart() {
  renderDrawer();
  document.getElementById('cartOverlay').classList.add('open');
  document.getElementById('cartDrawer').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartOverlay').classList.remove('open');
  document.getElementById('cartDrawer').classList.remove('open');
  document.body.style.overflow = '';
}

function renderDrawer() {
  var items = Cart.getItems();
  var body  = document.getElementById('drawerBody');
  var foot  = document.getElementById('drawerFoot');
  if (!items.length) {
    body.innerHTML = '<div class="empty-state" style="padding:36px 10px"><span class="ico">🍯</span><h3>سلتك فارغة</h3><p>اكتشف أنواع العسل المتوفرة</p><button class="btn btn-wa" style="cursor:pointer" onclick="closeCart();Router.show(\'shop\')">تصفح العسل</button></div>';
    foot.innerHTML = '';
    return;
  }
  body.innerHTML = items.map(function(i) {
    return '<div class="ci">' + hexWin(i.c1, i.c2, 52)
      + '<div class="ci-info"><div class="ci-name">' + i.nameAr + '</div>'
      + '<div class="ci-meta">' + i.variantLabel + '</div>'
      + '<div class="ci-price">' + fmt(i.price * i.qty) + '</div>'
      + '<div class="qty-row">'
      + '<button class="qty-btn" onclick="Cart.setQty(\'' + i.variantId + '\',' + (i.qty - 1) + ');renderDrawer()">−</button>'
      + '<span class="qty-val">' + i.qty + '</span>'
      + '<button class="qty-btn" onclick="Cart.setQty(\'' + i.variantId + '\',' + (i.qty + 1) + ');renderDrawer()">+</button>'
      + '</div></div>'
      + '<button class="ci-del" onclick="Cart.remove(\'' + i.variantId + '\');renderDrawer()">حذف</button></div>';
  }).join('');

  var sub = Cart.subtotal();
  foot.innerHTML = '<div class="drawer-totals">'
    + '<div class="dr"><span>المجموع</span><span>' + fmt(sub) + '</span></div>'
    + '<div class="dr tot"><span>الإجمالي</span><span>' + fmt(sub) + '</span></div>'
    + '</div>'
    + '<button class="btn btn-ghost" style="width:100%;cursor:pointer" onclick="closeCart();Router.show(\'cart\')">عرض السلة كاملة</button>'
    + '<button class="btn btn-wa" style="width:100%;cursor:pointer" onclick="closeCart();Router.show(\'checkout\')">إتمام الطلب</button>';
}

/* ════ CART PAGE ════ */
Router.register('cart', function() {
  var el = document.getElementById('cartPageContent');
  var items = Cart.getItems();
  if (!items.length) {
    el.innerHTML = '<div class="empty-state"><span class="ico">🍯</span><h3>سلتك فارغة</h3><p>اكتشف أنواع العسل المتوفرة</p><button class="btn btn-wa" style="cursor:pointer" onclick="Router.show(\'shop\')">تصفح العسل</button></div>';
    return;
  }
  var sub = Cart.subtotal();
  var itemsHtml = items.map(function(i) {
    return '<div class="cart-item">' + hexWin(i.c1, i.c2, 68)
      + '<div><div style="font-family:var(--f-display);font-size:20px">' + i.nameAr + '</div>'
      + '<div style="color:var(--ink-2);font-size:13.5px;margin:4px 0 12px">' + i.variantLabel + ' — ' + fmt(i.price) + ' للعبوة</div>'
      + '<div class="qty-row">'
      + '<button class="qty-btn" onclick="Cart.setQty(\'' + i.variantId + '\',' + (i.qty - 1) + ');Router.show(\'cart\')">−</button>'
      + '<span class="qty-val">' + i.qty + '</span>'
      + '<button class="qty-btn" onclick="Cart.setQty(\'' + i.variantId + '\',' + (i.qty + 1) + ');Router.show(\'cart\')">+</button>'
      + '</div></div>'
      + '<div style="text-align:end"><div style="font-weight:700;font-size:16px;color:var(--gold-2)">' + fmt(i.price * i.qty) + '</div>'
      + '<button class="ci-del" style="margin-top:8px" onclick="Cart.remove(\'' + i.variantId + '\');Router.show(\'cart\')">حذف</button></div></div>';
  }).join('');

  el.innerHTML = '<div class="cart-layout"><div class="cart-items-list">' + itemsHtml + '</div>'
    + '<div class="cart-summary">'
    + '<div class="sum-row"><span>المجموع الفرعي</span><span class="val">' + fmt(sub) + '</span></div>'
    + '<div class="sum-row"><span>التوصيل</span><span class="val" style="color:var(--ink-2)">يُحسب عند الطلب</span></div>'
    + '<div class="sum-row total"><span>الإجمالي</span><span class="val">' + fmt(sub) + '</span></div>'
    + '<button class="btn btn-wa" style="width:100%;margin-top:18px;cursor:pointer;font-size:16px;padding:15px" onclick="Router.show(\'checkout\')">إتمام الطلب</button>'
    + '<button class="btn btn-ghost" style="width:100%;margin-top:10px;cursor:pointer" onclick="Router.show(\'shop\')">← متابعة التسوق</button>'
    + '</div></div>';
});

/* ════ CHECKOUT ════ */
var _chDelivery = 'local', _chPayment = 'bankTransfer';

Router.register('checkout', function() {
  var items = Cart.getItems();
  if (!items.length) { Router.show('cart'); return; }
  _chDelivery = 'local'; _chPayment = 'bankTransfer';
  var sub = Cart.subtotal();

  var delivHtml = Object.keys(STORE.delivery).filter(function(k) {
    return STORE.delivery[k].enabled;
  }).map(function(k) {
    var v = STORE.delivery[k];
    var feeLabel = (STORE.freeShippingAt > 0 && sub >= STORE.freeShippingAt) || v.fee === 0 ? 'مجاني' : fmt(v.fee);
    var sel = k === _chDelivery ? ' selected' : '';
    return '<label class="radio-opt' + sel + '" onclick="pickDelivery(\'' + k + '\',this)">'
      + '<div><div class="rlbl">' + v.label + '</div><div class="rsub">' + feeLabel + '</div></div>'
      + '</label>';
  }).join('');

  var payHtml = Object.keys(STORE.payment).filter(function(k) {
    return STORE.payment[k].enabled;
  }).map(function(k) {
    var v = STORE.payment[k];
    var sel = k === _chPayment ? ' selected' : '';
    return '<label class="radio-opt' + sel + '" onclick="pickPayment(\'' + k + '\',this)">'
      + '<div class="rlbl">' + v.label + '</div>'
      + '</label>';
  }).join('');

  var bankHtml = '<div id="bankBlock" class="bank-info">'
    + '<p style="font-weight:700;margin:0 0 12px">تفاصيل التحويل البنكي:</p>'
    + '<div class="br"><span class="bk">البنك</span><span class="bv">' + STORE.bank.name + '</span></div>'
    + '<div class="br"><span class="bk">اسم صاحب الحساب</span><span class="bv">' + STORE.bank.holder + '</span></div>'
    + '<div class="br"><span class="bk">الآيبان</span><span class="bv" style="font-family:var(--f-num);font-size:13px">' + STORE.bank.iban + '</span></div>'
    + '<div class="br"><span class="bk">رقم الحساب</span><span class="bv" style="font-family:var(--f-num)">' + STORE.bank.account + '</span></div>'
    + '<p style="font-size:12px;color:var(--ink-2);margin:12px 0 0">بعد التحويل أرسل الطلب عبر واتساب وسيتم التأكيد.</p></div>';

  var itemsHtml = items.map(function(i) {
    return '<div class="os-item"><span class="nm">' + i.nameAr + ' (' + i.variantLabel + ') ×' + i.qty + '</span><span style="font-weight:600">' + fmt(i.price * i.qty) + '</span></div>';
  }).join('');

  document.getElementById('checkoutContent').innerHTML =
    '<div class="checkout-layout">'
    + '<div>'
    + '<div class="form-card" style="margin-bottom:18px"><h3>بيانات التوصيل</h3>'
    + '<div class="field" id="f-name"><label>الاسم الكامل *</label><input id="ch-name" placeholder="محمد أحمد"><span class="err-msg">الاسم مطلوب</span></div>'
    + '<div class="field" id="f-phone"><label>رقم الجوال *</label><input id="ch-phone" placeholder="05XXXXXXXX" dir="ltr" style="text-align:end"><span class="err-msg">أدخل رقمًا سعوديًا صحيحًا</span></div>'
    + '<div class="field" id="f-city"><label>المدينة *</label><input id="ch-city" placeholder="جازان"><span class="err-msg">المدينة مطلوبة</span></div>'
    + '<div class="field"><label>الحي</label><input id="ch-district" placeholder="حي ..."></div>'
    + '<div class="field" id="f-address"><label>العنوان *</label><input id="ch-address" placeholder="الشارع والمبنى ..."><span class="err-msg">العنوان مطلوب</span></div>'
    + '<div class="field"><label>ملاحظات</label><textarea id="ch-notes" placeholder="أي ملاحظات إضافية ..."></textarea></div>'
    + '</div>'
    + '<div class="form-card" style="margin-bottom:18px"><h3>طريقة التوصيل</h3><div class="radio-group" id="delivOpts">' + delivHtml + '</div></div>'
    + '<div class="form-card" style="margin-bottom:18px"><h3>طريقة الدفع</h3><div class="radio-group" id="payOpts">' + payHtml + '</div>' + bankHtml + '</div>'
    + '</div>'
    + '<div><div class="order-summary" id="orderSummary">'
    + '<h3 style="font-size:18px;margin:0 0 16px;padding-bottom:12px;border-bottom:1px solid var(--line)">ملخص الطلب</h3>'
    + itemsHtml
    + '<div style="margin-top:14px">'
    + '<div class="sum-row"><span>المجموع الفرعي</span><span class="val">' + fmt(sub) + '</span></div>'
    + '<div class="sum-row"><span>التوصيل</span><span class="val" id="shipFeeDisplay">' + fmt(Cart.shippingFee('local')) + '</span></div>'
    + '<div class="sum-row total"><span>الإجمالي</span><span class="val" id="totalDisplay">' + fmt(Cart.total('local')) + '</span></div>'
    + '</div>'
    + '<button class="btn btn-wa" id="submitBtn" style="width:100%;margin-top:20px;cursor:pointer;font-size:16px;padding:16px" onclick="submitOrder()">تأكيد الطلب</button>'
    + '</div></div></div>';
});

function pickDelivery(k, el) {
  _chDelivery = k;
  document.querySelectorAll('#delivOpts .radio-opt').forEach(function(e) { e.classList.remove('selected'); });
  el.classList.add('selected');
  var fee = Cart.shippingFee(k);
  var sd = document.getElementById('shipFeeDisplay');
  var td = document.getElementById('totalDisplay');
  if (sd) sd.textContent = fee === 0 ? 'مجاني' : fmt(fee);
  if (td) td.textContent = fmt(Cart.subtotal() + fee);
}

function pickPayment(k, el) {
  _chPayment = k;
  document.querySelectorAll('#payOpts .radio-opt').forEach(function(e) { e.classList.remove('selected'); });
  el.classList.add('selected');
  var bb = document.getElementById('bankBlock');
  if (bb) bb.style.display = k === 'bankTransfer' ? '' : 'none';
}

function validateCheckout() {
  var ok = true;
  var rules = [
    ['f-name',    'ch-name',    function(v) { return v && v.trim().length > 0; }],
    ['f-phone',   'ch-phone',   function(v) { return Validate.phone(v); }],
    ['f-city',    'ch-city',    function(v) { return v && v.trim().length > 0; }],
    ['f-address', 'ch-address', function(v) { return v && v.trim().length > 0; }],
  ];
  rules.forEach(function(r) {
    var field = document.getElementById(r[0]);
    var inp   = document.getElementById(r[1]);
    if (!field || !inp) return;
    if (!r[2](inp.value)) { field.classList.add('err'); ok = false; }
    else field.classList.remove('err');
  });
  return ok;
}

function submitOrder() {
  if (!validateCheckout()) { flash('يرجى تعبئة جميع الحقول المطلوبة بشكل صحيح'); return; }
  var btn = document.getElementById('submitBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'جارٍ الإرسال...'; }

  var customer = {
    name:     document.getElementById('ch-name').value.trim(),
    phone:    document.getElementById('ch-phone').value.trim(),
    city:     document.getElementById('ch-city').value.trim(),
    district: (document.getElementById('ch-district') || {}).value.trim(),
    address:  document.getElementById('ch-address').value.trim(),
    notes:    (document.getElementById('ch-notes') || {}).value.trim(),
  };

  var order = Orders.create(customer, Cart.getItems(), _chDelivery, _chPayment);
  Cart.clear();
  Router.show('success', order.id);
  setTimeout(function() { window.open(WA.url(order), '_blank'); }, 1600);
}

/* ════ SUCCESS ════ */
Router.register('success', function(oid) {
  var order = Orders.get(oid);
  if (!order) { Router.show('home'); return; }
  var el = document.getElementById('successContent');

  var bankSection = '';
  if (order.paymentMethod === 'bankTransfer') {
    bankSection = '<div class="bank-info" style="text-align:start;margin-bottom:22px">'
      + '<p style="font-weight:700;margin:0 0 10px">تفاصيل التحويل البنكي:</p>'
      + '<div class="br"><span class="bk">البنك</span><span class="bv">' + STORE.bank.name + '</span></div>'
      + '<div class="br"><span class="bk">الاسم</span><span class="bv">' + STORE.bank.holder + '</span></div>'
      + '<div class="br"><span class="bk">آيبان</span><span class="bv" style="font-family:var(--f-num);font-size:13px;word-break:break-all">' + STORE.bank.iban + '</span></div>'
      + '<div class="br"><span class="bk">رقم الحساب</span><span class="bv" style="font-family:var(--f-num)">' + STORE.bank.account + '</span></div>'
      + '</div>';
  }

  el.innerHTML = '<span class="success-icon">🍯</span>'
    + '<h1>تم استلام طلبك بنجاح!</h1>'
    + '<p style="color:var(--ink-2);margin:0 0 4px">رقم طلبك هو:</p>'
    + '<div class="order-id-box" onclick="try{navigator.clipboard.writeText(\'' + order.id + '\')}catch(e){}; flash(\'تم نسخ رقم الطلب\')">' + order.id + '</div>'
    + '<p style="font-size:13px;color:var(--ink-2);margin:4px 0 22px">اضغط على الرقم لنسخه</p>'
    + '<p style="color:var(--ink-2);max-width:38ch;margin:0 auto 24px;font-size:15px">سيتواصل معك عبد العزيز لتأكيد الطلب وترتيب التوصيل.</p>'
    + bankSection
    + '<div style="display:flex;flex-direction:column;gap:12px">'
    + '<a class="btn btn-wa" href="' + WA.url(order) + '" target="_blank" style="justify-content:center;font-size:15px">' + IC.wa + ' إرسال تفاصيل الطلب عبر واتساب</a>'
    + '<button class="btn btn-ghost" style="cursor:pointer" onclick="Router.show(\'track\')">تتبّع طلبك</button>'
    + '<button class="btn btn-ghost" style="cursor:pointer" onclick="Router.show(\'home\')">العودة للرئيسية</button>'
    + '</div>';
});

/* ════ TRACK ════ */
Router.register('track', function() { /* static HTML */ });

function doTrack() {
  var oid   = (document.getElementById('trackId').value || '').trim().toUpperCase();
  var phone = (document.getElementById('trackPhone').value || '').trim();
  var res   = document.getElementById('trackResult');
  if (!oid || !phone) { res.innerHTML = '<p style="color:#c0392b;font-weight:600;margin-top:8px">يرجى إدخال رقم الطلب والجوال معًا</p>'; return; }
  var order = Orders.find(oid, phone);
  if (!order) { res.innerHTML = '<p style="color:#c0392b;font-weight:600;margin-top:8px">لم يُعثر على هذا الطلب. تأكد من رقم الطلب والجوال.</p>'; return; }

  var steps = ['new', 'confirmed', 'preparing', 'shipped', 'completed'];
  var cur   = steps.indexOf(order.status);
  var stepsHtml = steps.map(function(s, i) {
    var done   = i < cur;
    var active = i === cur;
    return '<div class="status-step">'
      + '<div class="s-dot' + (done ? ' done' : '') + (active ? ' active' : '') + '"></div>'
      + '<div><div class="s-label" style="' + (active ? 'color:var(--leaf);font-weight:700' : '') + '">'
      + Orders.STATUS_LABELS[s] + '</div>'
      + (active ? '<small>الحالة الحالية</small>' : '') + '</div></div>';
  }).join('');

  res.innerHTML = '<div style="background:var(--wax-2);border-radius:14px;padding:18px;border:1px solid var(--line)">'
    + '<div style="display:flex;justify-content:space-between;margin-bottom:16px;font-size:13.5px">'
    + '<span style="font-weight:600">طلب #' + order.id + '</span>'
    + '<span style="color:var(--ink-2)">' + new Date(order.date).toLocaleDateString('ar-SA') + '</span></div>'
    + '<div class="status-track">' + stepsHtml + '</div>'
    + (order.status === 'cancelled' ? '<p style="color:#c0392b;font-weight:700;margin-top:14px">تم إلغاء هذا الطلب</p>' : '')
    + '</div>';
}

/* ════ DARK MODE ════ */
var root = document.documentElement;
if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) root.dataset.theme = 'dark';
var syncMeta = function() {
  var el = document.querySelector('meta[name=theme-color]');
  if (el) el.setAttribute('content', root.dataset.theme === 'dark' ? '#0D130F' : '#F4EFE1');
};
syncMeta();
document.getElementById('theme').addEventListener('click', function() {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; syncMeta();
});

/* ════ NAV ════ */
var sheet = document.getElementById('sheet');
var burger = document.getElementById('burger');
burger.addEventListener('click', function() {
  burger.setAttribute('aria-expanded', sheet.classList.toggle('open'));
});
function closeSheet() { sheet.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }

var hdr = document.getElementById('hdr');
window.addEventListener('scroll', function() { hdr.classList.toggle('stuck', window.scrollY > 8); }, { passive: true });

/* ════ COPY ════ */
document.querySelectorAll('[data-copy]').forEach(function(b) {
  b.addEventListener('click', function() {
    try { navigator.clipboard.writeText(b.dataset.copy).then(function() { flash('نُسخ الرقم'); }); }
    catch(e) { flash('انسخ يدويًا: ' + b.dataset.copy); }
  });
});

/* ════ VIDEO ════ */
var vid = document.querySelector('.reel video');
if (vid && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  vid.autoplay = false; vid.controls = true;
}

/* ════ REVEAL ════ */
function revealAll() { document.querySelectorAll('.rv').forEach(function(el) { el.classList.add('in'); }); }
if ('IntersectionObserver' in window) {
  var io = new IntersectionObserver(function(es) {
    es.forEach(function(e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0, rootMargin: '0px 0px -30px' });
  document.querySelectorAll('.rv').forEach(function(el, i) {
    el.classList.add('arm');
    el.style.transitionDelay = Math.min(i % 6, 5) * 70 + 'ms';
    io.observe(el);
  });
  setTimeout(revealAll, 3000);
  window.addEventListener('pageshow', revealAll);
} else { revealAll(); }

/* ════ INIT ════ */
renderFeatured();
Cart.notify();
var _hash = window.location.hash.slice(1);
if (['shop', 'cart', 'track'].indexOf(_hash) > -1) Router.show(_hash);
