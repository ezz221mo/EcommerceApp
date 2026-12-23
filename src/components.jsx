import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from './store.jsx';
import { money, catLabel } from './config.js';
import { discountOf } from './lib.js';
import { IHeart, IBag, ICheck, IWhatsapp, IUsers, IChevron } from './icons.jsx';
import { WHATSAPP_GROUP_URL, PHONE_INTL } from './config.js';
export const discount = discountOf;

export function ProductCard({ p, eager }) {
  const { favs, toggleFav, cart, toggleCart, buy } = useStore();
  const d = discount(p); const fav = favs.includes(p.id); const inCart = cart.includes(p.id);
  return (
    <article className="card">
      <Link to={`/products/${p.id}`} className="imgw">
        <img src={p.image} alt={p.title} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : 'low'} />
        {d > 0 && <span className="badge">خصم {d}%</span>}
      </Link>
      <button className={`fav ${fav ? 'on' : ''}`} onClick={() => toggleFav(p.id)} aria-label={fav ? 'شيل من المفضلة' : 'أضف للمفضلة'}><IHeart on={fav} /></button>
      <div className="cb">
        <span className="cat">{catLabel(p.category)}</span>
        <Link to={`/products/${p.id}`}><h3>{p.title}</h3></Link>
        <div className="price"><b>{money(p.price)}</b>{p.oldPrice > p.price && <s>{money(p.oldPrice)}</s>}</div>
        <div className="acts">
          <button className="btn sm grow" onClick={() => buy(p)}>اطلب الآن</button>
          <button className={`sq ${inCart ? 'on' : ''}`} onClick={() => toggleCart(p.id)} aria-label={inCart ? 'شيل من السلة' : 'أضف للسلة'}>{inCart ? <ICheck /> : <IBag />}</button>
        </div>
      </div>
    </article>
  );
}
export function Grid({ list, cols }) {
  return <div className={`grid ${cols === 3 ? 'g3' : ''}`}>{list.map((p, i) => <ProductCard key={p.id} p={p} eager={i < 4} />)}</div>;
}
export function Loading() { return <div className="wrap empty">جاري التحميل...</div>; }

export const STEPS = [
  ['اختار اللي عجبك', 'افتح المنتج وشوف الصور والمقاسات والألوان والمواصفات كلها قبل ما تقرر.'],
  ['دوس "اطلب الآن"', 'اكتب بياناتك في فورم قصير: الاسم والتليفون والمحافظة والمدينة والعنوان، والطلب بيتسجل على طول.'],
  ['حد بيكلمك يأكد', 'بنتصل بيك على التليفون نأكد المقاس واللون والعنوان قبل أي حاجة.'],
  ['الطلب يوصلك', 'الشحن لحد بابك والدفع عند الاستلام، وبتفتح الطلب وتتأكد منه قبل ما تدفع.'],
];
export function Steps() {
  return (
    <div className="steps">
      {STEPS.map(([t, d], i) => (
        <div key={t} className="step"><span className="sn">{i + 1}</span><h3>{t}</h3><p>{d}</p></div>
      ))}
    </div>
  );
}
export function GroupCard() {
  return (
    <div className="gcard">
      <div className="gi"><IUsers /></div>
      <div className="gt"><h3>انضم لجروب لبّيس على واتساب</h3><p>للتحديثات والمتابعة: العروض الجديدة، المنتجات اللي نزلت، وأي تعليمات تخص طلبك.</p></div>
      {WHATSAPP_GROUP_URL ? <a className="btn wa" href={WHATSAPP_GROUP_URL} target="_blank" rel="noopener noreferrer"><IWhatsapp /> انضم للجروب</a>
        : <a className="btn wa" href={`https://wa.me/${PHONE_INTL}`} target="_blank" rel="noopener noreferrer"><IWhatsapp /> كلمنا على واتساب</a>}
    </div>
  );
}
export function Faq({ items }) {
  return (
    <div className="faq">
      {items.map(([q, a]) => (
        <details key={q}><summary>{q}<IChevron /></summary><p>{a}</p></details>
      ))}
    </div>
  );
}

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
        {cur.t === 'img' ? <img src={cur.u} alt={p.title} decoding="async" fetchPriority="high" /> : yt(cur.u)
          ? <iframe className="gv" src={yt(cur.u)} title={p.title} allowFullScreen />
          : <video className="gv" src={cur.u} controls playsInline preload="metadata" />}
        {d > 0 && <span className="badge">-{d}%</span>}
      </div>
      {media.length > 1 && (
        <div className="thumbs">
          {media.map((m, k) => (
            <button key={k} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={m.t === 'vid' ? 'فيديو' : 'صورة'}>
              {m.t === 'img' ? <img src={m.u} alt="" loading="lazy" decoding="async" /> : <span className="pv">▶</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
