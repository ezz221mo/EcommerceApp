export const BRAND = 'لبّيس';
export const PHONE_DISPLAY = '01044960460';
export const PHONE_INTL = '201044960460';
export const CATEGORIES = [
  { id: 'men', label: 'ملابس رجالي' },
  { id: 'women', label: 'ملابس حريمي' },
  { id: 'kids', label: 'ملابس أطفال' },
];
export const catLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label || 'ملابس';
export const money = (n) => (n || n === 0 ? `${Number(n).toLocaleString('ar-EG')} ج.م` : '');

// Platforms. mode 'link' = customer buys on the store site through the affiliate link.
// mode 'form' = order form here; for مسوّق the order is sent to their API (api/order.js) and to Telegram.
// mode 'both' = form button plus WhatsApp. mode 'whatsapp' = WhatsApp with product prefilled.
export const PLATFORMS = [
  { id: 'msweq', label: 'مسوّق', mode: 'form', fields: { city: 'required', landmark: true, phone2: 'optional' } },
  { id: 'amazon', label: 'أمازون مصر', mode: 'link' },
  { id: 'noon', label: 'نون', mode: 'link' },
  { id: 'jumia', label: 'جوميا', mode: 'link' },
  { id: 'aliexpress', label: 'علي إكسبريس', mode: 'link' },
  { id: 'buyegypt', label: 'باي إيجيبت', mode: 'link' },
  { id: 'taager', label: 'تاجر', mode: 'both', fields: { phone2: 'required' } },
  { id: 'jamaykaa', label: 'جاميكا', mode: 'form', fields: { phone2: 'optional', city: 'required' } },
  { id: 'kingsaff', label: 'نادي الملوك', mode: 'form', fields: { phone2: 'optional', city: 'required' } },
  { id: 'jammal', label: 'جمال', mode: 'form', fields: { phone2: 'optional', city: 'required' } },
  { id: 'deamen', label: 'ضمان', mode: 'whatsapp' },
  { id: 'pharmastore', label: 'فارما ستور', mode: 'whatsapp' },
  { id: 'profaffiliate', label: 'بروف أفلييت', mode: 'link' },
  { id: 'easyorders', label: 'إيزي أوردرز', mode: 'link' },
  { id: 'angazny', label: 'أنجزني', mode: 'link' },
  { id: 'jforce', label: 'جوميا جيفورس', mode: 'link' },
  { id: 'safka', label: 'صفقة', mode: 'link' },
  { id: 'timehand', label: 'Time Hand', mode: 'link' },
  { id: 'afelta', label: 'أفيلتا', mode: 'link' },
  { id: 'b3lii', label: 'B3lii', mode: 'whatsapp' },
  { id: 'other', label: 'أخرى', mode: 'link' },
];
export const platformOf = (label) => PLATFORMS.find((p) => p.label === label) || { mode: 'link' };
// شحن مسوّق لكل محافظة (بالجنيه): القاهرة/الجيزة/الإسكندرية 95، الدلتا والقناة 100، الصعيد والحدودية 105.
export const SHIPPING_BY_GOV = {
  'القاهرة': 95, 'الجيزة': 95, 'الإسكندرية': 95,
  'القليوبية': 100, 'الدقهلية': 100, 'الشرقية': 100, 'الغربية': 100, 'المنوفية': 100, 'البحيرة': 100,
  'كفر الشيخ': 100, 'دمياط': 100, 'بورسعيد': 100, 'الإسماعيلية': 100, 'السويس': 100,
  'الفيوم': 105, 'بني سويف': 105, 'المنيا': 105, 'أسيوط': 105, 'سوهاج': 105, 'قنا': 105, 'الأقصر': 105, 'أسوان': 105,
  'البحر الأحمر': 105, 'الوادي الجديد': 105, 'مطروح': 105, 'شمال سيناء': 105, 'جنوب سيناء': 105,
};
export const shippingOf = (gov) => (gov && SHIPPING_BY_GOV[gov] != null ? SHIPPING_BY_GOV[gov] : null);
export const GOVERNORATES = ['القاهرة','الجيزة','الإسكندرية','الدقهلية','البحر الأحمر','البحيرة','الفيوم','الغربية','الإسماعيلية','المنوفية','المنيا','القليوبية','الوادي الجديد','السويس','أسوان','أسيوط','بني سويف','بورسعيد','دمياط','الشرقية','جنوب سيناء','كفر الشيخ','مطروح','الأقصر','قنا','شمال سيناء','سوهاج'];
export const STORES = PLATFORMS.map((p) => p.label);
export const ADMIN_EMAIL = 'ezz78356@gmail.com';
export const ADMIN_PATH = '/lo-9x4m7q';
export const TIKTOK_URL = 'https://www.tiktok.com/@labeas0';
export const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61597977750593';
export const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/FTIMFcC9QB2BQVNKlr1IXk?s=cl&p=a&iam=2';
