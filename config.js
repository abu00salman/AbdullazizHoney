/* ╔══════════════════════════════════════════════════════════╗
   ║  config.js — كل إعدادات المتجر في مكان واحد             ║
   ║  عدّل هذا الملف فقط لتغيير أي إعداد                      ║
   ╚══════════════════════════════════════════════════════════╝ */

const STORE = {

  /* ── الهوية ── */
  name:       "مناحل بن يحيى",
  tagline:    "الأمانة في الإنتاج شعارنا",
  currency:   "ر.س",

  /* ── التواصل ── */
  whatsapp:   "966536364426",   // ← رقم واتساب صاحب المتجر
  phone:      "0536364426",
  snapchat:   "@abdullaziz4427",
  tiktok:     "@abdullaziz4426",

  /* ── التوصيل ── */
  delivery: {
    local:   { label:"توصيل داخل المدينة", fee:20,  enabled:true },
    ship:    { label:"شحن لباقي المناطق",  fee:35,  enabled:true },
    pickup:  { label:"استلام من المتجر",   fee:0,   enabled:true },
  },
  freeShippingAt: 300,   // مجاني فوق هذا المبلغ (0 = لا مجاني)

  /* ── الدفع ── */
  payment: {
    bankTransfer: { enabled:true,  label:"تحويل بنكي"         },
    cod:          { enabled:true,  label:"الدفع عند الاستلام" },
    // gateway:   { enabled:false, label:"بطاقة / Apple Pay" } — أضفه لاحقاً
  },

  /* ── معلومات التحويل البنكي ── */
  bank: {
    name:    "← اسم البنك",
    holder:  "عبد العزيز حمدي",
    iban:    "SA00 0000 0000 0000 0000 0000",    // ← ضع IBAN الحقيقي
    account: "0000000000",                        // ← رقم الحساب
  },

  /* ── الإدارة ── */
  admin: {
    // كلمة مرور بسيطة للوحة الإدارة — غيّرها فوراً
    // ملاحظة: هذا حماية خفيفة (client-side)؛ لمزيد من الأمان انتقل لـ Supabase لاحقاً
    password: "honey2026",
  },

};

/* ── المنتجات وأسعارها ── */
const PRODUCTS = [
  {
    id: "talh",
    nameAr: "عسل الطلح",
    tree: "شجر الطلح",
    season: "مارس – أبريل",
    body: 4,
    avail: true,
    fam: true,
    diab: true,
    priceFrom: "250 ر.س / كجم",
    taste: "ذهبي مائل للحمرة، حلاوته متوازنة ورائحته زهرية واضحة.",
    c1: "#EEA93A", c2: "#7A360B",
    variants: [
      { id:"talh-250",  label:"250 جم",  price:80,  stock:20 },
      { id:"talh-500",  label:"500 جم",  price:140, stock:15 },
      { id:"talh-1000", label:"1 كجم",   price:250, stock:10 },
    ],
  },
  {
    id: "salam",
    nameAr: "عسل السلام",
    tree: "شجر السلام",
    season: "يوليو – أغسطس",
    body: 3,
    avail: true,
    fam: true,
    diab: true,
    priceFrom: "250 ر.س / كجم",
    taste: "عنبري متوسط، طعمه هادئ ما يطغى على شيء تاكله معه.",
    c1: "#DFA43A", c2: "#8A4E12",
    variants: [
      { id:"salam-250",  label:"250 جم", price:75,  stock:18 },
      { id:"salam-500",  label:"500 جم", price:130, stock:12 },
      { id:"salam-1000", label:"1 كجم",  price:250, stock:8  },
    ],
  },
  {
    id: "sidr",
    nameAr: "عسل السدرة",
    tree: "شجر السدر",
    season: "أكتوبر – نوفمبر",
    body: 5,
    avail: true,
    fam: false,
    diab: false,
    priceFrom: "350 ر.س / كجم",
    taste: "أغمق الأنواع وأثقلها قوامًا، طعمه دافئ عميق يبقى باللسان.",
    c1: "#E0A031", c2: "#4E2405",
    variants: [
      { id:"sidr-250",  label:"250 جم", price:120, stock:10 },
      { id:"sidr-500",  label:"500 جم", price:220, stock:10 },
      { id:"sidr-1000", label:"1 كجم",  price:350, stock:10 },
    ],
  },
  {
    id: "samra",
    nameAr: "عسل السمرة",
    tree: "شجر السمر",
    season: "يونيو – يوليو",
    body: 4,
    avail: false,
    fam: true,
    diab: true,
    taste: "غامق جدًا، طعمه قوي فيه مرارة خفيفة يحبها من تعوّد عليه.",
    c1: "#B0691B", c2: "#2B1104",
    variants: [
      { id:"samra-250",  label:"250 جم", price:90,  stock:0 },
      { id:"samra-500",  label:"500 جم", price:160, stock:0 },
      { id:"samra-1000", label:"1 كجم",  price:290, stock:0 },
    ],
  },
  {
    id: "shawka",
    nameAr: "عسل الشوكة",
    tree: "زهر الشوك",
    season: "أبريل – مايو",
    body: 3,
    avail: false,
    fam: false,
    diab: false,
    taste: "ذهبي فاتح، حلاوته صريحة ورائحته قوية ومميزة.",
    c1: "#F3C255", c2: "#9C6316",
    variants: [
      { id:"shawka-250",  label:"250 جم", price:70,  stock:0 },
      { id:"shawka-500",  label:"500 جم", price:120, stock:0 },
      { id:"shawka-1000", label:"1 كجم",  price:220, stock:0 },
    ],
  },
  {
    id: "dhbaya",
    nameAr: "عسل الضباية",
    tree: "نبات الضباية",
    season: "أغسطس – سبتمبر",
    body: 3,
    avail: false,
    fam: false,
    diab: false,
    taste: "ذهبي دافئ، قوامه متوسط وطعمه بين الخفيف والقوي.",
    c1: "#E9B448", c2: "#8F5614",
    variants: [
      { id:"dhbaya-250",  label:"250 جم", price:70,  stock:0 },
      { id:"dhbaya-500",  label:"500 جم", price:120, stock:0 },
      { id:"dhbaya-1000", label:"1 كجم",  price:220, stock:0 },
    ],
  },
  {
    id: "qtada",
    nameAr: "عسل القتادة",
    tree: "نبات القتاد",
    season: "مايو – يونيو",
    body: 2,
    avail: false,
    fam: false,
    diab: false,
    taste: "فاتح صافي، طعمه لطيف مناسب للأطفال ومن يفضّل الخفيف.",
    c1: "#F6CE68", c2: "#A87A1E",
    variants: [
      { id:"qtada-250",  label:"250 جم", price:65,  stock:0 },
      { id:"qtada-500",  label:"500 جم", price:110, stock:0 },
      { id:"qtada-1000", label:"1 كجم",  price:200, stock:0 },
    ],
  },
  {
    id: "dhayan",
    nameAr: "عسل الضهيانة",
    tree: "نبات الضهيان",
    season: "مايو – يونيو",
    body: 2,
    avail: false,
    fam: false,
    diab: false,
    taste: "أصفر مشمسي، خفيف على اللسان ومناسب لأول تجربة.",
    c1: "#F5C851", c2: "#99651A",
    variants: [
      { id:"dhayan-250",  label:"250 جم", price:65,  stock:0 },
      { id:"dhayan-500",  label:"500 جم", price:110, stock:0 },
      { id:"dhayan-1000", label:"1 كجم",  price:200, stock:0 },
    ],
  },
];
