import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase.js';
import { CATEGORIES, STORES, PLATFORMS, money, catLabel, ADMIN_EMAIL } from '../config.js';
import { useStore } from '../store.jsx';
import { linesToSpecs, specsToLines, linesOf } from '../lib.js';

const EMPTY = { title: '', image: '', price: '', oldPrice: '', category: 'laptops', store: STORES[0], affiliateUrl: '', couponCode: '', images: '', videos: '', description: '', sizes: '', colors: '', highlights: '', specs: '', active: true };

function Login() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [info, setInfo] = useState(''); const [busy, setBusy] = useState(false);
  const isAdmin = email.trim().toLowerCase() === ADMIN_EMAIL;
  const go = async (e) => {
    e.preventDefault(); setErr(''); setInfo('');
    if (!isAdmin) return setErr('الإيميل ده مش مسموح له بدخول لوحة التحكم.');
    setBusy(true);
    try {
      if (mode === 'reset') { await sendPasswordResetEmail(auth, email.trim()); setInfo('بعتنالك لينك تغيير كلمة السر على الإيميل. شوف الإنبوكس والسبام.'); }
      else await signInWithEmailAndPassword(auth, email.trim(), pw);
    } catch (x) {
      const c = x.code || '';
      setErr(c.includes('too-many') ? 'محاولات كتير، استنى شوية.' : 'الإيميل أو كلمة السر مش صح.');
    }
    setBusy(false);
  };
  return (
    <div className="login"><form onSubmit={go} className="lbox">
      <img src="/logo.png" width="64" height="64" alt="" /><h2>{mode === 'reset' ? 'نسيت كلمة السر' : 'دخول الأدمن'}</h2>
      <input type="email" placeholder="الإيميل" value={email} onChange={(e) => setEmail(e.target.value)} required dir="ltr" autoComplete="username" />
      {mode !== 'reset' && <input type="password" placeholder="كلمة السر" value={pw} onChange={(e) => setPw(e.target.value)} required dir="ltr" autoComplete="current-password" />}
      {err && <p className="err">{err}</p>}{info && <p className="okmsg">{info}</p>}
      <button className="btn" disabled={busy}>{busy ? '...' : mode === 'reset' ? 'ابعت لينك التغيير' : 'دخول'}</button>
      <div className="lnk">
        {mode !== 'login' && <button type="button" onClick={() => setMode('login')}>دخول</button>}
        {mode !== 'reset' && <button type="button" onClick={() => setMode('reset')}>نسيت كلمة السر</button>}
      </div>
      <Link to="/" className="back">← رجوع للمتجر</Link>
    </form></div>
  );
}

function Chart({ days, k, label, color }) {
  const max = Math.max(1, ...days.map((d) => d.data()[k] || 0));
  return (
    <div className="chartbox">
      <h3>{label}</h3>
      <div className="chart">
        {days.map((d) => (
          <div key={d.id} className="cbx" title={`${d.id}: ${d.data()[k] || 0}`}>
            <span className="cbv">{d.data()[k] || 0}</span>
            <i style={{ height: `${Math.max(3, ((d.data()[k] || 0) / max) * 100)}%`, background: color }} />
            <small>{d.id.slice(8)}</small>
          </div>
        ))}
        {!days.length && <p className="note">لسه مفيش بيانات. هتبدأ تتجمع أول ما حد يزور الموقع.</p>}
      </div>
    </div>
  );
}

function Stats({ items }) {
  const [days, setDays] = useState([]); const [ps, setPs] = useState([]);
  const load = useCallback(async () => {
    try {
      const ds = await getDocs(collection(db, 'daily'));
      setDays(ds.docs.sort((a, b) => a.id < b.id ? 1 : -1).slice(0, 14).reverse());
    } catch { setDays([]); }
    try {
      const ss = await getDocs(collection(db, 'productStats'));
      setPs(ss.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch { setPs([]); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const tot = (k) => days.reduce((a, d) => a + (d.data()[k] || 0), 0);
  const byId = Object.fromEntries(items.map((p) => [p.id, p]));
  const top = [...ps].sort((a, b) => ((b.clicks || 0) + (b.views || 0)) - ((a.clicks || 0) + (a.views || 0))).slice(0, 10);
  return (
    <div className="dgrid">
      <div className="kcards">
        <div className="kcard"><b>{tot('visits')}</b><span>زيارة (آخر {days.length} يوم)</span></div>
        <div className="kcard"><b>{tot('views')}</b><span>مشاهدة منتج</span></div>
        <div className="kcard"><b>{tot('clicks')}</b><span>دوسة "اطلب الآن"</span></div>
      </div>
      <Chart days={days} k="visits" label="الزيارات" color="var(--copper)" />
      <Chart days={days} k="views" label="مشاهدات المنتجات" color="var(--gold)" />
      <Chart days={days} k="clicks" label="دوسات الطلب" color="#1f9d55" />
      <h3 className="dsub">أكتر المنتجات تفاعلاً</h3>
      <div className="tbl">
        {top.filter((t) => (t.views || 0) + (t.clicks || 0) > 0).map((t) => (
          <div className="trow" key={t.id}>
            {byId[t.id] && <img src={byId[t.id].image} alt="" />}
            <div className="ti"><b>{byId[t.id]?.title || 'منتج اتمسح'}</b><span>{t.views || 0} مشاهدة · {t.clicks || 0} دوسة طلب</span></div>
          </div>
        ))}
        {!top.some((t) => (t.views || 0) + (t.clicks || 0) > 0) && <p className="note">لسه مفيش تفاعل متسجل.</p>}
      </div>
      <p className="note">الإحصائيات دي بتتسجل من الموقع نفسه (عدّادات بس: زيارة، مشاهدة، دوسة طلب). مفيش تتبع للأفراد. مبيعات وعمولات المنصات مش بتتقرى تلقائي، سجلها يدويا من قسم المنصات.</p>
    </div>
  );
}

function Coupons({ items, reload }) {
  const [vals, setVals] = useState({}); const [busy, setBusy] = useState('');
  const withC = items.filter((p) => p.couponCode);
  const set = (id) => (e) => setVals({ ...vals, [id]: e.target.value });
  const save = async (p, val) => {
    setBusy(p.id);
    try { await updateDoc(doc(db, 'products', p.id), { couponCode: val.trim(), updatedAt: Date.now() }); await reload(); } catch { /* ignore */ }
    setBusy('');
  };
  return (
    <div className="dgrid">
      <p className="note">الكوبون بيظهر على صفحة المنتج وبيقدر العميل ينسخه. الكود بيتعدل من هنا أو من فورم المنتج.</p>
      <div className="tbl">
        {withC.map((p) => (
          <div className="trow" key={p.id}>
            <img src={p.image} alt="" />
            <div className="ti"><b>{p.title}</b><span>{p.store}</span></div>
            <input className="cin" dir="ltr" value={vals[p.id] ?? p.couponCode} onChange={set(p.id)} />
            <div className="row">
              <button className="btn sm" disabled={busy === p.id} onClick={() => save(p, vals[p.id] ?? p.couponCode)}>حفظ</button>
              <button className="btn sm danger" disabled={busy === p.id} onClick={() => save(p, '')}>إيقاف</button>
            </div>
          </div>
        ))}
        {!withC.length && <div className="empty">مفيش كوبونات شغالة. تقدر تضيف كود خصم لأي منتج من فورم التعديل.</div>}
      </div>
    </div>
  );
}

function PlatformStats() {
  const [rows, setRows] = useState({}); const [busy, setBusy] = useState(''); const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    try {
      const snap = await getDocs(collection(db, 'platformStats'));
      const m = {}; snap.docs.forEach((d) => { m[d.id] = d.data(); });
      setRows(m);
    } catch { /* ignore */ }
  }, []);
  useEffect(() => { load(); }, [load]);
  const plats = PLATFORMS.filter((p) => p.id !== 'other');
  const setF = (id, k) => (e) => setRows({ ...rows, [id]: { ...(rows[id] || {}), [k]: e.target.value } });
  const save = async (p) => {
    setBusy(p.id);
    const r = rows[p.id] || {};
    try {
      await setDoc(doc(db, 'platformStats', p.id), {
        label: p.label, orders: Number(r.orders || 0), revenue: Number(r.revenue || 0), commission: Number(r.commission || 0), note: String(r.note || ''), updatedAt: Date.now(),
      }, { merge: true });
      setMsg(`اتحفظ ${p.label}`); setTimeout(() => setMsg(''), 2000);
    } catch { setMsg('فشل الحفظ'); }
    setBusy('');
  };
  return (
    <div className="dgrid">
      <p className="note">أرقام المنصات مش بتتقرى تلقائي من حساباتك، فسجلها هنا بنفسك من لوحة كل منصة. الأرقام دي خاصة بيك ومش بتظهر في الموقع.</p>
      {msg && <div className="flash">{msg}</div>}
      <div className="ptbl">
        {plats.map((p) => {
          const r = rows[p.id] || {};
          return (
            <div className="prow" key={p.id}>
              <h3>{p.label}</h3>
              <div className="pinputs">
                <label>طلبات<input type="number" min="0" inputMode="numeric" value={r.orders ?? ''} onChange={setF(p.id, 'orders')} placeholder="0" /></label>
                <label>مبيعات (ج.م)<input type="number" min="0" inputMode="numeric" value={r.revenue ?? ''} onChange={setF(p.id, 'revenue')} placeholder="0" /></label>
                <label>عمولة (ج.م)<input type="number" min="0" inputMode="numeric" value={r.commission ?? ''} onChange={setF(p.id, 'commission')} placeholder="0" /></label>
                <label>ملاحظة<input value={r.note ?? ''} onChange={setF(p.id, 'note')} placeholder="اختياري" /></label>
                <button className="btn sm" disabled={busy === p.id} onClick={() => save(p)}>حفظ</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProductForm({ form, set, editId, busy, onClose, save }) {
  return (
    <div className="ov" onClick={onClose}>
      <div className="md pform" onClick={(e) => e.stopPropagation()}>
        <button className="mx" onClick={onClose} aria-label="إغلاق">×</button>
        <form onSubmit={save}>
          <h2>{editId ? 'تعديل منتج' : 'إضافة منتج'}</h2>
          <label>اسم المنتج<input value={form.title} onChange={set('title')} required /></label>
          <label>رابط الصورة<input dir="ltr" value={form.image} onChange={set('image')} placeholder="https://..." required /></label>
          <div className="two">
            <label>السعر (ج.م)<input type="number" min="0" value={form.price} onChange={set('price')} required /></label>
            <label>السعر قبل الخصم (اختياري)<input type="number" min="0" value={form.oldPrice} onChange={set('oldPrice')} /></label>
          </div>
          <div className="two">
            <label>القسم<select value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
            <label>المنصة / المتجر<select value={form.store} onChange={set('store')}>{STORES.map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
          <label>رابط الأفلييت (بيفتح لما العميل يدوس اطلب)<input dir="ltr" value={form.affiliateUrl} onChange={set('affiliateUrl')} placeholder="https://..." required /></label>
          <label>صور إضافية (رابط في كل سطر)<textarea dir="ltr" rows="3" value={form.images} onChange={set('images')} placeholder="https://..." /></label>
          <label>فيديوهات (رابط في كل سطر، اختياري)<textarea dir="ltr" rows="2" value={form.videos} onChange={set('videos')} placeholder="https://...mp4 أو يوتيوب" /></label>
          <div className="two">
            <label>المقاسات (بفاصلة، اختياري)<input value={form.sizes} onChange={set('sizes')} placeholder="S, M, L, XL" /></label>
            <label>الألوان (بفاصلة، اختياري)<input value={form.colors} onChange={set('colors')} placeholder="أسود, أبيض" /></label>
          </div>
          <p className="note">منصات الفورم (تاجر وغيرها): الزرار بيفتح فورم طلب والطلب بيوصلك تيليجرام. باقي المنصات بيفتح رابط الأفلييت.</p>
          <label>كود الخصم (اختياري)<input dir="ltr" value={form.couponCode} onChange={set('couponCode')} /></label>
          <label>نبذة قصيرة (سطرين تقريباً)<textarea rows="2" value={form.description} onChange={set('description')} /></label>
          <label>المميزات (كل ميزة في سطر)<textarea rows="3" value={form.highlights} onChange={set('highlights')} placeholder={'قطن 100%\nقصة أوفرسايز'} /></label>
          <label>المواصفات (كل سطر: الاسم: القيمة)<textarea rows="3" value={form.specs} onChange={set('specs')} placeholder={'الخامة: قطن 100%\nالموديل: S23M011'} /></label>
          <label className="chk"><input type="checkbox" checked={form.active !== false} onChange={set('active')} /> ظاهر في المتجر</label>
          <div className="row"><button className="btn" disabled={busy}>{editId ? 'حفظ التعديل' : 'إضافة'}</button><button type="button" className="btn ghost" onClick={onClose}>إلغاء</button></div>
        </form>
      </div>
    </div>
  );
}

function Dashboard() {
  const { refresh } = useStore();
  const [tab, setTab] = useState('stats');
  const [items, setItems] = useState([]); const [legacy, setLegacy] = useState(0);
  const [form, setForm] = useState(EMPTY); const [editId, setEditId] = useState(null); const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const snap = await getDocs(collection(db, 'products'));
    const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setItems(all.filter((p) => p.type === 'affiliate').sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    setLegacy(all.filter((p) => p.type !== 'affiliate').length);
  }, []);
  useEffect(() => { load(); }, [load]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 2500); };
  const closeForm = () => { setShowForm(false); setEditId(null); setForm(EMPTY); };

  const save = async (e) => {
    e.preventDefault();
    if (!/^https?:\/\//i.test(form.affiliateUrl)) return flash('رابط الأفلييت لازم يبدأ بـ https://');
    if (!/^https?:\/\//i.test(form.image)) return flash('رابط الصورة لازم يبدأ بـ https://');
    setBusy(true);
    const urls = (v) => (Array.isArray(v) ? v.join('\n') : String(v || '')).split(/\r?\n/).map((x) => x.trim()).filter((x) => /^https?:\/\//i.test(x));
    const data = { ...form, images: urls(form.images), videos: urls(form.videos), highlights: linesOf(form.highlights), specs: linesToSpecs(form.specs), type: 'affiliate', price: Number(form.price), oldPrice: form.oldPrice ? Number(form.oldPrice) : 0, updatedAt: Date.now() };
    try {
      if (editId) await updateDoc(doc(db, 'products', editId), data);
      else await addDoc(collection(db, 'products'), { ...data, createdAt: Date.now() });
      closeForm(); flash('اتحفظ'); await load(); refresh();
    } catch { flash('فشل الحفظ. تأكد إنك أدمن.'); }
    setBusy(false);
  };
  const edit = (p) => { setEditId(p.id); setForm({ ...EMPTY, ...p, images: (p.images || []).join('\n'), videos: (p.videos || []).join('\n'), highlights: linesOf(p.highlights).join('\n'), specs: specsToLines(p) }); setShowForm(true); };
  const del = async (p) => { if (!confirm(`مسح "${p.title}"؟`)) return; await deleteDoc(doc(db, 'products', p.id)); await load(); refresh(); };
  const wipeLegacy = async () => {
    if (!confirm(`هيمسح ${legacy} منتج قديم من المتجر القديم نهائيا. متأكد؟`)) return;
    setBusy(true);
    const snap = await getDocs(collection(db, 'products'));
    for (const d of snap.docs) if (d.data().type !== 'affiliate') await deleteDoc(d.ref);
    try { const cs = await getDocs(collection(db, 'categories')); for (const d of cs.docs) await deleteDoc(d.ref); } catch { /* ignore */ }
    await load(); refresh(); setBusy(false); flash('اتمسحت المنتجات القديمة');
  };

  const TABS = [['stats', 'الإحصائيات'], ['products', 'المنتجات'], ['coupons', 'الكوبونات'], ['platforms', 'أرقام المنصات']];
  return (
    <div className="adm wrap">
      <div className="adm-h"><h1>لوحة التحكم</h1><div className="row"><Link to="/" className="btn ghost sm">المتجر</Link><button className="btn ghost sm" onClick={() => signOut(auth)}>خروج</button></div></div>
      {msg && <div className="flash">{msg}</div>}
      <div className="dtabs">{TABS.map(([id, l]) => <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{l}</button>)}</div>
      {tab === 'stats' && <Stats items={items} />}
      {tab === 'products' && (
        <>
          {legacy > 0 && <div className="warn">فيه {legacy} منتج قديم من المتجر القديم مش ظاهر للزوار. <button className="btn sm" disabled={busy} onClick={wipeLegacy}>امسحهم نهائيا</button></div>}
          <div className="prow-head"><h2>المنتجات ({items.length})</h2><button className="btn" onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(true); }}>+ إضافة منتج</button></div>
          <div className="tbl">
            {items.map((p) => (
              <div className="trow" key={p.id}>
                <img src={p.image} alt="" /><div className="ti"><b>{p.title}</b><span>{catLabel(p.category)} · {p.store} · {money(p.price)}{p.active === false ? ' · مخفي' : ''}</span><a dir="ltr" href={p.affiliateUrl} target="_blank" rel="noopener noreferrer">{p.affiliateUrl}</a></div>
                <div className="row"><button className="btn sm ghost" onClick={() => edit(p)}>تعديل</button><button className="btn sm danger" onClick={() => del(p)}>مسح</button></div>
              </div>
            ))}
            {!items.length && <div className="empty">لسه مفيش منتجات. ضيف أول منتج من الزرار فوق.</div>}
          </div>
        </>
      )}
      {tab === 'coupons' && <Coupons items={items} reload={async () => { await load(); refresh(); }} />}
      {tab === 'platforms' && <PlatformStats />}
      {showForm && <ProductForm form={form} set={set} editId={editId} busy={busy} onClose={closeForm} save={save} />}
    </div>
  );
}

export default function Admin() {
  const [user, setUser] = useState(undefined); const [sent, setSent] = useState(false);
  useEffect(() => { const off = onAuthStateChanged(auth, (u) => setUser(u || null)); return () => off(); }, []);
  useEffect(() => {
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex,nofollow';
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
  if (user === undefined) return <div className="empty">...</div>;
  if (!user) return <Login />;
  const ok = (user.email || '').toLowerCase() === ADMIN_EMAIL;
  if (ok && user.emailVerified) return <Dashboard />;
  return (
    <div className="login"><div className="lbox">
      <img src="/logo.png" width="64" height="64" alt="" />
      {ok ? <><h2>فعّل الإيميل</h2><p>افتح لينك التفعيل اللي اتبعتلك على {user.email} وبعدها اعمل تحديث للصفحة.</p>
        <button className="btn" onClick={async () => { await sendEmailVerification(user); setSent(true); }}>{sent ? 'اتبعت' : 'ابعت لينك التفعيل تاني'}</button>
        <button className="btn ghost" onClick={async () => { await user.reload(); window.location.reload(); }}>فعّلت، حدّث</button></>
        : <><h2>الحساب ده مش أدمن</h2></>}
      <button className="back" onClick={() => signOut(auth)}>خروج</button>
    </div></div>
  );
}
