import { Link } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { Grid } from '../components.jsx';
export default function Favorites() {
  const { products, favs } = useStore();
  const list = favs.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  return (
    <div className="wrap sec"><h1 className="ph">المفضلة</h1>
      {list.length ? <Grid list={list} /> : <div className="empty"><p>لسه مضفتش حاجة للمفضلة.</p><Link className="btn" to="/products">تصفح المنتجات</Link></div>}
    </div>
  );
}
