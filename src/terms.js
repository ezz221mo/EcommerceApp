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

// بلوك المميزات وبلوك المواصفات بيعرضوا نفس السطور ساعات؛ بنسيب في المميزات اللي مش موجود في المواصفات.
const plain = (s) => String(s || '').toLowerCase()
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
  .replace(/×/g, 'x')
  .replace(/[^a-z0-9\u0600-\u06FF]/g, '');
const tokens = (s) => String(s || '').toLowerCase().replace(/×/g, 'x')
  .split(/[^a-z0-9\u0600-\u06FF]+/).filter((t) => t.length >= 2);
export const dedupeHighlights = (highlights, specs) => {
  const vals = specs.map((s) => plain(enTerms(s.v))).filter((v) => v.length >= 4);
  const sets = specs.map((s) => new Set(tokens(enTerms(s.v))));
  return highlights.filter((h) => {
    const n = plain(enTerms(h));
    if (n.length < 4) return false;
    if (vals.some((v) => n === v || n.includes(v) || v.includes(n))) return false;
    const ht = tokens(enTerms(h));
    if (!ht.length) return true;
    const covered = sets.some((set) => {
      if (!set.size) return false;
      const hit = ht.filter((t) => set.has(t)).length;
      return hit / ht.length >= 0.7;
    });
    return !covered;
  });
};
