import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase.js';
import { money, platformOf, PHONE_INTL } from './config.js';
import { applyMsweq, dedupeProducts } from './msweq.js';
import { track, trackVisit } from './track.js';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

// مسوّق auto-sync: /api/catalog serves the live مسوّق catalog (CDN-cached 1h).
// Merge by مسوّق code: synced data wins for price/stock/title/image so new
// products appear and existing ones update automatically, with no duplicates.
// Firestore-only products (other platforms / manual) are kept as-is.
async function fetchCatalog() {
  try {
    const r = await fetch('/api/catalog');
    if (!r.ok) return [];
    const j = await r.json().catch(() => null);
    return Array.isArray(j?.products) ? j.products : [];
  } catch { return []; }
}

// عز rule: immodest women's items never show, even if an old Firestore
// listing matches (catalog API already filters مسوّق side).
const BLOCKED_RE = /بيجام|(^|\s)كاش\s|روب\s|حمالات|أوف\s*شولدر|هوت\s*شورت|فستان\s*بيتي|قميص\s*نوم|قمصان\s*نوم|لانجري|لانجيري|بيبي\s*دول|ملابس\s*داخلي|ساتان\s*نوم|برا\b|بانتي|اندر\s*وير|كلوت|صدري[ةه]|كورسيه|مايوه|بكيني|lingerie|nightgown|babydoll|underwear|pant(y|ies)|thong|\bbra\b|sleepwear|nightwear|bikini|swimwear/i;
export const isBlockedProduct = (p) => BLOCKED_RE.test(`${p?.title || ''} ${p?.description || ''} ${p?.category || ''}`);

export function mergeCatalog(firestoreList, catalogList) {
  const byCode = new Map();
  for (const p of catalogList) if (p.msweqCode) byCode.set(String(p.msweqCode), p);
  const merged = firestoreList.map((p) => {
    const synced = p.msweqCode ? byCode.get(String(p.msweqCode)) : null;
    if (!synced) return p;
    byCode.delete(String(p.msweqCode));
    return {
      ...p,
      title: synced.title || p.title,
      description: synced.description || p.description,
      category: synced.category || p.category,
      basePrice: synced.basePrice,
      price: synced.price,
      oldPrice: synced.oldPrice,
      image: synced.image || p.image,
      images: synced.images?.length ? synced.images : p.images,
      colors: synced.colors?.length ? synced.colors : p.colors,
      sizes: synced.sizes?.length ? synced.sizes : p.sizes,
      stock: synced.stock,
      active: synced.active,
      syncedFromMsweq: true,
    };
  });
  // Remaining catalog items are new مسوّق products: add them automatically.
  return [...merged, ...byCode.values()];
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cart, setCart] = useState(() => load('kx_cart', []));
  const [favs, setFavs] = useState(() => load('kx_favs', []));
  const [toast, setToast] = useState('');
  const [orderFor, setOrderFor] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [snap, catalog] = await Promise.all([
        getDocs(collection(db, 'products')),
        fetchCatalog(),
      ]);
      // Normalize مسوّق code + price (base + 200) and drop duplicate listings.
      const firestoreList = snap.docs.map((d) => applyMsweq({ id: d.id, ...d.data() }))
        .filter((p) => p.type === 'affiliate' && p.active !== false);
      const list = dedupeProducts(mergeCatalog(firestoreList, catalog))
        .filter((p) => p.active !== false && !isBlockedProduct(p));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setProducts(list); setError('');
    } catch (e) { setError('تعذر تحميل المنتجات، حاول مرة تانية.'); }
    setLoading(false);
  }, []);
  useEffect(() => { refresh(); trackVisit(); }, [refresh]);
  useEffect(() => { localStorage.setItem('kx_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('kx_favs', JSON.stringify(favs)); }, [favs]);
  const say = (m) => { setToast(m); setTimeout(() => setToast(''), 2200); };

  const toggleCart = (id) => setCart((c) => { const has = c.includes(id); say(has ? 'اتشالت من السلة' : 'اتضافت للسلة'); return has ? c.filter((x) => x !== id) : [...c, id]; });
  const toggleFav = (id) => setFavs((f) => { const has = f.includes(id); say(has ? 'اتشالت من المفضلة' : 'اتضافت للمفضلة'); return has ? f.filter((x) => x !== id) : [...f, id]; });

  const openWa = (p) => {
    const plat = platformOf(p.store);
    const msg = `عايز أطلب: ${p.title}\nالسعر: ${money(p.price)}\nالمنصة: ${plat.label}`;
    window.open(`https://wa.me/${PHONE_INTL}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const buy = (p) => {
    track('clicks', p.id);
    const plat = platformOf(p.store);
    if (plat.mode === 'form' || plat.mode === 'both') { setOrderFor(p); return; }
    if (plat.mode === 'whatsapp') { openWa(p); return; }
    window.open(p.affiliateUrl, '_blank', 'noopener,noreferrer');
  };
  const buyWa = (p) => { track('clicks', p.id); openWa(p); };

  return (
    <Ctx.Provider value={{ buy, buyWa, orderFor, setOrderFor, products, loading, error, refresh, cart, favs, toggleCart, toggleFav, setCart, say }}>
      {children}
      {toast && <div className="toast">{toast}</div>}
    </Ctx.Provider>
  );
}
