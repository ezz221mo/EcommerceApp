import { Link } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { Grid, Loading } from '../components.jsx';
import { CATEGORIES, BRAND } from '../config.js';

export default function Home() {
  const { products, loading, error } = useStore();
  return (
    <>
      <section className="hero" style={{ backgroundImage: 'linear-gradient(270deg, rgba(15,27,45,.88) 0%, rgba(15,27,45,.55) 55%, rgba(15,27,45,.1) 100%), url(/hero.jpg)' }}>
        <div className="wrap hero-in">
          <span className="pill">ملابس مختارة بسعر حلو</span>
          <h1>لبس شيك وسعره حلو، <em>اختيارنا ليك</em></h1>
          <p>{BRAND} بيجمعلك أحسن وأرخص الملابس من أكبر المتاجر في مكان واحد. اختار اللي يعجبك، اطلبه من الموقع، وهنكلمك على التليفون لتأكيد الطلب. الدفع عند الاستلام.</p>
          <div className="row"><Link to="/products" className="btn lg">تصفح المنتجات</Link><Link to="/about" className="btn lg outline">إزاي بنشتغل؟</Link></div>
        </div>
      </section>
      <section className="trust"><div className="wrap trust-in">{[['✓', 'أسعار مختارة'], ['☎', 'تأكيد الطلب بالتليفون'], ['ج', 'الدفع عند الاستلام'], ['✉', 'واتساب لأي استفسار']].map(([i, t]) => <div key={t}><span>{i}</span>{t}</div>)}</div></section>
      <section className="wrap sec">
        <h2>تسوق حسب القسم</h2>
        <div className="cats">{CATEGORIES.map((c) => <Link key={c.id} className="chip" to={`/products?cat=${c.id}`}>{c.label}</Link>)}</div>
      </section>
      <section className="wrap sec">
        <div className="sec-h"><h2>وصل حديثا</h2><Link to="/products">عرض الكل ←</Link></div>
        {loading ? <Loading /> : error ? <div className="empty">{error}</div> : products.length ? <Grid list={products.slice(0, 8)} /> : <div className="empty">المنتجات الجديدة قريبا. ارجع بعد شوية.</div>}
      </section>
      <section className="wrap sec how">
        {[['١', 'بنختار', 'بنراجع الأسعار في المتاجر ونجيب الأرخص والأحسن.'], ['٢', 'تدوس اطلب أو اشتري', 'بتملا فورم الطلب، أو بتفتحلك صفحة المنتج في المتجر الأصلي.'], ['٣', 'نأكد معاك', 'بنكلمك لتأكيد الطلب، أو بتكمل الشراء من المتجر بنفس سعره.']].map(([n, t, d]) => (
          <div key={n} className="step"><span>{n}</span><h3>{t}</h3><p>{d}</p></div>
        ))}
      </section>
    </>
  );
}
