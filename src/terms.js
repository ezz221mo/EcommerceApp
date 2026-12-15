// المصطلحات التقنية وأسماء الفئات والمواصفات تتكتب بالإنجليزي جوه النص العربي.
// البادئات العربية (ال / و) بتتشال من قدام المصطلح والواو بتفضل موجودة.
const TERMS = [
  ['ورك ستيشن|وورك ستيشن', 'Workstation'],
  ['لابتوبات', 'Laptops'],
  ['لابتوب|لاب توب', 'Laptop'],
  ['إكسسوارات|اكسسوارات', 'Accessories'],
  ['هاردوير', 'Hardware'],
  ['جيمينج|جيمنج', 'Gaming'],
  ['تاتش', 'Touch'],
  ['كارت الشاشة|كارت شاشة', 'GPU'],
  ['اللاب', 'Laptop'],
];

const RULES = TERMS.map(([ar, en]) => [new RegExp(`(و)?(?:ال)?(?:${ar})`, 'g'), (m, w) => (w ? 'و ' : '') + en]);

export const enTerms = (s) => {
  let t = String(s ?? '');
  for (const [re, fn] of RULES) t = t.replace(re, fn);
  t = t.replace(/الجيل\s*(?:ال)?\s*(\d+)/g, '$1th Gen').replace(/جيل\s*(?:ال)?\s*(\d+)/g, '$1th Gen');
  t = t.replace(/جيجا/g, 'GB').replace(/بوصة/g, 'inch');
  t = t.replace(/(^|[\s(])CUP(?=\s*[:：]|\s|$)/g, '$1CPU');
  return t;
};

const KEYS = {
  'المعالج': 'CPU', 'الرامات': 'RAM', 'الهارد': 'Storage', 'التخزين': 'Storage',
  'الشاشة': 'Display', 'كارت الشاشة': 'GPU', 'الحالة': 'Condition', 'الضمان': 'Warranty',
  'الفرع': 'Branch', 'الشاحن': 'Charger', 'المقاس': 'Size', 'اللون': 'Color',
};
export const enSpecKey = (k) => KEYS[String(k || '').trim()] || enTerms(k);

// الوصف بيحتوي ساعات على نفس سطور المواصفات اللي بتتعرض في بلوك المواصفات تحت،
// فبنشيل السطور دي من الوصف عشان متتكررش: بنسيب الكلام العربي وبنسقط سطور المواصفات.
const SPEC_LINE = /^\s*(cup|cpu|ram|hard|hdd|ssd|vga|gpu|screen|display|backlit|processor|storage|battery|weight|os|windows)\b/i;
export const introText = (txt) => {
  const lines = String(txt || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const kept = lines.filter((l) => /[\u0600-\u06FF]/.test(l) && !SPEC_LINE.test(l));
  return enTerms((kept.length ? kept : lines).join('\n'));
};
