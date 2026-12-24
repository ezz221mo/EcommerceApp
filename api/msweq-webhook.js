// مسوّق webhook receiver: verifies X-Msweq-Signature (t=...,v1=...),
// HMAC-SHA256 with MSWEQ_SIGNING_SECRET over "<t>." + rawBody, then forwards
// a short summary to Telegram (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID).
import crypto from 'node:crypto';

export const config = { api: { bodyParser: false } };

const seen = new Set(); // best-effort dedupe within a warm instance

async function readRaw(req) {
  const chunks = [];
  for await (const c of req) chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c));
  return Buffer.concat(chunks);
}

function verify(header, raw, secret) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(String(header).split(',').map((kv) => {
    const i = kv.indexOf('=');
    return i > 0 ? [kv.slice(0, i).trim(), kv.slice(i + 1).trim()] : [kv.trim(), ''];
  }));
  const t = Number(parts.t);
  if (!t || !parts.v1) return false;
  if (Math.abs(Date.now() / 1000 - t) > 300) return false;
  const expected = crypto.createHmac('sha256', secret)
    .update(`${parts.t}.`).update(raw).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(parts.v1);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function notifyTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  const base = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org';
  await fetch(`${base}/bot${token}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
  }).catch(() => null);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ ok: true, webhook: 'msweq' });
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });

  const raw = await readRaw(req);
  const secret = process.env.MSWEQ_SIGNING_SECRET;
  if (!verify(req.headers['x-msweq-signature'], raw, secret)) {
    return res.status(401).json({ ok: false, error: 'bad signature' });
  }

  let j = {};
  try { j = JSON.parse(raw.toString('utf8')); } catch { /* keep {} */ }
  const id = String(j.id || j.event_id || '');
  if (id) {
    if (seen.has(id)) return res.status(200).json({ ok: true, duplicate: true });
    seen.add(id);
    if (seen.size > 500) seen.clear();
  }

  const event = String(j.event || j.type || '');
  // Only order events go to Telegram; stock/product noise is acknowledged silently.
  if (!event.startsWith('order')) {
    return res.status(200).json({ ok: true, ignored: event || 'unknown' });
  }
  const order = j.order || j.data?.order || {};
  const number = order.number || j.order_number || j.number || '';
  const status = order.status || j.status || '';
  const external = order.external_id || j.external_id || '';
  const lines = [
    '🔔 تحديث من مسوّق',
    `الحدث: ${event}`,
    number ? `رقم الطلب: ${number}` : '',
    external ? `رقم الطلب في المتجر: ${external}` : '',
    status ? `الحالة: ${status}` : '',
  ].filter(Boolean).join('\n');

  // Respond quickly; Telegram forward is best-effort.
  res.status(200).json({ ok: true });
  await notifyTelegram(lines);
}
