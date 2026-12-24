// Vercel serverless: مسوّق catalog sync for لبيس.
// Fetches every product from مسوّق Partner API (env MSWEQ_API_KEY), normalizes
// to the store product shape with عز pricing rule (selling = base + 200 EGP),
// and serves it with CDN cache (1h fresh, 1d stale) so new/updated مسوّق
// products appear in the store automatically with no manual entry and no
// extra cost. A daily Vercel cron (vercel.json) warms this endpoint.
// The frontend merges this list with Firestore products by مسوّق code:
// catalog data wins for price/stock/title/image, Firestore-only items stay.
const MSWEQ_BASE = process.env.MSWEQ_API_BASE || 'https://msweq.com/api/partner/v1';
export const MARGIN = 200;

const num = (v) => {
  const n = Number(String(v ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
};
const str = (v, max = 500) => String(v ?? '').trim().slice(0, max);
const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const uniq = (list) => [...new Set(list.filter(Boolean))];

function imageUrls(p) {
  const raw = [
    ...arr(p.images), ...arr(p.photos), ...arr(p.gallery),
    p.image, p.image_url, p.photo, p.thumbnail, p.cover,
  ];
  return uniq(raw.map((x) => str(typeof x === 'object' && x ? (x.url || x.src || x.image) : x, 1000))
    .filter((u) => /^https?:\/\//i.test(u)));
}

function categoryOf(p, title) {
  const hay = `${str(p.category?.name || p.category || p.category_name)} ${title}`;
  if (/اطفال|أطفال|بناتي|ولادي|kids|children/i.test(hay)) return 'kids';
  if (/رجالي|رجال|men|male/i.test(hay)) return 'men';
  if (/حريمي|نسائي|نساء|women|female|ladies/i.test(hay)) return 'women';
  return 'women';
}

export function normalizeProduct(p) {
  if (!p || typeof p !== 'object') return null;
  const variants = arr(p.variants);
  const code = str(p.code || p.sku || p.product_code || p.id, 60);
  const title = str(p.name || p.title || p.product_name, 200);
  if (!code || !title) return null;
  const basePrice = num(p.base_price ?? p.basePrice ?? p.cost_price ?? p.wholesale_price
    ?? p.price ?? variants[0]?.base_price ?? variants[0]?.price);
  if (!basePrice) return null;
  const images = imageUrls(p);
  const colors = uniq(variants.map((v) => str(v?.color, 60)));
  const sizes = uniq(variants.map((v) => str(v?.size, 60)));
  const stockValues = variants.map((v) => num(v?.stock ?? v?.quantity ?? v?.qty ?? v?.inventory));
  const stock = stockValues.some((v) => v !== null)
    ? stockValues.reduce((a, b) => a + (b || 0), 0)
    : num(p.stock ?? p.quantity ?? p.qty ?? p.inventory);
  const available = p.active !== false && p.available !== false
    && (!variants.length || variants.some((v) => v && v.active !== false && v.available !== false))
    && (stock === null || stock > 0);
  return {
    id: `msweq-${code}`,
    msweqCode: code,
    title,
    description: str(p.description || p.details || p.desc, 2000),
    category: categoryOf(p, title),
    type: 'affiliate',
    store: 'مسوّق',
    basePrice,
    price: basePrice + MARGIN,
    oldPrice: basePrice + 400,
    image: images[0] || '',
    images,
    colors: colors.length ? colors : arr(p.colors).map((c) => str(c?.name || c, 60)).filter(Boolean),
    sizes: sizes.length ? sizes : arr(p.sizes).map((s) => str(s?.name || s, 60)).filter(Boolean),
    stock,
    active: available,
    syncedFromMsweq: true,
  };
}

export function dedupeCatalog(list) {
  const seen = new Set(); const out = [];
  for (const p of list) {
    if (!p || seen.has(p.msweqCode)) continue;
    seen.add(p.msweqCode); out.push(p);
  }
  return out;
}

async function fetchAllProducts(key) {
  const all = [];
  let cursor = '';
  for (let page = 0; page < 100; page += 1) {
    const url = `${MSWEQ_BASE}/products?limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
    const r = await fetch(url, {
      headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
    });
    if (!r.ok) throw new Error(`msweq products ${r.status}`);
    const j = await r.json().catch(() => null);
    const items = arr(j?.products || j?.data || j?.items || j);
    all.push(...items);
    cursor = str(j?.next_cursor || j?.cursor || j?.pagination?.next_cursor, 500);
    if (!cursor || !items.length) break;
  }
  return all;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'method' });
  const key = process.env.MSWEQ_API_KEY;
  if (!key) return res.status(503).json({ ok: false, error: 'MSWEQ_API_KEY missing', products: [] });
  try {
    const raw = await fetchAllProducts(key);
    const products = dedupeCatalog(raw.map(normalizeProduct).filter(Boolean));
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    const debug = /[?&]debug=1/.test(req.url || '')
      ? { firstKeys: raw[0] ? Object.keys(raw[0]) : [], variantKeys: raw[0]?.variants?.[0] ? Object.keys(raw[0].variants[0]) : [] }
      : undefined;
    return res.status(200).json({
      ok: true, count: products.length, sourceCount: raw.length,
      syncedAt: new Date().toISOString(), products, debug,
    });
  } catch (e) {
    console.error('msweq catalog sync failed', e && e.message);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ ok: false, error: 'catalog sync failed', products: [] });
  }
}
