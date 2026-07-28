import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { Loader, ErrorState } from "../components/Feedback";

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { favoriteIds, toggleFavorite, addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setProduct(null);
    setError(null);
    setActiveImage(0);
    setQty(1);
    setAdded(false);
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data.product))
      .catch((err) => setError(err));
  }, [id]);

  if (error) return <div className="container"><ErrorState message="Товар не найден." /></div>;
  if (!product) return <div className="container"><Loader label="Загружаем товар…" /></div>;

  const isFav = favoriteIds.has(product.id);
  const discount = product.oldPrice ? Math.round(100 - (product.price / product.oldPrice) * 100) : null;

  function requireLogin(action) {
    if (!user) {
      navigate("/login");
      return;
    }
    action();
  }

  async function handleAddToCart() {
    await requireLogin(async () => {
      await addToCart(product.id, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    });
  }

  let stockLabel = { text: "Нет в наличии", cls: "product-info__stock--out" };
  if (product.stock > 10) stockLabel = { text: "В наличии", cls: "product-info__stock--ok" };
  else if (product.stock > 0) stockLabel = { text: `Осталось всего ${product.stock} шт.`, cls: "product-info__stock--low" };

  return (
    <div className="container product-page">
      <div>
        <div className="product-gallery__main">
          {product.images[activeImage] ? (
            <img src={product.images[activeImage]} alt={product.title} />
          ) : (
            <div style={{ display: "grid", placeItems: "center", height: "100%", color: "var(--muted)" }}>
              Нет фото
            </div>
          )}
        </div>
        {product.images.length > 1 && (
          <div className="product-gallery__thumbs">
            {product.images.map((img, i) => (
              <button
                key={img + i}
                className={"product-gallery__thumb" + (i === activeImage ? " product-gallery__thumb--active" : "")}
                onClick={() => setActiveImage(i)}
              >
                <img src={img} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="product-info">
        {product.categoryName && <span className="product-info__category">{product.categoryName}</span>}
        <h1>{product.title}</h1>

        <div className="product-info__price-row">
          <span className="price-tag product-info__price">{product.price.toLocaleString("ru-RU")} ₽</span>
          {product.oldPrice && (
            <span className="price-tag product-info__old-price">
              {product.oldPrice.toLocaleString("ru-RU")} ₽
            </span>
          )}
          {discount && <span className="ticket-card__discount" style={{ position: "static" }}>-{discount}%</span>}
        </div>
        <p className={"product-info__stock " + stockLabel.cls}>{stockLabel.text}</p>

        <p className="product-info__desc">{product.description || "Описание появится позже."}</p>

        <div className="product-info__actions">
          <div className="qty-input">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Уменьшить количество">−</button>
            <span>{qty}</span>
            <button onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))} aria-label="Увеличить количество">+</button>
          </div>
          <button className="btn btn-primary" disabled={product.stock <= 0} onClick={handleAddToCart}>
            {added ? "Добавлено ✓" : "Добавить в корзину"}
          </button>
          <button
            className={"btn btn-icon " + (isFav ? "btn-danger" : "btn-outline")}
            onClick={() => requireLogin(() => toggleFavorite(product.id))}
            aria-label="В избранное"
            title="В избранное"
          >
            ♥
          </button>
        </div>

        <p style={{ marginTop: 26, fontSize: 13, color: "var(--muted)" }}>
          <Link to="/catalog" style={{ color: "var(--accent)", fontWeight: 600 }}>← Вернуться в каталог</Link>
        </p>
      </div>
    </div>
  );
}
