import { useParams, Link } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { Loading, discount } from '../components.jsx';
import { money, catLabel, platformOf, PHONE_INTL } from '../config.js';

export default function ProductDetail() {
  const { id } = useParams();
  const { products, loading, favs, toggleFav, cart, toggleCart, say, buy } = useStore();
  if (loading) return <Loading />;
  const p = products.find((x) => x.id === id);
  if (!p) return <div className="wrap empty"><h2>المنتج مش موجود</h2><Link className="btn" to="/products">رجوع للمنتجات</Link></div>;
  const d = discount(p);
  const copy = () => { navigator.clipboard?.writeText(p.couponCode); say('اتنسخ الكوبون'); };
  return (
    <div className="wrap sec detail">
      <div className="dimg"><img src={p.image} alt={p.title} />{d > 0 && <span className="badge">-{d}%</span>}</div>
      <div className="dinfo">
        <span className="cat">{catLabel(p.category)}{p.store ? ` · ${p.store}` : ''}</span>
        <h1>{p.title}</h1>
        <div className="price big"><b>{money(p.price)}</b>{p.oldPrice > p.price && <s>{money(p.oldPrice)}</s>}</div>
        {p.description && <p className="desc">{p.description}</p>}
        {p.couponCode && <div className="coupon"><span>كوبون خصم:</span><code>{p.couponCode}</code><button onClick={copy}>نسخ</button></div>}
        <div className="row"><button className="btn lg" onClick={() => buy(p)}>{platformOf(p.store).mode === 'form' ? 'اطلب الآن' : `اشتري من ${p.store || 'المتجر'}`}</button>
          {platformOf(p.store).mode === 'form' && <a className="btn wa" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${PHONE_INTL}?text=${encodeURIComponent('عايز أطلب: ' + p.title)}`}>واتساب</a>}</div>
        <div className="row">
          <button className={`btn ghost ${cart.includes(p.id) ? 'on' : ''}`} onClick={() => toggleCart(p.id)}>{cart.includes(p.id) ? 'في السلة ✓' : 'أضف للسلة'}</button>
          <button className={`btn ghost ${favs.includes(p.id) ? 'on' : ''}`} onClick={() => toggleFav(p.id)}>{favs.includes(p.id) ? '♥ في المفضلة' : '♡ أضف للمفضلة'}</button>
        </div>
        <p className="note">الشراء بيتم من موقع المتجر الأصلي. السعر والتوفر ممكن يتغيروا هناك.</p>
      </div>
    </div>
  );
}
