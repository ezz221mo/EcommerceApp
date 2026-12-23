import { useEffect, useState } from 'react';
import { useStore } from './store.jsx';
import { GOVERNORATES, PHONE_INTL, money, platformOf, shippingOf } from './config.js';

const list = (v) => String(v || '').split(/[,،]/).map((x) => x.trim()).filter(Boolean);
const INIT = { name: '', phone: '', phone2: '', governorate: '', city: '', landmark: '', address: '', size: '', color: '', qty: 1, notes: '', website: '' };

export default function OrderModal() {
  const { orderFor: p, setOrderFor } = useStore();
  const [f, setF] = useState(INIT); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const [code, setCode] = useState('');
  useEffect(() => { if (p) { setF(INIT); setErr(''); setDone(false); setCode('LB-' + Date.now().toString(36).toUpperCase().slice(-6)); } }, [p]);
  useEffect(() => { document.body.style.overflow = p ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [p]);
  if (!p) return null;
  const plat = platformOf(p.store); const fl = plat.fields || {};
  const sizes = list(p.sizes); const colors = list(p.colors).filter((c) => c !== '—');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const wa = `https://wa.me/${PHONE_INTL}?text=${encodeURIComponent('عايز أطلب: ' + p.title)}`;
  const ship = shippingOf(f.governorate);
  const qty = Math.max(1, Math.min(20, Number(f.qty) || 1));
  const subtotal = (Number(p.price) || 0) * qty;
  const total = subtotal + (ship || 0);
  const cityRequired = fl.city === 'required' || plat.id === 'msweq';

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (sizes.length && !f.size) return setErr('اختار المقاس');
    if (colors.length && !f.color) return setErr('اختار اللون');
    if (cityRequired && !f.city.trim()) return setErr('اكتب المدينة أو المنطقة');
    if (!f.governorate) return setErr('اختار المحافظة');
    setBusy(true);
    try {
      const r = await fetch('/api/order', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...f, qty, shipping: ship || '', total, storeCode: code,
          productId: p.id, productTitle: p.title, platform: p.store, price: p.price,
          affiliateUrl: p.affiliateUrl, msweqCode: p.msweqCode || '',
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) setDone(true); else setErr(j.error || 'حصلت مشكلة، جرب تاني أو كلمنا على واتساب.');
    } catch { setErr('مفيش اتصال، جرب تاني.'); }
    setBusy(false);
  };

  return (
    <div className="ov" onClick={(e) => e.target === e.currentTarget && setOrderFor(null)} role="dialog" aria-modal="true">
      <div className="md">
        <button className="mx" onClick={() => setOrderFor(null)} aria-label="إغلاق">×</button>
        {done ? (
          <div className="ok"><div className="tick">✓</div><h2>وصلنا طلبك</h2><p>هنكلمك على رقمك لتأكيد الطلب. الإجمالي عند الاستلام {money(total)} شامل الشحن.</p><button className="btn" onClick={() => setOrderFor(null)}>تمام</button></div>
        ) : (
          <form onSubmit={submit}>
            <div className="mp"><img src={p.image} alt="" decoding="async" /><div><h3>{p.title}</h3><b>{money(p.price)}</b></div></div>
            <p className="note">الدفع عند الاستلام. هنكلمك لتأكيد الطلب قبل الشحن.</p>
            <input className="hp" tabIndex="-1" autoComplete="off" value={f.website} onChange={set('website')} aria-hidden="true" />
            <label>الاسم بالكامل<input value={f.name} onChange={set('name')} required autoComplete="name" /></label>
            <div className="two">
              <label>رقم التليفون<input dir="ltr" inputMode="tel" value={f.phone} onChange={set('phone')} placeholder="01xxxxxxxxx" required autoComplete="tel" /></label>
              <label>تليفون تاني (اختياري، يساعد في التسليم)<input dir="ltr" inputMode="tel" value={f.phone2} onChange={set('phone2')} placeholder="01xxxxxxxxx" /></label>
            </div>
            <div className="two">
              <label>المحافظة<select value={f.governorate} onChange={set('governorate')} required><option value="">اختار</option>{GOVERNORATES.map((g) => <option key={g}>{g}</option>)}</select></label>
              <label>المدينة / المنطقة {cityRequired ? '' : '(اختياري)'}<input value={f.city} onChange={set('city')} required={cityRequired} placeholder="مثلًا: مدينة نصر" /></label>
            </div>
            <label>علامة مميزة (اختياري)<input value={f.landmark} onChange={set('landmark')} placeholder="بجوار مسجد / صيدلية / مدرسة" /></label>
            <label>العنوان بالتفصيل<textarea rows="2" value={f.address} onChange={set('address')} required placeholder="الشارع، رقم العمارة، الدور، الشقة" /></label>
            {(sizes.length > 0 || colors.length > 0) && <div className="two">
              {sizes.length > 0 && <label>المقاس<select value={f.size} onChange={set('size')}><option value="">اختار</option>{sizes.map((s) => <option key={s}>{s}</option>)}</select></label>}
              {colors.length > 0 && <label>اللون<select value={f.color} onChange={set('color')}><option value="">اختار</option>{colors.map((s) => <option key={s}>{s}</option>)}</select></label>}
            </div>}
            <div className="two">
              <label>الكمية<input type="number" min="1" max="20" value={f.qty} onChange={set('qty')} /></label>
              <label>ملاحظات (اختياري)<input value={f.notes} onChange={set('notes')} placeholder="مثلًا: اتصلوا بعد العصر" /></label>
            </div>
            <div className="osum">
              <div><span>سعر القطعة × {qty}</span><b>{money(subtotal)}</b></div>
              <div><span>الشحن {f.governorate ? `(${f.governorate})` : ''}</span><b>{ship ? money(ship) : 'اختار المحافظة'}</b></div>
              <div className="osum-tot"><span>الإجمالي عند الاستلام</span><b>{money(total)}</b></div>
            </div>
            {err && <p className="err">{err}</p>}
            <div className="row"><button className="btn lg" disabled={busy}>{busy ? 'جاري الإرسال...' : 'تأكيد الطلب'}</button><a className="btn lg wa" href={wa} target="_blank" rel="noopener noreferrer">واتساب</a></div>
          </form>
        )}
      </div>
    </div>
  );
}
