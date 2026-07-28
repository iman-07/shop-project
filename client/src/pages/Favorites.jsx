import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";
import ProductCard from "../components/ProductCard";
import { Loader, EmptyState } from "../components/Feedback";

export default function Favorites() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);

  useEffect(() => {
    if (!user) return;
    api.get("/favorites").then((res) => setItems(res.data.items));
  }, [user]);

  if (!user) {
    return (
      <div className="container">
        <EmptyState
          title="Войдите, чтобы увидеть избранное"
          subtitle="Сохраняйте понравившиеся товары, чтобы не потерять их."
          action={<Link to="/login" className="btn btn-primary btn-sm">Войти</Link>}
        />
      </div>
    );
  }

  return (
    <div className="container">
      <div className="section-heading">
        <h2>Избранное</h2>
      </div>
      {items === null && <Loader label="Загружаем избранное…" />}
      {items && items.length === 0 && (
        <EmptyState
          title="Пока нет избранных товаров"
          subtitle="Нажимайте ♥ на карточке товара, чтобы добавить его сюда."
          action={<Link to="/catalog" className="btn btn-primary btn-sm">В каталог</Link>}
        />
      )}
      {items && items.length > 0 && (
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
