// Vercel serverless function: receives an order from the store form.
// مسوّق products: creates the order via مسوّق Partner API (env MSWEQ_API_KEY;
// test/live mode is server-side on مسوّق), then also notifies Telegram
// (env TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID). Other platforms: Telegram only.
// Secrets come only from env vars. Webhooks: see api/msweq-webhook.js.
const clean = (v, max = 300) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const PHONE = /^(?:\+?20|0)?1[0125]\d{8}$/;
const MSWEQ_BASE = process.env.MSWEQ_API_BASE || 'https://msweq.com/api/partner/v1';

export function buildMessage(o, msweq) {
  const L = [
    '🛍 طلب جديد من لبّيس',
    `المنصة: ${o.platform || '-'}`,
    `المنتج: ${o.productTitle}`,
    o.msweqCode ? `كود مسوّق: ${o.msweqCode}` : '',
    `السعر: ${o.price || '-'} ج.م  × الكمية: ${o.qty}`,
    o.shipping ? `الشحن: ${o.shipping} ج.م` : '',
    o.total ? `الإجمالي عند الاستلام: ${o.total} ج.م` : '',
    o.size ? `المقاس: ${o.size}` : '',
    o.color ? `اللون: ${o.color}` : '',
    msweq ? `مسوّق: ${msweq}` : '',
    '',
    `الاسم: ${o.name}`,
    `التليفون: ${o.phone}`,
    o.phone2 ? `تليفون تاني: ${o.phone2}` : '',
    `المحافظة: ${o.governorate}`,
    o.city ? `المدينة/المنطقة: ${o.city}` : '',
    o.landmark ? `علامة مميزة: ${o.landmark}` : '',
    `العنوان: ${o.address}`,
    o.notes ? `ملاحظات: ${o.notes}` : '',
    '',
    o.affiliateUrl ? `لينك المنتج: ${o.affiliateUrl}` : '',
    `رقم المنتج: ${o.productId}`,
    o.storeCode ? `رقم الطلب في المتجر: ${o.storeCode}` : '',
    `الوقت: ${new Date().toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' })}`,
  ];
  return L.filter((x, i, a) => x !== '' || (a[i - 1] !== '' && i)).join('\n');
}

export function validate(b) {
  const o = {
    name: clean(b.name, 80), phone: clean(b.phone, 20).replace(/[\s-]/g, ''), phone2: clean(b.phone2, 20).replace(/[\s-]/g, ''),
    governorate: clean(b.governorate, 40), city: clean(b.city, 80), landmark: clean(b.landmark, 120), address: clean(b.address, 300),
    size: clean(b.size, 40), color: clean(b.color, 40), notes: clean(b.notes, 300),
    qty: Math.max(1, Math.min(20, parseInt(b.qty, 10) || 1)),
    productId: clean(b.productId, 80), productTitle: clean(b.productTitle, 200), platform: clean(b.platform, 60),
    msweqCode: clean(b.msweqCode, 40),
    price: clean(b.price, 20), shipping: clean(b.shipping, 10), total: clean(b.total, 20), storeCode: clean(b.storeCode, 30),
    affiliateUrl: /^https?:\/\//i.test(String(b.affiliateUrl || '')) ? clean(b.affiliateUrl, 500) : '',
  };
  if (o.name.length < 3) return { error: 'اكتب الاسم' };
  if (!PHONE.test(o.phone)) return { error: 'رقم التليفون غير صحيح' };
  if (o.phone2 && !PHONE.test(o.phone2)) return { error: 'رقم التليفون التاني غير صحيح' };
  if (!o.governorate) return { error: 'اختار المحافظة' };
  if (!o.city) return { error: 'اكتب المدينة أو المنطقة' };
  if (o.address.length < 8) return { error: 'اكتب العنوان بالتفصيل' };
  if (!o.productTitle) return { error: 'المنتج غير معروف' };
  return { order: o };
}

const normAr = (s) => String(s || '').toLowerCase()
  .replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').trim();

// مسوّق variant SKUs look like HT-1392-BLU-BGS (base-color-size).
const COLOR_CODES = {
  'ازرق': 'BLU', 'blue': 'BLU', 'اسود': 'BLK', 'black': 'BLK',
  'ابيض': 'WHT', 'white': 'WHT', 'احمر': 'RED', 'red': 'RED',
  'نبيتي': 'MAR', 'عنابي': 'MAR', 'كحلي': 'NVY', 'navy': 'NVY',
  'بيج': 'BEG', 'beige': 'BEG', 'زيتي': 'OLV', 'olive': 'OLV',
  'موف': 'MUV', 'بنفسجي': 'PUR', 'رمادي': 'GRY', 'gray': 'GRY', 'grey': 'GRY',
  'اخضر': 'GRN', 'green': 'GRN', 'اصفر': 'YEL', 'yellow': 'YEL',
  'بينك': 'PNK', 'وردي': 'PNK', 'pink': 'PNK', 'بني': 'BRN', 'brown': 'BRN',
  'برتقالي': 'ORG', 'orange': 'ORG', 'دهبي': 'GLD', 'ذهبي': 'GLD',
  'فضي': 'SLV', 'تركوازي': 'TRQ', 'فيروزي': 'TRQ', 'سماوي': 'SKY',
  'كشمير': 'CSH', 'جملي': 'CML', 'هافان': 'HAV', 'رصاصي': 'GRY',
};
const SIZE_CODES = {
  'بيج سايز': 'BGS', 'big size': 'BGS', 'bigsize': 'BGS', 'bgs': 'BGS',
  'xxxl': '3XL', '3xl': '3XL', 'xxl': 'XXL', '2xl': 'XXL', 'xl': 'XL',
  'l': 'L', 'm': 'M', 's': 'S', 'xs': 'XS', 'فري سايز': 'FRE', 'free': 'FRE',
};
const codeOf = (map, v) => {
  const n = normAr(v).replace(/\s+/g, ' ');
  if (!n) return '';
  if (map[n]) return map[n];
  const hit = Object.keys(map).find((k) => n.includes(k) || k.includes(n));
  if (hit) return map[hit];
  return /^[a-z0-9 -]+$/i.test(n) ? n.toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
};
export function constructSku(code, color, size) {
  const parts = [String(code || '').trim(), codeOf(COLOR_CODES, color), codeOf(SIZE_CODES, size)].filter(Boolean);
  return parts.length > 1 ? parts.join('-') : '';
}

const msweqHeaders = (key) => ({ Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Accept: 'application/json' });

// Governorate name (as chosen in the store form) -> مسوّق code.
const GOVERNORATES = {
  'القاهره': 'CAI', 'الجيزه': 'GIZ', 'الاسكندريه': 'ALX', 'القليوبيه': 'QAL',
  'الدقهليه': 'DAK', 'الشرقيه': 'SHR', 'الغربيه': 'GHR', 'المنوفيه': 'MNF',
  'البحيره': 'BEH', 'كفر الشيخ': 'KFS', 'دمياط': 'DAM', 'بورسعيد': 'PTS',
  'الاسماعيليه': 'ISM', 'السويس': 'SUZ', 'الفيوم': 'FYM', 'بني سويف': 'BNS',
  'المنيا': 'MNY', 'اسيوط': 'AST', 'سوهاج': 'SHG', 'قنا': 'QEN',
  'الاقصر': 'LUX', 'اسوان': 'ASN', 'البحر الاحمر': 'RED', 'الوادي الجديد': 'WAD',
  'مطروح': 'MAT', 'شمال سيناء': 'NSI', 'جنوب سيناء': 'SSI',
};
export function governorateCode(name) {
  const n = normAr(name).replace(/\s+/g, ' ');
  if (GOVERNORATES[n]) return GOVERNORATES[n];
  const hit = Object.keys(GOVERNORATES).find((k) => n.includes(k) || k.includes(n));
  return hit ? GOVERNORATES[hit] : '';
}

// Resolve the full variant SKU from مسوّق catalog by color/size names.
// Reads return the real catalog in both test and live mode.
async function resolveSku(key, code, color, size) {
  const r = await fetch(`${MSWEQ_BASE}/products/${encodeURIComponent(code)}`, { headers: msweqHeaders(key) });
  if (!r.ok) return null;
  const j = await r.json().catch(() => null);
  const products = (j && Array.isArray(j.products)) ? j.products : [];
  const variants = products.flatMap((p) => (Array.isArray(p.variants) ? p.variants : []));
  if (!variants.length) return null;
  const usable = variants.filter((v) => v && v.sku && v.active !== false && v.available !== false);
  const pool = usable.length ? usable : variants.filter((v) => v && v.sku);
  if (!pool.length) return null;
  const match = (v, want, fields) => !want || fields.some((f) => {
    const got = normAr(v[f]); const w = normAr(want);
    return got && (got === w || got.includes(w) || w.includes(got));
  });
  const hit = pool.find((v) => match(v, color, ['color']) && match(v, size, ['size']))
    || pool.find((v) => match(v, color, ['color']))
    || pool.find((v) => match(v, size, ['size']))
    || pool[0];
  return hit && hit.sku ? String(hit.sku) : null;
}

async function postMsweqOrder(key, body) {
  const r = await fetch(`${MSWEQ_BASE}/orders`, {
    method: 'POST', headers: msweqHeaders(key), body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => null);
  return { ok: r.ok, status: r.status, j };
}

async function sendToMsweq(o) {
  const key = process.env.MSWEQ_API_KEY;
  if (!key) return 'API غير مفعّل (MSWEQ_API_KEY مش موجود) — الطلب محتاج إدخال يدوي';
  if (!o.msweqCode) return 'مفيش كود مسوّق للمنتج — الطلب محتاج إدخال يدوي';
  const gov = governorateCode(o.governorate);
  if (!gov) return `محافظة غير معروفة لمسوّق (${o.governorate}) — الطلب محتاج إدخال يدوي`;
  try {
    const normPhone = (v) => { const d = v.replace(/^\+?20/, '0'); return /^1\d{9}$/.test(d) ? '0' + d : d; };
    const candidates = [];
    const resolved = await resolveSku(key, o.msweqCode, o.color, o.size).catch(() => null);
    if (resolved) candidates.push(resolved);
    const built = constructSku(o.msweqCode, o.color, o.size);
    if (built) candidates.push(built);
    const seen = new Set(); const tries = [];
    let last = null;
    for (const sku of candidates) {
      if (!sku || seen.has(sku)) continue;
      seen.add(sku);
      const body = {
        external_id: o.storeCode || undefined,
        customer_name: o.name,
        customer_phone: normPhone(o.phone),
        ...(o.phone2 ? { customer_phone2: normPhone(o.phone2) } : {}),
        governorate: gov,
        city: o.city,
        address: o.address,
        ...(o.landmark ? { landmark: o.landmark } : {}),
        ...(o.notes ? { notes: o.notes } : {}),
        ...(Number(o.shipping) ? { shipping_fee: Number(o.shipping) } : {}),
        lines: [{ sku, qty: o.qty, unit_price: Number(o.price) || undefined }],
      };
      last = await postMsweqOrder(key, body);
      tries.push(`${sku}:${last.status}`);
      if (last.ok && last.j) {
        if (last.j.test || last.j.would_create) return `اتسجل في مسوّق (تجربة) [SKU ${sku}]`;
        const num = last.j.order && last.j.order.number ? ` برقم ${last.j.order.number}` : '';
        return `اتسجل في مسوّق${num} [SKU ${sku}]`;
      }
      // Only a missing variant justifies trying the next candidate SKU;
      // other validation errors would repeat identically.
      const detail = last && last.j ? JSON.stringify(last.j) : '';
      if (last.status !== 404 && !(last.status === 422 && /sku/i.test(detail))) break;
    }
    console.error('msweq order failed', tries.join(' '), last && last.j);
    const detail = last && last.j ? JSON.stringify(last.j).slice(0, 300) : '';
    return `فشل تسجيل مسوّق (${last ? last.status : '?'}) ${detail} [محاولات: ${tries.join('، ') || 'لا يوجد SKU'}] — الطلب محتاج إدخال يدوي`;
  } catch (e) {
    console.error('msweq order error', e && e.message);
    return 'خطأ اتصال بمسوّق — الطلب محتاج إدخال يدوي';
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    const t = process.env.TELEGRAM_BOT_TOKEN;
    if (!t) return res.status(503).json({ ok: false, error: 'no token', msweq: !!process.env.MSWEQ_API_KEY });
    try {
      const base = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org';
      const r = await fetch(`${base}/bot${t}/getMe`);
      const j = await r.json().catch(() => null);
      const b = j && j.result ? j.result : null;
      return res.status(200).json({ ok: !!b, username: b ? b.username : null, name: b ? b.first_name : null, id: b ? b.id : null, msweq: !!process.env.MSWEQ_API_KEY });
    } catch {
      return res.status(502).json({ ok: false, msweq: !!process.env.MSWEQ_API_KEY });
    }
  }
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};
  if (body.website) return res.status(200).json({ ok: true }); // honeypot
  const { order, error } = validate(body);
  if (error) return res.status(400).json({ ok: false, error });

  const isMsweq = order.platform === 'مسوّق' || !!order.msweqCode;
  const msweq = isMsweq ? await sendToMsweq(order) : '';

  const token = process.env.TELEGRAM_BOT_TOKEN; const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) {
    // Order already recorded on مسوّق counts as success even without Telegram.
    if (msweq.startsWith('اتسجل')) return res.status(200).json({ ok: true, msweq });
    return res.status(503).json({ ok: false, error: 'خدمة الطلبات غير مفعلة دلوقتي، كلمنا على واتساب.' });
  }
  try {
    const base = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org';
    const r = await fetch(`${base}/bot${token}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: buildMessage(order, msweq), disable_web_page_preview: true }),
    });
    const tg = await r.json().catch(() => null);
    if (!r.ok || !tg || tg.ok !== true) {
      console.error('telegram send failed', r.status, tg && tg.description);
      if (msweq.startsWith('اتسجل')) return res.status(200).json({ ok: true, msweq });
      return res.status(502).json({ ok: false, error: 'تعذر إرسال الطلب، جرب تاني أو كلمنا على واتساب.' });
    }
    return res.status(200).json({ ok: true, tg_message_id: tg.result && tg.result.message_id, msweq: msweq || undefined });
  } catch {
    if (msweq.startsWith('اتسجل')) return res.status(200).json({ ok: true, msweq });
    return res.status(502).json({ ok: false, error: 'تعذر إرسال الطلب، جرب تاني أو كلمنا على واتساب.' });
  }
}
