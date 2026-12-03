// Small helpers shared by the storefront pages.
export const norm = (s) => String(s || '').toLowerCase()
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632)).trim();

export const splitList = (v) => (Array.isArray(v) ? v : String(v || '').split(/[,،\n]/)).map((x) => String(x).trim()).filter(Boolean);

export const linesOf = (v) => (Array.isArray(v) ? v : String(v || '').split(/\r?\n/)).map((x) => String(x).trim()).filter(Boolean);

// specs are stored as [{k, v}]; the admin form edits them as "label: value" lines.
export const specsOf = (p) => {
  const raw = p && p.specs;
  if (Array.isArray(raw)) return raw.filter((r) => r && r.k).map((r) => ({ k: String(r.k), v: String(r.v || '') }));
  return linesOf(raw).map((l) => { const i = l.indexOf(':'); return i > 0 ? { k: l.slice(0, i).trim(), v: l.slice(i + 1).trim() } : { k: l, v: '' }; });
};
export const specsToLines = (p) => specsOf(p).map((r) => `${r.k}: ${r.v}`).join('\n');
export const linesToSpecs = (txt) => linesOf(txt).map((l) => { const i = l.indexOf(':'); return i > 0 ? { k: l.slice(0, i).trim(), v: l.slice(i + 1).trim() } : { k: l, v: '' }; }).filter((r) => r.k);

const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', 'XXL', '3XL', 'XXXL', '4XL', '5XL'];
export const sizeSort = (a, b) => {
  const ia = SIZE_ORDER.indexOf(String(a).toUpperCase()); const ib = SIZE_ORDER.indexOf(String(b).toUpperCase());
  if (ia >= 0 && ib >= 0) return ia - ib;
  if (ia >= 0) return -1; if (ib >= 0) return 1;
  const na = parseFloat(a); const nb = parseFloat(b);
  if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
  return String(a).localeCompare(String(b), 'ar');
};

const COLORS = [
  [/اسود|أسود|black/i, '#111827'], [/ابيض|أبيض|white/i, '#ffffff'], [/كحلي|navy/i, '#1e2a52'], [/ازرق|أزرق|blue/i, '#2563eb'],
  [/رمادي غامق|انثراسايت|أنثراسايت|anthracite|dark grey/i, '#4b5563'], [/رمادي|grey|gray/i, '#9ca3af'],
  [/بني غامق|dark brown/i, '#4a2c1a'], [/بني|brown/i, '#7c4a2d'], [/عنابي|burgundy/i, '#6d1a36'], [/احمر|أحمر|red/i, '#dc2626'],
  [/زيتي|saga|olive/i, '#556b2f'], [/اخضر|أخضر|green/i, '#16a34a'], [/بيج|beige/i, '#d6c3a3'], [/اصفر|أصفر|yellow/i, '#eab308'],
  [/وردي|pink/i, '#ec4899'], [/بنفسجي|purple/i, '#7c3aed'], [/برتقالي|orange/i, '#f97316'], [/كاكي|khaki/i, '#a39162'],
];
export const swatch = (name) => { const f = COLORS.find(([re]) => re.test(name)); return f ? f[1] : '#d1d5db'; };

export const discountOf = (p) => (p.oldPrice && p.price && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
