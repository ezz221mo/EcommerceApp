import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { Grid, Loading } from '../components.jsx';
import { CATEGORIES } from '../config.js';

export default function Products() {
  const { products, loading, error } = useStore();
  const [sp, setSp] = useSearchParams();
  const cat = sp.get('cat') || '';
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('new');
  const list = useMemo(() => {
    let l = products.filter((p) => (!cat || p.category === cat) && (!q || (p.title + ' ' + (p.description || '')).includes(q)));
    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price);
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [products, cat, q, sort]);
  return (
    <div className="wrap sec">
      <h1 className="ph">المنتجات</h1>
      <div className="tools">
        <input placeholder="ابحث عن منتج..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={sort} onChange={(e) => setSort(e.target.value)}><option value="new">الأحدث</option><option value="low">الأرخص</option><option value="high">الأغلى</option></select>
      </div>
      <div className="cats">
        <button className={`chip ${!cat ? 'on' : ''}`} onClick={() => setSp({})}>الكل</button>
        {CATEGORIES.map((c) => <button key={c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setSp({ cat: c.id })}>{c.label}</button>)}
      </div>
      {loading ? <Loading /> : error ? <div className="empty">{error}</div> : list.length ? <Grid list={list} /> : <div className="empty">مفيش منتجات هنا لسه.</div>}
    </div>
  );
}
