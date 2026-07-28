import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import BannerCarousel from "../components/BannerCarousel";
import ProductCard from "../components/ProductCard";
import { Loader, EmptyState, ErrorState } from "../components/Feedback";

export default function Home() {
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const [bannerRes, catRes, productRes] = await Promise.all([
          api.get("/banners", { params: { placement: "home_top" } }),
          api.get("/categories"),
          api.get("/products", { params: { limit: 8, sort: "new" } }),
        ]);
        if (!alive) return;
        setBanners(bannerRes.data.items);
        setCategories(catRes.data.items);
        setProducts(productRes.data.items);
      } catch (err) {
        if (alive) setError(err);
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div>
      <section className="container" style={{ paddingTop: 28 }}>
        {banners.length > 0 ? (
          <BannerCarousel banners={banners} />
        ) : (
          <div className="hero-fallback">
            <span className="billboard__eyebrow">Маркет</span>
            <h1>Товары, которые заслуживают внимания</h1>
            <p>Честные цены, быстрая доставка, простой возврат.</p>
          </div>
        )}
      </section>

      {categories.length > 0 && (
        <section className="container" style={{ marginTop: 40 }}>
          <div className="category-row">
            {categories.map((c) => (
              <Link key={c.id} to={`/catalog?category=${encodeURIComponent(c.name)}`} className="category-chip">
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container" style={{ marginTop: 44, marginBottom: 60 }}>
        <div className="section-heading">
          <h2>Новинки</h2>
          <Link to="/catalog" className="section-heading__link">
            Весь каталог →
          </Link>
        </div>

        {error && <ErrorState message="Не удалось загрузить товары. Проверьте, запущен ли сервер API." />}
        {!error && products === null && <Loader label="Загружаем товары…" />}
        {!error && products && products.length === 0 && (
          <EmptyState title="Пока нет товаров" subtitle="Добавьте первые товары через админ-панель." />
        )}
        {!error && products && products.length > 0 && (
          <div className="product-grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
