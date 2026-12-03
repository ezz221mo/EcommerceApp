import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../firebase.js';
import { CATEGORIES, STORES, money, catLabel, ADMIN_EMAIL } from '../config.js';
import { useStore } from '../store.jsx';
import { linesToSpecs, specsToLines, linesOf } from '../lib.js';

const EMPTY = { title: '', image: '', price: '', oldPrice: '', category: 'men', store: STORES[0], affiliateUrl: '', couponCode: '', images: '', videos: '', description: '', sizes: '', colors: '', highlights: '', specs: '', active: true };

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
      else if (mode === 'signup') {
        if (pw.length < 8) throw Object.assign(new Error('x'), { code: 'short' });
        const c = await createUserWithEmailAndPassword(auth, email.trim(), pw);
        await sendEmailVerification(c.user);
        setInfo('اتعمل الحساب. بعتنالك لينك تفعيل على الإيميل، افتحه ثم ادخل.');
      } else await signInWithEmailAndPassword(auth, email.trim(), pw);
    } catch (x) {
      const c = x.code || '';
      setErr(c === 'short' ? 'كلمة السر لازم 8 حروف على الأقل.' : c.includes('email-already') ? 'الحساب موجود، اختار دخول أو نسيت كلمة السر.' : c.includes('too-many') ? 'محاولات كتير، استنى شوية.' : 'الإيميل أو كلمة السر غلط.');
    }
    setBusy(false);
  };
  return (
    <div className="login"><form onSubmit={go} className="lbox">
      <img src="/logo.png" width="64" height="64" alt="" /><h2>{mode === 'signup' ? 'إنشاء حساب الأدمن' : mode === 'reset' ? 'نسيت كلمة السر' : 'دخول الأدمن'}</h2>
      <input type="email" placeholder="الإيميل" value={email} onChange={(e) => setEmail(e.target.value)} required dir="ltr" autoComplete="username" />
      {mode !== 'reset' && <input type="password" placeholder="كلمة السر" value={pw} onChange={(e) => setPw(e.target.value)} required dir="ltr" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />}
      {err && <p className="err">{err}</p>}{info && <p className="okmsg">{info}</p>}
      <button className="btn" disabled={busy}>{busy ? '...' : mode === 'signup' ? 'إنشاء الحساب' : mode === 'reset' ? 'ابعت لينك التغيير' : 'دخول'}</button>
      <div className="lnk">
        {mode !== 'login' && <button type="button" onClick={() => setMode('login')}>دخول</button>}
        {mode !== 'reset' && <button type="button" onClick={() => setMode('reset')}>نسيت كلمة السر</button>}
        {mode !== 'signup' && <button type="button" onClick={() => setMode('signup')}>أول مرة؟ أنشئ الحساب</button>}
      </div>
      <Link to="/" className="back">← رجوع للمتجر</Link>
    </form></div>
  );
}

function Dashboard() {
  const { refresh } = useStore();
  const [items, setItems] = useState([]); const [legacy, setLegacy] = useState(0);
  const [form, setForm] = useState(EMPTY); const [editId, setEditId] = useState(null); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const snap = await getDocs(collection(db, 'products'));
    const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setItems(all.filter((p) => p.type === 'affiliate').sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    setLegacy(all.filter((p) => p.type !== 'affiliate').length);
  }, []);
  useEffect(() => { load(); }, [load]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 2500); };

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
      setForm(EMPTY); setEditId(null); flash('اتحفظ'); await load(); refresh();
    } catch { flash('فشل الحفظ. تأكد إنك أدمن.'); }
    setBusy(false);
  };
  const edit = (p) => { setEditId(p.id); setForm({ ...EMPTY, ...p, images: (p.images || []).join('\n'), videos: (p.videos || []).join('\n'), highlights: linesOf(p.highlights).join('\n'), specs: specsToLines(p) }); window.scrollTo(0, 0); };
  const del = async (p) => { if (!confirm(`مسح "${p.title}"؟`)) return; await deleteDoc(doc(db, 'products', p.id)); await load(); refresh(); };
  const wipeLegacy = async () => {
    if (!confirm(`هيمسح ${legacy} منتج قديم من المتجر القديم نهائيا. متأكد؟`)) return;
    setBusy(true);
    const snap = await getDocs(collection(db, 'products'));
    for (const d of snap.docs) if (d.data().type !== 'affiliate') await deleteDoc(d.ref);
    try { const cs = await getDocs(collection(db, 'categories')); for (const d of cs.docs) await deleteDoc(d.ref); } catch { /* ignore */ }
    await load(); refresh(); setBusy(false); flash('اتمسحت المنتجات القديمة');
  };

  return (
    <div className="adm wrap">
      <div className="adm-h"><h1>لوحة التحكم</h1><div className="row"><Link to="/" className="btn ghost sm">المتجر</Link><button className="btn ghost sm" onClick={() => signOut(auth)}>خروج</button></div></div>
      {msg && <div className="flash">{msg}</div>}
      {legacy > 0 && <div className="warn">فيه {legacy} منتج قديم من المتجر القديم مش ظاهر للزوار. <button className="btn sm" disabled={busy} onClick={wipeLegacy}>امسحهم نهائيا</button></div>}
      <form className="aform" onSubmit={save}>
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
        <label>رابط الأفلييت (بيفتح لما العميل يدوس اشتري)<input dir="ltr" value={form.affiliateUrl} onChange={set('affiliateUrl')} placeholder="https://..." required /></label>
        <label>صور إضافية (رابط في كل سطر، كل صور المصدر)<textarea dir="ltr" rows="4" value={form.images} onChange={set('images')} placeholder="https://..." /></label>
        <label>فيديوهات (رابط في كل سطر، اختياري)<textarea dir="ltr" rows="2" value={form.videos} onChange={set('videos')} placeholder="https://...mp4 أو يوتيوب" /></label>
        <div className="two">
          <label>المقاسات المتاحة (مفصولة بفاصلة، اختياري)<input value={form.sizes} onChange={set('sizes')} placeholder="S, M, L, XL" /></label>
          <label>الألوان المتاحة (اختياري)<input value={form.colors} onChange={set('colors')} placeholder="أسود, أبيض" /></label>
        </div>
        <p className="note">منصات (تاجر، جاميكا، نادي الملوك، جمال، ضمان): الزرار بيفتح فورم طلب والطلب بيوصلك تيليجرام. باقي المنصات بيفتح رابط الأفلييت.</p>
        <label>كود الخصم (اختياري)<input dir="ltr" value={form.couponCode} onChange={set('couponCode')} /></label>
        <label>نبذة قصيرة (سطرين تقريباً)<textarea rows="2" value={form.description} onChange={set('description')} /></label>
        <label>المميزات (كل ميزة في سطر)<textarea rows="4" value={form.highlights} onChange={set('highlights')} placeholder={'قطن 100%\nقصة أوفرسايز'} /></label>
        <label>المواصفات (كل سطر: الاسم: القيمة)<textarea rows="4" value={form.specs} onChange={set('specs')} placeholder={'الخامة: قطن 100%\nالموديل: S23M011'} /></label>
        <label className="chk"><input type="checkbox" checked={form.active !== false} onChange={set('active')} /> ظاهر في المتجر</label>
        <div className="row"><button className="btn" disabled={busy}>{editId ? 'حفظ التعديل' : 'إضافة'}</button>{editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setForm(EMPTY); }}>إلغاء</button>}</div>
      </form>
      <h2>المنتجات ({items.length})</h2>
      <div className="tbl">
        {items.map((p) => (
          <div className="trow" key={p.id}>
            <img src={p.image} alt="" /><div className="ti"><b>{p.title}</b><span>{catLabel(p.category)} · {p.store} · {money(p.price)}{p.active === false ? ' · مخفي' : ''}</span><a dir="ltr" href={p.affiliateUrl} target="_blank" rel="noopener noreferrer">{p.affiliateUrl}</a></div>
            <div className="row"><button className="btn sm ghost" onClick={() => edit(p)}>تعديل</button><button className="btn sm danger" onClick={() => del(p)}>مسح</button></div>
          </div>
        ))}
        {!items.length && <div className="empty">لسه مفيش منتجات. ضيف أول منتج من فوق.</div>}
      </div>
    </div>
  );
}

export default function Admin() {
  const [user, setUser] = useState(undefined); const [sent, setSent] = useState(false);
  useEffect(() => { const off = onAuthStateChanged(auth, (u) => setUser(u || null)); return () => off(); }, []);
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
