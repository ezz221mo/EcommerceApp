import { useParams, Link } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { useEffect } from 'react';
import { track } from '../track.js';
import { Loading, Gallery, Grid, discount } from '../components.jsx';
import { money, catLabel, platformOf, PHONE_INTL } from '../config.js';
import { splitList, linesOf, specsOf, sizeSort, swatch } from '../lib.js';
import { enTerms, enSpecKey, introText, dedupeHighlights } from '../terms.js';
import { ICheck, IHeart, IBag, IRuler, IPalette, IList, ISpark, IBox, IPhone, ITruck, IWhatsapp, IShield, ITag } from '../icons.jsx';

function Block({ icon: I, title, children, cls = '' }) {
  return (
    <section className={`blk ${cls}`}>
      <h2><span className="bi"><I /></span>{title}</h2>
      {children}
    </section>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { products, loading, error, refresh, favs, toggleFav, cart, toggleCart, say, buy, buyWa } = useStore();
  useEffect(() => {
    try {
      const k = 'lb_pv_' + id;
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, '1');
    } catch { /* ignore */ }
    track('views', id);
  }, [id]);
  if (loading || (!products.length && !error)) return <Loading />;

  const p = products.find((x) => x.id === id);
  if (!p && error) return (
    <div className="wrap empty">
      <h2>جاري التحميل…</h2>
      <p>معرفناش نجيب بيانات المنتج. جرّب تحميل الصفحة تاني.</p>
      <button className="btn" onClick={() => refresh()}>إعادة المحاولة</button>
      <Link className="btn ghost" to="/products">رجوع للمنتجات</Link>
    </div>
  );
  if (!p) return <div className="wrap empty"><h2>المنتج مش موجود</h2><Link className="btn" to="/products">رجوع للمنتجات</Link></div>;
  const d = discount(p);
  const sizes = splitList(p.sizes).sort(sizeSort); const colors = splitList(p.colors);
  const specs = specsOf(p); const highlights = dedupeHighlights(linesOf(p.highlights), specs);
  const mode = platformOf(p.store).mode;
  const form = mode === 'form' || mode === 'both';
  const both = mode === 'both';
  const waOnly = mode === 'whatsapp';
  const fav = favs.includes(p.id); const inCart = cart.includes(p.id);
  const related = products.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 4);
  const copy = () => { navigator.clipboard?.writeText(p.couponCode); say('اتنسخ الكوبون'); };
  const order = waOnly
    ? [['اضغط "اطلب الآن"', 'هيفتحلك واتساب برسالة فيها اسم المنتج وسعره.'], ['ابعت الرسالة', 'دوس إرسال، وإحنا بنرد عليك نأكد المقاس واللون والعنوان.'], ['الدفع والتوصيل', 'بنتفق معاك على التفاصيل، والدفع عند الاستلام.']]
    : form
    ? [['اضغط "اطلب الآن"', 'هيفتحلك فورم قصير.'], ['اكتب بياناتك', 'الاسم، رقم التليفون، المحافظة، وأي ملاحظات عن الجهاز.'], ['استنى مكالمتنا', 'بنكلمك نأكد الموديل والسعر والتفاصيل المتاحة قبل أي حاجة.']]
    : [['اضغط "اطلب الآن"', 'هتتحول لصفحة المنتج عند المورّد.'], ['كمّل طلبك هناك', 'بنفس المواصفات والسعر اللي شوفتهم هنا.'], ['الدفع والتوصيل', 'بيتم حسب الطرق المتاحة عند المورّد.']];
  return (
    <div className="wrap sec pd">
      <nav className="crumbs" aria-label="مسار الصفحة"><Link to="/">الرئيسية</Link><span>/</span><Link to={`/products?cat=${p.category}`}>{catLabel(p.category)}</Link><span>/</span><em>{p.title}</em></nav>
      <div className="detail">
        <Gallery key={p.id} p={p} />
        <div className="dinfo">
          <span className="cat">{catLabel(p.category)}</span>
          <h1>{p.title}</h1>
          <div className="pbox">
            <div className="price big"><b>{money(p.price)}</b>{p.oldPrice > p.price && <s>{money(p.oldPrice)}</s>}</div>
            {d > 0 && <span className="save">وفّر {money(p.oldPrice - p.price)} ({d}%)</span>}
          </div>
          {p.description && <p className="intro">{introText(p.description)}</p>}
          {sizes.length > 0 && (
            <div className="opt-row"><h4><IRuler /> المقاسات المتاحة</h4><div className="chips">{sizes.map((s) => <span key={s} className="ch sz">{s}</span>)}</div></div>
          )}
          {colors.length > 0 && (
            <div className="opt-row"><h4><IPalette /> الألوان المتاحة</h4><div className="chips">{colors.map((c) => <span key={c} className="ch"><i style={{ background: swatch(c) }} />{c}</span>)}</div></div>
          )}
          {p.couponCode && <div className="coupon"><span>كوبون خصم:</span><code>{p.couponCode}</code><button onClick={copy}>نسخ</button></div>}
          <div className="buy-row">
            <button className="btn lg grow" onClick={() => buy(p)}>{waOnly ? 'اطلب من واتساب' : 'اطلب الآن'}</button>
            {both && <button className="btn lg wa" onClick={() => buyWa(p)}><IWhatsapp /> واتساب</button>}
            <button className={`sq lg ${inCart ? 'on' : ''}`} onClick={() => toggleCart(p.id)} aria-label={inCart ? 'شيل من السلة' : 'أضف للسلة'}>{inCart ? <ICheck /> : <IBag />}</button>
            <button className={`sq lg ${fav ? 'on' : ''}`} onClick={() => toggleFav(p.id)} aria-label={fav ? 'شيل من المفضلة' : 'أضف للمفضلة'}><IHeart on={fav} /></button>
          </div>
          {(form || both) && <a className="wa-link" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${PHONE_INTL}?text=${encodeURIComponent('عايز أطلب: ' + p.title)}`}><IWhatsapp /> أو اطلب من واتساب</a>}
          <ul className="perks">
            <li><ITruck />{form ? 'الدفع عند الاستلام' : 'الدفع والشحن من المتجر'}</li>
            <li><IPhone />تأكيد الطلب بالتليفون</li>
            <li><IShield />السعر والمواصفات بيتأكدوا معاك قبل الطلب</li>
          </ul>
        </div>
      </div>

      <div className="blocks">
        {highlights.length > 0 && (
          <Block icon={ISpark} title="المميزات">
            <ul className="hl">{highlights.map((h) => <li key={h}><ICheck />{enTerms(h)}</li>)}</ul>
          </Block>
        )}
        {specs.length > 0 && (
          <Block icon={IList} title="المواصفات">
            <dl className="specs">{specs.map((s) => <div key={s.k}><dt>{enSpecKey(s.k)}</dt><dd>{enTerms(s.v)}</dd></div>)}</dl>
          </Block>
        )}
        <Block icon={IBox} title="إزاي تطلب المنتج ده؟" cls="ordr">
          <ol className="ord">{order.map(([t, x], i) => <li key={t}><span>{i + 1}</span><div><b>{t}</b><p>{x}</p></div></li>)}</ol>
        </Block>
        <Block icon={ITag} title="ملاحظات" cls="notes">
          <p>المواصفات والسعر من المورّد، وبيتأكدوا معاك بالتليفون قبل الطلب. صورة الجهاز ممكن تختلف شوية في الإضاءة حسب شاشتك. لو محتاج أي مساعدة كلمنا على <a href={`https://wa.me/${PHONE_INTL}`} target="_blank" rel="noopener noreferrer">واتساب</a>.</p>
        </Block>
      </div>

      {related.length > 0 && (
        <section className="rel"><h2>منتجات تانية في {catLabel(p.category)}</h2><Grid list={related} /></section>
      )}

      <div className="stick">
        <div><small>السعر</small><b>{money(p.price)}</b></div>
        <button className="btn grow" onClick={() => buy(p)}>اطلب الآن</button>
      </div>
    </div>
  );
}
