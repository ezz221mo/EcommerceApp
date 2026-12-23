// مسوّق product mapping (matched 2026-12-23) + عز pricing rule: selling = base_price + 200 EGP exactly.
// Products live in Firestore, so this layer normalizes price/code at load time until Firestore docs are updated.
const norm = (s) => String(s || '').toLowerCase()
  .replace(/[ً-ٰٟـ]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632)).trim();

// [msweqCode, basePrice, title keywords]
export const MSWEQ_PRODUCTS = [
  ['HT-1392', 500, ['فتحة v', 'قميص نوم قطيفه بكم']],
  ['HT-1759', 700, ['روب وقميص نوم قطيفه']],
  ['HT-1223', 500, ['تل شفاف']],
  ['HT-720', 600, ['روب دانتيل']],
  ['HT-1024', 470, ['بيجامه منقطه']],
  ['HT-1119', 470, ['جيب وبنطلون مشجر']],
  ['MH-2931', 620, ['بيجامه قطيفه توب']],
  ['MH-2858', 485, ['بيجامه مطبوعه بقميص']],
  ['HT-1762', 680, ['روب فرو بكابيشون']],
  ['HT-1628', 600, ['فراشات']],
  ['1237', 970, ['3 قطع جاكيت بكابيشو', '٣ قطع جاكيت بكابيشو']],
  ['2045', 1250, ['ترينج رجالي 3 قطع جاكيت بسوسته', 'ترينج رجالي ٣ قطع']],
  ['2050', 800, ['ميلتون مبطن']],
  ['5001', 900, ['طبعه حروف']],
  ['2043', 1100, ['ليجن']],
  ['1330', 900, ['brooklyn']],
  ['106', 580, ['مايوه بناتي']],
  ['1991', 860, ['بلوفر بسوسته']],
  ['026', 850, ['هودي محجر', 'رسمة كارتون', 'رسمه كارتون']],
  ['1004', 800, ['ستراس']],
];

export const MARGIN = 200;

export function msweqOf(p) {
  if (!p) return null;
  if (p.msweqCode) {
    const hit = MSWEQ_PRODUCTS.find(([code]) => code === String(p.msweqCode));
    if (hit) return { code: hit[0], basePrice: hit[1] };
    return { code: String(p.msweqCode), basePrice: Number(p.basePrice) || null };
  }
  const t = norm(p.title);
  const hit = MSWEQ_PRODUCTS.find(([, , keys]) => keys.some((k) => t.includes(norm(k))));
  return hit ? { code: hit[0], basePrice: hit[1] } : null;
}

// Apply code + exact +200 price. oldPrice becomes base+400 (مسوّق suggested) when missing/not higher,
// so the offers section and discount badges reflect a real reference price.
export function applyMsweq(p) {
  const m = msweqOf(p);
  if (!m || !m.basePrice) return p;
  const price = m.basePrice + MARGIN;
  const oldPrice = Number(p.oldPrice) > price ? Number(p.oldPrice) : m.basePrice + 400;
  return { ...p, msweqCode: m.code, basePrice: m.basePrice, price, oldPrice };
}

// Drop duplicate listings: same مسوّق code, or same normalized title (ignoring a trailing color word).
export function dedupeProducts(list) {
  const seen = new Set(); const out = [];
  for (const p of list) {
    const key = p.msweqCode ? `code:${p.msweqCode}` : `title:${norm(p.title).replace(/\s*-\s*[^-]+$/, '')}`;
    if (seen.has(key)) continue;
    seen.add(key); out.push(p);
  }
  return out;
}
