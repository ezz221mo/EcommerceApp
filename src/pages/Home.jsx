import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { Grid, Loading, Steps, GroupCard, discount } from '../components.jsx';
import { CATEGORIES, BRAND } from '../config.js';
import { ICheck, IPhone, ITruck, IWhatsapp, ITag } from '../icons.jsx';

const TRUST = [[ICheck, 'أسعار مختارة'], [IPhone, 'تأكيد الطلب بالتليفون'], [ITruck, 'الدفع عند الاستلام'], [IWhatsapp, 'واتساب لأي استفسار']];

export default function Home() {
  const { products, loading, error } = useStore();
  const [cat, setCat] = useState('');
  const shown = useMemo(() => (cat ? products.filter((p) => p.category === cat) : products).slice(0, 6), [products, cat]);
  // Strongest offers: biggest discount first; fall back to biggest saving, then newest, so section is never empty.
  const offers = useMemo(() => {
    const scored = [...products].sort((a, b) =>
      (discount(b) - discount(a)) ||
      (((b.oldPrice || 0) - (b.price || 0)) - ((a.oldPrice || 0) - (a.price || 0))) ||
      ((b.createdAt || 0) - (a.createdAt || 0)));
    return scored.slice(0, 4);
  }, [products]);
  const recent = products.slice(0, 8);
  const body = (list, emptyMsg, cols) => (loading ? <Loading /> : error ? <div className="empty">{error}</div> : list.length ? <Grid list={list} cols={cols} /> : <div className="empty">{emptyMsg}</div>);
  return (
    <>
      <section className="hero" style={{ backgroundImage: 'linear-gradient(270deg, rgba(15,27,45,.88) 0%, rgba(15,27,45,.55) 55%, rgba(15,27,45,.1) 100%), url(/hero.jpg)' }}>
        <div className="wrap hero-in">
          <span className="pill">ملابس مختارة بسعر حلو</span>
          <h1>لبس شيك وسعره حلو، <em>اختيارنا ليك</em></h1>
          <p>{BRAND} بيجمعلك ملابس مختارة من المتاجر والمنصات اللي بنشتغل معاها في مكان واحد. اختار اللي يعجبك، اطلبه من الموقع، وهنكلمك على التليفون لتأكيد الطلب.</p>
          <div className="row"><Link to="/products" className="btn lg">تصفح المنتجات</Link><Link to="/about" className="btn lg outline">إزاي بنشتغل؟</Link></div>
        </div>
      </section>
      <section className="trust"><div className="wrap trust-in">{TRUST.map(([I, t]) => <div key={t}><span><I /></span>{t}</div>)}</div></section>

      <section className="wrap sec">
        <div className="sec-h"><h2>تسوق حسب القسم</h2><Link to={cat ? `/products?cat=${cat}` : '/products'} className="more">عرض الكل ←</Link></div>
        <div className="cats scroll">
          <button className={`chip ${!cat ? 'on' : ''}`} onClick={() => setCat('')}>الكل</button>
          {CATEGORIES.map((c) => <button key={c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>{c.label}</button>)}
        </div>
        {body(shown, 'مفيش منتجات في القسم ده لسه. تابعنا، المنتجات بتنزل أول بأول.', 3)}
        <div className="center"><Link to={cat ? `/products?cat=${cat}` : '/products'} className="btn ghost">عرض الكل</Link></div>
      </section>

      <section className="wrap sec offers-sec">
        <div className="sec-h"><h2><ITag /> أقوى العروض</h2><Link to="/products?disc=1" className="more">كل العروض ←</Link></div>
        {loading ? <Loading /> : offers.length ? <Grid list={offers} /> : <div className="empty soft">العروض القوية بتنزل هنا أول ما تتوفر. انضم للجروب وهتعرف أول بأول.</div>}
      </section>

      <section className="wrap sec">
        <div className="sec-h"><h2>المنتجات الحديثة</h2><Link to="/products" className="more">عرض الكل ←</Link></div>
        {body(recent, 'المنتجات الجديدة قريبا. ارجع بعد شوية.')}
      </section>

      <section className="wrap sec">
        <div className="sec-h"><h2>إزاي تطلب؟</h2><Link to="/about" className="more">اعرف أكتر ←</Link></div>
        <Steps />
      </section>

      <section className="wrap sec"><GroupCard /></section>
    </>
  );
}
