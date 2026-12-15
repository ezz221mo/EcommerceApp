export const BRAND = 'لاب زون';
export const BRAND_EN = 'Lab Zone';
export const PHONE_DISPLAY = '01044960460';
export const PHONE_INTL = '201044960460';
export const CATEGORIES = [
  { id: 'laptops', label: 'Laptops' },
  { id: 'workstations', label: 'Workstations' },
  { id: 'accessories', label: 'Accessories' },
];
export const catLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label || 'Laptops';
export const money = (n) => (n || n === 0 ? `${Number(n).toLocaleString('ar-EG')} ج.م` : '');

// Sources. mode 'form' = the customer enters the order here and it is posted to the store's Telegram bot.
// mode 'both' = the form button plus a WhatsApp button beside it.
export const PLATFORMS = [
  { id: 'dealer', label: 'معرض وسط البلد', mode: 'both' },
  { id: 'supplier', label: 'مورّد', mode: 'both' },
];
export const platformOf = (label) => PLATFORMS.find((p) => p.label === label) || { mode: 'both' };
export const GOVERNORATES = ['القاهرة','الجيزة','الإسكندرية','الدقهلية','البحر الأحمر','البحيرة','الفيوم','الغربية','الإسماعيلية','المنوفية','المنيا','القليوبية','الوادي الجديد','السويس','أسوان','أسيوط','بني سويف','بورسعيد','دمياط','الشرقية','جنوب سيناء','كفر الشيخ','مطروح','الأقصر','قنا','شمال سيناء','سوهاج'];

export const STORES = PLATFORMS.map((p) => p.label);

// The only account allowed to manage the store. Firestore rules enforce the same email (see firestore.rules).
export const ADMIN_EMAIL = 'ezz78356@gmail.com';
export const ADMIN_PATH = '/lo-9x4m7q';

export const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61595703562125';
// Leave empty to hide the entry.
export const TIKTOK_URL = '';
export const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/IKou0CJl8JA0woxWTKmRdU?s=cl&p=a&iam=2';

// يحوّل روابط الصور القديمة (دومين لبّيس) للدومين الحالي
export const assetUrl = (u) => (typeof u === 'string' ? u.replace(/^https?:\/\/(labees-store|labzone|lab-zone|ecommerce-app-nine-kohl)\.vercel\.app/i, window.location.origin) : u);
