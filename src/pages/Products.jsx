import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { Grid, Loading, discount } from '../components.jsx';
import { CATEGORIES, catLabel } from '../config.js';
import { norm, splitList, sizeSort } from '../lib.js';
import { ISearch, IFilter, IClose } from '../icons.jsx';

const SORTS = [['new', 'الأحدث'], ['low', 'الأرخص'], ['high', 'الأغلى'], ['disc', 'أعلى خصم']];

function Filters({ f, set, toggle, opts, clear, count }) {
  return (
    <div className="flt">
      <div className="fg"><h4>القسم</h4>
        <div className="fl">
          <button className={`opt ${!f.cat ? 'on' : ''}`} onClick={() => set({ cat: '' })}>الكل</button>
          {CATEGORIES.map((c) => <button key={c.id} className={`opt ${f.cat === c.id ? 'on' : ''}`} onClick={() => set({ cat: c.id })}>{c.label}</button>)}
        </div>
      </div>
      <div className="fg"><h4>السعر (ج.م)</h4>
        <div className="pr">
          <input type="number" inputMode="numeric" min="0" placeholder={opts.min ? `من ${opts.min}` : 'من'} value={f.min} onChange={(e) => set({ min: e.target.value })} />
          <span>-</span>
          <input type="number" inputMode="numeric" min="0" placeholder={opts.max ? `إلى ${opts.max}` : 'إلى'} value={f.max} onChange={(e) => set({ max: e.target.value })} />
        </div>
        <div className="fl presets">
          {opts.presets.map(([l, a, b]) => <button key={l} className={`opt ${String(f.min) === String(a) && String(f.max) === String(b) ? 'on' : ''}`} onClick={() => set({ min: String(a), max: String(b) })}>{l}</button>)}
        </div>
      </div>
      <div className="fg"><label className="sw"><input type="checkbox" checked={f.disc} onChange={(e) => set({ disc: e.target.checked ? '1' : '' })} /><span>عليه خصم بس</span></label></div>
      {opts.sizes.length > 0 && (
        <div className="fg"><h4>المقاس</h4>
          <div className="fl">{opts.sizes.map((s) => <button key={s} className={`opt sz ${f.sizes.includes(s) ? 'on' : ''}`} onClick={() => toggle('size', s)}>{s}</button>)}</div>
        </div>
      )}
      {opts.colors.length > 0 && (
        <div className="fg"><h4>اللون</h4>
          <div className="fl">{opts.colors.map((s) => <button key={s} className={`opt ${f.colors.includes(s) ? 'on' : ''}`} onClick={() => toggle('color', s)}>{s}</button>)}</div>
        </div>
      )}
      <button className="btn ghost sm block" onClick={clear}>مسح كل الفلاتر</button>
      <p className="fc">{count} منتج مطابق</p>
    </div>
  );
}

export default function Products() {
  const { products, loading, error } = useStore();
  const [sp, setSp] = useSearchParams();
  const [open, setOpen] = useState(false);
  const f = {
    cat: sp.get('cat') || '', q: sp.get('q') || '', sort: sp.get('sort') || 'new', min: sp.get('min') || '', max: sp.get('max') || '',
    disc: sp.get('disc') === '1', sizes: splitList(sp.get('size')), colors: splitList(sp.get('color')),
  };
  const patch = (o) => { const n = new URLSearchParams(sp); Object.entries(o).forEach(([k, v]) => { if (v === '' || v == null) n.delete(k); else n.set(k, v); }); setSp(n, { replace: true }); };
  const toggle = (k, v) => { const cur = splitList(sp.get(k)); const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]; patch({ [k]: next.join(',') }); };
  const clear = () => setSp({}, { replace: true });

  const opts = useMemo(() => {
    const prices = products.map((p) => p.price).filter((x) => x > 0);
    const min = prices.length ? Math.min(...prices) : 0; const max = prices.length ? Math.max(...prices) : 0;
    const sizes = [...new Set(products.flatMap((p) => splitList(p.sizes)))].sort(sizeSort);
    const colors = [...new Set(products.flatMap((p) => splitList(p.colors)))];
    const presets = max ? [['أقل من 20 ألف', 0, 20000], ['20 - 30 ألف', 20000, 30000], ['أكتر من 30 ألف', 30000, 1000000]] : [];
    return { min, max, sizes, colors, presets };
  }, [products]);

  const list = useMemo(() => {
    const words = norm(f.q).split(/\s+/).filter(Boolean);
    const min = f.min === '' ? null : Number(f.min); const max = f.max === '' ? null : Number(f.max);
    let l = products.filter((p) => {
      if (f.cat && p.category !== f.cat) return false;
      if (min != null && p.price < min) return false;
      if (max != null && p.price > max) return false;
      if (f.disc && discount(p) <= 0) return false;
      if (f.sizes.length && !f.sizes.some((s) => splitList(p.sizes).includes(s))) return false;
      if (f.colors.length && !f.colors.some((s) => splitList(p.colors).includes(s))) return false;
      if (words.length) { const spec = typeof p.specs === 'string' ? p.specs : (p.specs || []).map((x) => `${x.k} ${x.v}`).join(' ');
        const hay = norm([p.title, p.description, catLabel(p.category), p.sizes, p.colors, p.highlights, spec].join(' ')); if (!words.every((w) => hay.includes(w))) return false; }
      return true;
    });
    if (f.sort === 'low') l = [...l].sort((a, b) => a.price - b.price);
    if (f.sort === 'high') l = [...l].sort((a, b) => b.price - a.price);
    if (f.sort === 'disc') l = [...l].sort((a, b) => discount(b) - discount(a));
    return l;
  }, [products, f.cat, f.q, f.sort, f.min, f.max, f.disc, f.sizes.join(), f.colors.join()]);

  const chips = [];
  if (f.cat) chips.push([catLabel(f.cat), () => patch({ cat: '' })]);
  if (f.min !== '' || f.max !== '') chips.push([`السعر ${f.min || 0} - ${f.max || '∞'}`, () => patch({ min: '', max: '' })]);
  if (f.disc) chips.push(['عليه خصم', () => patch({ disc: '' })]);
  f.sizes.forEach((s) => chips.push([`مقاس ${s}`, () => toggle('size', s)]));
  f.colors.forEach((s) => chips.push([s, () => toggle('color', s)]));
  const active = chips.length;

  return (
    <div className="wrap sec prod-page">
      <div className="ph-row"><h1 className="ph">المنتجات</h1>{!loading && <span className="cnt">{list.length} منتج</span>}</div>
      <div className="bar">
        <label className="search"><ISearch /><input type="search" placeholder="ابحث بالاسم أو الموديل..." value={f.q} onChange={(e) => patch({ q: e.target.value })} />{f.q && <button type="button" className="clr" onClick={() => patch({ q: '' })} aria-label="مسح البحث"><IClose /></button>}</label>
        <select className="sortsel" value={f.sort} onChange={(e) => patch({ sort: e.target.value === 'new' ? '' : e.target.value })} aria-label="ترتيب">{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <button className="btn ghost sm fbtn" onClick={() => setOpen(true)}><IFilter /> فلتر{active ? ` (${active})` : ''}</button>
      </div>
      {chips.length > 0 && (
        <div className="achips">{chips.map(([l, rm]) => <button key={l} onClick={rm}>{l} <IClose /></button>)}<button className="clearall" onClick={clear}>مسح الكل</button></div>
      )}
      <div className="pcols">
        <aside className="side"><Filters f={f} set={patch} toggle={toggle} opts={opts} clear={clear} count={list.length} /></aside>
        <div className="pmain">
          {loading ? <Loading /> : error ? <div className="empty">{error}</div> : list.length ? <Grid list={list} cols={3} />
            : <div className="empty"><p>{products.length ? 'مفيش منتجات بالمواصفات دي.' : 'مفيش منتجات هنا لسه.'}</p>{active || f.q ? <button className="btn" onClick={clear}>مسح الفلاتر</button> : null}</div>}
        </div>
      </div>
      {open && (
        <div className="sheet-ov" onClick={() => setOpen(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="الفلاتر">
            <div className="sheet-h"><h3>الفلاتر</h3><button onClick={() => setOpen(false)} aria-label="إغلاق"><IClose /></button></div>
            <div className="sheet-b"><Filters f={f} set={patch} toggle={toggle} opts={opts} clear={clear} count={list.length} /></div>
            <div className="sheet-f"><button className="btn block" onClick={() => setOpen(false)}>عرض {list.length} منتج</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
