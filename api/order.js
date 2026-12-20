// Vercel serverless function: receives an order from the store form and sends it to Telegram.
// Secrets come only from env vars: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (optional TELEGRAM_API_BASE for tests).
const clean = (v, max = 300) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const PHONE = /^(?:\+?20|0)?1[0125]\d{8}$/;

export function buildMessage(o) {
  const L = [
    '🛍 طلب جديد من لبّيس',
    `المنصة: ${o.platform || '-'}`,
    `المنتج: ${o.productTitle}`,
    `السعر: ${o.price || '-'} ج.م  × الكمية: ${o.qty}`,
    o.shipping ? `الشحن: ${o.shipping} ج.م` : '',
    o.total ? `الإجمالي عند الاستلام: ${o.total} ج.م` : '',
    o.size ? `المقاس: ${o.size}` : '',
    o.color ? `اللون: ${o.color}` : '',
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
    price: clean(b.price, 20), shipping: clean(b.shipping, 10), total: clean(b.total, 20), storeCode: clean(b.storeCode, 30), affiliateUrl: /^https?:\/\//i.test(String(b.affiliateUrl || '')) ? clean(b.affiliateUrl, 500) : '',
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

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    const t = process.env.TELEGRAM_BOT_TOKEN;
    if (!t) return res.status(503).json({ ok: false, error: 'no token' });
    try {
      const base = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org';
      const r = await fetch(`${base}/bot${t}/getMe`);
      const j = await r.json().catch(() => null);
      const b = j && j.result ? j.result : null;
      return res.status(200).json({ ok: !!b, username: b ? b.username : null, name: b ? b.first_name : null, id: b ? b.id : null });
    } catch {
      return res.status(502).json({ ok: false });
    }
  }
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};
  if (body.website) return res.status(200).json({ ok: true }); // honeypot: pretend success
  const { order, error } = validate(body);
  if (error) return res.status(400).json({ ok: false, error });
  const token = process.env.TELEGRAM_BOT_TOKEN; const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return res.status(503).json({ ok: false, error: 'خدمة الطلبات غير مفعلة دلوقتي، كلمنا على واتساب.' });
  try {
    const base = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org';
    const r = await fetch(`${base}/bot${token}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: buildMessage(order), disable_web_page_preview: true }),
    });
    const tg = await r.json().catch(() => null);
    if (!r.ok || !tg || tg.ok !== true) {
      console.error('telegram send failed', r.status, tg && tg.description);
      return res.status(502).json({ ok: false, error: 'تعذر إرسال الطلب، جرب تاني أو كلمنا على واتساب.' });
    }
    return res.status(200).json({ ok: true, tg_message_id: tg.result && tg.result.message_id });
  } catch {
    return res.status(502).json({ ok: false, error: 'تعذر إرسال الطلب، جرب تاني أو كلمنا على واتساب.' });
  }
}
