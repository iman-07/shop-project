import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { favoriteIds, toggleFavorite, addToCart } = useCart();
  const navigate = useNavigate();
  const isFav = favoriteIds.has(product.id);
  const discount = product.oldPrice
    ? Math.round(100 - (product.price / product.oldPrice) * 100)
    : null;
  const image = product.images?.[0];

  function requireLogin(action) {
    if (!user) {
      navigate("/login", { state: { from: "/" } });
      return;
    }
    action();
  }

  return (
    <div className="ticket-card">
      <Link to={`/product/${product.id}`} className="ticket-card__media">
        {image ? (
          <img src={image} alt={product.title} loading="lazy" />
        ) : (
          <div className="ticket-card__placeholder">Нет фото</div>
        )}
        {discount && <span className="ticket-card__discount">-{discount}%</span>}
        <button
          className={"ticket-card__fav" + (isFav ? " ticket-card__fav--active" : "")}
          onClick={(e) => {
            e.preventDefault();
            requireLogin(() => toggleFavorite(product.id));
          }}
          aria-label="В избранное"
          title="В избранное"
        >
          ♥
        </button>
      </Link>

      <div className="ticket-card__perforation" aria-hidden="true">
        <span className="ticket-card__notch ticket-card__notch--left" />
        <span className="ticket-card__dashes" />
        <span className="ticket-card__notch ticket-card__notch--right" />
      </div>

      <div className="ticket-card__body">
        <Link to={`/product/${product.id}`} className="ticket-card__title">
          {product.title}
        </Link>
        {product.categoryName && <span className="ticket-card__category">{product.categoryName}</span>}

        <div className="ticket-card__footer">
          <div className="ticket-card__price-block">
            <span className="price-tag ticket-card__price">{product.price.toLocaleString("ru-RU")} ₽</span>
            {product.oldPrice && (
              <span className="price-tag ticket-card__old-price">
                {product.oldPrice.toLocaleString("ru-RU")} ₽
              </span>
            )}
          </div>
          <button
            className="btn btn-primary btn-sm"
            disabled={product.stock <= 0}
            onClick={() => requireLogin(() => addToCart(product.id, 1))}
          >
            {product.stock <= 0 ? "Нет в наличии" : "В корзину"}
          </button>
        </div>
      </div>
    </div>
  );
}
