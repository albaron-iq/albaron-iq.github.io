// إعدادات موقع البارون
window.ALBARON_CONFIG = {
  // رقم واتساب الطلبات بالصيغة الدولية بدون + (مثال: 9647700000000). إذا فارغ، الزبون يختار جهة الاتصال بنفسه
  whatsapp: "9647710000852",
  // جدول تعديلات الموظفين (Google Sheets)
  sheetCsvUrl: "https://docs.google.com/spreadsheets/d/1K3RmhOw2mrDjjgQuzSx-slGHVxdFxt8kQ2Cnx4IdjXM/export?format=csv&gid=98829136",
  // صفحات الطلب: كل زر يدز القائمة لرقم الصفحة ويطلع بقالبها
  groups: [
    { id: "u", name: "المتحدة كروب", whatsapp: "9647760076757", show: "0776 007 6757" },
    { id: "s", name: "السنك كروب", whatsapp: "9647710000852", show: "0771 000 0852" }
  ],
  // تقرير البحث بدون نتيجة: رابط formResponse لنموذج Google ورقم الحقل entry.xxxx
  // المساعد الذكي (وكيل Cloudflare). إذا فارغ يختفي زر المساعد
  agentUrl: "https://albaron-agent.nabaasharaf912.workers.dev",
  searchLogUrl: "",
  searchLogEntry: "",
  dataVersion: 1,
  shopName: "وكالة البارون",
  tagline: "قطع غيار السيارات · السنك، بغداد · جملة فقط",
  priceNote: "الأسعار غير ثابتة وقابلة للتغيير، يتأكد السعر عند الطلب.",
  terms: "بيع جملة فقط · أقل قائمة ٥٠٬٠٠٠ دينار\nالتوصيل لكل المحافظات من ٥٬٠٠٠ إلى ١٠٬٠٠٠ دينار\nالدفع عند الاستلام أو ماستر كارد\nالدوام يومياً من 6 الصبح لـ 5 العصر"
};
