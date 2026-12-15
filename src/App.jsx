import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { IHeart, IBag, IMenu, IClose } from './icons.jsx';
import { useStore } from './store.jsx';
import { BRAND, PHONE_DISPLAY, PHONE_INTL, TIKTOK_URL, FACEBOOK_URL, WHATSAPP_GROUP_URL, ADMIN_PATH } from './config.js';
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
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); }, [pathname]);
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link to="/" className="brand"><img src="/logo.png" alt="" width="44" height="44" /><span>{BRAND}</span></Link>
        <nav className="links" aria-label="القائمة الرئيسية">
          <NavLink to="/" end>الرئيسية</NavLink>
          <NavLink to="/products">المنتجات</NavLink>
          <NavLink to="/about">عن {BRAND}</NavLink>
        </nav>
        <div className="icons">
          <NavLink to="/favorites" aria-label="المفضلة" className="ib"><IHeart />{favs.length > 0 && <b>{favs.length}</b>}</NavLink>
          <NavLink to="/cart" aria-label="السلة" className="ib"><IBag />{cart.length > 0 && <b>{cart.length}</b>}</NavLink>
          <button className="ib burger" aria-label={open ? 'إغلاق القائمة' : 'القائمة'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <IClose /> : <IMenu />}</button>
        </div>
      </div>
      {open && (
        <nav className="drawer" aria-label="القائمة">
          <NavLink to="/" end>الرئيسية</NavLink><NavLink to="/products">المنتجات</NavLink><NavLink to="/about">عن {BRAND}</NavLink><NavLink to="/favorites">المفضلة</NavLink><NavLink to="/cart">السلة</NavLink>
          <a href={`https://wa.me/${PHONE_INTL}`} target="_blank" rel="noopener noreferrer">كلمنا على واتساب</a>
        </nav>
      )}
    </header>
  );
}
function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div>
          <div className="brand light"><img src="/logo.png" alt="" width="36" height="36" /><span>{BRAND}</span></div>
          <p>Laptops وWorkstations وAccessories، بمواصفات كاملة وسعر واضح. اطلب من الموقع وهنكلمك نأكد التفاصيل قبل أي حاجة.</p>
        </div>
        <div>
          <h4>روابط</h4>
          <Link to="/products">المنتجات</Link><Link to="/favorites">المفضلة</Link><Link to="/cart">السلة</Link><Link to="/about">عن {BRAND}</Link>
        </div>
        <div>
          <h4>تواصل معنا</h4>
          <a href={`tel:+${PHONE_INTL}`}><bdi dir="ltr">{PHONE_DISPLAY}</bdi></a>
          <a href={`https://wa.me/${PHONE_INTL}`} target="_blank" rel="noopener noreferrer">واتساب</a>
          {WHATSAPP_GROUP_URL && <a href={WHATSAPP_GROUP_URL} target="_blank" rel="noopener noreferrer">جروبنا على واتساب (للتحديثات والمتابعة)</a>}
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">فيسبوك</a>
          {TIKTOK_URL && <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer">تيك توك</a>}
        </div>
      </div>
      <div className="wrap copy">© {new Date().getFullYear()} {BRAND}. الأسعار والمواصفات من المورّد، وبنأكدها معاك بالتليفون قبل الطلب.
        <div className="zodex">© {new Date().getFullYear()} لاب زون. جميع الحقوق محفوظة</div>
      </div>
    </footer>
  );
}
export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const admin = pathname.startsWith(ADMIN_PATH);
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
          <Route path={ADMIN_PATH} element={<Admin />} />
          <Route path="*" element={<div className="wrap empty"><h2>الصفحة مش موجودة</h2><Link className="btn" to="/">الرئيسية</Link></div>} />
        </Routes>
      </main>
      {!admin && <Footer />}
      <OrderModal />
    </>
  );
}
