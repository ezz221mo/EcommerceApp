import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from './store.jsx';
import { money, catLabel } from './config.js';

export const discount = (p) => (p.oldPrice && p.price && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);

export function ProductCard({ p }) {
  const { favs, toggleFav, cart, toggleCart, buy } = useStore();
  const d = discount(p);
  return (
    <article className="card">
      <Link to={`/products/${p.id}`} className="imgw">
        <img src={p.image} alt={p.title} loading="lazy" />
        {d > 0 && <span className="badge">-{d}%</span>}
      </Link>
      <button className={`fav ${favs.includes(p.id) ? 'on' : ''}`} onClick={() => toggleFav(p.id)} aria-label="مفضلة">{favs.includes(p.id) ? '♥' : '♡'}</button>
      <div className="cb">
        <span className="cat">{catLabel(p.category)}</span>
        <Link to={`/products/${p.id}`}><h3>{p.title}</h3></Link>
        <div className="price"><b>{money(p.price)}</b>{p.oldPrice > p.price && <s>{money(p.oldPrice)}</s>}</div>
        <div className="row">
          <button className="btn sm" onClick={() => buy(p)}>اطلب الآن</button>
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

const lines = (v) => (Array.isArray(v) ? v : String(v || '').split(/\r?\n/)).map((x) => String(x).trim()).filter((x) => /^https?:\/\//i.test(x));
export function mediaOf(p) {
  const imgs = [...new Set([p.image, ...lines(p.images)].filter(Boolean))];
  const vids = [...new Set(lines(p.videos))];
  return [...imgs.map((u) => ({ t: 'img', u })), ...vids.map((u) => ({ t: 'vid', u }))];
}
const yt = (u) => { const m = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/); return m ? `https://www.youtube.com/embed/${m[1]}` : ''; };
export function Gallery({ p }) {
  const media = mediaOf(p); const [i, setI] = useState(0);
  const cur = media[Math.min(i, media.length - 1)] || { t: 'img', u: p.image };
  const d = discount(p);
  return (
    <div className="gal">
      <div className="dimg">
        {cur.t === 'img' ? <img src={cur.u} alt={p.title} /> : yt(cur.u)
          ? <iframe className="gv" src={yt(cur.u)} title={p.title} allowFullScreen />
          : <video className="gv" src={cur.u} controls playsInline preload="metadata" />}
        {d > 0 && <span className="badge">-{d}%</span>}
      </div>
      {media.length > 1 && (
        <div className="thumbs">
          {media.map((m, k) => (
            <button key={k} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={m.t === 'vid' ? 'فيديو' : 'صورة'}>
              {m.t === 'img' ? <img src={m.u} alt="" loading="lazy" /> : <span className="pv">▶</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
