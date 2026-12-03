import { Link } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { money } from '../config.js';
import { openAffiliate } from '../components.jsx';

export default function Cart() {
  const { products, cart, toggleCart, setCart } = useStore();
  const items = cart.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const total = items.reduce((s, p) => s + (p.price || 0), 0);
  return (
    <div className="wrap sec">
      <h1 className="ph">السلة</h1>
      {!items.length ? <div className="empty"><p>السلة فاضية.</p><Link className="btn" to="/products">تصفح المنتجات</Link></div> : (
        <>
          <p className="note">كل منتج بيتشترى من متجره الأصلي، فدوس "اشتري" على كل منتج لوحده.</p>
          <div className="list">
            {items.map((p) => (
              <div className="li" key={p.id}>
                <Link to={`/products/${p.id}`}><img src={p.image} alt="" /></Link>
                <div className="li-i"><Link to={`/products/${p.id}`}><h3>{p.title}</h3></Link><span className="cat">{p.store}</span><b>{money(p.price)}</b>
                  {p.couponCode && <small>كوبون: <code>{p.couponCode}</code></small>}</div>
                <div className="li-a"><button className="btn sm" onClick={() => openAffiliate(p)}>اشتري</button><button className="x" onClick={() => toggleCart(p.id)}>حذف</button></div>
              </div>
            ))}
          </div>
          <div className="sum"><span>الإجمالي التقريبي</span><b>{money(total)}</b><button className="btn ghost sm" onClick={() => setCart([])}>تفريغ السلة</button></div>
        </>
      )}
    </div>
  );
}
