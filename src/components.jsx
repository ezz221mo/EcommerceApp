import { Link } from 'react-router-dom';
import { useStore } from './store.jsx';
import { money, catLabel } from './config.js';

export const discount = (p) => (p.oldPrice && p.price && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
export const openAffiliate = (p) => window.open(p.affiliateUrl, '_blank', 'noopener,noreferrer');

export function ProductCard({ p }) {
  const { favs, toggleFav, cart, toggleCart } = useStore();
  const d = discount(p);
  return (
    <article className="card">
      <Link to={`/products/${p.id}`} className="imgw">
        <img src={p.image} alt={p.title} loading="lazy" />
        {d > 0 && <span className="badge">-{d}%</span>}
        {p.store && <span className="store">{p.store}</span>}
      </Link>
      <button className={`fav ${favs.includes(p.id) ? 'on' : ''}`} onClick={() => toggleFav(p.id)} aria-label="مفضلة">{favs.includes(p.id) ? '♥' : '♡'}</button>
      <div className="cb">
        <span className="cat">{catLabel(p.category)}</span>
        <Link to={`/products/${p.id}`}><h3>{p.title}</h3></Link>
        <div className="price"><b>{money(p.price)}</b>{p.oldPrice > p.price && <s>{money(p.oldPrice)}</s>}</div>
        <div className="row">
          <button className="btn sm" onClick={() => openAffiliate(p)}>اشتري الآن</button>
          <button className={`btn sm ghost ${cart.includes(p.id) ? 'on' : ''}`} onClick={() => toggleCart(p.id)} aria-label="السلة">{cart.includes(p.id) ? '✓' : '+'} 🛍</button>
        </div>
      </div>
    </article>
  );
}
export function Grid({ list }) {
  return <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>;
}
export function Loading() { return <div className="wrap empty">جاري التحميل...</div>; }
