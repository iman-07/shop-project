import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { EmptyState, Loader } from "../components/Feedback";
import api, { apiErrorMessage } from "../api/client";

export default function Cart() {
  const { user } = useAuth();
  const { items, loading, total, setQuantity, removeFromCart, refresh } = useCart();
  const navigate = useNavigate();
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!user) {
    return (
      <div className="container">
        <EmptyState
          title="Войдите, чтобы увидеть корзину"
          subtitle="Авторизуйтесь, чтобы добавлять товары и оформлять заказы."
          action={<Link to="/login" className="btn btn-primary btn-sm">Войти</Link>}
        />
      </div>
    );
  }

  if (loading && items.length === 0) return <div className="container"><Loader label="Загружаем корзину…" /></div>;

  async function handleCheckout() {
    setCheckingOut(true);
    setError("");
    setSuccess("");
    try {
      await api.post("/orders/checkout");
      setSuccess("Заказ оформлен! Спасибо за покупку.");
      await refresh();
    } catch (err) {
      setError(apiErrorMessage(err, "Не удалось оформить заказ"));
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <div className="container">
      <div className="section-heading">
        <h2>Корзина</h2>
      </div>

      {success && <div className="form-success">{success}</div>}
      {error && <div className="form-error">{error}</div>}

      {items.length === 0 ? (
        <EmptyState
          title="Корзина пуста"
          subtitle="Загляните в каталог — там точно найдётся что-то интересное."
          action={<Link to="/catalog" className="btn btn-primary btn-sm">В каталог</Link>}
        />
      ) : (
        <div className="cart-layout">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {items.map((item) => (
              <div className="cart-row" key={item.id}>
                <div className="cart-row__img">
                  {item.images[0] && <img src={item.images[0]} alt={item.title} />}
                </div>
                <div className="cart-row__info">
                  <Link to={`/product/${item.id}`} className="cart-row__title">{item.title}</Link>
                  <span className="cart-row__price price-tag">{item.price.toLocaleString("ru-RU")} ₽</span>
                </div>
                <div className="qty-input">
                  <button onClick={() => setQuantity(item.id, Math.max(1, item.quantity - 1))}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => setQuantity(item.id, item.quantity + 1)}>+</button>
                </div>
                <button className="cart-row__remove" onClick={() => removeFromCart(item.id)}>Удалить</button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <div className="cart-summary__row">
              <span>Товары ({items.reduce((s, i) => s + i.quantity, 0)})</span>
              <span className="price-tag">{total.toLocaleString("ru-RU")} ₽</span>
            </div>
            <div className="cart-summary__row">
              <span>Доставка</span>
              <span>Бесплатно</span>
            </div>
            <div className="cart-summary__total">
              <span>Итого</span>
              <span className="price-tag">{total.toLocaleString("ru-RU")} ₽</span>
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }} onClick={handleCheckout} disabled={checkingOut}>
              {checkingOut ? "Оформляем…" : "Оформить заказ"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
