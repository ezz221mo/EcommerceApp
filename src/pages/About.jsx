import { Link } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { Steps, GroupCard, Faq } from '../components.jsx';
import { BRAND, PHONE_DISPLAY, PHONE_INTL, CATEGORIES, TIKTOK_URL, FACEBOOK_URL } from '../config.js';
import { IWhatsapp, ITiktok, IFacebook, ITag, IShield, ISpark, IPhone, IList } from '../icons.jsx';

const VALUES = [
  [IList, 'مواصفات كاملة', 'كل جهاز بنكتب مواصفاته كاملة: المعالج، الرامات، التخزين، الشاشة، وكارت الشاشة. مفيش سطر ناقص تقرر من غيره.'],
  [ITag, 'سعر واضح', 'السعر اللي بتشوفه في الصفحة هو سعر الجهاز من المورّد، ومكتوب من غير زيادات مخفية.'],
  [IShield, 'تأكيد قبل الطلب', 'قبل ما تكمل أي حاجة، بنكلمك نأكد الموديل والسعر والتفاصيل المتاحة (الضمان والاستلام أو الشحن).'],
];

const FAQ = [
  ['مين اللي بيبيع الجهاز؟', 'إحنا بنعرض أجهزة من موردين مختلفين. لما تطلب، بنأكد معاك التفاصيل، وبعدها بنمشي في الطلب مع المورّد لحد ما تستلم.'],
  ['السعر شامل إيه؟', 'السعر المكتوب هو سعر الجهاز من المورّد. أي تفاصيل تانية زي الضمان أو الشحن أو الاستلام بتتأكد معاك بالتليفون قبل ما تكمل.'],
  ['إزاي بدفع؟', 'بنتفق معاك على طريقة الدفع وقت تأكيد الطلب.'],
  ['الجهاز جديد ولا مستعمل؟', 'ده بيختلف من جهاز لجهاز. الحالة بتتكتب في وصف المنتج لو المورّد حددها، ولو مش مكتوبة بنأكدها معاك قبل الطلب.'],
  ['في ضمان؟', 'لو المورّد ذاكر ضمان في وصف الجهاز، هتلاقيه مكتوب في صفحة المنتج بنصه.'],
  ['السعر أو التوفر اتغير عن اللي في الموقع؟', 'الأسعار والمخزون بيتغيروا عند المورّد. لو لقيت فرق كلمنا على واتساب وإحنا نظبطه.'],
];

export default function About() {
  const { products } = useStore();
  const sources = [...new Set(products.map((x) => x.store).filter(Boolean))];
  const stats = [[products.length, 'جهاز معروض دلوقتي'], [sources.length || 1, 'مصدر للأجهزة'], [CATEGORIES.length, 'أقسام']];
  return (
    <div className="about-page">
      <section className="a-hero">
        <div className="wrap a-hero-in">
          <span className="pill">عن {BRAND}</span>
          <h1>لابتوبات وهاردوير، <em>بمواصفات وسعر واضحين</em></h1>
          <p>{BRAND} بيجمعلك عروض لابتوبات وورك ستيشن وإكسسوارات من موردين مختلفين في مكان واحد. المواصفات مكتوبة كاملة، والسعر ظاهر، والقرار قرارك.</p>
          <div className="row"><Link className="btn lg" to="/products">تصفح الأجهزة</Link><a className="btn lg outline" href={`https://wa.me/${PHONE_INTL}`} target="_blank" rel="noopener noreferrer"><IWhatsapp /> كلمنا</a></div>
        </div>
      </section>

      <section className="wrap sec">
        <div className="stats">{stats.map(([n, l]) => <div key={l}><b>{Number(n).toLocaleString('ar-EG')}</b><span>{l}</span></div>)}</div>
      </section>

      <section className="wrap sec">
        <h2>مين إحنا؟</h2>
        <p className="lead">مبنصنّعش الأجهزة ولا بنعدّل في مواصفاتها. شغلنا إننا نعرض الجهاز بمواصفاته الحقيقية زي ما جاية من المورّد، ونسهّل عليك إنك تسأل وتطلب وتستلم من غير لف ودوران.</p>
        <div className="vals">{VALUES.map(([I, t, d]) => <div key={t} className="val"><span className="vi"><I /></span><h3>{t}</h3><p>{d}</p></div>)}</div>
      </section>

      <section className="wrap sec">
        <h2>إزاي بنشتغل؟</h2>
        <Steps />
      </section>

      <section className="wrap sec">
        <h2>إيه اللي هتلاقيه عندنا؟</h2>
        <p className="lead">أجهزة من فئات مختلفة، وكل جهاز في صفحته المواصفات كاملة والسعر. الفئات بتزيد أول بأول.</p>
        <div className="plats">
          {CATEGORIES.map((c) => <div key={c.id} className="plat"><span className="pi"><ISpark /></span><b>{c.label}</b><small>مواصفات وسعر لكل جهاز</small></div>)}
        </div>
      </section>

      <section className="wrap sec">
        <h2>أسئلة بتتسأل كتير</h2>
        <Faq items={FAQ} />
      </section>

      <section className="wrap sec">
        <h2>تواصل معانا</h2>
        <div className="contact">
          <a className="cbox wa" href={`https://wa.me/${PHONE_INTL}`} target="_blank" rel="noopener noreferrer">
            <span className="ci"><IWhatsapp /></span>
            <div><small>استفسارات وطلبات (واتساب)</small><b dir="ltr">{PHONE_DISPLAY}</b></div>
          </a>
          <a className="cbox" href={`tel:+${PHONE_INTL}`}><span className="ci"><IPhone /></span><div><small>اتصال مباشر</small><b dir="ltr">{PHONE_DISPLAY}</b></div></a>
        </div>
        <div className="soc">
          {TIKTOK_URL && <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" aria-label="تيك توك"><ITiktok /><span>تيك توك</span></a>}
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="فيسبوك"><IFacebook /><span>فيسبوك</span></a>
          <a href={`https://wa.me/${PHONE_INTL}`} target="_blank" rel="noopener noreferrer" aria-label="واتساب"><IWhatsapp /><span>واتساب</span></a>
        </div>
      </section>

      <section className="wrap sec"><GroupCard /></section>
      <section className="wrap"><p className="fine">الأسعار والمواصفات من المورّد، وبتتأكد معاك بالتليفون قبل الطلب.</p></section>
    </div>
  );
}
