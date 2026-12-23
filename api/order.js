// Vercel serverless function: receives an order from the store form.
// مسوّق products: creates the order via مسوّق API (env MSWEQ_API_KEY; MSWEQ_TEST=1 for test mode),
// then also notifies Telegram (env TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID). Other platforms: Telegram only.
// Secrets come only from env vars. MSWEQ_SIGNING_SECRET is for verifying مسوّق webhooks (not used here).
const clean = (v, max = 300) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const PHONE = /^(?:\+?20|0)?1[0125]\d{8}$/;
const MSWEQ_BASE = process.env.MSWEQ_API_BASE || 'https://msweq.com/api/v1';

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

// Resolve the full variant SKU (e.g. HT-1392-BLU-BGS) from مسوّق catalog by color/size names.
async function resolveSku(key, code, color, size) {
  const r = await fetch(`${MSWEQ_BASE}/products/${encodeURIComponent(code)}/`, { headers: { 'X-Api-Key': key } });
  if (!r.ok) return null;
  const j = await r.json().catch(() => null);
  const p = j && (j.product || j.data || j);
  const variants = (p && (p.variants || p.skus)) || [];
  if (!variants.length) return null;
  const match = (v, want, fields) => !want || fields.some((f) => normAr(v[f]) === normAr(want) || normAr(v[f]).includes(normAr(want)));
  const hit = variants.find((v) => match(v, color, ['color', 'color_name']) && match(v, size, ['size', 'size_label', 'label']))
    || variants.find((v) => match(v, color, ['color', 'color_name']))
    || variants[0];
  return hit && (hit.sku || hit.code) ? String(hit.sku || hit.code) : null;
}

async function sendToMsweq(o) {
  const key = process.env.MSWEQ_API_KEY;
  if (!key) return 'API غير مفعّل (MSWEQ_API_KEY مش موجود) — الطلب محتاج إدخال يدوي';
  if (!o.msweqCode) return 'مفيش كود مسوّق للمنتج — الطلب محتاج إدخال يدوي';
  try {
    // In test mode مسوّق catalog returns demo products, so resolving a real
    // product's variant SKU fails before the test order is ever sent.
    // Fall back to the base code so the test:true order reaches مسوّق and
    // its validation response (logged + in Telegram) shows the real issue.
    const sku = (await resolveSku(key, o.msweqCode, o.color, o.size)) || o.msweqCode;
    const normPhone = (v) => { const d = v.replace(/^\+?20/, '0'); return /^1\d{9}$/.test(d) ? '0' + d : d; };
    const phone = normPhone(o.phone);
    const body = {
      sku, qty: o.qty, selling_price: Number(o.price) || undefined,
      customer: {
        name: o.name, phone, governorate: o.governorate, city: o.city, address: o.address,
        landmark: o.landmark || undefined, alt_phone: o.phone2 ? normPhone(o.phone2) : undefined,
        notes: o.notes || undefined,
      },
      ...(process.env.MSWEQ_TEST === '1' ? { test: true } : {}),
    };
    const r = await fetch(`${MSWEQ_BASE}/orders/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Api-Key': key },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => null);
    if (r.ok && j) return `اتسجل في مسوّق${j.order_number ? ` برقم ${j.order_number}` : ''}${body.test ? ' (تجربة)' : ''}`;
    console.error('msweq order failed', r.status, j);
    const detail = j ? JSON.stringify(j).slice(0, 300) : '';
    return `فشل تسجيل مسوّق (${r.status}) ${detail} — الطلب محتاج إدخال يدوي`;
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
