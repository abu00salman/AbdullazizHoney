/* ╔══════════════════════════════════════════════════════════╗
   ║  store.js — منطق المتجر: سلة، طلبات، واتساب، إدارة      ║
   ╚══════════════════════════════════════════════════════════╝ */

/* ════════════════════════════════════════
   CART  — السلة
════════════════════════════════════════ */
const Cart = (() => {
  const KEY = "hn_cart";

  let items = [];

  const load = () => {
    try { items = JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { items = []; }
  };

  const save = () => localStorage.setItem(KEY, JSON.stringify(items));

  const notify = () => {
    document.dispatchEvent(new CustomEvent("cartChanged", { detail: { items, count: count() } }));
    // تحديث شارة السلة
    document.querySelectorAll("[data-cart-badge]").forEach(el => {
      const n = count(); el.textContent = n; el.hidden = n === 0;
    });
  };

  const count = () => items.reduce((s, i) => s + i.qty, 0);

  const add = (productId, variantId, qty = 1) => {
    const product = PRODUCTS.find(p => p.id === productId);
    const variant = product?.variants.find(v => v.id === variantId);
    if (!product || !variant) return false;

    // التحقق من المخزون
    if (variant.stock !== undefined && variant.stock !== null) {
      const inCart = items.filter(i => i.variantId === variantId).reduce((s,i)=>s+i.qty,0);
      if (inCart + qty > variant.stock) {
        flash("الكمية المطلوبة غير متوفرة في المخزون"); return false;
      }
    }

    const existing = items.find(i => i.variantId === variantId);
    if (existing) existing.qty += qty;
    else items.push({
      productId, variantId, qty,
      nameAr: product.nameAr,
      variantLabel: variant.label,
      price: variant.price,
      c1: product.c1, c2: product.c2,
    });

    save(); notify();
    flash(`تمت إضافة ${product.nameAr} إلى السلة ✓`);
    return true;
  };

  const remove = (variantId) => {
    items = items.filter(i => i.variantId !== variantId);
    save(); notify();
    flash("تم حذف المنتج من السلة");
  };

  const setQty = (variantId, qty) => {
    if (qty < 1) { remove(variantId); return; }
    const item = items.find(i => i.variantId === variantId);
    if (!item) return;

    // تحقق مخزون
    const product = PRODUCTS.find(p => p.id === item.productId);
    const variant = product?.variants.find(v => v.id === variantId);
    if (variant?.stock !== undefined && qty > variant.stock) {
      flash("الكمية المطلوبة تتجاوز المتوفر في المخزون"); return;
    }

    item.qty = qty;
    save(); notify();
    flash("تم تحديث الكمية");
  };

  const clear = () => { items = []; save(); notify(); };

  const subtotal = () => items.reduce((s, i) => s + i.price * i.qty, 0);

  const shippingFee = (method) => {
    const st = subtotal();
    if (STORE.freeShippingAt > 0 && st >= STORE.freeShippingAt) return 0;
    return STORE.delivery[method]?.fee ?? 0;
  };

  const total = (method) => subtotal() + shippingFee(method);

  const getItems = () => [...items];

  load();

  return { add, remove, setQty, clear, count, subtotal, shippingFee, total, getItems, notify };
})();

/* ════════════════════════════════════════
   ORDERS  — الطلبات
════════════════════════════════════════ */
const Orders = (() => {
  const KEY = "hn_orders";

  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  };

  const save = (orders) => localStorage.setItem(KEY, JSON.stringify(orders));

  const genId = () => {
    const now = new Date();
    const date = now.toISOString().slice(2,10).replace(/-/g,"");  // YYMMDD
    const rand = String(Math.floor(1000 + Math.random() * 9000));
    return `HN-${date}-${rand}`;
  };

  const STATUS_LABELS = {
    new:"جديد", confirmed:"تم التأكيد", preparing:"قيد التجهيز",
    shipped:"تم الشحن", completed:"مكتمل", cancelled:"ملغي"
  };

  const PAYMENT_LABELS = {
    pending:"في الانتظار", paid:"مدفوع",
    bank_transfer_pending:"تحويل بنكي — بانتظار التأكيد",
    cash_on_delivery:"الدفع عند الاستلام", refunded:"مُسترجع"
  };

  const create = (customer, cartItems, delivery, paymentMethod) => {
    const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
    const shippingFee = Cart.shippingFee(delivery);
    const total = subtotal + shippingFee;

    const order = {
      id: genId(),
      date: new Date().toISOString(),
      status: "new",
      paymentStatus: paymentMethod === "bankTransfer" ? "bank_transfer_pending"
                   : paymentMethod === "cod"          ? "cash_on_delivery"
                   : "pending",
      customer: { ...customer },
      items: cartItems.map(i => ({
        productId: i.productId,
        variantId: i.variantId,
        nameAr: i.nameAr,
        variantLabel: i.variantLabel,
        qty: i.qty,
        unitPrice: i.price,
        lineTotal: i.price * i.qty,
      })),
      delivery,
      deliveryLabel: STORE.delivery[delivery]?.label ?? delivery,
      paymentMethod,
      paymentLabel: PAYMENT_LABELS[
        paymentMethod === "bankTransfer" ? "bank_transfer_pending" :
        paymentMethod === "cod"          ? "cash_on_delivery"      : "pending"
      ],
      subtotal, shippingFee, total,
    };

    // تحديث المخزون
    cartItems.forEach(ci => {
      const prod = PRODUCTS.find(p => p.id === ci.productId);
      const vari = prod?.variants.find(v => v.id === ci.variantId);
      if (vari && vari.stock !== undefined && vari.stock !== null) {
        vari.stock = Math.max(0, vari.stock - ci.qty);
        if (vari.stock === 0) prod.avail = prod.variants.some(v => v.stock > 0);
      }
    });

    const orders = load();
    orders.unshift(order);
    save(orders);

    return order;
  };

  const all = () => load();
  const get = (id) => load().find(o => o.id === id);

  const updateStatus = (id, status) => {
    const orders = load();
    const o = orders.find(o => o.id === id);
    if (o) { o.status = status; save(orders); return true; }
    return false;
  };

  const find = (orderId, phone) => {
    // تطبيع الجوال
    const normalize = n => n.replace(/[\s\-+]/g,"").replace(/^9665/,"05").replace(/^966/,"0");
    return load().find(o =>
      o.id === orderId && normalize(o.customer.phone) === normalize(phone)
    ) || null;
  };

  const stats = () => {
    const orders = load();
    const today = new Date().toISOString().slice(0,10);
    return {
      total: orders.length,
      todayCount: orders.filter(o => o.date.slice(0,10) === today).length,
      newCount: orders.filter(o => o.status === "new").length,
      revenue: orders.filter(o => o.status !== "cancelled")
                     .reduce((s,o) => s + o.total, 0),
      STATUS_LABELS, PAYMENT_LABELS,
    };
  };

  return { create, all, get, updateStatus, find, stats, STATUS_LABELS, PAYMENT_LABELS };
})();

/* ════════════════════════════════════════
   WHATSAPP  — توليد رسائل الطلب
════════════════════════════════════════ */
const WA = {
  orderMsg: (order) => {
    const fmt = (n) => n.toLocaleString("ar-SA") + " " + STORE.currency;
    const lines = [
      `🍯 طلب جديد`,
      ``,
      `رقم الطلب: #${order.id}`,
      `التاريخ: ${new Date(order.date).toLocaleDateString("ar-SA")}`,
      ``,
      `العميل: ${order.customer.name}`,
      `الجوال: ${order.customer.phone}`,
      `المدينة: ${order.customer.city}`,
      `الحي: ${order.customer.district || "—"}`,
      `العنوان: ${order.customer.address}`,
      order.customer.notes ? `ملاحظات: ${order.customer.notes}` : null,
      ``,
      `📦 الطلب:`,
      ...order.items.map(i =>
        `• ${i.qty} × ${i.nameAr} (${i.variantLabel}) — ${fmt(i.unitPrice)}`
      ),
      ``,
      `المجموع الفرعي: ${fmt(order.subtotal)}`,
      `التوصيل (${order.deliveryLabel}): ${order.shippingFee === 0 ? "مجاني" : fmt(order.shippingFee)}`,
      `الإجمالي: ${fmt(order.total)}`,
      ``,
      `طريقة الدفع: ${order.paymentLabel}`,
    ].filter(l => l !== null);
    return lines.join("\n");
  },

  url: (order) => {
    const msg = WA.orderMsg(order);
    return `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(msg)}`;
  },
};

/* ════════════════════════════════════════
   VALIDATION  — التحقق من المدخلات
════════════════════════════════════════ */
const Validate = {
  phone: (p) => {
    const n = p.replace(/[\s\-+]/g,"");
    return /^(9665|05)\d{8}$/.test(n) || /^9665\d{8}$/.test(n);
  },
  required: (v) => v && v.trim().length > 0,
};

/* ════════════════════════════════════════
   TOAST  — الإشعارات
════════════════════════════════════════ */
let _toastTimer;
const flash = (msg, dur = 2200) => {
  let t = document.getElementById("hn-toast");
  if (!t) {
    t = document.createElement("div"); t.id = "hn-toast";
    t.style.cssText = `position:fixed;bottom:24px;left:50%;transform:translate(-50%,140%);
      background:var(--ink,#16231C);color:var(--wax,#F4EFE1);padding:13px 24px;
      border-radius:99px;font-size:14px;font-weight:600;z-index:9999;
      transition:transform .4s cubic-bezier(.2,.8,.3,1);box-shadow:0 8px 26px rgba(0,0,0,.45);
      font-family:IBM Plex Sans Arabic,sans-serif;direction:rtl;max-width:86vw;text-align:center`;
    document.body.appendChild(t);
  }
  clearTimeout(_toastTimer);
  t.textContent = msg; t.style.transform = "translate(-50%,0)";
  _toastTimer = setTimeout(() => t.style.transform = "translate(-50%,140%)", dur);
};

/* ════════════════════════════════════════
   UTILS
════════════════════════════════════════ */
const fmt = (n) => Number(n).toLocaleString("ar-SA") + " " + STORE.currency;
const esc = (s) => s?.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;") ?? "";

/* ════════════════════════════════════════
   VIEW ROUTER  — التنقل بين الصفحات
   (SPA بسيط داخل ملف واحد)
════════════════════════════════════════ */
const Router = (() => {
  const views = {};

  const show = (name, data) => {
    document.querySelectorAll("[data-view]").forEach(el => {
      el.style.display = el.dataset.view === name ? "" : "none";
    });
    if (views[name]) views[name](data);
    window.scrollTo(0, 0);
    // حدّث الرابط بدون إعادة تحميل
    history.pushState({ view: name, data }, "", `#${name}`);
  };

  const register = (name, fn) => { views[name] = fn; };

  // العودة للأمام/الخلف
  window.addEventListener("popstate", (e) => {
    if (e.state?.view) show(e.state.view, e.state.data);
    else show("home");
  });

  return { show, register };
})();
