import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useStore } from './store.jsx';
import { BRAND, PHONE_DISPLAY, PHONE_INTL, TIKTOK_URL, FACEBOOK_URL, WHATSAPP_GROUP_URL } from './config.js';
import Home from './pages/Home.jsx';
import Products from './pages/Products.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Cart from './pages/Cart.jsx';
import Favorites from './pages/Favorites.jsx';
import About from './pages/About.jsx';
import Admin from './pages/Admin.jsx';
import OrderModal from './OrderModal.jsx';

function Header() {
  const { cart, favs } = useStore();
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link to="/" className="brand"><img src="/logo.png" alt="" width="44" height="44" /><span>{BRAND}</span></Link>
        <nav className="links">
          <NavLink to="/products">المنتجات</NavLink>
          <NavLink to="/about">عن لبّيس</NavLink>
        </nav>
        <div className="icons">
          <NavLink to="/favorites" aria-label="المفضلة" className="ib">♡{favs.length > 0 && <b>{favs.length}</b>}</NavLink>
          <NavLink to="/cart" aria-label="السلة" className="ib">🛍{cart.length > 0 && <b>{cart.length}</b>}</NavLink>
        </div>
      </div>
    </header>
  );
}
function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div>
          <div className="brand light"><img src="/logo.png" alt="" width="36" height="36" /><span>{BRAND}</span></div>
          <p>لبس شيك بسعر حلو، مختار من أكبر المتاجر. اطلب من الموقع وهنكلمك لتأكيد الطلب.</p>
        </div>
        <div>
          <h4>روابط</h4>
          <Link to="/products">المنتجات</Link><Link to="/favorites">المفضلة</Link><Link to="/cart">السلة</Link><Link to="/about">عن لبّيس</Link>
        </div>
        <div>
          <h4>تواصل معنا</h4>
          <a href={`tel:+${PHONE_INTL}`}><bdi dir="ltr">{PHONE_DISPLAY}</bdi></a>
          <a href={`https://wa.me/${PHONE_INTL}`} target="_blank" rel="noopener noreferrer">واتساب</a>
          {WHATSAPP_GROUP_URL && <a href={WHATSAPP_GROUP_URL} target="_blank" rel="noopener noreferrer">جروبنا على واتساب (للتحديثات والمتابعة)</a>}
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">فيسبوك</a>
          <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer">تيك توك</a>
        </div>
      </div>
      <div className="wrap copy">© {new Date().getFullYear()} {BRAND}. بنكسب عمولة صغيرة من المتاجر لما تشتري من خلال روابطنا، من غير أي زيادة عليك.</div>
    </footer>
  );
}
export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const admin = pathname.startsWith('/admin');
  return (
    <>
      {!admin && <Header />}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/about" element={<About />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<div className="wrap empty"><h2>الصفحة مش موجودة</h2><Link className="btn" to="/">الرئيسية</Link></div>} />
        </Routes>
      </main>
      {!admin && <Footer />}
      <OrderModal />
    </>
  );
}
