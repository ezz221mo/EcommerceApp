import { BRAND, PHONE_DISPLAY, PHONE_INTL } from '../config.js';
export default function About() {
  return (
    <div className="wrap sec about">
      <h1 className="ph">عن {BRAND}</h1>
      <p>{BRAND} براند أفلييت. بندور في برامج العمولة بتاعة المتاجر الكبيرة ونختار منها أحسن وأرخص الملابس، عشان توفر وقتك وفلوسك.</p>
      <p>مبنبيعش ولا بنوصل حاجة بنفسنا. لما تدوس "اطلب الآن" بنفتحلك صفحة المنتج في المتجر الأصلي، وهناك بتكمل الدفع والتوصيل بنفس سعر المتجر.</p>
      <p>لما حد بيشتري من خلال روابطنا، المتجر بيدينا عمولة صغيرة من غير أي زيادة عليك.</p>
      <p>عندك سؤال؟ كلمنا على <a href={`https://wa.me/${PHONE_INTL}`} target="_blank" rel="noopener noreferrer">واتساب</a> أو اتصل على <a dir="ltr" href={`tel:+${PHONE_INTL}`}>{PHONE_DISPLAY}</a>.</p>
    </div>
  );
}
