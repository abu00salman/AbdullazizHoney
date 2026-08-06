# موقع عسل عبد العزيز حمدي — مناحل بن يحيى

صفحة واحدة لعرض أنواع العسل، والبيع يتم عبر واتساب مباشرة.
الملف مكتفٍ بذاته: الصور والفيديو مدمجة بداخله، ولا يحتاج أي مكتبة خارجية.

## الملفات

| الملف | وظيفته |
|---|---|
| `index.html` | الموقع كامل — هذا هو الملف الوحيد اللازم لتشغيله |
| `preview.jpg` | صورة المعاينة التي تظهر عند مشاركة الرابط في واتساب وتويتر |
| `README.md` | هذا الملف (لا يظهر للزوار) |

## الرفع على GitHub Pages

### الطريقة الأسهل — من المتصفح، بدون أوامر

1. افتح <https://github.com/new> وأنشئ مستودعًا باسم `honey`، واختر **Public**.
2. من صفحة المستودع اضغط **Add file → Upload files**، واسحب `index.html` و `preview.jpg`.
3. اضغط **Commit changes**.
4. اذهب إلى **Settings → Pages**.
5. تحت **Source** اختر **Deploy from a branch**، ثم الفرع `main` والمجلد `/ (root)`، واضغط **Save**.
6. انتظر دقيقة أو دقيقتين، وسيظهر الرابط في نفس الصفحة:
   `https://abu00salman.github.io/AbdullazizHoney/`

> إذا أردت الموقع على العنوان الرئيسي `https://USERNAME.github.io` مباشرة، سمِّ المستودع
> `USERNAME.github.io` بدل `honey` — والباقي نفس الخطوات.

### من الطرفية

```bash
git init
git add index.html preview.jpg README.md
git commit -m "موقع عسل مناحل بن يحيى"
git branch -M main
git remote add origin https://github.com/USERNAME/honey.git
git push -u origin main
```

ثم فعّل Pages من **Settings → Pages** كما في الخطوة 5 أعلاه.

## خطوة مهمة بعد الرفع

افتح `index.html` وابحث عن `USERNAME` و `REPO` في أعلى الملف (أول ١٠ أسطر تقريبًا)،
وبدّلهما باسم حسابك واسم المستودع. بدون هذا التبديل ستظهر مشاركة الرابط في واتساب
بدون صورة المعاينة.

مثال: `https://USERNAME.github.io/REPO/` تصير `https://abdullaziz.github.io/honey/`

## التعديلات الشائعة

كل ما يحتاج تعديلًا موجود في أول السكربت داخل `index.html`، ابحث عن:

- `const PHONE` — رقم واتساب الذي تفتح عليه كل الأزرار.
- `const TYPES` — قائمة الأنواع الثمانية: الاسم، الشجرة، موسم القطاف، القوام من ١ إلى ٥،
  وصف المذاق، ولونا العسل (`c1` الفاتح و `c2` الغامق).

لإضافة نوع جديد، انسخ سطرًا كاملًا من القائمة وعدّل قيمه.

## نطاق خاص (اختياري)

إذا اشتريت نطاقًا مثل `asal-hommadi.com`:

1. أضف ملفًا اسمه `CNAME` في المستودع، محتواه اسم النطاق فقط.
2. من لوحة النطاق أضف سجل `CNAME` يشير إلى `USERNAME.github.io`.
3. فعّل **Enforce HTTPS** من **Settings → Pages**.
