// Privacy-friendly counters: totals only, no personal data.
import { doc, setDoc, increment } from 'firebase/firestore';
import { db } from './firebase.js';

const day = () => new Date().toISOString().slice(0, 10);
export function track(kind, productId) {
  try {
    setDoc(doc(db, 'daily', day()), { [kind]: increment(1) }, { merge: true }).catch(() => {});
    if (productId) setDoc(doc(db, 'productStats', productId), { [kind]: increment(1) }, { merge: true }).catch(() => {});
  } catch { /* tracking must never break the store */ }
}
export function trackVisit() {
  try {
    if (sessionStorage.getItem('lb_v')) return;
    sessionStorage.setItem('lb_v', '1');
  } catch { /* ignore */ }
  track('visits');
}
