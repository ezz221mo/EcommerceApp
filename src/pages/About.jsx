import { Link } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { Steps, GroupCard, Faq } from '../components.jsx';
import { BRAND, PHONE_DISPLAY, PHONE_INTL, PLATFORMS, CATEGORIES, TIKTOK_URL, FACEBOOK_URL } from '../config.js';
import { IWhatsapp, ITiktok, IFacebook, ITag, IShield, ISpark, IStore, IBox, IPhone } from '../icons.jsx';

const VALUES = [
  [ITag, 'اختيار بعناية', 'بنراجع المنتجات وبنختار اللي سعره مناسب وجودته كويسة، فمتضيعش وقتك في البحث.'],
  [IShield, 'من متاجر معروفة', 'كل المنتجات من منصات ومتاجر مصرية وعالمية معروفة، وبتشتري بشروط المتجر نفسه.'],
  [ISpark, 'السعر واضح', 'اللي بتشوفه في الصفحة هو اللي بتدفعه. إحنا بناخد عمولة صغيرة من المتجر أو المنصة نفسها، مش منك.'],
];
const KIND = { amazon: 'متجر إلكتروني', noon: 'متجر إلكتروني', jumia: 'متجر إلكتروني', aliexpress: 'متجر عالمي', buyegypt: 'متجر إلكتروني', taager: 'منصة بيع بالتوصيل', jamaykaa: 'منصة بيع بالتوصيل', kingsaff: 'منصة بيع بالتوصيل', jammal: 'منصة بيع بالتوصيل', deamen: 'منصة بيع بالتوصيل', profaffiliate: 'منصة بيع بالتوصيل', easyorders: 'منصة بيع بالتوصيل', angazny: 'منصة بيع بالتوصيل', jforce: 'برنامج عمولة جوميا', safka: 'منصة بيع بالتوصيل', timehand: 'منصة بيع بالتوصيل', afelta: 'متجر إلكتروني', b3lii: 'منصة بيع بالتوصيل' };
const FAQ = [
  ['هو لبّيس بيبيع بنفسه؟', 'لأ. لبّيس بيجمعلك المنتجات من المتاجر والمنصات. لما تدوس "اطلب الآن" إما بتتحول لصفحة المنتج في المتجر الأصلي، أو بتسيب بياناتك في فورم ونكمل لك الطلب.'],
  ['هل السعر عندكم أغلى من المتجر؟', 'لأ، نفس السعر. العمولة بتيجي من المتجر مش مضافة عليك.'],
  ['إزاي بدفع؟', 'المنتجات اللي بتطلبها بالفورم الدفع فيها عند الاستلام. المنتجات اللي بتتحول للمتجر بتدفع بالطريقة اللي المتجر بيوفرها.'],
  ['مين بيكلمني بعد الطلب؟', 'بنتصل بيك على رقمك نأكد المقاس واللون والعنوان قبل ما الطلب يتشحن.'],
  ['الاستبدال والاسترجاع؟', 'حسب سياسة المتجر أو المنصة اللي المنتج منها. لو محتاج مساعدة كلمنا على واتساب ونتابع معاك.'],
  ['السعر أو التوفر اتغير عن اللي في الموقع؟', 'الأسعار والمخزون بتتحدث عند المتجر ساعات، فلو لقيت فرق بلغنا على واتساب وإحنا نظبطه.'],
];

export default function About() {
  const { products } = useStore();
  const used = new Set(products.map((x) => x.store));
  const plats = PLATFORMS.filter((p) => (used.size ? used.has(p.label) : ['تاجر', 'نون'].includes(p.label)));
  const stats = [[products.length, 'منتج متاح دلوقتي'], [plats.length, 'منصة ومتجر'], [CATEGORIES.length, 'أقسام']];
  return (
    <div className="about-page">
      <section className="a-hero">
        <div className="wrap a-hero-in">
          <span className="pill">عن {BRAND}</span>
          <h1>بنختارلك ملابس حلوة وسعرها مناسب، <em>وإنت تطلب براحتك</em></h1>
          <p>{BRAND} براند أفلييت مصري. بنشتغل ببرامج العمولة بتاعة المتاجر والمنصات، ونجمعلك ملابس مختارة بعناية في مكان واحد.</p>
          <div className="row"><Link className="btn lg" to="/products">تصفح المنتجات</Link><a className="btn lg outline" href={`https://wa.me/${PHONE_INTL}`} target="_blank" rel="noopener noreferrer"><IWhatsapp /> كلمنا</a></div>
        </div>
      </section>

      <section className="wrap sec">
        <div className="stats">{stats.map(([n, l]) => <div key={l}><b>{Number(n).toLocaleString('ar-EG')}</b><span>{l}</span></div>)}</div>
      </section>

      <section className="wrap sec">
        <h2>مين إحنا؟</h2>
        <p className="lead">مبنبيعش ولا بنوصل حاجة بنفسنا. شغلنا إننا نوفرلك وقت البحث: بنختار المنتجات الكويسة، ونوصلك للمتجر أو المنصة اللي بتبيعها.</p>
        <div className="vals">{VALUES.map(([I, t, d]) => <div key={t} className="val"><span className="vi"><I /></span><h3>{t}</h3><p>{d}</p></div>)}</div>
      </section>

      <section className="wrap sec">
        <h2>إزاي بنشتغل؟</h2>
        <Steps />
      </section>

      <section className="wrap sec">
        <h2>المنصات اللي بنشتغل معاها</h2>
        <p className="lead">دلوقتي بنشتغل مع تاجر ونون وجوميا وباي إيجيبت، وبنختار منتجاتنا من برامج العمولة بتاعتهم. كل منتج بيتباع ويتشحن من المتجر أو المنصة نفسها. ومنصات تانية هنضيفها أول ما نشترك فيها.</p>
        <div className="plats">
          {plats.map((p) => <div key={p.id} className="plat"><span className="pi">{p.mode === 'link' ? <IStore /> : <IBox />}</span><b>{p.label}</b><small>{KIND[p.id] || 'منصة بيع'}</small></div>)}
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
            <div><small>رقم الشكاوى والاستفسارات (واتساب)</small><b dir="ltr">{PHONE_DISPLAY}</b></div>
          </a>
          <a className="cbox" href={`tel:+${PHONE_INTL}`}><span className="ci"><IPhone /></span><div><small>اتصال مباشر</small><b dir="ltr">{PHONE_DISPLAY}</b></div></a>
        </div>
        <div className="soc">
          <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" aria-label="تيك توك"><ITiktok /><span>تيك توك</span></a>
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="فيسبوك"><IFacebook /><span>فيسبوك</span></a>
          <a href={`https://wa.me/${PHONE_INTL}`} target="_blank" rel="noopener noreferrer" aria-label="واتساب"><IWhatsapp /><span>واتساب</span></a>
        </div>
      </section>

      <section className="wrap sec"><GroupCard /></section>
      <section className="wrap"><p className="fine">بنكسب عمولة صغيرة من المتاجر لما تشتري من خلال روابطنا، من غير أي زيادة عليك. الأسعار والتوفر بيتحدثوا عند المتجر.</p></section>
    </div>
  );
}
