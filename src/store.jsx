import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase.js';
import { money, platformOf, PHONE_INTL } from './config.js';
import { applyMsweq, dedupeProducts } from './msweq.js';
import { track, trackVisit } from './track.js';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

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
      const snap = await getDocs(collection(db, 'products'));
      // Normalize مسوّق code + price (base + 200) and drop duplicate listings.
      const list = dedupeProducts(
        snap.docs.map((d) => applyMsweq({ id: d.id, ...d.data() }))
          .filter((p) => p.type === 'affiliate' && p.active !== false),
      );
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
