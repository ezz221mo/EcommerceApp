export const BRAND = 'ستايلجي';
export const PHONE_DISPLAY = '01044960460';
export const PHONE_INTL = '201044960460';
export const CATEGORIES = [
  { id: 'men', label: 'ملابس رجالي' },
  { id: 'women', label: 'ملابس حريمي' },
  { id: 'kids', label: 'ملابس أطفال' },
  { id: 'shoes', label: 'أحذية' },
  { id: 'bags', label: 'شنط' },
  { id: 'accessories', label: 'إكسسوارات وساعات' },
];
export const STORES = ['أمازون مصر', 'نون', 'جوميا', 'علي إكسبريس', 'أخرى'];
export const catLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label || 'ملابس';
export const money = (n) => (n || n === 0 ? `${Number(n).toLocaleString('ar-EG')} ج.م` : '');
