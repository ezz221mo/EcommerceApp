import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { Grid, Loading, Steps, GroupCard, discount } from '../components.jsx';
import { CATEGORIES, BRAND } from '../config.js';
import { ICheck, IPhone, ITruck, IWhatsapp, ITag } from '../icons.jsx';

const TRUST = [[ICheck, 'مواصفات كاملة'], [IPhone, 'تأكيد الطلب بالتليفون'], [ITruck, 'استلام من الفرع أو شحن'], [IWhatsapp, 'واتساب لأي استفسار']];

export default function Home() {
  const { products, loading, error } = useStore();
  const [cat, setCat] = useState('');
  const shown = useMemo(() => (cat ? products.filter((p) => p.category === cat) : products).slice(0, 6), [products, cat]);
  const offers = useMemo(() => products.filter((p) => discount(p) > 0).sort((a, b) => discount(b) - discount(a)).slice(0, 4), [products]);
  const recent = products.slice(0, 8);
  const body = (list, emptyMsg, cols) => (loading ? <Loading /> : error ? <div className="empty">{error}</div> : list.length ? <Grid list={list} cols={cols} /> : <div className="empty">{emptyMsg}</div>);
  return (
    <>
      <section className="hero" style={{ backgroundImage: 'linear-gradient(270deg, rgba(11,18,32,.9) 0%, rgba(11,18,32,.6) 55%, rgba(11,18,32,.15) 100%), url(/hero.jpg)' }}>
        <div className="wrap hero-in">
          <span className="pill">Laptops &amp; Hardware</span>
          <h1>Laptops وWorkstations، <em>بمواصفات مكتوبة بالكامل</em></h1>
          <p>{BRAND} بيجمعلك أجهزة من موردين مختلفين في مكان واحد: المواصفات كاملة، والسعر واضح، ومفيش حاجة مخفية. اطلب من الموقع وهنكلمك نأكد التفاصيل قبل أي حاجة.</p>
          <div className="row"><Link to="/products" className="btn lg">تصفح الأجهزة</Link><Link to="/about" className="btn lg outline">إزاي بنشتغل؟</Link></div>
        </div>
      </section>
      <section className="trust"><div className="wrap trust-in">{TRUST.map(([I, t]) => <div key={t}><span><I /></span>{t}</div>)}</div></section>

      <section className="wrap sec">
        <div className="sec-h"><h2>تسوق حسب القسم</h2><Link to={cat ? `/products?cat=${cat}` : '/products'} className="more">عرض الكل ←</Link></div>
        <div className="cats scroll">
          <button className={`chip ${!cat ? 'on' : ''}`} onClick={() => setCat('')}>الكل</button>
          {CATEGORIES.map((c) => <button key={c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>{c.label}</button>)}
        </div>
        {body(shown, 'مفيش أجهزة في القسم ده لسه. تابعنا، الجديد بينزل أول بأول.', 3)}
        <div className="center"><Link to={cat ? `/products?cat=${cat}` : '/products'} className="btn ghost">عرض الكل</Link></div>
      </section>

      <section className="wrap sec offers-sec">
        <div className="sec-h"><h2><ITag /> عروض بسعر أقل</h2><Link to="/products?disc=1" className="more">كل العروض ←</Link></div>
        {loading ? <Loading /> : offers.length ? <Grid list={offers} /> : <div className="empty soft">لما ينزل جهاز بسعر أقل من سعره الأصلي هتلاقيه هنا. انضم للجروب وهتعرف أول بأول.</div>}
      </section>

      <section className="wrap sec">
        <div className="sec-h"><h2>أحدث الإضافات</h2><Link to="/products" className="more">عرض الكل ←</Link></div>
        {body(recent, 'الأجهزة الجديدة قريبا. ارجع بعد شوية.')}
      </section>

      <section className="wrap sec">
        <div className="sec-h"><h2>إزاي تطلب؟</h2><Link to="/about" className="more">اعرف أكتر ←</Link></div>
        <Steps />
      </section>

      <section className="wrap sec"><GroupCard /></section>
    </>
  );
}
